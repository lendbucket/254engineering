/**
 * A FAILED READ OF THE QUEUE NEVER LETS A WORKER RUN.
 *
 * Robert's ruling D1, issue #1, 2026-12-27: every check that could pass on a
 * failed read refuses or says COULD NOT TELL instead, and the three guards that
 * stand between an audit and real email come first.
 *
 * `refuseIfOutwardWorkIsWaiting` in scripts/lib/queue-drain.mjs is the guard
 * written after the 20 and 35 emails of 2026-09-09. Until D1 it took `data`
 * without `error`, so a failed read left the hazard list null, null counted as
 * an empty queue, and it answered ok. The drain then ran over a queue nobody
 * had looked at.
 *
 * Each case runs the guard in a CHILD process, because a refusal exits the
 * process: that exit is the guard's whole answer, so it is what is read.
 * The client is a stand in that answers in the shape supabase-js answers, so
 * nothing here touches any database and nothing is enqueued or claimed.
 *
 * Injection-verified: with the error check removed from the guard, the failed
 * read case exits 0 having printed ok, and this proof goes red on it.
 */

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { COULD_NOT_TELL } from "../lib/reachable.mjs";

let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};

/**
 * Run the guard against a stand in client whose read answers `answer`, and
 * return the exit code and what it printed.
 */
function runGuard(answer) {
  const child = [
    'import { refuseIfOutwardWorkIsWaiting } from "./scripts/lib/queue-drain.mjs";',
    `const answer = ${JSON.stringify(answer)};`,
    "const chain = { from: () => chain, select: () => chain, eq: () => chain, in: () => chain, order: () => chain, limit: async () => answer };",
    'const r = await refuseIfOutwardWorkIsWaiting({ db: chain, outwardKinds: ["email.send"], label: "the proof" });',
    'console.log("GUARD ANSWERED " + JSON.stringify(r));',
  ].join("\n");
  const res = spawnSync(process.execPath, ["--input-type=module", "-e", child], {
    encoding: "utf8",
    timeout: 30000,
  });
  return { code: res.status, text: `${res.stdout ?? ""}${res.stderr ?? ""}` };
}

const empty = runGuard({ data: [], error: null });
check(
  "the premise: an empty queue, read successfully, lets the run start",
  empty.code === 0 && /GUARD ANSWERED \{"ok":true/.test(empty.text),
  `exit ${empty.code}`,
);

const waiting = runGuard({
  data: [{ id: 7, kind: "email.send", run_after: "2026-12-27T00:00:00Z" }],
  error: null,
});
check(
  "a live outward job waiting refuses with COULD NOT TELL and never answers ok",
  waiting.code === COULD_NOT_TELL && /REFUSED TO START/.test(waiting.text) && !/GUARD ANSWERED/.test(waiting.text),
  `exit ${waiting.code}`,
);

const failed = runGuard({ data: null, error: { message: "proof: the jobs read failed" } });
check(
  "a failed read refuses with COULD NOT TELL, names the failure, and never answers ok",
  failed.code === COULD_NOT_TELL &&
    /COULD NOT TELL/.test(failed.text) &&
    /proof: the jobs read failed/.test(failed.text) &&
    !/GUARD ANSWERED/.test(failed.text),
  `exit ${failed.code}`,
);

const noRows = runGuard({ data: null, error: null });
check(
  "a read that returns no rows array and no error is refused the same way, not read as empty",
  noRows.code === COULD_NOT_TELL && !/GUARD ANSWERED/.test(noRows.text),
  `exit ${noRows.code}`,
);

/*
 * The other two guards are in audits that need a database and run a worker,
 * so they are pinned by source here and exercised live by their own runs.
 */
const queueAudit = readFileSync("scripts/queue-audit.mjs", "utf8");
check(
  "queue-audit takes the error of the outward count and sends a failed count to COULD NOT TELL",
  /const \{ count: liveOutward, error: liveOutwardError \}/.test(queueAudit) &&
    /if \(liveOutwardError \|\| typeof liveOutward !== "number"\)\s*notMeasured\(/.test(queueAudit) &&
    /if \(unmeasured\.length\) \{[\s\S]*?process\.exit\(COULD_NOT_TELL\)/.test(queueAudit),
);
const load = readFileSync("scripts/overnight-queue-load.mjs", "utf8");
check(
  "overnight-queue-load refuses to drain when a read back of its own rows fails",
  /const \{ data, error \} = await db\s*\.from\("eng_jobs"\)\s*\.select\("id, effect_mode"\)/.test(load) &&
    /if \(error \|\| !Array\.isArray\(data\)\) \{[\s\S]*?REFUSED to drain[\s\S]*?process\.exit\(COULD_NOT_TELL\)/.test(load),
);

console.log("");
if (wrong === 0) {
  console.log("PASS: a failed read of the queue refuses the worker, in the guard and in both audits that run one.");
  process.exitCode = 0;
} else {
  console.log(`FAIL: ${wrong} check(s).`);
  process.exitCode = 1;
}

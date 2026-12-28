/**
 * A TEARDOWN THAT CANNOT READ WHAT IS LEFT IS NOT A CLEAN TEARDOWN.
 *
 * Robert's ruling D1, issue #1, 2026-12-27: every check that could pass on a
 * failed read refuses or says COULD NOT TELL instead. Twelve of the fifteen
 * were teardowns and checks of this shape:
 *
 *   const { data: left } = await db.from(t).select("id").in("id", ids);
 *   rec("removed", (left ?? []).length === 0, ...);
 *
 * A failed read leaves `left` null, null counts as nothing left, and the run
 * says clean about rows nobody looked at. That is the mirror sweep CLAUDE.md
 * 6c records about destroyProbes, one level down: the verification could not
 * see, so it agreed.
 *
 * ProbeLedger.sweep is run here against a stand in client whose read back
 * fails, because it is the shared one every ledger holding audit calls. The
 * customer teardown in portal-probe.mjs has its own case in
 * a-customer-teardown-that-cannot-delete-says-so.mjs. The rest live inside
 * audits that need a database, so their shape is pinned by source here and
 * their behaviour is exercised by their own runs.
 *
 * Nothing here touches a database.
 */

process.env.SUPABASE_URL = "http://teardown-proof.supabase.invalid";
process.env.SUPABASE_SERVICE_ROLE_KEY = "teardown-proof-not-a-key";
delete process.env.VERCEL_ENV;

import { readFileSync } from "node:fs";

let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};

const { ProbeLedger } = await import("../lib/probe-ledger.mjs");

/** A stand in client: deletes succeed, and every select answers `selectAnswer`. */
function standIn(selectAnswer) {
  return {
    from() {
      const q = {
        _op: "select",
        select() { return q; },
        delete() { q._op = "delete"; return q; },
        in() { return q; },
        then(resolve, reject) {
          const answer = q._op === "delete" ? { data: null, error: null } : selectAnswer;
          return Promise.resolve(answer).then(resolve, reject);
        },
      };
      return q;
    },
  };
}

async function sweepWith(answer) {
  const ledger = new ProbeLedger("teardown-proof");
  ledger.db = standIn(answer);
  ledger.made("eng_files", "00000000-0000-4000-8000-00000000f11e");
  return ledger.sweep();
}

const clean = await sweepWith({ data: [], error: null });
check("the premise: a read back that finds nothing is a clean sweep", clean.ok === true, JSON.stringify(clean));

const leftBehind = await sweepWith({ data: [{ id: "x" }], error: null });
check("a read back that finds a row is not clean", leftBehind.ok === false, leftBehind.note);

const failed = await sweepWith({ data: null, error: { message: "proof: the read back failed" } });
check(
  "a read back that FAILS is not clean, and the note says COULD NOT TELL and names the failure",
  failed.ok === false && /COULD NOT TELL/.test(failed.note) && /proof: the read back failed/.test(failed.note),
  failed.note,
);

/*
 * The rest, by source. Each pin names the error being taken and the branch a
 * failed read goes down, so a later edit that drops either turns this red.
 */
const src = (p) => readFileSync(p, "utf8");
const pins = [
  [
    "probe-ledger: sweepLegacyResidue names every failed read and is not ok while any is",
    src("scripts/lib/probe-ledger.mjs"),
    [
      /const \{ data: touched, error: touchedError \}/,
      /\/\* Not knowing which partners carry evidence, remove none of them\. \*\/\s*untouchable = partnerIds\.length;/,
      /const \{ data: partnersLeft, error: partnersLeftError \}/,
      /ok: stragglers\.length === 0 && unread\.length === 0,/,
    ],
  ],
  [
    "bulk-audit: a failed read back of its files is COULD NOT TELL",
    src("scripts/bulk-audit.mjs"),
    [/if \(leftError \|\| !Array\.isArray\(left\)\) notMeasured\(/, /if \(unmeasured\.length\) \{[\s\S]*?process\.exit\(COULD_NOT_TELL\)/],
  ],
  [
    "doors-audit: a failed read of holders or accounts is COULD NOT TELL",
    src("scripts/doors-audit.mjs"),
    [
      /if \(straysError \|\| !Array\.isArray\(strays\)\)/,
      /if \(stillInUseError \|\| !Array\.isArray\(stillInUse\)\)/,
      /if \(unmeasured\.length\) \{[\s\S]*?process\.exit\(COULD_NOT_TELL\)/,
    ],
  ],
  [
    "queue-audit: a failed read back of its probes is COULD NOT TELL",
    src("scripts/queue-audit.mjs"),
    [/if \(leftError \|\| !Array\.isArray\(left\)\) notMeasured\("and the database agrees they are gone"/],
  ],
  [
    "system-raises-task: a failed teardown count is not zero left",
    src("scripts/exercises/system-raises-task.mjs"),
    [/if \(countError \|\| typeof count !== "number"\)\s*rec\(\s*"teardown: no task this exercise raised is left",\s*false,/],
  ],
  [
    "overnight-queue-load: final states, attempts and teardown name a failed read, and teardown counts every chunk",
    src("scripts/overnight-queue-load.mjs"),
    [
      /readFailed\(`final states of rows/,
      /readFailed\(`attempts of rows/,
      /readFailed\(`teardown count of rows/,
      /process\.exitCode = COULD_NOT_TELL;/,
    ],
  ],
  [
    "seed-field-demo: a failed read never prints that nothing seeded is sealed",
    src("scripts/seed-field-demo.mjs"),
    [/if \(filesError \|\| !Array\.isArray\(files\)\) \{\s*throw new Error\(/, /if \(docsError \|\| !Array\.isArray\(docs\)\) \{\s*throw new Error\(/],
  ],
];
for (const [name, text, patterns] of pins) {
  const missing = patterns.filter((p) => !p.test(text));
  check(name, missing.length === 0, missing.length ? `missing: ${missing.map(String).join(" ; ")}` : "");
}

console.log("");
if (wrong === 0) {
  console.log("PASS: a teardown or check whose read failed says COULD NOT TELL, never clean.");
  process.exitCode = 0;
} else {
  console.log(`FAIL: ${wrong} check(s).`);
  process.exitCode = 1;
}

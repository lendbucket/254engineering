/**
 * A FIRM KEY LANDS BEFORE ITS FIRMLESS KEY GOES, SO NO UPSERT IS EVER LEFT
 * WITHOUT AN INDEX TO MATCH. SealNorth phase 1.
 *
 *     node scripts/proofs/a-firm-key-lands-before-its-firmless-key-goes.mjs
 *
 * Postgres accepts an upsert's conflict target only when a unique index
 * matches it exactly. Phase 1 makes each firm table's unique keys start with
 * firm_id, so an upsert in src naming (file_id, field_id) has to name
 * (firm_id, file_id, field_id) instead. If the old key were replaced in one
 * step, every such upsert would fail between the migration and the deploy.
 *
 * So the staged files take two steps: 07 adds each firm key beside its
 * firmless one, and 08, run only after the deploy, drops the firmless one.
 * This proof replays the chain, applies staged 01 to 07, and asks the planner
 * about every upsert it finds in src:
 *   after 07, the target src names today still resolves (the old deploy keeps working),
 *   and the firm scoped target resolves too (the new deploy works);
 * then applies 08 and asks again:
 *   the firm scoped target still resolves,
 *   and the firmless target no longer does (the firm key really replaced it).
 * EXPLAIN plans the statement and runs nothing, so no row is needed; a missing
 * index is refused at planning with SQLSTATE 42P10.
 *
 * The upserts are found by a sweep of src rather than listed, so the next one
 * written is in scope the day it lands. A site whose table the sweep cannot
 * name fails rather than being skipped. Upserts on platform tables keep their
 * keys and are counted apart.
 *
 * When phase 1 is built, the staged files become migrations and this proof
 * moves with them: it then replays to the migration before the drop.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const fx = await import("../lib/second-firm-fixture.mjs");
const { classify } = await import("../sealnorth/tenancy-classes.mjs");

let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};
const list = (xs, n = 500) => { const s = xs.join(", "); return s.length > n ? `${s.slice(0, n)}, ...` : s; };

// ---------------------------------------------------------------- the upserts in src
const sites = [];
const walk = (d) => {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (!/\.(ts|tsx)$/.test(e)) continue;
    const lines = readFileSync(p, "utf8").split("\n");
    lines.forEach((l, i) => {
      const m = l.match(/onConflict:\s*"([^"]+)"/);
      if (!m) return;
      /*
       * The table is the NEAREST .from("...") above the onConflict, with no
       * window, and only if an .upsert( stands between the two: that is the
       * statement this onConflict belongs to. A fixed window either misses a
       * long upsert (one in ops-field.ts sits 46 lines below its from) or
       * reaches a neighbouring query, the matcher defect CLAUDE.md records.
       */
      let table = null;
      for (let j = i; j >= 0; j -= 1) {
        const t = lines[j].match(/from\("([a-z0-9_]+)"\)/);
        if (!t) continue;
        if (lines.slice(j, i + 1).join("\n").includes(".upsert(")) table = t[1];
        break;
      }
      sites.push({ at: `${p.split("\\").join("/")}:${i + 1}`, table, cols: m[1].split(",").map((s) => s.trim()) });
    });
  }
};
walk("src");
const nameless = sites.filter((s) => !s.table);
check("the sweep finds the upserts in src and names the table of each", sites.length > 0 && nameless.length === 0,
  nameless.length ? `no table found for ${list(nameless.map((s) => s.at))}` : `${sites.length} upserts`);

// ---------------------------------------------------------------- the replay, to 07
const { db } = await fx.replayChain();
const cls = classify(await fx.baseTables(db));
check("the declaration agrees with the chain", cls.refusals.length === 0, cls.refusals.join("; ") || "firm, nullable and platform as pinned");
const scoped = new Set([...cls.drafted, ...cls.nullable]);
const firmSites = sites.filter((s) => s.table && scoped.has(s.table));
const otherSites = sites.filter((s) => s.table && !scoped.has(s.table));
console.log(`  (${firmSites.length} upserts on firm tables; ${otherSites.length} on tables that keep their keys: ${list(otherSites.map((s) => `${s.table}(${s.cols.join(",")})`))})`);

let applied = [];
try {
  applied = await fx.applyStaged(db, { through: "07" });
  check("staged 01 to 07 apply", applied.length === 7, applied.join(", "));
} catch (err) {
  check("staged 01 to 07 apply", false, String(err?.message ?? err).split("\n")[0]);
}

async function resolves(table, cols) {
  try {
    await db.query(`explain insert into public.${fx.q(table)} (${cols.map(fx.q).join(", ")}) values (${cols.map(() => "null").join(", ")}) on conflict (${cols.map(fx.q).join(", ")}) do nothing`);
    return { ok: true };
  } catch (err) {
    return { ok: false, why: String(err?.message ?? err).split("\n")[0] };
  }
}

async function round(label, { oldShould }) {
  const oldWrong = [];
  const firmWrong = [];
  for (const s of firmSites) {
    const o = await resolves(s.table, s.cols);
    if (o.ok !== oldShould) oldWrong.push(`${s.table}(${s.cols.join(",")}) at ${s.at}${o.why ? `: ${o.why.slice(0, 80)}` : ""}`);
    const f = await resolves(s.table, ["firm_id", ...s.cols]);
    if (!f.ok) firmWrong.push(`${s.table}(firm_id,${s.cols.join(",")}) at ${s.at}: ${f.why.slice(0, 80)}`);
  }
  check(`${label}: every firm table upsert's target as src names it today ${oldShould ? "still resolves" : "no longer resolves"}`, oldWrong.length === 0,
    oldWrong.length ? `${oldWrong.length} of ${firmSites.length}: ${list(oldWrong)}` : `${firmSites.length} of ${firmSites.length}`);
  check(`${label}: and the same target with firm_id first resolves`, firmWrong.length === 0,
    firmWrong.length ? `${firmWrong.length} of ${firmSites.length}: ${list(firmWrong)}` : `${firmSites.length} of ${firmSites.length}`);
}

await round("after 07, before the deploy", { oldShould: true });

let eightApplied = false;
try {
  const more = await fx.applyStaged(db, { from: "08", through: "08" });
  eightApplied = more.length === 1;
  check("staged 08 applies", eightApplied, more.join(", "));
} catch (err) {
  check("staged 08 applies", false, String(err?.message ?? err).split("\n")[0]);
}
// A round over a database 08 never reached would report 07's state as 08's; the failure above already says why.
if (eightApplied) await round("after 08", { oldShould: false });
else console.log("  (the after 08 round is not reached, because 08 did not apply)");

for (const s of otherSites) {
  const o = await resolves(s.table, s.cols);
  if (!o.ok) { wrong += 1; console.log(`  FAIL: an upsert on a table that keeps its key still resolves (${s.table}(${s.cols.join(",")}) at ${s.at}: ${o.why})`); }
}
if (otherSites.length) console.log(`  PASS: the ${otherSites.length} upserts on tables that keep their keys still resolve after 08`);

await db.close();
console.log("");
if (wrong) {
  console.log(`FAIL: ${wrong} check${wrong === 1 ? "" : "s"} wrong.`);
  process.exit(1);
}
console.log("PASS: every firm key lands before its firmless key goes, and no upsert is left without an index to match.");

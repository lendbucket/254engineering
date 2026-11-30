/**
 * EVERY CALLER OF supabaseAdmin() NAMES THE PATH IT TAKES WHEN A SECOND FIRM
 * EXISTS. SealNorth phase 1 prep, Robert's answer to question 2 of 2026-11-30
 * (issue #1, 7270610305).
 *
 *     node scripts/proofs/every-service-role-caller-names-its-path.mjs
 *
 * The declaration is scripts/sealnorth/admin-callers.mjs. This reads it against
 * the code, because a declaration nothing compares is a note (CLAUDE.md 2c):
 *
 *   the callers are swept from the files on disk under src, untracked ones
 *   included, so a caller written tonight is in scope before it is committed;
 *   every caller is declared and every declared file still calls it;
 *   each mark is one of the two paths, with a reason, and a platform mark
 *   carries one of the ruled categories;
 *   a platform file lists exactly the firm tables it names, read off the file
 *   and classed by a replay of the chain, so a firm table added to it is red;
 *   a firm file names something a firm owns, so the mark is not empty;
 *   every function named as taking the other path exists in its file;
 *   a firm file a cron route imports is marked as a per-firm sweep, and only
 *   those are;
 *   the counts agree with the pinned literals.
 *
 * It changes nothing and writes nothing. The replay is a throwaway PGlite.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";

const fx = await import("../lib/second-firm-fixture.mjs");
const { classify, PLATFORM, NULLABLE } = await import("../sealnorth/tenancy-classes.mjs");
const { CALLERS, PATHS, CATEGORIES, NO_FIRM_TABLE, PINNED } = await import("../sealnorth/admin-callers.mjs");

let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};
const list = (xs, n = 600) => { const s = xs.join(", "); return s.length > n ? `${s.slice(0, n)}, ...` : s; };

// ---------------------------------------------------------------- the sweep
const CALL = /supabaseAdmin\(/;
const sources = [];
const walk = (d) => {
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    if (/\.(ts|tsx|mts|js|mjs)$/.test(e)) sources.push(p.split("\\").join("/"));
  }
};
walk("src");
const text = new Map(sources.map((p) => [p, readFileSync(p, "utf8")]));
const callers = sources.filter((p) => CALL.test(text.get(p))).sort();
const declared = Object.keys(CALLERS).sort();

check("the sweep reads src and finds callers", sources.length > 100 && callers.length > 0, `${callers.length} callers in ${sources.length} source files`);
const unmarked = callers.filter((p) => !(p in CALLERS));
check("every caller of supabaseAdmin() is declared", unmarked.length === 0, unmarked.length ? `unmarked: ${list(unmarked)}` : `${callers.length} of ${callers.length}`);
const stale = declared.filter((p) => !callers.includes(p));
check("every declared file still calls it", stale.length === 0, stale.length ? `${list(stale.map((p) => `${p}${existsSync(p) ? "" : " (no such file)"}`))}` : `${declared.length} of ${declared.length}`);

// ---------------------------------------------------------------- the marks
const badMark = [];
for (const [p, e] of Object.entries(CALLERS)) {
  if (!PATHS.includes(e.path)) badMark.push(`${p}: path "${e.path}"`);
  if (typeof e.why !== "string" || e.why.trim().length < 12) badMark.push(`${p}: no reason`);
  if (e.path === "platform" && !(e.category in CATEGORIES)) badMark.push(`${p}: category "${e.category}" is not one of ${Object.keys(CATEGORIES).join(", ")}`);
  if (e.path === "platform" && !Array.isArray(e.crosses)) badMark.push(`${p}: a platform mark lists the firm tables it crosses`);
  if (e.path === "firm" && (e.category !== undefined || e.crosses !== undefined)) badMark.push(`${p}: a firm mark carries no category and crosses nothing`);
  if (e.otherPath !== undefined && (!Array.isArray(e.otherPath) || e.otherPath.length === 0)) badMark.push(`${p}: otherPath names no function`);
}
check("each mark is a path with a reason, and each platform mark a ruled category", badMark.length === 0, list(badMark) || `${declared.length} marks`);

// ---------------------------------------------------------------- the tables, classed by the chain
const { db } = await fx.replayChain();
const cls = classify(await fx.baseTables(db));
check("the tenancy declaration agrees with the chain", cls.refusals.length === 0, cls.refusals.join("; ") || "as pinned");
const firmTables = new Set(cls.firm);
const chainTables = new Set([...cls.firm, ...cls.nullable, ...cls.platform]);
const named = (p) => [...new Set([...(text.get(p) ?? "").matchAll(/["'`](eng_[a-z0-9_]+)["'`]/g)].map((m) => m[1]))].filter((t) => chainTables.has(t));

const crossWrong = [];
for (const [p, e] of Object.entries(CALLERS)) {
  if (e.path !== "platform" || !text.has(p)) continue;
  const actual = named(p).filter((t) => firmTables.has(t)).sort();
  const said = [...(e.crosses ?? [])].sort();
  const notSaid = actual.filter((t) => !said.includes(t));
  const notThere = said.filter((t) => !actual.includes(t));
  if (notSaid.length) crossWrong.push(`${p} names ${notSaid.join(", ")}, undeclared`);
  if (notThere.length) crossWrong.push(`${p} declares ${notThere.join(", ")}, which it does not name`);
  if (NO_FIRM_TABLE.includes(e.category) && actual.length) crossWrong.push(`${p} is ${e.category} and may cross no firm table`);
}
const platformMarks = Object.entries(CALLERS).filter(([, e]) => e.path === "platform");
const crossing = platformMarks.filter(([, e]) => (e.crosses ?? []).length);
check("each platform file declares exactly the firm tables it names", crossWrong.length === 0,
  list(crossWrong) || `${platformMarks.length} platform files, ${crossing.length} of them crossing ${[...new Set(crossing.flatMap(([, e]) => e.crosses))].length} firm tables: ${list(crossing.map(([p, e]) => `${p.replace(/^src\//, "")} (${e.crosses.join(", ")})`))}`);

const empty = [];
for (const [p, e] of Object.entries(CALLERS)) {
  if (e.path !== "firm" || !text.has(p)) continue;
  const s = text.get(p);
  const handsOn = (e.via ?? []).filter((fn) => new RegExp(`\\b${fn}\\(\\s*db\\b`).test(s));
  const touches = named(p).some((t) => firmTables.has(t) || t in NULLABLE) || /\.storage\b/.test(s) || /\.rpc\(/.test(s) || handsOn.length > 0;
  if (!touches) empty.push(p);
  for (const fn of e.via ?? []) if (!handsOn.includes(fn)) empty.push(`${p} declares it hands the client to ${fn}, and does not`);
}
const vias = Object.entries(CALLERS).filter(([, e]) => e.via);
check("each firm file names a firm table, a null-firm table, the firm's storage or a firm function, or hands the client to a declared one", empty.length === 0,
  list(empty) || `every one; ${vias.length} by a declared hand-off: ${list(vias.map(([p, e]) => `${p.replace(/^src\//, "")} to ${e.via.join(", ")}`))}`);

// ---------------------------------------------------------------- the other path
const missingFn = [];
for (const [p, e] of Object.entries(CALLERS)) {
  for (const fn of e.otherPath ?? []) {
    const re = new RegExp(`\\b(function\\s+${fn}\\s*\\(|const\\s+${fn}\\s*=)`);
    if (!re.test(text.get(p) ?? "")) missingFn.push(`${p}: ${fn}`);
  }
}
const splits = Object.entries(CALLERS).filter(([, e]) => e.otherPath);
check("every function named as taking the other path exists in its file", missingFn.length === 0,
  list(missingFn) || `${splits.length} files hold both: ${list(splits.map(([p, e]) => `${p.replace(/^src\//, "")} (${e.otherPath.join(", ")})`))}`);

// ---------------------------------------------------------------- the sweeps
const cronRoutes = sources.filter((p) => p.startsWith("src/app/api/cron/"));
const cronImports = new Set();
for (const r of cronRoutes) {
  for (const m of text.get(r).matchAll(/from\s+"@\/lib\/([a-z0-9-]+)"/g)) {
    for (const ext of [".ts", ".tsx"]) if (text.has(`src/lib/${m[1]}${ext}`)) cronImports.add(`src/lib/${m[1]}${ext}`);
  }
}
const sweepWrong = [];
for (const [p, e] of Object.entries(CALLERS)) {
  const imported = cronImports.has(p);
  if (e.path === "firm" && imported && !e.perFirmSweep) sweepWrong.push(`${p} is imported by a cron route and is not marked a per-firm sweep`);
  if (e.perFirmSweep && !imported) sweepWrong.push(`${p} is marked a per-firm sweep and no cron route imports it`);
  if (e.perFirmSweep && e.path !== "firm") sweepWrong.push(`${p} is a sweep on the platform path`);
}
const sweeps = Object.entries(CALLERS).filter(([, e]) => e.perFirmSweep);
check("a firm file a cron route imports is a per-firm sweep, and only those are", cronRoutes.length > 0 && sweepWrong.length === 0,
  list(sweepWrong) || `${cronRoutes.length} cron routes; ${sweeps.length} sweeps`);

// ---------------------------------------------------------------- the counts
const counts = {
  callers: callers.length,
  firm: Object.values(CALLERS).filter((e) => e.path === "firm").length,
  platform: platformMarks.length,
  perFirmSweep: sweeps.length,
};
const off = Object.keys(PINNED).filter((k) => counts[k] !== PINNED[k]);
check("the counts agree with the pinned literals", off.length === 0,
  off.length ? off.map((k) => `${k} ${counts[k]}, pinned ${PINNED[k]}`).join("; ") : `${counts.callers} callers: ${counts.firm} firm, ${counts.platform} platform, ${counts.perFirmSweep} per-firm sweeps`);

// ---------------------------------------------------------------- what the build owes, reported
const besides = Object.entries(CALLERS)
  .filter(([p, e]) => e.path === "firm" && text.has(p))
  .map(([p]) => [p, named(p).filter((t) => t in PLATFORM)])
  .filter(([, ts]) => ts.length);
console.log(`  (the build owes: ${besides.length} firm files also name a platform table, so each keeps a platform read beside its firm client or the firm role is granted that read: ${list(besides.map(([p, ts]) => `${p.replace(/^src\//, "")} (${ts.join(", ")})`))})`);

await db.close?.();
console.log(wrong ? `\nFAIL: ${wrong} check(s) wrong` : "\nPASS: every caller of supabaseAdmin() names its path, and the marks agree with the code");
process.exit(wrong ? 1 : 0);

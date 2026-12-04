/**
 * PROOF: A PUBLIC PAGE IS MEASURED UNDER THE SESSION ITS OWN GUARD ASKS FOR,
 * DERIVED FROM THE PAGE SOURCE RATHER THAN NAMED.
 *
 * Robert's answer 4 of 2026-11-30 (issue #1, 7279814076): close the class.
 * /portal/mfa was fixed by naming it in perf-audit, and /portal/mfa/enrol, with
 * the same guard, went on landing on /portal/login and reading NOT MEASURED.
 * scripts/lib/guard-session.mjs now reads each public page's guard; this proof
 * asserts what it must find on disk today, its rule on hand built sources, and
 * that perf-audit takes its subjects from it rather than from a list.
 *
 * Asserting the two pages that MUST come out "pending" is what stops the
 * derivation passing over nothing: a matcher that found no guard at all would
 * return an empty map, and every other line here would still read true.
 *
 *   node scripts/proofs/a-public-page-is-measured-under-the-session-its-guard-asks-for.mjs
 */
import { existsSync, readFileSync } from "node:fs";
import { guardSessionOf, guardedPublicPages, publicPageFiles } from "../lib/guard-session.mjs";
import { allPages, measurableSurfaces } from "../lib/surfaces.mjs";

const out = [];
const check = (name, ok, note = "") => out.push({ name, ok, note });

/* ------------------------------------------------------------ the premise */
const staff = measurableSurfaces().find((s) => s.key === "portal" || s.prefix === "/portal");
check("the staff surface is declared with a public route group", Boolean(staff?.publicDirs?.length), staff ? staff.key : "no surface with prefix /portal");
check("the two second factor pages exist on disk",
  existsSync("src/app/portal/(public)/mfa/page.tsx") && existsSync("src/app/portal/(public)/mfa/enrol/page.tsx"));
const walked = staff ? publicPageFiles(staff).map((p) => p.path) : [];
check("the walk finds them under the staff surface's public half",
  walked.includes("/portal/mfa") && walked.includes("/portal/mfa/enrol"), walked.join(", "));

/* ------------------------------------------------- what it finds on disk */
const guarded = guardedPublicPages(measurableSurfaces());
const kindOf = (path) => guarded.get(path)?.kind ?? "none";
check("/portal/mfa is measured under a session waiting on its second factor", kindOf("/portal/mfa") === "pending", kindOf("/portal/mfa"));
check("/portal/mfa/enrol is too, the page the named fix missed", kindOf("/portal/mfa/enrol") === "pending", kindOf("/portal/mfa/enrol"));
for (const path of ["/portal/login", "/portal/forgot-password", "/portal/set-password", "/partner/login", "/partner/forgot-password", "/partner/set-password"]) {
  check(`${path} stays a signed out page`, kindOf(path) === "none", kindOf(path));
}
check("nothing else is read as guarded today, so a new one is noticed here",
  [...guarded.keys()].sort().join(",") === "/portal/mfa,/portal/mfa/enrol", [...guarded.keys()].join(", "));

/* Every guarded page is one the inventory lists as signed out, so the override
 * in perf-audit actually reaches it rather than matching a path nothing lists. */
const pages = allPages();
for (const path of guarded.keys()) {
  const page = pages.find((p) => p.path === path);
  check(`the inventory lists ${path} as a signed out page, which is what is overridden`, page?.session === "none", page ? page.session : "absent");
}

/* ----------------------------------------------- the rule, on hand built pages */
const loginGuard = 'if (!s) redirect("/portal/login");';
check("a guard that sends no session to sign in, with a pending read, is pending",
  guardSessionOf(`const p = readPendingSession(raw);\n${loginGuard}`, "/portal") === "pending");
check("one with no pending read is a full session",
  guardSessionOf(`const s = readOpsSession(raw);\n${loginGuard}`, "/portal") === "full");
check("a page with no such redirect is signed out",
  guardSessionOf('if (actor) redirect("/portal");', "/portal") === "none");
check("another surface's sign in path does not count for this one",
  guardSessionOf(`readPendingSession(raw);\n${loginGuard}`, "/partner") === "none");
check("a pending read alone, with no redirect, does not make a page guarded",
  guardSessionOf("const p = readPendingSession(raw);", "/portal") === "none");

/* ------------------------------------------- perf-audit takes it from there */
const perf = readFileSync("scripts/perf-audit.mjs", "utf8");
check("perf-audit derives its guarded public pages from the guard reader",
  /const GUARDED_PUBLIC = guardedPublicPages\(measurableSurfaces\(\)\);/.test(perf));
check("and measures a pending one under the pending role",
  /guarded\?\.kind === "pending"\s*\?\s*\{ session: "staff", probe: "createProbe", role: "pending" \}/.test(perf));
check("and a full one under its surface's own session",
  /guarded\?\.kind === "full"\s*\?\s*\{ session: surface\.session, probe: surface\.probe, role: surface\.defaultRole \?\? null \}/.test(perf));
check("and names no second factor route itself", !/new Set\(\[\s*"\/portal\/mfa/.test(perf));

let failed = 0;
for (const x of out) {
  if (!x.ok) failed += 1;
  console.log(`${x.ok ? "  PASS" : "  FAIL"}: ${x.name}${x.note ? ` (${x.note})` : ""}`);
}
console.log(failed === 0
  ? `PASS: ${out.length} checks. A public page is measured under the session its own guard asks for.`
  : `FAIL: ${failed} of ${out.length} check(s).`);
process.exitCode = failed === 0 ? 0 : 1;

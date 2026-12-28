/**
 * PROOF: A LONG SELECTION IS READ WHOLE AND STAMPED WHOLE, IN CHUNKS NO LARGER
 * THAN IN_FILTER_CHUNK, AND A PIECE THAT FAILS SAYS HOW MUCH WENT THROUGH.
 *
 *   node node_modules/tsx/dist/cli.mjs --conditions=react-server scripts/proofs/a-long-selection-is-read-and-stamped-whole-in-chunks.mjs
 *
 * Robert's add-on of 2026-12-27 (issue #1), proposal A of the `.in()` survey
 * (8130607620):
 *
 *   A  the CRM import review shows every candidate company on a page of rows.
 *      It read `ids.slice(0, 200)`, so past 200 distinct companies the later
 *      rows showed none and nothing said the list was cut (item 1). A failed
 *      read of the companies refuses the page, never shows rows with none.
 *   B  the technician pay button stamps every ticked row. It sent one `.in()`
 *      over the whole selection, refused whole past the cliff (item 2). A piece
 *      that fails after earlier pieces went through says how many were
 *      stamped, and the audit records exactly those.
 *   C  a technician's day pack reads every visit time. It sent up to 200 file
 *      ids in one `.in()` and stopped at 1,000 rows with nothing said, so a
 *      file whose visit time fell past the cap was packed as having no visit
 *      (item 3, and the cap found beside it).
 *   D  the sales list and bulk assignment send no `.in()` larger than 150.
 *      They used chunks of 200 (item 3).
 *
 * The real functions run against a stub PostgREST held here. Its in() cliff is
 * 300 ids, the figure bounded-read.ts measured, so a 200-id request passes and
 * a short answer is SILENT, exactly as on the real transport; it never answers
 * more than 1,000 rows; and it records the longest in() list anybody sent, so
 * a request past IN_FILTER_CHUNK is seen even where it would have worked. No
 * request leaves this process.
 */
const tables = {};
const failing = new Set();
let failPatchOn = null; // { table, nth }: fail the nth PATCH to that table
let patchCount = 0;
let refusedForLength = 0;
let longestIn = 0;
const CLIFF = 300;

const unquote = (v) => (v.startsWith('"') && v.endsWith('"') ? v.slice(1, -1) : v);
function parseIn(value) {
  const inner = value.slice(value.indexOf("(") + 1, value.lastIndexOf(")"));
  return inner.length ? inner.split(",").map(unquote) : [];
}

globalThis.fetch = async (input, init = {}) => {
  const url = new URL(typeof input === "string" ? input : input.url);
  const method = (init.method ?? "GET").toUpperCase();
  const headersIn = new Headers(init.headers ?? {});
  const table = url.pathname.split("/rest/v1/")[1] ?? "";
  const json = { "content-type": "application/json" };
  if (failing.has(table)) {
    return new Response(JSON.stringify({ message: `stub failure on ${table}`, code: "XX000" }), { status: 500, headers: json });
  }
  if (method === "POST") {
    const body = JSON.parse(String(init.body ?? "[]"));
    const list = Array.isArray(body) ? body : [body];
    tables[table] = [...(tables[table] ?? []), ...list.map((r, i) => ({ id: `${table}-${(tables[table] ?? []).length + i}`, ...r }))];
    const made = tables[table].slice(-list.length);
    const single = (headersIn.get("accept") ?? "").includes("vnd.pgrst.object");
    return new Response(JSON.stringify(single ? made[0] : made), { status: 201, headers: json });
  }
  let rows = [...(tables[table] ?? [])];
  for (const [key, raw] of url.searchParams) {
    if (["select", "order", "offset", "limit", "columns"].includes(key)) continue;
    if (raw.startsWith("in.")) {
      const values = parseIn(raw);
      longestIn = Math.max(longestIn, values.length);
      if (values.length > CLIFF) {
        refusedForLength += 1;
        return new Response(JSON.stringify({ message: "TypeError: fetch failed (stub: in() past the cliff)" }), { status: 400, headers: json });
      }
      rows = rows.filter((r) => values.includes(String(r[key])));
    } else if (raw.startsWith("eq.")) {
      rows = rows.filter((r) => String(r[key]) === raw.slice(3));
    }
  }
  if (method === "PATCH") {
    patchCount += 1;
    if (failPatchOn && failPatchOn.table === table && failPatchOn.nth === patchCount) {
      return new Response(JSON.stringify({ message: `stub failure on PATCH ${patchCount} to ${table}`, code: "XX000" }), { status: 500, headers: json });
    }
    const patch = JSON.parse(String(init.body ?? "{}"));
    for (const r of rows) Object.assign(r, patch);
    return new Response(url.searchParams.has("select") ? JSON.stringify(rows) : "", { status: 200, headers: json });
  }
  const offset = Number(url.searchParams.get("offset") ?? 0);
  const asked = url.searchParams.has("limit") ? Number(url.searchParams.get("limit")) : rows.length;
  const page = rows.slice(offset, offset + Math.min(asked, 1000));
  const headers = { ...json, "content-range": `${page.length ? `${offset}-${offset + page.length - 1}` : "*"}/${rows.length}` };
  if (method === "HEAD") return new Response(null, { status: 200, headers });
  return new Response(JSON.stringify(page), { status: 200, headers });
};
process.env.SUPABASE_URL = "https://ythzaiqeoijlrdibnieo.supabase.co";
process.env.SUPABASE_SERVICE_ROLE_KEY = "proof-not-a-key";
delete process.env.VERCEL_ENV;

const { IN_FILTER_CHUNK } = await import("../../src/lib/bounded-read.ts");
const { ALL_ACTIONS } = await import("../../src/lib/ops-authz.ts");
const { runRows } = await import("../../src/lib/crm-imports.ts");
const { setLedgerStatus, dayPackFor } = await import("../../src/lib/ops-field.ts");
const { companiesFor, bulkAssign } = await import("../../src/lib/crm-pipeline.ts");

let failures = 0;
function check(name, ok, detail = "") {
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${detail ? ` (${detail})` : ""}`);
  if (!ok) failures += 1;
}
const uuid = (p, i) => `${p}${String(i).padStart(7, "0")}-0000-4000-8000-000000000000`;
const everyAction = new Set(ALL_ACTIONS);
const admin = { id: "a0000000-0000-4000-8000-000000000000", role: "admin", status: "active", email: "proof@audit-probe.invalid", grants: everyAction };
const tech = { id: "c0000000-0000-4000-8000-000000000000", role: "field_tech", status: "active", email: "proof3@audit-probe.invalid", grants: everyAction };
const startRun = () => { longestIn = 0; refusedForLength = 0; patchCount = 0; };

console.log("the fixture");
check("IN_FILTER_CHUNK is 150, the size the repository chose", IN_FILTER_CHUNK === 150, `${IN_FILTER_CHUNK}`);
check("the stub's cliff is the measured 300, so a 200-id request passes silently", CLIFF === 300);

/* -------------------------------------------------------------------- A */
console.log("A  the import review shows every candidate on a page");
{
  const RUN = "r0000000-0000-4000-8000-000000000000";
  tables.eng_prospects = [];
  for (let i = 0; i < 300; i += 1) tables.eng_prospects.push({ id: uuid("p", i), company: `Company ${i}`, phone: null, county: "Bexar" });
  tables.eng_crm_import_rows = [];
  for (let i = 0; i < 100; i += 1) {
    tables.eng_crm_import_rows.push({
      id: uuid("e", i), run_id: RUN, line: i + 1, source_record_id: `src-${i}`, verdict: "conflict",
      prospect_id: null, candidate_ids: [uuid("p", 3 * i), uuid("p", 3 * i + 1), uuid("p", 3 * i + 2)],
      reason: null, payload: { company: `Row ${i}` }, resolution: null,
    });
  }
  startRun();
  const res = await runRows(admin, RUN, { verdict: "conflict", page: 1, pageSize: 100 });
  check("the page answers", res.ok === true, res.ok ? "" : res.error);
  if (res.ok) {
    const short = res.rows.filter((r) => r.candidates.length !== 3);
    check("every one of 100 rows shows its 3 candidates, 300 companies in all", res.rows.length === 100 && short.length === 0, `${short.length} rows short, first at line ${short[0]?.line ?? "none"}`);
  }
  check(`no in() longer than ${IN_FILTER_CHUNK}`, longestIn <= IN_FILTER_CHUNK, `longest ${longestIn}`);

  failing.add("eng_prospects");
  const failed = await runRows(admin, RUN, { verdict: "conflict", page: 1, pageSize: 100 });
  failing.delete("eng_prospects");
  check("a failed read of the companies refuses the page, never rows with no candidates", failed.ok === false && /companies these rows name could not be read/.test(failed.error ?? ""), failed.ok ? "answered ok" : failed.error.slice(0, 80));
}

/* -------------------------------------------------------------------- B */
console.log("B  the pay button stamps every ticked row");
{
  const N = 400;
  const fresh = () => {
    tables.eng_tech_pay_ledger = [];
    for (let i = 0; i < N; i += 1) tables.eng_tech_pay_ledger.push({ id: uuid("l", i), status: "owed", approved_at: null });
    tables.eng_audit_events = [];
  };
  fresh();
  const ids = tables.eng_tech_pay_ledger.map((r) => r.id);
  startRun();
  const res = await setLedgerStatus(admin, ids, "approved");
  check(`all ${N} ticked rows are approved`, res.ok === true && res.count === N && tables.eng_tech_pay_ledger.every((r) => r.status === "approved"), res.ok ? `count ${res.count}` : res.error);
  check(`no in() longer than ${IN_FILTER_CHUNK}, and none refused`, longestIn <= IN_FILTER_CHUNK && refusedForLength === 0, `longest ${longestIn}, refused ${refusedForLength}`);
  const audits = tables.eng_audit_events.filter((a) => a.action === "ledger.update");
  check("one audit records all of them", audits.length === 1 && /Marked 400 pay entries approved$/.test(audits[0]?.summary ?? ""), audits[0]?.summary ?? "none");

  fresh();
  startRun();
  failPatchOn = { table: "eng_tech_pay_ledger", nth: 2 };
  const partial = await setLedgerStatus(admin, ids, "approved");
  failPatchOn = null;
  const approved = tables.eng_tech_pay_ledger.filter((r) => r.status === "approved").length;
  check("a later piece that fails is a refusal, never ok", partial.ok === false, partial.ok ? `ok with count ${partial.count}` : "");
  check("and says how many went through", !partial.ok && partial.error.startsWith(`${approved} of ${N} pay entries were marked approved`), !partial.ok ? partial.error.slice(0, 90) : "");
  check("which is the first piece, and the database agrees", approved === IN_FILTER_CHUNK, `${approved} stamped`);
  const partialAudits = tables.eng_audit_events.filter((a) => a.action === "ledger.update");
  check("the audit records exactly those, and says the rest were not", partialAudits.length === 1 && (partialAudits[0]?.summary ?? "").startsWith(`Marked ${IN_FILTER_CHUNK} pay entries approved of ${N} selected`), partialAudits[0]?.summary ?? "none");

  fresh();
  startRun();
  failPatchOn = { table: "eng_tech_pay_ledger", nth: 1 };
  const none = await setLedgerStatus(admin, ids, "approved");
  failPatchOn = null;
  check("a first piece that fails stamps nothing and audits nothing", none.ok === false && tables.eng_tech_pay_ledger.every((r) => r.status === "owed") && tables.eng_audit_events.length === 0);
}

/* -------------------------------------------------------------------- C */
console.log("C  the day pack reads every visit time");
{
  tables.eng_files = [];
  tables.eng_contact_log = [];
  for (let i = 0; i < 200; i += 1) {
    tables.eng_files.push({ id: uuid("f", i), assigned_tech_id: tech.id, status: "dispatched" });
    /* Six visit times per file, all in 2099, so no file belongs in today's pack. File-major order puts files 167 to 199 past row 1,000. */
    for (let k = 0; k < 6; k += 1) {
      tables.eng_contact_log.push({ id: uuid("v", i * 6 + k), file_id: uuid("f", i), outcome: "visit_time_set", visit_at: `2099-0${1 + (k % 9)}-15T15:00:00Z`, created_at: new Date(Date.UTC(2026, 11, 1, 0, i, k)).toISOString() });
    }
  }
  startRun();
  let res;
  try {
    res = await dayPackFor(tech);
  } catch (e) {
    res = { ok: false, error: `threw: ${e.message}` };
  }
  check("the pack answers", res.ok === true, res.ok ? "" : res.error.slice(0, 100));
  check("every file's visit time is read, so no file far in the future is packed as having no visit", res.ok === true && res.pack.jobs.length === 0, res.ok ? `${res.pack.jobs.length} packed` : "");
  check(`no in() longer than ${IN_FILTER_CHUNK}`, longestIn <= IN_FILTER_CHUNK, `longest ${longestIn}`);

  failing.add("eng_contact_log");
  const failed = await dayPackFor(tech);
  failing.delete("eng_contact_log");
  check("a failed read of the visit times refuses the pack", failed.ok === false && /visit times could not be read/.test(failed.error ?? ""));
}

/* -------------------------------------------------------------------- D */
console.log("D  the sales list and bulk assignment stay under the chunk");
{
  tables.eng_prospects = [];
  for (let i = 0; i < 400; i += 1) tables.eng_prospects.push({ id: uuid("q", i), created_at: new Date(Date.UTC(2026, 10, 1, 0, i)).toISOString(), company: `Company ${i}`, owner_id: null, county: "Bexar", tags: [], stage: "new", owner: null });
  tables.eng_prospect_sources = tables.eng_prospects.map((p, i) => ({ id: uuid("s", i), prospect_id: p.id, source: "manual" }));
  tables.eng_contact_log = [];
  tables.eng_audit_events = [];

  startRun();
  const list = await companiesFor(admin);
  check("the sales list answers with all 400", list.ok === true && list.rows.length === 400, list.ok ? `${list.rows.length}` : list.error);
  check(`and sent no in() longer than ${IN_FILTER_CHUNK}`, longestIn <= IN_FILTER_CHUNK, `longest ${longestIn}`);

  startRun();
  const assigned = await bulkAssign(admin, { ids: tables.eng_prospects.map((p) => p.id), ownerId: null });
  check("bulk assignment of 400 answers", assigned.ok === true, assigned.ok ? assigned.said : assigned.error);
  check(`and sent no in() longer than ${IN_FILTER_CHUNK}`, longestIn <= IN_FILTER_CHUNK, `longest ${longestIn}`);
}

console.log("");
if (failures) {
  console.log(`FAIL: ${failures} check(s).`);
  process.exitCode = 1;
} else {
  console.log("PASS: a long selection is read whole and stamped whole, in chunks no larger than IN_FILTER_CHUNK.");
}

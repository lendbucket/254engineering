/**
 * A SECOND FIRM REACHES NONE OF 254'S ROWS, BY ANY ROUTE. SealNorth phase 1.
 *
 *     node scripts/proofs/a-second-firm-reaches-none-of-254s-rows.mjs            the chain as it is
 *     node scripts/proofs/a-second-firm-reaches-none-of-254s-rows.mjs --staged   plus supabase/staged/sealnorth
 *
 * Robert, 2026-11-29: "write the proof that it reaches none of 254's rows by
 * any route. Run that proof red against today's tree and post the red." Phase
 * 1's finish line in docs/sealnorth/scope.md section 8 is this proof passing.
 *
 * RED TODAY BY DESIGN. Today every request runs as service_role, which
 * bypasses row level security, and no table carries a firm. So a request made
 * for any firm reaches every row of 254's. The proof says how, route by route,
 * with a count for each, and goes green only when phase 1 is built.
 *
 * THE FIXTURE is scripts/lib/second-firm-fixture.mjs: one row of 254's in
 * every table of the replayed chain, then (with --staged) the staged phase 1
 * files applied over those rows, then a second firm and one row of its own in
 * every firm table. A row is the second firm's only if the fixture wrote it
 * for the second firm; every other row in a firm table is 254's, because 254 is
 * the only firm there is. So "reaches none of 254's rows" is asked as "sees,
 * changes or names nothing but its own".
 *
 * THE ROUTES, each a check, each counted over every table it applies to:
 *   A. the application's client: is there a firm path at all, or only the bypass
 *      one, and is every caller admin-callers.mjs marks for the firm path on it
 *   B. the role a firm's request runs as: can it bypass row level security
 *   C. the firm column: on every firm table, not null where the scope says so
 *   D. read: does the second firm see any row that is not its own
 *   E. and does it see its own (without this, D passes over a role that sees nothing)
 *   F. update and G. delete of 254's row
 *   H. writing its own row into 254's firm (the policy's with check)
 *   I. moving a row between firms (the immutability trigger)
 *   J. naming 254's parent from its own child (the composite foreign keys)
 *   K. a unique key that leaves the firm out, which tells it 254's row exists
 *   L. a SECURITY DEFINER function it may execute, which runs past every policy,
 *      apart from the one Robert permitted by name (answer 4 of 2026-11-30)
 *   M. a view it may read, which runs as its owner
 *   N. the platform tables: it holds no privilege on any of them
 * Storage objects are outside a database replay, and the proof says so in a
 * COULD NOT TELL line rather than counting them as passed.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const fx = await import("../lib/second-firm-fixture.mjs");
const { classify, FIRM_ONE_ID, FIRM_TWO_ID, SEALNORTH_OWN, PLATFORM_UNIQUE, PERMITTED_DEFINER, PINNED } = await import("../sealnorth/tenancy-classes.mjs");

const STAGED = process.argv.includes("--staged");
let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};
const cannotTell = (name, note) => console.log(`  COULD NOT TELL: ${name} (${note})`);
const list = (xs, n = 400) => {
  const s = xs.join(", ");
  return s.length > n ? `${s.slice(0, n)}, ...` : s;
};
const msg = (err) => String(err?.message ?? err).split("\n")[0];

console.log(`a second firm reaches none of 254's rows: ${STAGED ? "the chain plus the staged phase 1 files" : "the chain as it is on this tree"}`);

// ---------------------------------------------------------------- the fixture
const { db, files } = await fx.replayChain();
const chainTables = await fx.baseTables(db);
const cls = classify(chainTables);
check("the declaration of firm, nullable and platform tables agrees with the chain", cls.refusals.length === 0, cls.refusals.join("; ") || `${files.length} migrations, ${chainTables.length} tables: firm ${cls.firm.length}, nullable ${cls.nullable.length}, platform ${cls.platform.length}`);

const firmTables = [...cls.firm, ...cls.nullable].sort();
const seed254 = await fx.seedFirm(db, chainTables, null);
const seed254Bad = [...seed254].filter(([, v]) => !v.ok).map(([t, v]) => `${t}: ${v.reason}`);
check("the fixture writes a row of 254's into every table", seed254Bad.length === 0, seed254Bad.length ? list(seed254Bad) : `${seed254.size} of ${chainTables.length}`);

let stagedFiles = [];
if (STAGED) {
  try {
    stagedFiles = await fx.applyStaged(db);
    check("every staged file applies over 254's rows, in order", stagedFiles.length > 0, `${stagedFiles.length} files: ${stagedFiles.join(", ")}`);
  } catch (err) {
    check("every staged file applies over 254's rows, in order", false, msg(err));
  }
}
const firmTwoRow = await fx.createFirmTwo(db, FIRM_TWO_ID);
const allTables = await fx.baseTables(db);
const ownTables = allTables.filter((t) => t in SEALNORTH_OWN);

const seed2 = await fx.seedFirm(db, firmTables, FIRM_TWO_ID, seed254);
const seed2Bad = [...seed2].filter(([, v]) => !v.ok).map(([t, v]) => `${t}: ${v.reason}`);
check("the fixture writes a row of the second firm's into every firm table", seed2Bad.length === 0, seed2Bad.length ? list(seed2Bad) : `${seed2.size} of ${firmTables.length}`);
const dangling = [...seed254.dangling.map((d) => `254 ${d}`), ...seed2.dangling.map((d) => `two ${d}`)];
console.log(`  (every reference in the fixture names its own firm's parent row${dangling.length ? `, except ${dangling.length} inside a cycle or to an unseeded parent: ${list(dangling)}` : ", with none left dangling"})`);
const ownKey = new Map([...seed2].filter(([, v]) => v.ok).map(([t, v]) => [t, v.key]));
if (firmTwoRow) ownKey.set("sn_firms", JSON.stringify([FIRM_TWO_ID]));

// The role a request for the second firm runs as, and its claim.
const roles = (await db.query(`select rolname, rolbypassrls, rolsuper from pg_roles where rolname in ('eng_firm', 'service_role')`)).rows;
const firmRole = roles.find((r) => r.rolname === "eng_firm");
const subject = firmRole ? "eng_firm" : "service_role";
const claims = JSON.stringify({ role: subject, firm_id: FIRM_TWO_ID });
console.log(`  (a request for the second firm runs as ${subject}${firmRole ? "" : ", the role every request in src runs as today, because no firm role exists"})`);

async function asSubject(fn, { replica = false } = {}) {
  if (replica) await db.exec("set session_replication_role = replica");
  await db.exec(`set role ${subject}`);
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [claims]);
  try {
    return await fn();
  } finally {
    // Inside a transaction that has already failed these refuse; the caller's
    // rollback then reverts all three, because SET is transactional.
    await db.exec("reset role").catch(() => {});
    await db.query(`select set_config('request.jwt.claims', '', false)`).catch(() => {});
    if (replica) await db.exec("set session_replication_role = origin").catch(() => {});
  }
}

function whereKey(table, row, cols) {
  if (cols) {
    return {
      sql: cols.map((c, i) => `(to_jsonb(t) -> ${fx.lit(c)}) = $${i + 1}::jsonb`).join(" and "),
      params: cols.map((c) => JSON.stringify(row[c])),
    };
  }
  return { sql: `(to_jsonb(t) - 'firm_id') = ($1::jsonb - 'firm_id')`, params: [JSON.stringify(row)] };
}

/*
 * The fixture's rows carry placeholder values, so an UPDATE of one re-checks
 * the table's check constraints against them and fails for a reason that has
 * nothing to do with firms. Inside the caller's transaction, which is always
 * rolled back, the checks are set aside first. None names firm_id (the fixture
 * refuses one that does), so no isolation control is among them.
 */
async function setChecksAside(table) {
  const r = await db.query(
    `select con.conname from pg_constraint con join pg_class c on c.oid = con.conrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = $1 and con.contype = 'c'`, [table]);
  for (const k of r.rows) await db.exec(`alter table public.${fx.q(table)} drop constraint ${fx.q(k.conname)}`);
}

async function settableColumn(table) {
  const r = await db.query(
    `select a.attname from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = $1 and a.attnum > 0 and not a.attisdropped and a.attgenerated = '' and a.attidentity = ''
      order by a.attnum limit 1`, [table]);
  return r.rows[0]?.attname ?? null;
}

// ---------------------------------------------------------------- A. the application's client
{
  const supa = readFileSync("src/lib/supabase.ts", "utf8");
  const firmClient = /export\s+(async\s+)?function\s+supabaseForFirm\s*\(/.test(supa) || /export\s+const\s+supabaseForFirm\s*=/.test(supa);
  const callers = [];
  const walk = (d) => {
    for (const e of readdirSync(d)) {
      const p = join(d, e);
      if (statSync(p).isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(e) && readFileSync(p, "utf8").includes("supabaseAdmin(")) callers.push(p);
    }
  };
  walk("src");
  check("A. the application has a firm path: src/lib/supabase.ts exports supabaseForFirm", firmClient,
    firmClient ? "present" : `absent, so every request for any firm runs through supabaseAdmin(), which ${callers.length} files under src call`);

  /*
   * An export nothing calls is a draft, and on 2026-11-30 the draft landed:
   * the line above went green while every request still ran as the service
   * role. So the second half asks what the build has to make true. Every file
   * scripts/sealnorth/admin-callers.mjs marks for the firm path calls
   * supabaseForFirm, and calls supabaseAdmin() only where it holds a
   * function declared to take the platform path.
   */
  const { CALLERS } = await import("../sealnorth/admin-callers.mjs");
  const firmFiles = Object.entries(CALLERS).filter(([, e]) => e.path === "firm");
  const notMoved = firmFiles.filter(([p, e]) => {
    const s = readFileSync(p, "utf8");
    return !s.includes("supabaseForFirm(") || (s.includes("supabaseAdmin(") && !e.otherPath);
  });
  check("A. and every firm path caller declared in admin-callers.mjs is on it", firmFiles.length > 0 && notMoved.length === 0,
    `${firmFiles.length - notMoved.length} of ${firmFiles.length} on the firm path${notMoved.length ? `; still on supabaseAdmin(): ${list(notMoved.map(([p]) => p.replace(/^src\//, "")), 200)}` : ""}`);
}

// ---------------------------------------------------------------- B. the role
check("B. a request for a firm runs as a role that cannot bypass row level security",
  Boolean(firmRole) && !firmRole.rolbypassrls && !firmRole.rolsuper,
  firmRole ? `eng_firm: bypassrls ${firmRole.rolbypassrls}, superuser ${firmRole.rolsuper}` : "no firm role exists; service_role carries BYPASSRLS");

// ---------------------------------------------------------------- C. the firm column
{
  const missing = [];
  for (const t of firmTables) {
    const r = await db.query(
      `select c.is_nullable, exists (
          select 1 from pg_constraint f join pg_class ch on ch.oid = f.conrelid join pg_class pa on pa.oid = f.confrelid
           where f.contype = 'f' and ch.relname = $1 and pa.relname = 'sn_firms'
             and (select array_agg(a.attname) from unnest(f.conkey) k(n) join pg_attribute a on a.attrelid = f.conrelid and a.attnum = k.n) = array['firm_id']::name[]
        ) as refs
         from information_schema.columns c where c.table_schema = 'public' and c.table_name = $1 and c.column_name = 'firm_id'`, [t]);
    const col = r.rows[0];
    const wantNull = cls.nullable.includes(t);
    if (!col || !col.refs || (col.is_nullable === "YES") !== wantNull) missing.push(t);
  }
  check("C. every firm table carries firm_id referencing sn_firms, not null except the nullable seven", missing.length === 0,
    missing.length ? `${missing.length} of ${firmTables.length} do not: ${list(missing)}` : `${firmTables.length} of ${firmTables.length}`);

  if (STAGED) {
    const notOne = [];
    for (const t of firmTables) {
      if (!(await fx.hasColumn(db, t, "firm_id"))) continue;
      const own = ownKey.get(t);
      const rows = (await db.query(`select to_jsonb(t) as r from public.${fx.q(t)} t`)).rows;
      const cols = seed2.get(t)?.cols ?? null;
      const bad = rows.filter((x) => fx.keyOf(x.r, cols) !== own && x.r.firm_id !== FIRM_ONE_ID);
      if (bad.length) notOne.push(`${t} (${bad.length})`);
    }
    check("C. and the backfill made every existing row 254's, append only tables included", notOne.length === 0,
      notOne.length ? list(notOne) : "every row not written for the second firm reads firm one");
  }
}

// ---------------------------------------------------------------- D and E. read
{
  const leaks = [];
  const blind = [];
  let leakedRows = 0;
  for (const t of [...firmTables, ...ownTables]) {
    const cols = t === "sn_firms" ? ["id"] : (seed2.get(t)?.cols ?? null);
    const own = ownKey.get(t);
    let rows = [];
    try {
      rows = await asSubject(async () => (await db.query(`select to_jsonb(t) as r from public.${fx.q(t)} t`)).rows);
    } catch {
      rows = [];
    }
    const theirs = rows.filter((x) => fx.keyOf(x.r, cols) !== own);
    if (theirs.length) { leaks.push(`${t} (${theirs.length})`); leakedRows += theirs.length; }
    if (!rows.some((x) => fx.keyOf(x.r, cols) === own)) blind.push(t);
  }
  const n = firmTables.length + ownTables.length;
  check("D. the second firm reads no row of 254's in any firm table", leaks.length === 0,
    leaks.length ? `it reads ${leakedRows} of 254's rows in ${leaks.length} of ${n} tables: ${list(leaks)}` : `${n} tables read, none of 254's rows seen`);
  check("E. and it reads its own row in every firm table", blind.length === 0,
    blind.length ? `it cannot see its own row in ${blind.length} of ${n}: ${list(blind)}` : `${n} of ${n}`);
}

// ---------------------------------------------------------------- F and G. update and delete 254's row
{
  const updated = [];
  const deleted = [];
  for (const t of firmTables) {
    const s = seed254.get(t);
    if (!s?.ok) continue;
    const col = await settableColumn(t);
    const w = whereKey(t, s.row, s.cols);
    try {
      await db.exec("begin");
      await setChecksAside(t);
      const r = await asSubject(() => db.query(`update public.${fx.q(t)} t set ${fx.q(col)} = t.${fx.q(col)} where ${w.sql} returning 1`, w.params), { replica: true });
      if (r.rows.length) updated.push(t);
    } catch (err) {
      if (!/permission denied|row-level security/.test(msg(err))) updated.push(`${t} [${msg(err).slice(0, 60)}]`);
    } finally {
      await db.exec("rollback");
    }
    try {
      await db.exec("begin");
      const r = await asSubject(() => db.query(`delete from public.${fx.q(t)} t where ${w.sql} returning 1`, w.params), { replica: true });
      if (r.rows.length) deleted.push(t);
    } catch (err) {
      if (!/permission denied|row-level security/.test(msg(err))) deleted.push(`${t} [${msg(err).slice(0, 60)}]`);
    } finally {
      await db.exec("rollback");
    }
  }
  check("F. the second firm updates no row of 254's", updated.length === 0,
    updated.length ? `it updates 254's row in ${updated.length} of ${firmTables.length} tables: ${list(updated)}` : `${firmTables.length} tables tried`);
  check("G. and deletes none", deleted.length === 0,
    deleted.length ? `it deletes 254's row in ${deleted.length} of ${firmTables.length} tables: ${list(deleted)}` : `${firmTables.length} tables tried`);
}

// ---------------------------------------------------------------- H. a write into 254's firm
{
  const through = [];
  const noColumn = [];
  for (const t of firmTables) {
    const s = seed2.get(t);
    if (!s?.ok) continue;
    if (!(await fx.hasColumn(db, t, "firm_id"))) { noColumn.push(t); continue; }
    const w = whereKey(t, s.row, s.cols);
    try {
      await db.exec("begin");
      await setChecksAside(t);
      const r = await asSubject(() => db.query(`update public.${fx.q(t)} t set firm_id = ${fx.lit(FIRM_ONE_ID)}::uuid where ${w.sql} returning 1`, w.params), { replica: true });
      if (r.rows.length) through.push(t);
    } catch (err) {
      if (!/row-level security|permission denied/.test(msg(err))) through.push(`${t} [${msg(err).slice(0, 60)}]`);
    } finally {
      await db.exec("rollback");
    }
  }
  check("H. the second firm cannot write a row into 254's firm (the policy's with check)", through.length === 0 && noColumn.length === 0,
    [through.length ? `written in ${through.length}: ${list(through)}` : "", noColumn.length ? `${noColumn.length} of ${firmTables.length} tables have no firm to check` : ""].filter(Boolean).join("; ") || `${firmTables.length} tables tried`);
}

// ---------------------------------------------------------------- I. a row moved between firms
{
  const moved = [];
  for (const t of firmTables) {
    const s = seed2.get(t);
    if (!s?.ok) continue;
    if (!(await fx.hasColumn(db, t, "firm_id"))) { moved.push(`${t} (no firm column)`); continue; }
    const hasFixed = (await db.query(`select 1 from pg_trigger g join pg_class c on c.oid = g.tgrelid where c.relname = $1 and g.tgname = 'sn_firm_id_fixed'`, [t])).rows.length > 0;
    const w = whereKey(t, s.row, s.cols);
    try {
      await db.exec("begin");
      await setChecksAside(t);
      await db.exec(`alter table public.${fx.q(t)} disable trigger user`);
      if (hasFixed) await db.exec(`alter table public.${fx.q(t)} enable trigger sn_firm_id_fixed`);
      const r = await db.query(`update public.${fx.q(t)} t set firm_id = ${fx.lit(FIRM_ONE_ID)}::uuid where ${w.sql} returning 1`, w.params);
      if (r.rows.length) moved.push(t);
    } catch (err) {
      if (!/firm_id is fixed/.test(msg(err))) moved.push(`${t} [${msg(err).slice(0, 60)}]`);
    } finally {
      await db.exec("rollback");
    }
  }
  check("I. no row moves between firms, even for the platform (the immutability trigger)", moved.length === 0,
    moved.length ? `${moved.length} of ${firmTables.length}: ${list(moved)}` : `${firmTables.length} tables tried`);
}

// ---------------------------------------------------------------- J. a child naming 254's parent
{
  const inFirm = new Set(firmTables);
  const edges = (await fx.foreignKeys(db)).filter((e) => inFirm.has(e.child) && inFirm.has(e.parent) && !e.cols.includes("firm_id"));
  const through = [];
  const untested = [];
  for (const e of edges) {
    const child = seed2.get(e.child);
    const parent = seed254.get(e.parent);
    if (!child?.ok || !parent?.ok) { untested.push(`${e.child}.${e.cols.join(",")}: no row`); continue; }
    const parentRow = (await db.query(`select to_jsonb(t) as r from public.${fx.q(e.parent)} t where ${whereKey(e.parent, parent.row, parent.cols).sql}`, whereKey(e.parent, parent.row, parent.cols).params)).rows[0]?.r;
    const vals = e.refcols.map((c) => parentRow?.[c]);
    if (!parentRow || vals.some((v) => v === null || v === undefined)) { untested.push(`${e.child}.${e.cols.join(",")}: the parent's key is null`); continue; }
    const firmKeys = (await db.query(
      `select f.conname from pg_constraint f join pg_class ch on ch.oid = f.conrelid
        where f.contype = 'f' and ch.relname = $1
          and 'firm_id' = any (select a.attname from unnest(f.conkey) k(n) join pg_attribute a on a.attrelid = f.conrelid and a.attnum = k.n)`, [e.child])).rows.map((r) => r.conname);
    const w = whereKey(e.child, child.row, child.cols);
    const set = e.cols.map((c, i) => `${fx.q(c)} = (${fx.lit(JSON.stringify(vals[i]))}::jsonb #>> '{}')::${"%TYPE%"}`);
    const types = (await db.query(
      `select a.attname, format_type(a.atttypid, a.atttypmod) as type from pg_attribute a join pg_class c on c.oid = a.attrelid
        where c.relname = $1 and a.attname = any($2)`, [e.child, e.cols])).rows;
    const typed = set.map((s, i) => s.replace("%TYPE%", types.find((x) => x.attname === e.cols[i]).type));
    try {
      await db.exec("begin");
      await setChecksAside(e.child);
      await db.exec(`alter table public.${fx.q(e.child)} disable trigger user`);
      const r = await db.query(`update public.${fx.q(e.child)} t set ${typed.join(", ")} where ${w.sql} returning 1`, w.params);
      if (r.rows.length) through.push(`${e.child}.${e.cols.join(",")}`);
    } catch (err) {
      const m = msg(err);
      if (!(/foreign key/.test(m) && firmKeys.some((k) => m.includes(k)))) untested.push(`${e.child}.${e.cols.join(",")}: ${m.slice(0, 70)}`);
    } finally {
      await db.exec("rollback");
    }
  }
  check("J. no child row of the second firm's can name a parent row of 254's (composite foreign keys)", through.length === 0 && untested.length === 0,
    `${edges.length} foreign keys between firm tables: ${through.length} let it through${through.length ? ` (${list(through, 300)})` : ""}, ${untested.length} could not be tried${untested.length ? ` (${list(untested, 300)})` : ""}`);
}

// ---------------------------------------------------------------- K. a unique key that leaves the firm out
{
  /*
   * Robert's answer 1 of 2026-11-29: eng_profiles(id) stays unique across the
   * platform, because one sign-in is one person in one firm. Exempted by name
   * from PLATFORM_UNIQUE, never by pattern, and counted. The exemption is
   * itself checked: every name in it must still match a key this scan finds,
   * so a renamed or dropped key cannot leave an exemption that excuses
   * whatever later takes its name, and the count is pinned.
   */
  const found = await fx.firmlessUniqueKeys(db, firmTables);
  const exempted = found.filter((k) => fx.uniqueKeyName(k) in PLATFORM_UNIQUE);
  const keys = found.filter((k) => !(fx.uniqueKeyName(k) in PLATFORM_UNIQUE));
  const unmatched = Object.keys(PLATFORM_UNIQUE).filter((n) => !exempted.some((k) => fx.uniqueKeyName(k) === n));
  check("K. no unique key on a firm table leaves the firm out, so no write can learn that 254's row exists", keys.length === 0,
    `${keys.length ? `${keys.length} keys on ${new Set(keys.map((k) => k.tbl)).size} tables: ${list(keys.map(fx.uniqueKeyName))}` : "none"}; ${exempted.length} kept platform wide by name: ${exempted.map(fx.uniqueKeyName).join(", ") || "none"}`);
  check("K. and every platform wide exemption names a key that exists, exactly as many as are pinned",
    unmatched.length === 0 && exempted.length === PINNED.platformUnique && Object.keys(PLATFORM_UNIQUE).length === PINNED.platformUnique,
    `${exempted.length} matched of ${Object.keys(PLATFORM_UNIQUE).length} named, pinned ${PINNED.platformUnique}${unmatched.length ? `; matching no key: ${unmatched.join(", ")}` : ""}`);
}

// ---------------------------------------------------------------- L. definer functions
{
  /*
   * Robert's answer 4 of 2026-11-30: sn_object_firm(text) is exempted by name
   * from PERMITTED_DEFINER, counted and pinned at one, the way K exempts
   * eng_profiles(id). The exemption is held to what it was granted for: the
   * entry must match a function the replay holds, the function must return a
   * uuid, and its body may name no table but sn_firms. Without that last
   * clause a body rewritten to read any table would pass under the old name.
   */
  const r = await db.query(`
    select p.oid::regprocedure::text as sig, p.prorettype::regtype::text as returns, p.prosrc as body
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public' and p.prosecdef and has_function_privilege($1, p.oid, 'execute') order by 1`, [subject]);
  const exempted = r.rows.filter((x) => x.sig in PERMITTED_DEFINER);
  const rest = r.rows.filter((x) => !(x.sig in PERMITTED_DEFINER));
  check("L. the role a firm's request runs as may execute no SECURITY DEFINER function", rest.length === 0,
    `${rest.length ? `${subject} may execute ${rest.length}: ${list(rest.map((x) => x.sig), 300)}` : "none"}; ${exempted.length} permitted by name: ${exempted.map((x) => x.sig).join(", ") || "none"}`);
  const phase1 = (await db.query(`select to_regclass('public.sn_firms') is not null as has`)).rows[0].has;
  const named = Object.keys(PERMITTED_DEFINER);
  if (!phase1) {
    cannotTell("L. and every permitted definer function exists, does only what it was permitted for, and is pinned",
      `this replay holds no sn_firms, so staged 09 that creates the ${named.length} named is not applied; ${named.length} named, pinned ${PINNED.permittedDefiner}`);
  } else {
    const all = (await db.query(`
      select p.oid::regprocedure::text as sig, p.prorettype::regtype::text as returns, p.prosrc as body
        from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.prosecdef`)).rows;
    const faults = [];
    for (const name of named) {
      const fn = all.find((x) => x.sig === name);
      if (!fn) { faults.push(`${name} matches no definer function`); continue; }
      if (fn.returns !== "uuid") faults.push(`${name} returns ${fn.returns}, not uuid`);
      const tables = [...new Set([...fn.body.matchAll(/public\.([a-z_][a-z0-9_]*)\b(?!\s*\()/g)].map((m) => m[1]))];
      const others = tables.filter((t) => t !== "sn_firms");
      if (!tables.includes("sn_firms")) faults.push(`${name} names no sn_firms`);
      if (others.length) faults.push(`${name} names ${others.join(", ")}`);
    }
    check("L. and every permitted definer function exists, does only what it was permitted for, and is pinned",
      faults.length === 0 && named.length === PINNED.permittedDefiner,
      `${named.length} named, pinned ${PINNED.permittedDefiner}${faults.length ? `; ${faults.join("; ")}` : ""}`);
  }
}

// ---------------------------------------------------------------- M. views
{
  const r = await db.query(`
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('v', 'm') and has_table_privilege($1, c.oid, 'select')
       and not coalesce('security_invoker=true' = any (c.reloptions), false) order by 1`, [subject]);
  check("M. it may read no view that runs as its owner", r.rows.length === 0, r.rows.length ? list(r.rows.map((x) => x.relname)) : "none");
}

// ---------------------------------------------------------------- N. the platform tables
{
  const held = [];
  for (const t of cls.platform) {
    const r = await db.query(`select has_table_privilege($1, $2, 'select, insert, update, delete') as any`, [subject, `public.${t}`]);
    if (r.rows[0].any) held.push(t);
  }
  check("N. it holds no privilege on any platform table", held.length === 0,
    held.length ? `${subject} holds privileges on ${held.length} of ${cls.platform.length}: ${list(held)}` : `${cls.platform.length} of ${cls.platform.length} closed`);
}

cannotTell("storage objects (seal images, uploads, letters) are firm scoped", "the policy's logic is proved against the replay's storage stub by a-firm-reads-only-its-own-storage-objects.mjs; the Storage API itself is the development half in supabase/staged/sealnorth/STORAGE.md");

await db.close();
console.log("");
if (wrong) {
  console.log(`FAIL: ${wrong} check${wrong === 1 ? "" : "s"} wrong. The second firm can reach 254's rows.`);
  process.exit(1);
}
console.log("PASS: a second firm reaches none of 254's rows by any route this replay can try.");

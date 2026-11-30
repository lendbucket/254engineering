/**
 * THE SECOND FIRM, IN THE HARNESS. SealNorth phase 1 prep.
 *
 * Robert, 2026-11-29: "Build the second fixture firm in the harness and write
 * the proof that it reaches none of 254's rows by any route." This module is
 * the fixture. The proof is scripts/proofs/a-second-firm-reaches-none-of-254s-
 * rows.mjs. Nothing here touches any database but an in process PGlite replay,
 * which is thrown away when the process exits.
 *
 * WHAT IT BUILDS. The chain replayed from supabase/migrations, optionally the
 * staged phase 1 files on top (supabase/staged/sealnorth, in name order), and
 * then rows: one row of 254's in every table, written BEFORE the staged files
 * when they are applied, so the backfill meets real rows on append only
 * tables, and one row of the second firm's in every table, written after.
 *
 * HOW A ROW IS MADE WITHOUT KNOWING THE TABLE. Every NOT NULL column with no
 * default gets a value of its type, read from the catalog. Triggers and
 * foreign keys are off for the write (session_replication_role = replica), so
 * the row needs no parents. Check constraints cannot be switched off, so each
 * table's checks are set aside for its insert and put back NOT VALID straight
 * after, which restores the schema's shape. None of this weakens the subject:
 * isolation rests on roles, policies, the firm column, its trigger and the
 * composite keys, and the fixture refuses to set aside a check that names
 * firm_id. A table it still cannot write a row into is reported by name,
 * never skipped quietly.
 *
 * SUPABASE'S service_role CARRIES BYPASSRLS. The shared stubs in
 * replay-stubs.mjs create it without, which no proof needed until this one,
 * because today it is the role every request in src runs as. The fixture sets
 * the attribute here rather than in the shared stubs, so no other replay moves.
 */
import { readdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { readSource } from "./read-source.mjs";
import { SUPABASE_REPLAY_STUBS } from "./replay-stubs.mjs";

export const MIGRATIONS_DIR = "supabase/migrations";
export const STAGED_DIR = "supabase/staged/sealnorth";

export function sqlFiles(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith(".sql")).sort();
}

export async function replayChain() {
  const db = new PGlite();
  await db.exec(SUPABASE_REPLAY_STUBS);
  await db.exec(`alter role service_role bypassrls;`);
  const files = sqlFiles(MIGRATIONS_DIR);
  for (const f of files) await db.exec(readSource(join(MIGRATIONS_DIR, f)));
  return { db, files };
}

/** Applies the staged files in name order; `from` and `through` bound them by their two digit number. */
export async function applyStaged(db, { from = "00", through = "99" } = {}) {
  const files = sqlFiles(STAGED_DIR).filter((f) => f.slice(0, 2) >= from && f.slice(0, 2) <= through);
  for (const f of files) {
    try {
      await db.exec(readSource(join(STAGED_DIR, f)));
    } catch (err) {
      // A file that opens its own transaction (08) leaves it aborted on failure, which would turn
      // every later statement red for a reason that is not about the subject. Close it first.
      await db.exec("rollback").catch(() => {});
      throw new Error(`${f} failed: ${String(err?.message ?? err).split("\n")[0]}`);
    }
  }
  return files;
}

export const q = (name) => `"${name.replace(/"/g, '""')}"`;
export const lit = (v) => `'${String(v).replace(/'/g, "''")}'`;

export async function baseTables(db) {
  const r = await db.query(`
    select c.relname as name from pg_class c join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public' and c.relkind in ('r', 'p') order by c.relname`);
  return r.rows.map((x) => x.name);
}

export async function hasColumn(db, table, column) {
  const r = await db.query(
    `select 1 from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = $1 and a.attname = $2 and a.attnum > 0 and not a.attisdropped`,
    [table, column],
  );
  return r.rows.length > 0;
}

/** The columns that identify a row: the primary key, else a unique constraint, else none (whole row). */
export async function keyColumns(db, table) {
  const r = await db.query(
    `select con.contype, array_agg(a.attname order by k.ord) as cols
       from pg_constraint con
       join pg_class c on c.oid = con.conrelid join pg_namespace n on n.oid = c.relnamespace
       cross join lateral unnest(con.conkey) with ordinality as k(attnum, ord)
       join pg_attribute a on a.attrelid = c.oid and a.attnum = k.attnum
      where n.nspname = 'public' and c.relname = $1 and con.contype in ('p', 'u')
      group by con.oid, con.contype order by con.contype, con.oid`,
    [table],
  );
  const pk = r.rows.find((x) => x.contype === "p") ?? r.rows[0];
  return pk ? pk.cols : null;
}

export function keyOf(row, cols) {
  if (!cols) return JSON.stringify(row);
  return JSON.stringify(cols.map((c) => row[c]));
}

let counter = 0;

async function valueFor(db, col) {
  counter += 1;
  const n = counter;
  const hex = n.toString(16).padStart(8, "0");
  let typ = { oid: col.typid, typtype: col.typtype, category: col.category, name: col.typname };
  // A domain is written as its base type, then cast to the domain.
  for (let i = 0; i < 5 && typ.typtype === "d"; i += 1) {
    const b = await db.query(
      `select b.oid::int as oid, b.typtype, b.typcategory as category, b.typname as name
         from pg_type t join pg_type b on b.oid = t.typbasetype where t.oid = $1`,
      [typ.oid],
    );
    typ = b.rows[0];
  }
  const cast = `::${col.type}`;
  if (typ.typtype === "e") {
    const e = await db.query(`select enumlabel from pg_enum where enumtypid = $1 order by enumsortorder limit 1`, [typ.oid]);
    return `${lit(e.rows[0].enumlabel)}${cast}`;
  }
  if (typ.category === "A") return `'{}'${cast}`;
  switch (typ.name) {
    case "uuid": return `gen_random_uuid()${cast}`;
    case "bool": return `false${cast}`;
    case "date": return `current_date${cast}`;
    case "timestamptz": case "timestamp": return `now()${cast}`;
    case "time": case "timetz": return `'12:00'${cast}`;
    case "interval": return `'1 day'${cast}`;
    case "json": case "jsonb": return `'{}'${cast}`;
    case "bytea": return `decode('00', 'hex')${cast}`;
    case "inet": case "cidr": return `'127.0.0.1'${cast}`;
    default: break;
  }
  if (typ.category === "N") return `${n}${cast}`;
  if (typ.category === "S") return `${lit(`p${hex}`)}${cast}`;
  return `null${cast}`;
}

async function columnsOf(db, table) {
  const r = await db.query(
    `select a.attname as name, a.attnotnull as notnull, a.atthasdef as hasdef, a.attgenerated as gen,
            a.attidentity as ident, format_type(a.atttypid, a.atttypmod) as type, t.oid::int as typid,
            t.typtype, t.typcategory as category, t.typname
       from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
       join pg_type t on t.oid = a.atttypid
      where n.nspname = 'public' and c.relname = $1 and a.attnum > 0 and not a.attisdropped
      order by a.attnum`,
    [table],
  );
  return r.rows;
}

/**
 * Writes one row into `table`, owned by `firmId` when the table has a firm_id
 * column (or, for sn_firms, the firm itself). Returns the written row, or the
 * reason it could not be written.
 */
export async function seedRow(db, table, firmId, refs = {}) {
  const cols = await columnsOf(db, table);
  const names = [];
  const values = [];
  for (const c of cols) {
    if (c.gen) continue;
    if (c.name in refs && c.name !== "firm_id") {
      names.push(c.name);
      values.push(`(${lit(JSON.stringify(refs[c.name]))}::jsonb #>> '{}')::${c.type}`);
      continue;
    }
    if (c.name === "firm_id") {
      if (firmId) { names.push(c.name); values.push(`${lit(firmId)}::uuid`); }
      continue;
    }
    if (c.ident) continue;
    if (c.notnull && !c.hasdef) { names.push(c.name); values.push(await valueFor(db, c)); }
  }
  const checks = (await db.query(
    `select con.conname, pg_get_constraintdef(con.oid) as def
       from pg_constraint con join pg_class c on c.oid = con.conrelid join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relname = $1 and con.contype = 'c'`,
    [table],
  )).rows;
  const namingFirm = checks.filter((k) => /firm_id/.test(k.def));
  if (namingFirm.length) return { ok: false, reason: `a check names firm_id (${namingFirm.map((k) => k.conname).join(", ")}), so it is not set aside` };
  const t = q(table);
  const insert = names.length
    ? `insert into public.${t} (${names.map(q).join(", ")}) values (${values.join(", ")}) returning to_jsonb(${t}.*) as row`
    : `insert into public.${t} default values returning to_jsonb(${t}.*) as row`;
  try {
    await db.exec("begin");
    for (const k of checks) await db.exec(`alter table public.${t} drop constraint ${q(k.conname)}`);
    await db.exec("set session_replication_role = replica");
    const r = await db.query(insert);
    await db.exec("set session_replication_role = origin");
    for (const k of checks) await db.exec(`alter table public.${t} add constraint ${q(k.conname)} ${k.def} not valid`);
    await db.exec("commit");
    return { ok: true, row: r.rows[0].row };
  } catch (err) {
    await db.exec("rollback").catch(() => {});
    await db.exec("set session_replication_role = origin").catch(() => {});
    return { ok: false, reason: String(err?.message ?? err).split("\n")[0].slice(0, 160) };
  }
}

/**
 * Seeds every table in `tables` for one firm, parents first, and points each
 * reference at the parent row written for the SAME firm, so the rows are
 * shaped like real data: every reference resolves, and a firm's rows name only
 * that firm's rows. A parent outside `tables` (a platform table, for the
 * second firm) is taken from `fallback`. A reference inside a cycle, or to a
 * parent that could not be seeded, keeps its placeholder, and is counted in
 * `dangling` so the proof can say so. Returns per table { key, cols, row }
 * or the refusal.
 */
export async function seedFirm(db, tables, firmId, fallback = new Map()) {
  const inSet = new Set(tables);
  const fks = (await foreignKeys(db)).filter((e) => inSet.has(e.child));
  const deps = new Map(tables.map((t) => [t, new Set()]));
  // Only a NOT NULL reference orders the writes; a nullable one is written
  // null when its parent is not there yet, which is a reference that resolves.
  for (const e of fks) if (e.notnull && inSet.has(e.parent) && e.parent !== e.child) deps.get(e.child).add(e.parent);
  const order = [];
  const done = new Set();
  while (order.length < tables.length) {
    const ready = tables.filter((t) => !done.has(t) && [...deps.get(t)].every((p) => done.has(p)));
    // A cycle of NOT NULL references: write the member with the fewest unmet
    // parents, and its unmet references dangle and are counted.
    const next = ready.length ? ready : [tables.filter((t) => !done.has(t))
      .sort((a, b) => [...deps.get(a)].filter((p) => !done.has(p)).length - [...deps.get(b)].filter((p) => !done.has(p)).length)[0]];
    for (const t of next) { order.push(t); done.add(t); }
  }
  const out = new Map();
  out.dangling = [];
  for (const table of order) {
    const refs = {};
    // firm_id to sn_firms is written from firmId itself, so it always resolves.
    for (const e of fks.filter((x) => x.child === table && x.parent !== table && !(x.cols.length === 1 && x.cols[0] === "firm_id"))) {
      const parent = inSet.has(e.parent) ? out.get(e.parent) : fallback.get(e.parent);
      if (!parent?.ok) {
        if (e.notnull) out.dangling.push(`${table}.${e.cols.join(",")}`);
        else e.cols.forEach((c) => { refs[c] = null; });
        continue;
      }
      e.cols.forEach((c, i) => { refs[c] = parent.row[e.refcols[i]]; });
    }
    const cols = await keyColumns(db, table);
    const res = await seedRow(db, table, firmId, refs);
    out.set(table, res.ok ? { ok: true, cols, key: keyOf(res.row, cols), row: res.row } : res);
  }
  return out;
}

/**
 * Every foreign key between two public tables, with its columns in order.
 * Read by the generator (staged file 05) and by the proof, so the edges the
 * drafts cover and the edges the proof tries are one list.
 */
export async function foreignKeys(db) {
  const r = await db.query(`
    select con.conname as name, ch.relname as child, pa.relname as parent,
           (select array_agg(a.attname order by k.ord) from unnest(con.conkey) with ordinality k(n, ord)
              join pg_attribute a on a.attrelid = con.conrelid and a.attnum = k.n) as cols,
           (select array_agg(a.attname order by k.ord) from unnest(con.confkey) with ordinality k(n, ord)
              join pg_attribute a on a.attrelid = con.confrelid and a.attnum = k.n) as refcols,
           (select bool_and(a.attnotnull) from unnest(con.conkey) k(n)
              join pg_attribute a on a.attrelid = con.conrelid and a.attnum = k.n) as notnull
      from pg_constraint con
      join pg_class ch on ch.oid = con.conrelid join pg_namespace cn on cn.oid = ch.relnamespace
      join pg_class pa on pa.oid = con.confrelid join pg_namespace pn on pn.oid = pa.relnamespace
     where con.contype = 'f' and cn.nspname = 'public' and pn.nspname = 'public'
     order by ch.relname, con.conname`);
  return r.rows;
}

/**
 * Every unique key on `tables` that leaves the firm out, so one firm's row can
 * refuse another firm's write and tell it the row exists. A single column key
 * whose column has a default (a generated uuid or a sequence) is not counted:
 * the caller never chooses it. Guessable sequence ids are a separate phase 1
 * item, closed by column grants, and are counted apart.
 */
export async function firmlessUniqueKeys(db, tables) {
  const r = await db.query(`
    select c.relname as tbl, i.relname as idx, con.conname as con, con.contype as kind, x.indexrelid::int as idxoid,
           x.indpred is not null as partial,
           pg_get_indexdef(x.indexrelid) as def,
           (select array_agg(a.attname order by k.ord) from unnest(x.indkey::int2[]) with ordinality k(n, ord)
              left join pg_attribute a on a.attrelid = x.indrelid and a.attnum = k.n) as cols,
           (select bool_and(a.atthasdef) from unnest(x.indkey::int2[]) k(n)
              join pg_attribute a on a.attrelid = x.indrelid and a.attnum = k.n) as all_defaulted,
           exists (select 1 from pg_constraint f where f.contype = 'f' and f.conindid = x.indexrelid) as referenced
      from pg_index x
      join pg_class i on i.oid = x.indexrelid
      join pg_class c on c.oid = x.indrelid join pg_namespace n on n.oid = c.relnamespace
      left join pg_constraint con on con.conindid = x.indexrelid and con.contype in ('p', 'u')
     where n.nspname = 'public' and x.indisunique and c.relname = any($1)
     order by c.relname, i.relname`, [tables]);
  const keys = [];
  for (const k of r.rows) {
    const cols = k.cols ?? [];
    if (cols.includes("firm_id")) continue;
    const expression = cols.some((c) => c === null);
    if (!expression && cols.length === 1 && k.all_defaulted) continue;
    keys.push({ ...k, cols, expression });
  }
  return keys;
}

/** A unique key's name as PLATFORM_UNIQUE spells it: table(columns), an expression as expr. */
export const uniqueKeyName = (k) => `${k.tbl}(${k.cols.map((c) => c ?? "expr").join(",")})`;

/** The foreign keys that reference one unique index, with their delete rule. */
export async function referencingKeys(db, idxoid) {
  const r = await db.query(`
    select f.conname as name, ch.relname as child, f.confdeltype as ondelete,
           (select array_agg(a.attname order by k.ord) from unnest(f.conkey) with ordinality k(n, ord)
              join pg_attribute a on a.attrelid = f.conrelid and a.attnum = k.n) as cols,
           (select array_agg(a.attname order by k.ord) from unnest(f.confkey) with ordinality k(n, ord)
              join pg_attribute a on a.attrelid = f.confrelid and a.attnum = k.n) as refcols
      from pg_constraint f join pg_class ch on ch.oid = f.conrelid
     where f.contype = 'f' and f.conindid = $1 order by ch.relname, f.conname`, [idxoid]);
  return r.rows;
}

/** Writes the second firm's own row in sn_firms, when the staged files have created it. */
export async function createFirmTwo(db, firmTwoId) {
  if (!(await baseTables(db)).includes("sn_firms")) return false;
  await db.query(`insert into public.sn_firms (id, slug, status) values ($1, 'fixture-firm-two', 'live')`, [firmTwoId]);
  return true;
}

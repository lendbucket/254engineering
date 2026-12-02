/**
 * A FIRM READS AND WRITES ONLY ITS OWN STORAGE OBJECTS, AND 254'S OBJECTS STAY
 * 254'S WITHOUT BEING MOVED. SealNorth phase 1 prep, the storage half that a
 * replay can reach.
 *
 *     node scripts/proofs/a-firm-reads-only-its-own-storage-objects.mjs
 *
 * Robert's overnight instruction of 2026-11-30: the storage proof design. The
 * design is supabase/staged/sealnorth/STORAGE.md; this is its first half. It
 * replays the chain, applies staged 01, 02 and 09, and asks the policy
 * directly against the replay's storage.objects, in every bucket the chain
 * creates:
 *   firm two sees its own objects, and no legacy (254) object and no firm one object;
 *   firm one sees its own and every legacy object, and no firm two object;
 *   a request carrying no firm sees nothing;
 *   firm two may write under its own prefix only, and cannot rename, overwrite
 *   or delete an object that is not its own;
 *   every bucket the chain creates is one the policy names.
 *
 * WHAT A REPLAY STANDS IN FOR. On Supabase, storage.objects has row level
 * security on; the replay's stub does not, so this turns it on first, which is
 * the one thing it does that Supabase does not need. The Storage API, signed
 * URLs, and whether Supabase permits the grants in 09 are outside any replay,
 * and are the second half, against development (STORAGE.md).
 */
const fx = await import("../lib/second-firm-fixture.mjs");
const { FIRM_ONE_ID, FIRM_TWO_ID } = await import("../sealnorth/tenancy-classes.mjs");

let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};
const list = (xs, n = 400) => { const s = xs.join(", "); return s.length > n ? `${s.slice(0, n)}, ...` : s; };

const { db } = await fx.replayChain();
let applied = [];
try {
  applied = [...(await fx.applyStaged(db, { through: "02" })), ...(await fx.applyStaged(db, { from: "09", through: "09" }))];
} catch (err) {
  console.log(`  (apply failed: ${String(err?.message ?? err).split("\n")[0]})`);
}
check("staged 01, 02 and 09 apply", applied.length === 3, applied.join(", "));
check("the second fixture firm is written", await fx.createFirmTwo(db, FIRM_TWO_ID));
await db.exec("alter table storage.objects enable row level security");

const buckets = (await db.query("select id from storage.buckets order by id")).rows.map((r) => r.id);
check("the chain creates the buckets", buckets.length === 12, `${buckets.length}: ${list(buckets)}`);

// ---------------------------------------------------------------- the objects, written as the server
const LEGACY = "6b1f0a52-0000-4000-8000-0000000000aa"; // a file id: the shape of a key before phase 1
const seeded = [];
for (const b of buckets) {
  for (const [owner, key] of [["legacy", `${LEGACY}/a.pdf`], ["legacy", `policies/b.pdf`], ["one", `${FIRM_ONE_ID}/c.pdf`], ["two", `${FIRM_TWO_ID}/d.pdf`]]) {
    await db.query("insert into storage.objects (bucket_id, name) values ($1, $2)", [b, key]);
    seeded.push({ b, owner, key });
  }
}

async function as(firm, fn) {
  await db.exec("set role eng_firm");
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [firm ? JSON.stringify({ role: "eng_firm", firm_id: firm }) : ""]);
  try {
    return await fn();
  } finally {
    await db.exec("reset role").catch(() => {});
    await db.query(`select set_config('request.jwt.claims', '', false)`).catch(() => {});
  }
}
const seen = async () => (await db.query("select bucket_id, name from storage.objects order by bucket_id, name")).rows;
const owner = (name) => (name.startsWith(FIRM_ONE_ID) ? "one" : name.startsWith(FIRM_TWO_ID) ? "two" : "legacy");

// ---------------------------------------------------------------- reads
const two = await as(FIRM_TWO_ID, seen);
const twoWrong = two.filter((r) => owner(r.name) !== "two");
const twoBuckets = new Set(two.map((r) => r.bucket_id));
check("firm two sees its own object in every bucket", two.length - twoWrong.length === buckets.length && buckets.every((b) => twoBuckets.has(b)), `${two.length - twoWrong.length} of ${buckets.length}`);
check("and no 254 object, legacy or prefixed", twoWrong.length === 0, twoWrong.length ? list(twoWrong.map((r) => `${r.bucket_id}/${r.name}`)) : "none");

const one = await as(FIRM_ONE_ID, seen);
const oneWrong = one.filter((r) => owner(r.name) === "two");
check("firm one sees its own and every legacy object", one.length - oneWrong.length === buckets.length * 3, `${one.length - oneWrong.length} of ${buckets.length * 3}`);
check("and no firm two object", oneWrong.length === 0, oneWrong.length ? list(oneWrong.map((r) => `${r.bucket_id}/${r.name}`)) : "none");

const nobody = await as(null, seen);
check("a request carrying no firm sees nothing", nobody.length === 0, `${nobody.length} objects`);

// ---------------------------------------------------------------- writes, as firm two
const B = "eng-uploads";
async function tryWrite(label, sql, params, expectRows) {
  return as(FIRM_TWO_ID, async () => {
    try {
      await db.exec("savepoint w");
      const r = await db.query(sql, params);
      const n = r.affectedRows ?? r.rows.length;
      await db.exec("rollback to savepoint w");
      return { done: n > 0, n };
    } catch (err) {
      await db.exec("rollback to savepoint w").catch(() => {});
      return { done: false, why: String(err?.message ?? err).split("\n")[0] };
    }
  }).then((r) => ({ label, ...r, expectRows }));
}
await db.exec("begin");
const writes = [
  await tryWrite("write under its own prefix", "insert into storage.objects (bucket_id, name) values ($1, $2)", [B, `${FIRM_TWO_ID}/new.pdf`], true),
  await tryWrite("write a key with no firm prefix", "insert into storage.objects (bucket_id, name) values ($1, $2)", [B, "orders/new.pdf"], false),
  await tryWrite("write under firm one's prefix", "insert into storage.objects (bucket_id, name) values ($1, $2)", [B, `${FIRM_ONE_ID}/new.pdf`], false),
  await tryWrite("write into a bucket the policy does not name", "insert into storage.objects (bucket_id, name) values ($1, $2)", ["not-an-eng-bucket", `${FIRM_TWO_ID}/new.pdf`], false),
  await tryWrite("rename a legacy object into its own prefix", "update storage.objects set name = $2 where bucket_id = $1 and name = $3", [B, `${FIRM_TWO_ID}/taken.pdf`, `${LEGACY}/a.pdf`], false),
  await tryWrite("overwrite firm one's object", "update storage.objects set metadata = '{}'::jsonb where bucket_id = $1 and name = $2", [B, `${FIRM_ONE_ID}/c.pdf`], false),
  await tryWrite("delete a legacy object", "delete from storage.objects where bucket_id = $1 and name = $2", [B, "policies/b.pdf"], false),
  await tryWrite("delete its own object", "delete from storage.objects where bucket_id = $1 and name = $2", [B, `${FIRM_TWO_ID}/d.pdf`], true),
];
await db.exec("rollback");
for (const w of writes) {
  const ok = w.done === w.expectRows;
  check(`firm two ${w.expectRows ? "may" : "may not"} ${w.label}`, ok, w.done ? `${w.n} row${w.n === 1 ? "" : "s"}` : (w.why ?? "0 rows"));
}

// ---------------------------------------------------------------- the server is unchanged
const all = (await db.query("select count(*)::int as n from storage.objects")).rows[0].n;
check("the server still reaches every object", all === seeded.length, `${all} of ${seeded.length}`);

console.log("  COULD NOT TELL: the Storage API's own role switch, signed URLs, and whether Supabase permits 09's grants on storage.objects (the development half, STORAGE.md)");
await db.close();
console.log(wrong ? `\nFAIL: ${wrong} check(s) wrong` : "\nPASS: a firm reads and writes only its own storage objects, and 254's objects stay 254's without being moved");
process.exit(wrong ? 1 : 0);

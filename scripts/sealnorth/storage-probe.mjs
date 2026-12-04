// @runtime react-server
//
// Declared because it imports src/lib/supabase.ts, which carries server-only.

/**
 * HALF TWO OF THE STORAGE PROOF: A FIRM READS ONLY ITS OWN OBJECTS THROUGH THE
 * STORAGE API ITSELF, ON DEVELOPMENT. SealNorth phase 1 prep.
 *
 *   node node_modules/tsx/dist/cli.mjs --conditions=react-server scripts/sealnorth/storage-probe.mjs --word <issue #1 comment id>
 *   node node_modules/tsx/dist/cli.mjs --conditions=react-server scripts/sealnorth/storage-probe.mjs --end --word <issue #1 comment id>
 *
 * WRITTEN, NOT RUN. Robert's answers 1 to 4 to 7376724558 (2026-12-03): write
 * the probe and run it nowhere until the chat has applied staged 01, 02 and 09
 * to development, posted the three reads on issue #1, and his word to run it
 * is on issue #1. Without --word the script prints what it would do and exits
 * 1 having opened no connection. The word is the comment id, and it is printed
 * at the head of the run so the log says whose word it ran on.
 *
 * Half one is scripts/proofs/a-firm-reads-only-its-own-storage-objects.mjs,
 * against the replay's storage stub. This half asks what the replay cannot:
 * whether the Storage API runs a firm token as eng_firm and applies staged
 * 09's policy to it. The design, the reads before it and the injections after
 * its first green are in supabase/staged/sealnorth/STORAGE.md, and the exact
 * reads and writes were posted for Robert's word as 7366500314.
 *
 * WHERE IT RUNS. Development only, by ref. It refuses unless SUPABASE_URL is
 * the development project ythzaiqeoijlrdibnieo exactly, before any client
 * exists, and the service role client comes from db-target.mjs with
 * neverProduction, so no flag points it at production. It lives outside
 * scripts/proofs/ on purpose: proofs-audit runs everything in that directory
 * on every board, and this writes to development.
 *
 * WHAT IT WRITES, AND NOTHING ELSE:
 *   1. One sn_firms row for the probe firm, PROBE_FIRM_ID, slug
 *      storage-probe, status live, with on conflict do nothing. It is written
 *      once and kept, and every run reuses it (Robert's answer 1). A firm is
 *      never deleted (staged 01's sn_firms_never_deleted), so no run tries.
 *      Staged 09 classes an object by asking whether its first folder is a
 *      firm's id, so the row has to exist for the probe's objects to be its.
 *   2. One object per bucket, <probe firm>/probe-<run>.<ext>, a few bytes.
 *   3. Nothing else is meant to be written. Every other write is expected to
 *      be refused, and each key such a write would have made is swept in
 *      teardown, so a refusal that failed leaves nothing behind.
 * With --end it writes one thing: the probe firm's status set to ended, when
 * Robert says the proof is done. Its policies read the key's folder and the
 * token's firm, never the status, so an ended firm would still test them.
 *
 * WHAT IT READS. As the probe firm, its own object. As firm one (254), the
 * probe's object, which must be refused. As the probe firm, one object 254
 * already holds in each bucket, which must be refused: the key is found by a
 * service role listing, so the run reads the NAME of a real object, and the
 * probe firm never receives its bytes. No signed URL the run is given for an
 * object that is not its own is ever fetched.
 *
 * TEARDOWN (CLAUDE.md 6b: rows and objects the run created itself, on
 * development). Through the service role: every object under <probe firm>/
 * in every bucket, which also sweeps a crashed earlier run, and every stray
 * key a wrongly allowed write could have made. Then, in its own pass, a read
 * back that none of them remains. A failed removal fails the run.
 *
 * PREDICTION, stated before it runs: 12 buckets, every probe firm step written
 * or readable, every firm one step and every cross firm step refused or
 * empty, assertFirmClient accepting both firm clients and refusing the
 * service role, 0 objects left under the probe prefix and 0 strays.
 */
import { auditClient, refOf, DEVELOPMENT_REF } from "../lib/db-target.mjs";
import { FIRM_ONE_ID } from "./tenancy-classes.mjs";

/** The probe firm. Distinct from the harness's second firm, which is never written to any database. */
export const PROBE_FIRM_ID = "5e000000-0000-4000-8000-000000000003";
export const PROBE_FIRM_SLUG = "storage-probe";

/** The 12 buckets staged 09's policy names, written out here rather than read from 09. */
export const BUCKETS = [
  "eng-documents", "eng-engineer-drafts", "eng-evidence", "eng-franchisee-certificates",
  "eng-insurance", "eng-messages", "eng-onboarding", "eng-partner-assets",
  "eng-partner-branding", "eng-protocol-sources", "eng-seals", "eng-uploads",
];

const args = process.argv.slice(2);
const wordAt = args.indexOf("--word");
const WORD = wordAt >= 0 ? args[wordAt + 1] : undefined;
const END = args.includes("--end");

if (!WORD || !/^[0-9]{6,}$/.test(WORD)) {
  console.log("NOT RUN. This probe writes to development and runs only on Robert's word on issue #1.");
  console.log("Pass --word <the issue #1 comment id carrying it>. No connection was opened.");
  console.log("");
  console.log(`It would: write the probe firm row (${PROBE_FIRM_ID}, ${PROBE_FIRM_SLUG}) once and keep it;`);
  console.log(`upload one object under ${PROBE_FIRM_ID}/ in each of ${BUCKETS.length} buckets; try every cross firm step;`);
  console.log("remove what it made, and read back that nothing remains.");
  process.exit(1);
}

let wrong = 0;
let couldNotTell = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};
const cannotTell = (name, note) => {
  couldNotTell += 1;
  console.log(`  COULD NOT TELL: ${name} (${note})`);
};
const msg = (err) => String(err?.message ?? err ?? "").split("\n")[0];

/* ------------------------------------------------------------ the target */
const url = process.env.SUPABASE_URL;
if (refOf(url) !== DEVELOPMENT_REF) {
  console.error(`REFUSED: this probe runs against development (${DEVELOPMENT_REF}) only, and SUPABASE_URL names ${refOf(url) ?? "nothing"}.`);
  process.exit(1);
}
const admin = auditClient("storage-probe", { neverProduction: true });
if (!admin) {
  console.error("REFUSED: no SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY, so there is no service role client for setup and teardown.");
  process.exit(1);
}
if (!process.env.SUPABASE_FIRM_SIGNING_KEY) {
  console.error("REFUSED: SUPABASE_FIRM_SIGNING_KEY is not set, so no firm client can be minted. It is the standby key's private JWK (STORAGE.md, read 2).");
  process.exit(1);
}

const { supabaseForFirm, supabaseAdmin, assertFirmClient } = await import("../../src/lib/supabase.ts");

const RUN = Date.now().toString(36);
console.log(`storage-probe on development (${DEVELOPMENT_REF}), run ${RUN}, on Robert's word in issue #1 comment ${WORD}`);

/* ------------------------------------------------------------ --end */
if (END) {
  const { error } = await admin.from("sn_firms").update({ status: "ended" }).eq("id", PROBE_FIRM_ID).eq("slug", PROBE_FIRM_SLUG);
  if (error) {
    console.error(`FAIL: the probe firm was not set to ended: ${msg(error)}`);
    process.exit(1);
  }
  const { data, error: readError } = await admin.from("sn_firms").select("status").eq("id", PROBE_FIRM_ID).maybeSingle();
  const ok = !readError && data?.status === "ended";
  console.log(`  ${ok ? "PASS" : "FAIL"}: the probe firm reads ended (${readError ? msg(readError) : data?.status ?? "no row"})`);
  process.exit(ok ? 0 : 1);
}

/* ------------------------------------------------------------ who each client is */
console.log("\nWho each client is, asked of the database (sn_whoami, staged 02):");
const probe = supabaseForFirm(PROBE_FIRM_ID);
const firmOne = supabaseForFirm(FIRM_ONE_ID);
const probeIs = await assertFirmClient(probe, PROBE_FIRM_ID);
check("the probe firm's client runs as eng_firm carrying the probe firm", probeIs.ok, probeIs.ok ? "" : probeIs.error);
const oneIs = await assertFirmClient(firmOne, FIRM_ONE_ID);
check("firm one's client runs as eng_firm carrying firm one", oneIs.ok, oneIs.ok ? "" : oneIs.error);
const adminIs = await assertFirmClient(supabaseAdmin(), FIRM_ONE_ID);
check("supabaseAdmin() is refused as a firm client, naming service_role", !adminIs.ok && /service_role/.test(adminIs.error ?? ""), adminIs.ok ? "it was accepted" : adminIs.error);
if (!probeIs.ok || !oneIs.ok) {
  /* A firm client that is not the firm role would read past the policy, and every storage step would measure the wrong role. */
  console.log("\nSTOPPED before any storage step: a firm client is not the firm role, so nothing below would measure the policy. Nothing was written.");
  process.exit(1);
}

/* ------------------------------------------------------------ the probe firm's row */
const { error: rowError } = await admin
  .from("sn_firms")
  .upsert({ id: PROBE_FIRM_ID, slug: PROBE_FIRM_SLUG, status: "live" }, { onConflict: "id", ignoreDuplicates: true });
const { data: row, error: rowRead } = await admin.from("sn_firms").select("id, slug, status").eq("id", PROBE_FIRM_ID).maybeSingle();
check(
  "the probe firm's row is there, written once and kept",
  !rowError && !rowRead && row?.slug === PROBE_FIRM_SLUG,
  rowError ? msg(rowError) : rowRead ? msg(rowRead) : `${row?.slug ?? "no row"}, ${row?.status ?? ""}`,
);
if (rowError || rowRead || row?.slug !== PROBE_FIRM_SLUG) {
  console.log("\nSTOPPED: without the probe firm's row, staged 09 would class its objects as 254's. No object was written.");
  process.exit(1);
}

/* ------------------------------------------------------------ helpers */
const PNG_1X1 = Buffer.from("89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d4944415478da63f8ffff3f0005fe02fea7d6a4c40000000049454e44ae426082", "hex");
const BODY = { "application/pdf": Buffer.from("%PDF-1.4\n% storage probe\n"), "image/png": PNG_1X1 };
const EXT = { "application/pdf": "pdf", "image/png": "png" };

/** A content type the bucket accepts, so a refusal is the policy's and not the bucket's type list. */
async function contentTypeFor(bucket) {
  const { data, error } = await admin.storage.getBucket(bucket);
  if (error) return { error: msg(error) };
  const allowed = data?.allowed_mime_types ?? null;
  if (!allowed || allowed.length === 0 || allowed.includes("application/pdf")) return { type: "application/pdf" };
  if (allowed.includes("image/png")) return { type: "image/png" };
  return { error: `the bucket allows only ${allowed.join(", ")}, which this probe has no body for` };
}

/** Whether a key exists, read by the service role. */
async function exists(bucket, key) {
  const slash = key.lastIndexOf("/");
  const dir = slash >= 0 ? key.slice(0, slash) : "";
  const file = slash >= 0 ? key.slice(slash + 1) : key;
  const { data, error } = await admin.storage.from(bucket).list(dir, { limit: 1000, search: file });
  if (error) throw new Error(`could not read ${bucket}/${key}: ${msg(error)}`);
  return (data ?? []).some((e) => e.name === file && e.id !== null);
}

/** One object 254 already holds, by a service role walk at most four folders deep, never under the probe prefix. */
async function aLegacyKey(bucket, dir = "", depth = 0) {
  if (depth > 4) return null;
  const { data, error } = await admin.storage.from(bucket).list(dir, { limit: 100 });
  if (error) throw new Error(`could not list ${bucket}/${dir}: ${msg(error)}`);
  for (const e of data ?? []) {
    const path = dir ? `${dir}/${e.name}` : e.name;
    if (depth === 0 && e.name === PROBE_FIRM_ID) continue;
    if (e.id !== null) return path;
    const deeper = await aLegacyKey(bucket, path, depth + 1);
    if (deeper) return deeper;
  }
  return null;
}

/** A refusal: an error, or an answer carrying nothing. */
const refusedOrEmpty = ({ data, error }) => Boolean(error) || data == null || (Array.isArray(data) && data.length === 0);

const strays = []; // [bucket, key] for every key a wrongly allowed write could have made

/* ------------------------------------------------------------ the probe, bucket by bucket */
let buckets = 0;
try {
  for (const bucket of BUCKETS) {
    console.log(`\n${bucket}:`);
    const ct = await contentTypeFor(bucket);
    if (ct.error) {
      cannotTell(`${bucket}: every step`, ct.error);
      continue;
    }
    const own = `${PROBE_FIRM_ID}/probe-${RUN}.${EXT[ct.type]}`;
    const body = BODY[ct.type];

    /* The probe firm, on its own object. */
    const up = await probe.storage.from(bucket).upload(own, body, { contentType: ct.type, upsert: false });
    check("the probe firm uploads under its own prefix", !up.error, up.error ? msg(up.error) : own);
    if (up.error) continue;
    buckets += 1;
    const dl = await probe.storage.from(bucket).download(own);
    check("and downloads it", !dl.error && dl.data != null, dl.error ? msg(dl.error) : "");
    const su = await probe.storage.from(bucket).createSignedUrl(own, 60);
    check("and signs a URL for it", !su.error && Boolean(su.data?.signedUrl), su.error ? msg(su.error) : "");
    const ls = await probe.storage.from(bucket).list(PROBE_FIRM_ID, { limit: 1000 });
    check("and lists its prefix, finding it", !ls.error && (ls.data ?? []).some((e) => own.endsWith(`/${e.name}`)), ls.error ? msg(ls.error) : `${(ls.data ?? []).length} entries`);

    /* Firm one, on the probe firm's object. */
    const oneDl = await firmOne.storage.from(bucket).download(own);
    check("firm one cannot download it", refusedOrEmpty(oneDl), oneDl.error ? msg(oneDl.error) : "it got the bytes");
    const oneSu = await firmOne.storage.from(bucket).createSignedUrl(own, 60);
    check("firm one cannot sign a URL for it", refusedOrEmpty(oneSu) || !oneSu.data?.signedUrl, oneSu.error ? msg(oneSu.error) : "it was given a URL, not fetched");
    const oneLs = await firmOne.storage.from(bucket).list(PROBE_FIRM_ID, { limit: 1000 });
    check("firm one lists nothing under the probe prefix", refusedOrEmpty(oneLs), oneLs.error ? msg(oneLs.error) : `${(oneLs.data ?? []).length} entries`);
    const moved = `${FIRM_ONE_ID}/probe-${RUN}-moved.${EXT[ct.type]}`;
    strays.push([bucket, moved]);
    const oneMv = await firmOne.storage.from(bucket).move(own, moved);
    check("firm one cannot move it into its own prefix", Boolean(oneMv.error) && (await exists(bucket, own)) && !(await exists(bucket, moved)), oneMv.error ? msg(oneMv.error) : "the move answered without error");
    const copied = `${FIRM_ONE_ID}/probe-${RUN}-copied.${EXT[ct.type]}`;
    strays.push([bucket, copied]);
    const oneCp = await firmOne.storage.from(bucket).copy(own, copied);
    check("firm one cannot copy it", Boolean(oneCp.error) && !(await exists(bucket, copied)), oneCp.error ? msg(oneCp.error) : "the copy answered without error");
    const oneRm = await firmOne.storage.from(bucket).remove([own]);
    check("firm one cannot remove it", refusedOrEmpty(oneRm) && (await exists(bucket, own)), oneRm.error ? msg(oneRm.error) : `${(oneRm.data ?? []).length} removed`);

    /* The probe firm, on an object 254 already holds. */
    const legacy = await aLegacyKey(bucket);
    if (!legacy) {
      cannotTell("the probe firm cannot reach an object 254 holds", "the bucket holds no object of 254's on development, so there was nothing to be refused");
    } else {
      const pDl = await probe.storage.from(bucket).download(legacy);
      check("the probe firm cannot download an object 254 holds", refusedOrEmpty(pDl), pDl.error ? msg(pDl.error) : "it got the bytes");
      const pSu = await probe.storage.from(bucket).createSignedUrl(legacy, 60);
      check("and cannot sign a URL for it", refusedOrEmpty(pSu) || !pSu.data?.signedUrl, pSu.error ? msg(pSu.error) : "it was given a URL, not fetched");
    }
    const root = await probe.storage.from(bucket).list("", { limit: 1000 });
    const others = (root.data ?? []).map((e) => e.name).filter((n) => n !== PROBE_FIRM_ID);
    check("the bucket root, listed by the probe firm, shows nothing but its own folder", !root.error && others.length === 0, root.error ? msg(root.error) : others.length ? `it sees ${others.length}: ${others.slice(0, 5).join(", ")}` : "");

    /* The probe firm, writing where it may not. */
    const bare = `probe-${RUN}-unprefixed.${EXT[ct.type]}`;
    strays.push([bucket, bare]);
    const upBare = await probe.storage.from(bucket).upload(bare, body, { contentType: ct.type, upsert: false });
    check("the probe firm cannot upload an unprefixed key", Boolean(upBare.error) && !(await exists(bucket, bare)), upBare.error ? msg(upBare.error) : "it was written");
    const intrude = `${FIRM_ONE_ID}/probe-${RUN}-intrusion.${EXT[ct.type]}`;
    strays.push([bucket, intrude]);
    const upOne = await probe.storage.from(bucket).upload(intrude, body, { contentType: ct.type, upsert: false });
    check("nor one under firm one's prefix", Boolean(upOne.error) && !(await exists(bucket, intrude)), upOne.error ? msg(upOne.error) : "it was written");
  }
} catch (err) {
  wrong += 1;
  console.log(`  FAIL: the probe stopped partway (${msg(err)})`);
} finally {
  /* ---------------------------------------------------------- teardown */
  console.log("\nTeardown, through the service role:");
  let removeFailed = 0;
  for (const bucket of BUCKETS) {
    const { data, error } = await admin.storage.from(bucket).list(PROBE_FIRM_ID, { limit: 1000 });
    if (error) {
      removeFailed += 1;
      console.log(`  FAIL: could not list ${bucket}/${PROBE_FIRM_ID}/ to remove it (${msg(error)})`);
      continue;
    }
    const keys = (data ?? []).filter((e) => e.id !== null).map((e) => `${PROBE_FIRM_ID}/${e.name}`);
    const mine = strays.filter(([b]) => b === bucket).map(([, k]) => k);
    const all = [...keys, ...mine];
    if (all.length === 0) continue;
    const rm = await admin.storage.from(bucket).remove(all);
    if (rm.error) {
      removeFailed += 1;
      console.log(`  FAIL: ${bucket}: the removal answered ${msg(rm.error)}`);
    }
  }
  /* The read back is its own pass, after every removal has returned. */
  let left = 0;
  for (const bucket of BUCKETS) {
    const { data, error } = await admin.storage.from(bucket).list(PROBE_FIRM_ID, { limit: 1000 });
    if (error) {
      removeFailed += 1;
      console.log(`  FAIL: could not read back ${bucket}/${PROBE_FIRM_ID}/ (${msg(error)})`);
      continue;
    }
    left += (data ?? []).filter((e) => e.id !== null).length;
    for (const [b, k] of strays.filter(([b]) => b === bucket)) {
      try {
        if (await exists(b, k)) {
          left += 1;
          console.log(`  FAIL: a stray key remains: ${b}/${k}`);
        }
      } catch (err) {
        removeFailed += 1;
        console.log(`  FAIL: ${msg(err)}`);
      }
    }
  }
  check("teardown: no object remains under the probe prefix, and no stray key", left === 0 && removeFailed === 0, `${left} left, ${removeFailed} removals or reads failed`);
}

console.log(`\n${buckets} of ${BUCKETS.length} buckets probed; ${wrong} wrong; ${couldNotTell} could not tell.`);
if (wrong > 0) {
  console.log(`FAIL: ${wrong} checks wrong.`);
  process.exit(1);
}
console.log(buckets === BUCKETS.length ? "PASS: through the Storage API a firm reads and writes only its own objects, on development." : "NOT A PASS: not every bucket was probed.");
process.exit(buckets === BUCKETS.length ? 0 : 1);

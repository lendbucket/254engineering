// @runtime react-server
//
// Declared because it imports src/lib/supabase.ts, which carries server-only.

/**
 * THE FIRM CLIENT SIGNS AS THE FIRM ROLE, CARRYING ITS FIRM, AND A CLIENT THAT
 * ANSWERS AS ANYTHING ELSE IS REFUSED. SealNorth phase 1 prep.
 *
 *   node node_modules/tsx/dist/cli.mjs --conditions=react-server scripts/proofs/the-firm-client-signs-as-the-firm-role.mjs
 *
 * Robert's overnight instruction of 2026-11-30: draft the firm path in
 * src/lib/supabase.ts on window 2's branch, not wired in. Nothing calls it, so
 * this is the only thing that runs it.
 *
 * What it can prove without a live project:
 *   the token is a well formed ES256 JWT naming its key, whose signature
 *   verifies under that key's public half and no other, and whose claims are
 *   the firm role, the firm, and a five minute life (Robert's answer 2 of
 *   2026-11-30: an imported standby key, not the legacy HS256 secret);
 *   a bad firm id, a missing key, a legacy secret, a key on another curve, a
 *   public key, and a key with no kid are each refused rather than signed;
 *   those claims, set the way PostgREST sets them (the role from the role
 *   claim, the whole set in request.jwt.claims), make the replayed database
 *   answer sn_whoami() with eng_firm and that firm, and the firm role then
 *   reads firm one's sn_firms row and not firm two's;
 *   assertFirmClient, handed the database's own answers, accepts the firm
 *   role with its firm and refuses the service role, another firm, and an
 *   error.
 *
 * What it cannot prove, and says so: that Supabase's gateway takes the role
 * from the Authorization bearer rather than the apikey, and that a project
 * verifies a token signed by an imported standby key before that key is
 * rotated in. Both are a development read, after the staged files are
 * applied there.
 */
import { generateKeyPairSync, verify } from "node:crypto";

const fx = await import("../lib/second-firm-fixture.mjs");
const { FIRM_ONE_ID, FIRM_TWO_ID } = await import("../sealnorth/tenancy-classes.mjs");
const { firmToken, assertFirmClient } = await import("../../src/lib/supabase.ts");

let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};

// ---------------------------------------------------------------- the token
/*
 * A P-256 key made for this run only, standing in for the standby key each
 * project imports (Robert's answer 2 of 2026-11-30). The verification below
 * uses only its public half, which is all a project holds of it to check a
 * token, so a signature that verifies here is one the gateway could verify.
 */
const KID = "proof-standby-key";
const pair = generateKeyPairSync("ec", { namedCurve: "P-256" });
const other = generateKeyPairSync("ec", { namedCurve: "P-256" });
const KEY = JSON.stringify({ ...pair.privateKey.export({ format: "jwk" }), kid: KID });
const NOW = 1_800_000_000;
const token = firmToken(FIRM_ONE_ID, KEY, NOW);
const [h, c, s] = token.split(".");
const header = JSON.parse(Buffer.from(h, "base64url").toString());
const claims = JSON.parse(Buffer.from(c, "base64url").toString());
const verifies = (pub) => verify("sha256", Buffer.from(`${h}.${c}`), { key: pub, dsaEncoding: "ieee-p1363" }, Buffer.from(s, "base64url"));
check("the token is three parts with an ES256 header naming the key", token.split(".").length === 3 && header.alg === "ES256" && header.typ === "JWT" && header.kid === KID, JSON.stringify(header));
check("its signature verifies under the key's public half, as a JWS carries it", Buffer.from(s, "base64url").length === 64 && verifies(pair.publicKey));
check("and not under another key", !verifies(other.publicKey));
check("its claims are the firm role and the firm", claims.role === "eng_firm" && claims.firm_id === FIRM_ONE_ID, JSON.stringify(claims));
check("it lives five minutes", claims.iat === NOW && claims.exp === NOW + 300, `iat ${claims.iat}, exp ${claims.exp}`);

const refuses = (fn) => { try { fn(); return false; } catch { return true; } };
const p384 = JSON.stringify({ ...generateKeyPairSync("ec", { namedCurve: "P-384" }).privateKey.export({ format: "jwk" }), kid: KID });
const publicOnly = JSON.stringify({ ...pair.publicKey.export({ format: "jwk" }), kid: KID });
const noKid = JSON.stringify(pair.privateKey.export({ format: "jwk" }));
check("a firm id that is not a uuid is refused", refuses(() => firmToken("254", KEY, NOW)) && refuses(() => firmToken("", KEY, NOW)));
check("a missing key, or text that is not a JWK, is refused", refuses(() => firmToken(FIRM_ONE_ID, "", NOW)) && refuses(() => firmToken(FIRM_ONE_ID, "a-legacy-shared-secret", NOW)));
check("a key on another curve, a public key, and a key with no kid are each refused",
  refuses(() => firmToken(FIRM_ONE_ID, p384, NOW)) && refuses(() => firmToken(FIRM_ONE_ID, publicOnly, NOW)) && refuses(() => firmToken(FIRM_ONE_ID, noKid, NOW)));

// ---------------------------------------------------------------- the database's answer
const { db } = await fx.replayChain();
let applied = [];
try {
  applied = await fx.applyStaged(db, { through: "02" });
} catch (err) {
  check("staged 01 and 02 apply", false, String(err?.message ?? err).split("\n")[0]);
}
check("staged 01 and 02 apply", applied.length === 2, applied.join(", "));
check("the second fixture firm is written", await fx.createFirmTwo(db, FIRM_TWO_ID));

async function asRole(role, claimSet, fn) {
  await db.exec(`set role ${role}`);
  await db.query(`select set_config('request.jwt.claims', $1, false)`, [claimSet ? JSON.stringify(claimSet) : ""]);
  try {
    return await fn();
  } finally {
    await db.exec("reset role").catch(() => {});
    await db.query(`select set_config('request.jwt.claims', '', false)`).catch(() => {});
  }
}
const whoami = async () => (await db.query("select role, firm_id from public.sn_whoami()")).rows[0];

const asFirm = await asRole(claims.role, claims, whoami);
check("set as PostgREST sets it, the token makes the database answer eng_firm and firm one", asFirm?.role === "eng_firm" && asFirm?.firm_id === FIRM_ONE_ID, JSON.stringify(asFirm));
const firmsSeen = await asRole(claims.role, claims, async () => (await db.query("select id from public.sn_firms order by id")).rows.map((r) => r.id));
check("and the firm role reads firm one's sn_firms row and not firm two's", firmsSeen.length === 1 && firmsSeen[0] === FIRM_ONE_ID, firmsSeen.join(", ") || "none");
const asService = await asRole("service_role", { role: "service_role" }, whoami);
check("the service role answers as itself with no firm", asService?.role === "service_role" && asService?.firm_id === null, JSON.stringify(asService));

// ---------------------------------------------------------------- assertFirmClient, on the database's own answers
const answering = (data, error = null) => ({ rpc: async (name) => (name === "sn_whoami" ? { data: [data], error } : { data: null, error: { message: `no ${name}` } }) });
const accepted = await assertFirmClient(answering(asFirm), FIRM_ONE_ID);
check("assertFirmClient accepts the firm role carrying its firm", accepted.ok === true, accepted.ok ? "" : accepted.error);
/*
 * The service role carrying firm one's claim: the gateway honouring the
 * apikey's role while the bearer's claims still reach request.jwt.claims.
 * Its firm matches, so only the role check can refuse it. The first version
 * of this check used the service role with no firm, and an injection that
 * removed the role check left it green, because the firm check refused it
 * instead.
 */
const serviceWithFirm = await asRole("service_role", { role: "service_role", firm_id: FIRM_ONE_ID }, whoami);
check("the service role carrying firm one's claim answers as the service role with firm one", serviceWithFirm?.role === "service_role" && serviceWithFirm?.firm_id === FIRM_ONE_ID, JSON.stringify(serviceWithFirm));
const asService2 = await assertFirmClient(answering(serviceWithFirm), FIRM_ONE_ID);
check("and assertFirmClient refuses it on the role alone", asService2.ok === false && /service_role/.test(asService2.error), asService2.ok ? "accepted" : asService2.error);
const asService3 = await assertFirmClient(answering(asService), FIRM_ONE_ID);
check("and refuses the service role with no firm", asService3.ok === false, asService3.ok ? "accepted" : asService3.error);
const otherFirm = await assertFirmClient(answering(asFirm), FIRM_TWO_ID);
check("and refuses a client carrying another firm", otherFirm.ok === false, otherFirm.ok ? "accepted" : otherFirm.error);
const errored = await assertFirmClient(answering(null, { message: "function public.sn_whoami() does not exist" }), FIRM_ONE_ID);
check("and refuses when the database cannot answer", errored.ok === false, errored.ok ? "accepted" : errored.error);

console.log("  COULD NOT TELL: that Supabase's gateway takes the role from the Authorization bearer rather than the apikey, and that each project verifies a token signed by its imported standby key (a development read, after the staged files are applied there)");

await db.close();
console.log(wrong ? `\nFAIL: ${wrong} check(s) wrong` : "\nPASS: the firm client signs as the firm role, carries its firm, and anything else is refused");
process.exit(wrong ? 1 : 0);

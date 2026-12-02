import "server-only";
import { guardError, mispointing } from "./db-guard";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { boundedFetch } from "./bounded-fetch";
import { createPrivateKey, sign, type JsonWebKey as NodeJwk, type KeyObject } from "node:crypto";

/**
 * The one Supabase client on this site, and it never reaches a browser.
 *
 * THE CLOSED DOOR PATTERN
 * -----------------------
 * Every eng_ table in the shared project has row level security enabled and zero
 * policies. That is not an oversight waiting to be filled in: with RLS on and no
 * policy, the anon and authenticated roles can neither read nor write the table
 * through any route, including a leaked key. The service role bypasses RLS, and
 * it is held here, server side, and nowhere else.
 *
 * The consequence to respect is that there is no browser client and there must
 * never be one. There is no NEXT_PUBLIC_SUPABASE_URL and no NEXT_PUBLIC anon key
 * anywhere in this repo, so the usual accident, a component that imports a
 * browser client "just to read something public", cannot compile.
 *
 * `import "server-only"` is what makes that a build error rather than a code
 * review. A client component that imports this module fails the build with a
 * message naming the file, which is the correct time to find out.
 *
 * WHY SUPABASE_URL RATHER THAN NEXT_PUBLIC_SUPABASE_URL
 * -----------------------------------------------------
 * Next inlines NEXT_PUBLIC_ names at BUILD time. A URL fixed at build and a key
 * read at runtime can drift apart: rebuild against one project, deploy with
 * another project's key, and every query fails authentication while nothing in
 * the repo looks wrong. Both halves of the credential are plain server variables
 * so both are read at the same moment, from the same environment.
 */

let cached: SupabaseClient | null = null;

/** True when a client can be built at all. Routes check this before writing. */
export function supabaseConfigured(): boolean {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

/**
 * The one place a client is built, and therefore the one place to stop a
 * preview deployment from reaching the firm's real database.
 *
 * THROWS RATHER THAN RETURNING NULL, WHICH IS THE OPPOSITE OF THE RULE BELOW
 * --------------------------------------------------------------------------
 * supabaseAdmin returns null when the environment is simply unconfigured,
 * because losing a form submission is better than showing a 500 to somebody who
 * just typed their details in.
 *
 * This case is different and the difference is the point. An unconfigured
 * deployment can do nothing. A MISpointed one can do everything, to the wrong
 * database, silently. Returning null here would let every caller treat the
 * firm's production data as "not configured" and carry on, which is exactly the
 * quiet failure the guard exists to prevent. So it is loud.
 */
function refuseIfMispointed(): void {
  const fault = mispointing();
  if (fault) throw guardError(fault);
}

/**
 * The service role client, or null when the environment is not configured.
 *
 * Returns null rather than throwing so a form route can decide what to do about
 * it. Losing a submission is bad; returning a 500 to somebody who just typed
 * their details in is worse, because they will not type them again.
 */
export function supabaseAdmin(): SupabaseClient | null {
  refuseIfMispointed();
  if (!supabaseConfigured()) return null;
  if (cached) return cached;

  cached = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
    /* Every request bounded at 20 seconds, so a stalled socket is an error rather than a hung page: bounded-fetch.ts. */
    global: { headers: { "x-application-name": "254engineering" }, fetch: boundedFetch() },
  });
  return cached;
}

/**
 * A THROWAWAY client, for verifying a password and nothing else.
 *
 * WHY THIS EXISTS, AND IT IS NOT A STYLE PREFERENCE
 * -------------------------------------------------
 * supabaseAdmin() above is a module level singleton. Calling
 * auth.signInWithPassword() on it SUCCEEDS and, as a side effect, stores that
 * user's session inside the client. Every later .from() call on the same
 * instance then travels as that user rather than as the service role, RLS
 * applies, and because every eng_ table has RLS on with zero policies, the
 * queries return nothing.
 *
 * The symptom is worse than the cause: the sign in itself works, and then the
 * profile lookup immediately after it comes back empty, so the person is told
 * their credentials are wrong. It was found by an end to end demonstration where
 * the password was set successfully and the very next sign in failed.
 *
 * So credential checks get their own client, built per call and dropped
 * afterwards. It is never used for a table read. The one shared client never
 * signs anybody in and therefore never stops being the service role.
 */
export function supabaseCredentialCheck(): SupabaseClient | null {
  refuseIfMispointed();
  if (!supabaseConfigured()) return null;
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { "x-application-name": "254engineering-auth" }, fetch: boundedFetch() },
  });
}

/**
 * THE FIRM PATH. SealNorth phase 1, DRAFTED AND NOT WIRED IN.
 * ------------------------------------------------------------
 * Robert's overnight instruction of 2026-11-30: draft the firm path here, on
 * window 2's branch, with nothing calling it. Nothing in src calls
 * supabaseForFirm or assertFirmClient today, and the staged migrations that
 * create the role it signs as (supabase/staged/sealnorth/02) are applied to no
 * database, so a call made today would be refused by PostgREST.
 *
 * supabaseAdmin() above signs as service_role, which bypasses row level
 * security, so the boundary between two firms would be every query
 * remembering a filter. This client signs as eng_firm instead: no BYPASSRLS,
 * and every firm table's policy compares firm_id with the firm in the
 * request's claims (staged 06). A query that forgets its filter then reads
 * its own firm and nothing else, because the database decides.
 *
 * HOW IT SIGNS. PostgREST takes the role from the JWT's `role` claim and puts
 * the whole claim set in request.jwt.claims, which sn_request_firm() reads.
 * So the server mints a short lived token, { role: "eng_firm", firm_id }, and
 * sends it as the Authorization bearer. The apikey header stays the service
 * role key, because the gateway needs a key it accepts. WHICH OF THE TWO
 * DECIDES THE ROLE IS NOT VERIFIED HERE: if the gateway took its role from
 * the apikey, this would be the service role in a firm's clothes, the worst
 * failure available because it reads as working. assertFirmClient exists for
 * exactly that, and wiring in calls it before the first firm query, once per
 * process per firm.
 *
 * WHICH KEY SIGNS IT: AN IMPORTED STANDBY KEY, ES256. Robert's answer 2 of
 * 2026-11-30 (issue #1, 7279814076), on the chat's read of both projects'
 * JWT keys (7279828804): each signs with an ECC P-256 current key and lists
 * the legacy HS256 secret only as a PREVIOUS key, still verifying and one
 * click from revoked, and neither has a standby key. A token signed with the
 * legacy secret would stop verifying the day somebody tidies that screen. So
 * the firm token is signed with a P-256 private key the firm generates and
 * imports into each project as its standby key, which the project then
 * trusts. SUPABASE_FIRM_SIGNING_KEY holds that private key as a JWK, its
 * `kid` the id the project gives the imported key, so the gateway can find
 * the public half. A distinct key per project. Whether a standby key verifies
 * before it is rotated in is a development read (STORAGE.md, half two); a
 * token it refuses fails closed, because nothing then reaches any row.
 */
const FIRM_TOKEN_SECONDS = 300;
const FIRM_TOKEN_RENEW_SECONDS = 60;
const FIRM_ROLE = "eng_firm";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

const firmClients = new Map<string, { client: SupabaseClient; renewAt: number }>();

const base64url = (bytes: Buffer | string) => Buffer.from(bytes).toString("base64url");

/**
 * The signing key, from its JWK text. Refuses anything but a P-256 private
 * key carrying a kid: a public key cannot sign, another curve is not ES256,
 * and a token with no kid names no key the gateway could verify it against.
 */
function firmSigningKey(jwkText: string): { key: KeyObject; kid: string } {
  if (!jwkText) throw new Error("a firm token needs the signing key");
  let jwk: NodeJwk;
  try {
    jwk = JSON.parse(jwkText);
  } catch {
    throw new Error("the firm signing key is not a JWK");
  }
  if (jwk.kty !== "EC" || jwk.crv !== "P-256") throw new Error("the firm signing key is not an EC P-256 key");
  if (!jwk.d) throw new Error("the firm signing key is a public key, which cannot sign");
  if (!jwk.kid) throw new Error("the firm signing key carries no kid, so no project could find it");
  return { key: createPrivateKey({ key: jwk, format: "jwk" }), kid: String(jwk.kid) };
}

/** The firm's short lived token, ES256. Exported for the proof that reads its claims. */
export function firmToken(firmId: string, signingKey: string, nowSeconds: number = Math.floor(Date.now() / 1000)): string {
  if (!UUID.test(firmId)) throw new Error("a firm token needs the firm's id, a uuid");
  const { key, kid } = firmSigningKey(signingKey);
  const header = base64url(JSON.stringify({ alg: "ES256", typ: "JWT", kid }));
  const claims = base64url(JSON.stringify({ role: FIRM_ROLE, firm_id: firmId, iss: "sealnorth", iat: nowSeconds, exp: nowSeconds + FIRM_TOKEN_SECONDS }));
  /* A JWS carries the raw r and s, not the DER a Node signature defaults to. */
  const signature = base64url(sign("sha256", Buffer.from(`${header}.${claims}`), { key, dsaEncoding: "ieee-p1363" }));
  return `${header}.${claims}.${signature}`;
}

/** True when a firm client can be built at all. */
export function firmPathConfigured(): boolean {
  return supabaseConfigured() && Boolean(process.env.SUPABASE_FIRM_SIGNING_KEY);
}

/**
 * The firm's client, or null when the environment is not configured. A firm
 * id that is not a uuid throws, because a firm path that falls back to
 * anything is a firm path that eventually falls back to every firm.
 */
export function supabaseForFirm(firmId: string): SupabaseClient | null {
  refuseIfMispointed();
  if (!UUID.test(firmId)) throw new Error("supabaseForFirm needs the firm's id, a uuid");
  if (!firmPathConfigured()) return null;
  const now = Math.floor(Date.now() / 1000);
  const held = firmClients.get(firmId);
  if (held && now < held.renewAt) return held.client;

  const token = firmToken(firmId, process.env.SUPABASE_FIRM_SIGNING_KEY!, now);
  const client = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: {
      headers: { "x-application-name": "254engineering-firm", Authorization: `Bearer ${token}` },
      fetch: boundedFetch(),
    },
  });
  firmClients.set(firmId, { client, renewAt: now + FIRM_TOKEN_SECONDS - FIRM_TOKEN_RENEW_SECONDS });
  return client;
}

/**
 * Asks the database who this client is, and refuses unless it is the firm
 * role carrying this firm. sn_whoami() is in staged 02. A client that answers
 * as service_role, as anything else, or with another firm, is refused.
 */
export async function assertFirmClient(client: SupabaseClient, firmId: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const { data, error } = await client.rpc("sn_whoami");
  if (error) return { ok: false, error: `the firm client could not say who it is: ${error.message}` };
  const row = (Array.isArray(data) ? data[0] : data) as { role?: string; firm_id?: string } | null;
  if (row?.role !== FIRM_ROLE) return { ok: false, error: `the firm client runs as ${row?.role ?? "nobody"}, not ${FIRM_ROLE}` };
  if (row?.firm_id !== firmId) return { ok: false, error: `the firm client carries firm ${row?.firm_id ?? "none"}, not ${firmId}` };
  return { ok: true };
}

/**
 * The value written to the `site` column on every row this site inserts.
 *
 * The eng_ tables are shared across the brand family, so this is what separates
 * this firm's rows from the sister sites'. It is a constant rather than an
 * environment variable on purpose: a deployment that could be misconfigured into
 * writing another brand's rows is a deployment that eventually will be.
 */
export const SITE_KEY = "254";

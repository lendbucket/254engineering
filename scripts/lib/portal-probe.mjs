/**
 * A signed in session for an audit that needs to see the portal.
 *
 * WHY THIS IS SHARED RATHER THAN COPIED
 * -------------------------------------
 * mobile-overflow-audit grew this machinery first, because it was the only
 * audit that walked a portal route. Gate 0 of Phase 11 established that
 * contrast-audit, mobile-audit and forms-audit visit no portal route at all:
 * between them they were reporting green about the marketing site while the
 * platform the firm runs on was never measured.
 *
 * Bringing three more audits inside meant either four copies of account
 * creation, sign in and verified teardown, or one. Four copies of a teardown is
 * four chances to leave a live account behind, and this repository has already
 * had a run leave a probe on a database and report green.
 *
 * NEVER PRODUCTION, and not as a matter of care. Every probe here creates an
 * account, signs it in and deletes it. The deletion is verified, but the audit
 * trail rows a sign in produces are permanent because that table refuses
 * deletes by design. The neverProduction flag is checked inside db-target
 * before ALLOW_PRODUCTION_DB is even read, which is the same standing this
 * carries in roles-audit and seed-field-demo.
 */

import { createHash, randomBytes, randomUUID } from "node:crypto";
import { auditClient, refOf, DEVELOPMENT_REF } from "./db-target.mjs";
import { signInFully, signInOnly } from "./probe-mfa.mjs";

/** Obviously fake, and the domain is what teardown sweeps on. */
export const PROBE_DOMAIN = "audit-probe.invalid";

/*
 * ======================================================================
 * KEPT BY DESIGN: A NAMED LIST, NOT A CATEGORY. Operator ruling, 2026-10-23.
 * ======================================================================
 *
 * The design-addendum walk of 2026-10-23 made two test engineers on this
 * domain and recorded a scope addendum and seal acts against them. Those
 * records refuse deletion by design (0082, 0062), so the accounts can never be
 * removed, and every sweep failed on them. The ruling: those two are kept by
 * design, counted and named in the sweep's output, and ANY OTHER leftover
 * still fails. It is a list rather than a rule ("anything held by a sealed
 * record") because a rule would excuse the next one silently, which is exactly
 * what a sweep exists to notice.
 *
 * And from now on every walk or audit that creates records which refuse
 * deletion uses ONE permanent development fixture engineer, created once
 * (fixtureEngineer below) and on this list, so the list never grows again.
 * scripts/proofs/the-probe-sweep-keeps-only-the-named-accounts.mjs proves a
 * third undeletable probe still turns the sweep red.
 */
export const FIXTURE_ENGINEER_EMAIL = `fixture-engineer@${PROBE_DOMAIN}`;
export const KEPT_PROBES = [
  {
    id: "bf376756-f8c4-4525-9eef-ca2492b6c6aa",
    why: "the design-addendum walk's engineer of 2026-10-23 02:31, held by a scope addendum and seal acts (0082)",
  },
  {
    id: "3b09b3a2-b6e6-43ad-ab7b-dcc4f041ebbe",
    why: "the design-addendum walk's engineer of 2026-10-23 02:33, held by a scope addendum and seal acts (0082)",
  },
  {
    email: FIXTURE_ENGINEER_EMAIL,
    why: "the one permanent development fixture engineer for records that refuse deletion (ruling of 2026-10-23)",
  },
  /*
   * FOUR MORE, BY EXACT ID. Robert's answer 30 of 2026-11-14 on issue #1. Each
   * was made by a LOCAL screenshot walk the session ran that day, which took a
   * job as a fresh probe, so each is named on records that refuse deletion
   * (read from development, all 99 profile-referencing columns, read only).
   * Board 43658088627 failed twelve audits' teardown lines on them. Local
   * walks stop taking jobs from that answer on: a walk opens screens and
   * screenshots them, and a job is taken only by the board's own flows.
   */
  {
    id: "f2189100-b058-4979-9cea-3607566b7042",
    why: "probe admin of the local New job walk, 2026-11-14 09:28 Central (\"1 Walk Failure Way\"), held by eng_files.created_by, eng_clients.created_by, eng_file_inputs.recorded_by and eng_file_events.actor_id (answer 30)",
  },
  {
    id: "376660b5-06b2-40dd-adca-1a294bd611db",
    why: "probe rep of the local Killeen walk, 2026-11-14 12:59 Central (\"1 Killeen Walk Lane\"), held by eng_files.created_by, eng_clients.created_by, eng_file_inputs.recorded_by and eng_file_events.actor_id (answer 30)",
  },
  {
    id: "878bee27-ac41-4efe-aa19-303040f5d5ea",
    why: "probe admin of the local Killeen walk, 2026-11-14 13:00 Central, which set the job's travel: held by eng_files.travel_set_by (0135, restrict) and eng_file_events.actor_id (answer 30)",
  },
  {
    id: "0f2686c4-0608-443c-adf5-8e6a1ae1d8e0",
    why: "probe admin of the local after-fix screenshot walk, 2026-11-14 14:37 Central, which moved a job's status: held by eng_file_events.actor_id (answer 30)",
  },
];
/** The list entry an account matches, by id or by its address, or null. */
export function keptProbe(account) {
  const email = (account?.email ?? "").toLowerCase();
  return KEPT_PROBES.find((k) => (k.id && k.id === account?.id) || (k.email && k.email === email)) ?? null;
}

/*
 * ==========================================================================
 * A PROBE THAT COULD NOT BE BUILT CARRIES THE REASON IT COULD NOT BE BUILT.
 * Operator ruling, 2026-09-23.
 * ==========================================================================
 *
 * WHAT HAPPENED. A board went red on
 *
 *     FAIL: the run completed (probe account: fetch failed)
 *
 * in `break-glass-audit`. The MFA recovery path was never exercised. The call
 * that creates the probe account threw a transport error, the catch recorded it
 * as a failed check, and the audit printed "a break glass that is not exercised
 * is a recovery path that exists only in a document" underneath it. A standalone
 * re-run minutes later passed 32 of 32.
 *
 * That is the 2026-09-22 ruling exactly, one audit further on: a check whose
 * subject could not be BUILT has not measured the property, and saying FAIL
 * claims it did. It is sharpest on a recovery or security path, because a red
 * there reads as "the break glass is broken", which is the opposite of what
 * happened and is the sentence somebody would quote in an incident review.
 *
 * WHY THE FIX IS HERE AND NOT IN THAT AUDIT. The instance was one catch block.
 * The class is this function, which thirteen scripts call, and which discarded
 * the reason at the one place where it is known. It returned a bare `null` for
 * THREE different faults, no database client, `createUser` refused, the profile
 * insert rejected, and returned an object with a null cookie for a FOURTH, the
 * sign in producing no cookie. A caller holding `null` cannot say which, so
 * every caller that wanted to report anything had to invent a sentence, and
 * four of them invented a failed check.
 *
 * So a failed build returns a probe shaped object carrying `fault`. Every
 * existing caller tests `probe?.cookie`, which is still false, so nothing
 * downstream changes by accident. What is new is that the reason survives.
 *
 * AND EVERY PROBE FAULT IS COULD NOT TELL, WHICHEVER OF THE FOUR IT WAS.
 * A profile insert rejected by the schema is a real problem and it is still not
 * a finding about the thing the audit is named after. It is the audit saying it
 * could not get far enough to look. The note names which fault it hit, because
 * a note that cannot name the fault is the status function defect this
 * repository already records at the MFA lockout.
 */
const probeFailure = (role, fault) => ({ id: null, email: null, role, cookie: null, fault });

/**
 * The first fault among some probes, or null when every one of them was built.
 *
 * Callers use it to choose between COULD NOT TELL and a real verdict. It reads
 * the `fault` a failed build carries, and falls back to naming the cookie when
 * a probe was built but never reached a session, because those are different
 * sentences and a reader needs to know which one they are looking at.
 */
export function probeFault(probes) {
  for (const [name, probe] of Object.entries(probes)) {
    if (!probe) return `${name}: no probe was returned at all`;
    if (probe.fault) return `${name}: ${probe.fault}`;
    if (!probe.cookie) return `${name}: built, but the sign in returned no cookie`;
  }
  return null;
}

/** The sentence every superseded probe account carries. */
const PROBE_SUPERSEDED_REASON =
  "An audit probe account, superseded at teardown. It cannot be deleted: 0048 refuses DELETE on every account, because a record of what somebody was charged must outlive the account.";

/**
 * Retire a probe account, which since 0048 means superseding it.
 *
 * ======================================================================
 * THE DELETE STOPPED WORKING AND NOTHING SAID SO.
 * ======================================================================
 *
 * 0048 refuses DELETE on every customer account, because a record of what
 * somebody was charged must outlive the account. Three teardowns went on
 * calling `.delete()` and DISCARDING THE ERROR, so every probe account leaked
 * and the board stayed green: 26 accumulated on development in one day before
 * anybody counted them.
 *
 * It was found at Phase 14's gate zero by counting rows rather than by any
 * check, which is the same shape as every other finding in that survey: the
 * thing nobody is looking at.
 *
 * SUPERSEDING IS THE SANCTIONED ACT and it is what the operator's ruling says a
 * retired account becomes. The reason and the actor are required by a check
 * constraint, so a probe cannot be retired anonymously either.
 *
 * It does NOT delete the client beneath it, because an account referencing a
 * client keeps that client alive and deleting it would fail for a second
 * reason.
 */
export async function supersedeProbeAccount(d, accountId) {
  if (!accountId) return { ok: false, error: "no account id" };
  const { error } = await d
    .from("eng_customer_accounts")
    .update({
      superseded_at: new Date().toISOString(),
      superseded_reason: PROBE_SUPERSEDED_REASON,
      superseded_by_email: `teardown@${PROBE_DOMAIN}`,
    })
    .eq("id", accountId)
    .is("superseded_at", null);
  return error ? { ok: false, error: error.message } : { ok: true };
}

const made = [];
const partnersMade = [];
let db = null;

/**
 * A test seam, and a narrow one on purpose.
 *
 * The teardowns' interesting branch is a delete being REFUSED, and reproducing
 * that against the real database means creating a row that cannot be removed,
 * which is the silt the fix exists to prevent. So a proof injects a client whose
 * deletes refuse on command.
 *
 * WHY A SEAM RATHER THAN PATCHING THE MODULE. A module level constant is read
 * once and a fresh import is not fresh enough, which CLAUDE.md records costing
 * three runs in one night. A function the proof calls is the only version that
 * works in process.
 *
 * It is reset to null by the proof when it finishes. Nothing in the suite calls
 * it, and a non-null value here outside a proof would mean a test client is
 * serving a real run, which is why it is named the way it is.
 */
let injectedForTests = null;
export function __setProbeClientForTests(fake) {
  injectedForTests = fake;
  db = null;
}

/**
 * THE ONE PERMANENT DEVELOPMENT FIXTURE ENGINEER. Operator ruling, 2026-10-23.
 *
 * Every walk or audit that creates records which refuse deletion (a seal act,
 * a scope addendum) records them against this account and no other, so no
 * probe is ever pinned again. Found by its fixed address, created only the
 * first time it is asked for, and on KEPT_PROBES, so the sweep keeps it and
 * names it. Development only: the client refuses production. Never deleted,
 * never suspended by a run.
 */
/*
 * Digits in the probe range no Texas licence can hold (nine digits from 900; a
 * Texas PE number is six), because 0089's seal doors take a licence that is
 * digits only. Robert's instruction of 2026-10-25. It was "AUDIT-FIXTURE-PE",
 * and the account is permanent, so the row found is brought to this value
 * rather than waiting for a creation that never comes again.
 */
export const FIXTURE_ENGINEER_LICENCE = "900000003";
export async function fixtureEngineer(label = "fixture engineer") {
  const d = client(label);
  if (!d) return { ok: false, error: "no development client" };
  const { data: found, error } = await d
    .from("eng_profiles")
    .select("id, email, role, status, license_number")
    .eq("email", FIXTURE_ENGINEER_EMAIL)
    .maybeSingle();
  if (error) return { ok: false, error: `the fixture engineer could not be read: ${error.message}` };
  if (found && found.license_number !== FIXTURE_ENGINEER_LICENCE) {
    const { error: lErr } = await d.from("eng_profiles").update({ license_number: FIXTURE_ENGINEER_LICENCE }).eq("id", found.id);
    if (lErr) return { ok: false, error: `the fixture engineer's licence could not be brought to ${FIXTURE_ENGINEER_LICENCE}: ${lErr.message}` };
  }
  if (found) return { ok: true, id: found.id, email: found.email, created: false };
  const { data, error: cErr } = await d.auth.admin.createUser({
    email: FIXTURE_ENGINEER_EMAIL,
    password: `fixture-${randomBytes(24).toString("hex")}`,
    email_confirm: true,
  });
  if (cErr || !data?.user) return { ok: false, error: `createUser: ${cErr?.message ?? "no user came back"}` };
  const { error: pErr } = await d.from("eng_profiles").insert({
    id: data.user.id,
    email: FIXTURE_ENGINEER_EMAIL,
    display_name: "Development fixture engineer, not a real person",
    role: "engineer",
    status: "active",
    is_demo: true,
    license_number: FIXTURE_ENGINEER_LICENCE,
  });
  if (pErr) return { ok: false, error: `profile: ${pErr.message}` };
  return { ok: true, id: data.user.id, email: FIXTURE_ENGINEER_EMAIL, created: true };
}

function client(label) {
  if (injectedForTests) return injectedForTests;
  if (!db) db = auditClient(label, { neverProduction: true });
  return db;
}

/**
 * Create an account in the given role and sign it in.
 *
 * Never throws. When anything in the build fails it returns a probe shaped
 * object with a null cookie and a `fault` naming what went wrong, so a caller
 * can report "this was not measured" rather than dying halfway through a run
 * and leaving the earlier accounts behind.
 *
 * It used to return a bare null here, and that sentence is the whole reason for
 * the note at the top of this file: four different faults arrived at the caller
 * as one indistinguishable value, and four audits turned that value into a
 * failed check about something they had not looked at.
 *
 * `{ pending: true }` hands back a session WAITING ON ITS SECOND FACTOR rather
 * than a full one: the account enrols a real factor exactly as above, then signs
 * in again with its password alone, which lands on /portal/mfa. That is the
 * only session the challenge screen renders for (Robert's answer 6 of
 * 2026-11-24, given as 7242473646). A pending session lives ten minutes
 * (PENDING_TTL_SECONDS in src/lib/ops-session.ts), so the probe also carries
 * `pendingCookie()`, which signs in again for a fresh one: a caller measuring
 * the screen late in a long run asks for it at that moment rather than using
 * one that has lapsed and been redirected to the sign in screen.
 */
export async function createProbe(base, role, label = "audit", opts = {}) {
  const d = client(label);
  if (!d) return probeFailure(role, "no database client, so no probe account could be made");

  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const email = `probe-${stamp}@${PROBE_DOMAIN}`;
  const password = `probe-${stamp}-${label}`;

  /*
   * THE THROW IS CAUGHT HERE RATHER THAN LEFT TO THE CALLER, because a
   * transport error out of this call is what produced the 2026-09-23 board:
   * `fetch failed` reached a caller's catch block and became a failed check.
   * Caught here it becomes a fault with a name, and every caller gets the same
   * answer whether the client refused or the network did.
   */
  let data = null;
  let error = null;
  try {
    /* The id is named so a network fault on the create is retriable after a
     * read confirms it did not land (transient-retry.mjs, 2026-10-09). */
    ({ data, error } = await d.auth.admin.createUser({ id: randomUUID(), email, password, email_confirm: true }));
  } catch (err) {
    return probeFailure(role, `creating the account threw: ${err instanceof Error ? err.message : String(err)}`);
  }
  if (error || !data?.user) {
    return probeFailure(role, `creating the account was refused: ${error?.message ?? "no user came back"}`);
  }

  const { error: pErr } = await d.from("eng_profiles").insert({
    id: data.user.id,
    email,
    display_name: `Audit Probe ${role}`,
    role,
    status: "active",
    /*
     * AN AUDIT PROBE IS A DEMONSTRATION RECORD, AND SAYS SO IN THE DATABASE.
     *
     * Marked at creation rather than relied on to be cleaned up. destroyProbes
     * sweeps the whole domain precisely because a run that crashes leaves
     * accounts behind, and a leftover probe engineer with is_demo false would
     * appear by name on the production report's per-engineer breakdown with a
     * dollar figure beside it. Phase 12 Section 2.
     */
    is_demo: true,
  });
  if (pErr) {
    await d.auth.admin.deleteUser(data.user.id).catch(() => {});
    return probeFailure(role, `the profile insert was rejected: ${pErr.message}`);
  }

  made.push({ id: data.user.id, email });

  /*
   * SIGN IN AND FINISH WHATEVER THE ACCOUNT NEEDS.
   *
   * Since 0024 the admin and engineer roles require a second factor, so a plain
   * sign in for those returns a PENDING session that opens nothing. signInFully
   * completes the real enrolment against the real endpoint and hands back a
   * full cookie.
   *
   * Enrolling rather than exempting is deliberate and is argued at the top of
   * scripts/lib/probe-mfa.mjs: an audit that avoids the requirement it made
   * true is measuring a system that no longer exists.
   */
  const signedIn = await signInFully(base, email, password);

  /*
   * A PROBE WITHOUT A COOKIE IS A PROBE THAT HANGS SOMEBODY ELSE.
   *
   * Returning cookie: null let every browser audit downstream navigate a portal
   * route signed out, land on the login screen, and wait for a selector that
   * never appears. The first run after the second factor landed did exactly
   * that and sat for fifty one minutes before anybody looked at it.
   *
   * The cause was mundane, MFA_ENCRYPTION_KEY absent from .env.local, and the
   * symptom was a HANG rather than a failure, which is the worse of the two: a
   * failure names itself in seconds and a hang looks like slow work.
   *
   * So the reason is printed once, here, where it is known. The null still goes
   * back for the caller to handle, because inventing a cookie would be worse
   * than either.
   */
  if (!signedIn.cookie) {
    console.error(
      "[portal-probe] " + role + " could not reach a full session: " + (signedIn.error ?? "no cookie"),
    );
  }

  /*
   * THE PENDING VARIANT. Only from a full session, so the factor it is pending
   * on is one that was really enrolled. The redirect is read, as signInFully
   * reads it: a sign in that does not land on the challenge is a fault named
   * here, never a cookie handed on as if it were pending.
   */
  if (opts.pending && signedIn.cookie) {
    const pendingCookie = async () => {
      const again = await signInOnly(base, email, password);
      if (!again.ok) return { cookie: null, fault: `the second sign in was refused: HTTP ${again.status}` };
      if (again.redirect !== "/portal/mfa") {
        return { cookie: null, fault: `the second sign in landed on ${again.redirect ?? "nothing"}, not the challenge at /portal/mfa` };
      }
      return { cookie: again.cookie, fault: null };
    };
    const first = await pendingCookie();
    return { id: data.user.id, email, role, cookie: first.cookie, fault: first.fault, pending: true, pendingCookie };
  }

  /* A sign in that fails is a fault too, and says so to the caller as well as
   * on stderr: a caller printing `fault` would otherwise print null for it. */
  return {
    id: data.user.id,
    email,
    role,
    cookie: signedIn.cookie,
    fault: signedIn.cookie ? null : `signing in did not reach a full session: ${signedIn.error ?? "no cookie"}`,
  };
}

/**
 * A signed in PARTNER, which is a different principal and a different cookie.
 *
 * WHY IT GOES THROUGH THE REAL SET PASSWORD FLOW
 * ----------------------------------------------
 * A partner's password is scrypt hashed in the application, so an audit cannot
 * write one directly without reimplementing the hashing, and an audit that
 * reimplements the thing it is testing is measuring its own copy.
 *
 * So this writes a token row, which is a sha256 the audit CAN compute, and then
 * posts it to /api/partner/set-password exactly as a person would. The account
 * that comes out the other end was made the way real accounts are made, and the
 * flow itself is exercised as a side effect.
 *
 * The partner code is obviously fake and the organisation says so, because a
 * probe partner appearing in a list somewhere should read as a probe.
 */
/** The failure shape for the two non staff probes. See `probeFailure` above. */
const partnerFailure = (fault) => ({ partnerId: null, userId: null, email: null, cookie: null, fault });
const customerFailure = (fault) => ({ accountId: null, userId: null, email: null, cookie: null, fault });

export async function createPartnerProbe(base, label = "audit") {
  const d = client(label);
  if (!d) return partnerFailure("no database client, so no partner probe could be made");

  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const email = `probe-partner-${stamp}@${PROBE_DOMAIN}`;
  const password = `probe-${stamp}-${label}-partner`;

  const { data: partner, error: pErr } = await d
    .from("eng_partners")
    .insert({
      organisation: "Audit Probe Partner",
      contact_name: "Audit Probe",
      contact_email: email,
      code: `probe-${stamp}`,
      status: "active",
      /* For the reason recorded on the staff probe above. */
      is_demo: true,
    })
    .select("id")
    .single();
  if (pErr || !partner) return partnerFailure(`the partner insert was rejected: ${pErr?.message ?? "no row came back"}`);

  const { data: user, error: uErr } = await d
    .from("eng_partner_users")
    .insert({
      partner_id: partner.id,
      email,
      display_name: "Audit Probe",
      status: "invited",
    })
    .select("id")
    .single();
  if (uErr || !user) {
    await d.from("eng_partners").delete().eq("id", partner.id);
    return partnerFailure(`the partner user insert was rejected: ${uErr?.message ?? "no row came back"}`);
  }

  partnersMade.push({ partnerId: partner.id, userId: user.id, email });

  const token = randomBytes(32).toString("base64url");
  const { error: tErr } = await d.from("eng_partner_tokens").insert({
    user_id: user.id,
    purpose: "set_password",
    token_hash: createHash("sha256").update(token, "utf8").digest("hex"),
    expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });
  if (tErr) return partnerFailure(`the set password token insert was rejected: ${tErr.message}`);

  const set = await fetch(`${base}/api/partner/set-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  });
  if (!set.ok) {
    return {
      partnerId: partner.id,
      userId: user.id,
      email,
      cookie: null,
      fault: `setting the partner password was refused (HTTP ${set.status})`,
    };
  }

  const res = await fetch(`${base}/api/partner/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const m = (res.headers.get("set-cookie") ?? "").match(/eng_partner=([^;]+)/);

  return { partnerId: partner.id, userId: user.id, email, cookie: m ? m[1] : null, fault: null };
}

const customersMade = [];

/**
 * A customer who can open the account surface.
 *
 * WHY THIS EXISTS NOW
 * -------------------
 * The account surface shipped in Phase 8 Section 1 and no browser audit had ever
 * opened it: contrast, mobile, overflow and forms all measured the portal and
 * the public site and nothing else. The reason was not a decision, it was that
 * opening it needed a session and no probe made one, so it sat outside every
 * list. The surface inventory this now feeds exists to stop that happening
 * again; this is the piece that makes the account half of it reachable.
 *
 * FOUR ROWS, BECAUSE THE SCHEMA MEANS IT
 * --------------------------------------
 * A customer user belongs to an account, an account belongs to a client, and a
 * client is the firm's record of an organisation. Short circuiting any of that
 * would be inventing a shape the product does not have.
 *
 * The password is set through the REAL set password endpoint rather than by
 * writing a hash here, for the same reason the partner probe does it: a probe
 * that reimplements hashing is a probe measuring its own copy of the thing it
 * is testing.
 */
export async function createCustomerProbe(base, label = "audit") {
  const d = client(label);
  if (!d) return customerFailure("no database client, so no customer probe could be made");

  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const email = `probe-customer-${stamp}@${PROBE_DOMAIN}`;
  const password = `probe-${stamp}-${label}-customer`;

  const { data: clientRow, error: cErr } = await d
    .from("eng_clients")
    .insert({ kind: "organization", name: "Audit Probe Company", email, status: "active", is_demo: true })
    .select("id")
    .single();
  if (cErr || !clientRow) return customerFailure(`the client insert was rejected: ${cErr?.message ?? "no row came back"}`);

  const { data: account, error: aErr } = await d
    .from("eng_customer_accounts")
    .insert({ site: "254", client_id: clientRow.id, status: "active", billing_mode: "card" })
    .select("id")
    .single();
  if (aErr || !account) {
    await d.from("eng_clients").delete().eq("id", clientRow.id);
    return customerFailure(`the customer account insert was rejected: ${aErr?.message ?? "no row came back"}`);
  }

  const { data: user, error: uErr } = await d
    .from("eng_customer_users")
    .insert({
      account_id: account.id,
      email,
      display_name: "Audit Probe Customer",
      status: "invited",
      account_role: "owner",
    })
    .select("id")
    .single();
  if (uErr || !user) {
    await supersedeProbeAccount(d, account.id);
    await d.from("eng_clients").delete().eq("id", clientRow.id);
    return customerFailure(`the customer user insert was rejected: ${uErr?.message ?? "no row came back"}`);
  }

  customersMade.push({ clientId: clientRow.id, accountId: account.id, userId: user.id, email });

  const token = randomBytes(32).toString("base64url");
  const { error: tErr } = await d.from("eng_customer_auth_tokens").insert({
    customer_user_id: user.id,
    purpose: "set_password",
    token_hash: createHash("sha256").update(token, "utf8").digest("hex"),
    expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });
  if (tErr) {
    return {
      accountId: account.id,
      userId: user.id,
      email,
      cookie: null,
      fault: `the set password token insert was rejected: ${tErr.message}`,
    };
  }

  const set = await fetch(`${base}/api/account/set-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  });
  if (!set.ok) {
    return {
      accountId: account.id,
      userId: user.id,
      email,
      cookie: null,
      fault: `setting the customer password was refused (HTTP ${set.status})`,
    };
  }

  const res = await fetch(`${base}/api/account/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const m = (res.headers.get("set-cookie") ?? "").match(/eng_customer=([^;]+)/);

  return { accountId: account.id, userId: user.id, email, cookie: m ? m[1] : null, fault: null };
}

/** The customer cookie, shaped for a Playwright context. */
export function customerCookieFor(probe, base) {
  if (!probe?.cookie) return [];
  const url = new URL(base);
  return [
    {
      name: "eng_customer",
      value: probe.cookie,
      domain: url.hostname,
      path: "/",
      httpOnly: true,
      secure: url.protocol === "https:",
      sameSite: "Lax",
    },
  ];
}

/*
 * ===========================================================================
 * THE AUDIT SEED, AND SIGNING IN AS ITS OWNER. Operator ruling of 2026-10-09:
 * the audit seed makes one partner statement and one customer bulk order,
 * once, demo-marked, so the two screens that need a record the signed in
 * person OWNS can be measured.
 * ===========================================================================
 *
 * SEEDED ROWS ARE MARKED "seed-" AND NO SWEEP MAY TOUCH THEM. Every sweep in
 * this file matches the probe domain, and the operator ruled that seeded
 * accounts use only that domain, so without the marker the next teardown of
 * ANY audit would take a seeded owner: destroyCustomerProbes deletes every user
 * of a swept account and supersedes it, and destroyPartnerProbes suspends a
 * swept partner. Both sweeps exclude "seed-" addresses.
 *
 * A PROBE USER ATTACHED TO A SEEDED OWNER is "seed-attach-...", so the sweeps
 * leave it alone too, and detachSeedUsers removes exactly those: the user and
 * its tokens, from this run or one that died, and never the account or the
 * partner it was attached to. Its verification reads both user tables for the
 * marker, which is the thing that can sign in.
 */
export const SEED_MARK = "seed-";
const ATTACH_MARK = "seed-attach-";

/**
 * WHAT A TEARDOWN WOULD SWEEP, asked without sweeping. destroyPartnerProbes and
 * destroyCustomerProbes take their subjects from these two and nowhere else,
 * so scripts/proofs/a-teardown-never-takes-the-seed.mjs can prove a seeded owner
 * and an attached reader are out of scope without deleting anything.
 */
export function partnerSweepSubjects(d) {
  return d
    .from("eng_partners")
    .select("id, contact_email")
    .like("contact_email", `%@${PROBE_DOMAIN}`)
    .not("contact_email", "like", `${SEED_MARK}%`);
}
export function customerSweepUsers(d) {
  return d
    .from("eng_customer_users")
    .select("id, account_id, email")
    .like("email", `%@${PROBE_DOMAIN}`)
    .not("email", "like", `${SEED_MARK}%`);
}

async function setAndSignIn(base, kind, email, password, userId, d) {
  const token = randomBytes(32).toString("base64url");
  const table = kind === "partner" ? "eng_partner_tokens" : "eng_customer_auth_tokens";
  const owner = kind === "partner" ? { user_id: userId } : { customer_user_id: userId };
  const { error: tErr } = await d.from(table).insert({
    ...owner,
    purpose: "set_password",
    token_hash: createHash("sha256").update(token, "utf8").digest("hex"),
    expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });
  if (tErr) return { cookie: null, fault: `the set password token insert was rejected: ${tErr.message}` };
  const api = kind === "partner" ? "partner" : "account";
  const set = await fetch(`${base}/api/${api}/set-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ token, password }),
  });
  /*
   * The refusal's own sentence, not only its status. Board 42049099563
   * (2026-11-05) failed here with "HTTP 400" alone, and the route answers 400
   * for several different faults: a short password, an invalid, expired or
   * spent link, a suspended holder, and a database read or write that failed. Only
   * the sentence says which, and the next red has to.
   */
  if (!set.ok) {
    const said = await set.json().then((b) => (typeof b?.error === "string" ? b.error : "")).catch(() => "");
    return { cookie: null, fault: `setting the password was refused (HTTP ${set.status}${said ? `: ${said}` : ""})` };
  }
  const res = await fetch(`${base}/api/${api}/session`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const name = kind === "partner" ? "eng_partner" : "eng_customer";
  const m = (res.headers.get("set-cookie") ?? "").match(new RegExp(`${name}=([^;]+)`));
  return m ? { cookie: m[1], fault: null } : { cookie: null, fault: `signing in returned no ${name} cookie (HTTP ${res.status})` };
}

/** A partner user attached to an existing (seeded) partner, signed in. */
export async function attachPartnerUser(base, label, partnerId) {
  const d = client(label);
  if (!d) return partnerFailure("no database client, so no user could be attached");
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const email = `${ATTACH_MARK}partner-${stamp}@${PROBE_DOMAIN}`;
  const { data: user, error } = await d
    .from("eng_partner_users")
    .insert({ partner_id: partnerId, email, display_name: "Audit Seed Reader", status: "invited" })
    .select("id")
    .single();
  if (error || !user) return partnerFailure(`the attached partner user insert was rejected: ${error?.message ?? "no row came back"}`);
  const s = await setAndSignIn(base, "partner", email, `seed-${stamp}-${label}`, user.id, d);
  return { partnerId, userId: user.id, email, cookie: s.cookie, fault: s.fault };
}

/** A customer user attached to an existing (seeded or adopted) account, signed in. */
export async function attachCustomerUser(base, label, accountId) {
  const d = client(label);
  if (!d) return customerFailure("no database client, so no user could be attached");
  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const email = `${ATTACH_MARK}customer-${stamp}@${PROBE_DOMAIN}`;
  const { data: user, error } = await d
    .from("eng_customer_users")
    .insert({ account_id: accountId, email, display_name: "Audit Seed Reader", status: "invited", account_role: "member" })
    .select("id")
    .single();
  if (error || !user) return customerFailure(`the attached customer user insert was rejected: ${error?.message ?? "no row came back"}`);
  const s = await setAndSignIn(base, "customer", email, `seed-${stamp}-${label}`, user.id, d);
  return { accountId, userId: user.id, email, cookie: s.cookie, fault: s.fault };
}

/**
 * Remove every attached seed reader, this run's and any a dead run left. Users
 * and their tokens only; never an account, a client or a partner. Every error
 * is kept, and the verification reads both user tables for the marker.
 */
export async function detachSeedUsers(label = "audit") {
  const d = client(label);
  if (!d) return { ok: true, left: 0, note: "no database client, nothing was attached" };
  const like = `${ATTACH_MARK}%@${PROBE_DOMAIN}`;
  const errors = [];
  const { data: pu } = await d.from("eng_partner_users").select("id").like("email", like);
  for (const u of pu ?? []) {
    const { error: te } = await d.from("eng_partner_tokens").delete().eq("user_id", u.id);
    if (te) errors.push(`partner tokens ${u.id}: ${te.message}`);
    const { error: ue } = await d.from("eng_partner_users").delete().eq("id", u.id);
    if (ue) errors.push(`partner user ${u.id}: ${ue.message}`);
  }
  const { data: cu } = await d.from("eng_customer_users").select("id").like("email", like);
  for (const u of cu ?? []) {
    const { error: te } = await d.from("eng_customer_auth_tokens").delete().eq("customer_user_id", u.id);
    if (te) errors.push(`customer tokens ${u.id}: ${te.message}`);
    const { error: ue } = await d.from("eng_customer_users").delete().eq("id", u.id);
    if (ue) errors.push(`customer user ${u.id}: ${ue.message}`);
  }
  const { data: pl } = await d.from("eng_partner_users").select("id").like("email", like);
  const { data: cl } = await d.from("eng_customer_users").select("id").like("email", like);
  const left = (pl ?? []).length + (cl ?? []).length;
  return {
    ok: left === 0 && errors.length === 0,
    left,
    note: `${(pu ?? []).length + (cu ?? []).length} attached reader(s) removed${errors.length ? `; ${errors.join("; ")}` : ""}`,
  };
}

/**
 * Remove every customer probe, and verify.
 *
 * Ordered by the foreign keys rather than by hope: users cascade from the
 * account, the account restricts the client, so the client goes last. A failed
 * delete is reported rather than swallowed, because an account left behind on
 * development is one the operator's own screens will show them.
 */
/**
 * ===========================================================================
 * THE CUSTOMER TEARDOWN. REWRITTEN 2026-10-03 AFTER IT LEFT 641 ROWS BEHIND.
 * Operator ruling, the same day.
 * ===========================================================================
 *
 * WHAT IT DID, AND WHY IT SAID ok. It deleted the customer user, SUPERSEDED the
 * account, then attempted `delete from eng_clients`. That delete is refused
 * every single time: `eng_customer_accounts.client_id` is `on delete restrict`
 * and the account was superseded rather than removed, so it still references the
 * client. THE DELETE'S RETURN VALUE WAS NEVER READ, so the refusal was silent.
 * `left` was then computed by counting `eng_customer_users`, which really was
 * zero, and it returned ok.
 *
 * On 2026-10-03 that had put 641 client rows and 641 accounts on development,
 * the oldest from 2026-09-14. No credential among them, and all 641 correctly
 * marked is_demo, so no figure was wrong. It was nineteen days of silt on the
 * database every audit points at, behind a green line.
 *
 * IT IS THE 2026-09-22 RULING REPEATING IN A SECOND HELPER. That one says: ask
 * what the verification reads, and whether it is the same thing the action read.
 * Here the action was refused on eng_clients and the verification counted
 * eng_customer_users, so the two could never disagree.
 *
 * THREE THINGS CHANGE.
 *
 *   1. EVERY DELETE'S ERROR IS READ AND REPORTED. No `.catch(() => {})`, no
 *      ignored result. The ruling names that silence as how the earlier strays
 *      got there.
 *
 *   2. `left` COUNTS ALL THREE TABLES: eng_customer_users, eng_customer_accounts
 *      and eng_clients. A teardown that cannot remove a client now says so.
 *
 *   3. THE SUBJECT IS DERIVED FROM BOTH ENDS. It used to start from
 *      eng_customer_users alone, so once a user row was gone its account and
 *      client were unreachable for ever: the first successful run orphaned them
 *      and no later run could see them. It now also sweeps eng_clients by
 *      address, which is what makes the existing silt reachable at all.
 *
 * AND PROBE ACCOUNTS ARE HARD DELETED, ON DEVELOPMENT ONLY. Operator ruling,
 * 2026-10-03: "Probe accounts may be hard-deleted on development only. The
 * superseded-never-deleted rule stands for real accounts and for production
 * without exception."
 *
 * The guard is an explicit ref comparison rather than a trust in the caller.
 * `auditClient` already refuses production before a client exists, which makes
 * this the second lock rather than the only one, and a second lock on a delete
 * that bypasses a standing rule is cheap.
 */
export async function destroyCustomerProbes(label = "audit", options = {}) {
  /*
   * =======================================================================
   * TWO SCOPES, AND THE DEFAULT CANNOT REACH A ROW THIS RUN DID NOT MAKE.
   * Operator ruling, 2026-10-03.
   * =======================================================================
   *
   * THE FIX THAT MADE THE SILT REACHABLE ALSO MADE EVERY AUDIT ABLE TO DELETE
   * IT. Sweeping eng_clients by address is what finds a chain whose user row is
   * already gone, which is the whole repair. It also means an ordinary audit
   * calling this helper would mass delete 641 historical rows as a side effect,
   * with no transaction, no count assertion and no dry run: the outcome the
   * operator approved, by the route he explicitly guarded against.
   *
   * So the sweep is opt in.
   *
   *   own     the default. What THIS RUN created, plus accounts reachable from a
   *           CURRENT probe user row. It cannot see an orphaned client, which is
   *           the limitation that caused the silt, and that is now a deliberate
   *           bound rather than an accident: an audit should not be able to
   *           delete history it knows nothing about.
   *
   *   domain  the whole probe domain. Refused unless the caller ALSO passes the
   *           development ref, so reaching it takes two deliberate acts and
   *           neither is a default.
   *
   * THE REF IS PASSED IN RATHER THAN READ HERE, and that is the point of it. A
   * helper that reads its own environment can be made to say yes by the
   * environment; a caller that has to name the ref has stated an intention.
   */
  const { scope = "own", developmentRef = null } = options;

  if (scope !== "own" && scope !== "domain") {
    return { ok: false, left: 0, note: `unknown scope "${scope}"; it is "own" or "domain"` };
  }
  if (scope === "domain" && developmentRef !== DEVELOPMENT_REF) {
    return {
      ok: false,
      left: 0,
      refusedScope: true,
      note:
        'the "domain" scope sweeps every probe row on the database, including rows this run did not create. ' +
        "It is refused unless the caller passes developmentRef explicitly.",
    };
  }

  const d = client(label);
  if (!d) return { ok: true, left: 0, note: "no database client, nothing was created" };

  const onDevelopment = refOf(process.env.SUPABASE_URL) === DEVELOPMENT_REF;
  const errors = [];
  const kept = [];

  /*
   * The subject. Under `own` the client end is NOT swept, so an orphan stays an
   * orphan and this run touches only what it can account for.
   */
  /*
   * Seeded readers ("seed-attach-") are never swept here: their account is a
   * seeded or adopted demonstration account, and this sweep deletes every user
   * of a swept account and supersedes it. detachSeedUsers removes them.
   */
  const { data: strayUsers } = await customerSweepUsers(d);

  let strayClients = [];
  if (scope === "domain") {
    const { data } = await d
      .from("eng_clients")
      .select("id")
      .like("email", `%@${PROBE_DOMAIN}`)
      .not("email", "like", `${SEED_MARK}%`)
      .eq("is_demo", true);
    strayClients = data ?? [];
  }

  const accounts = new Set(
    [...customersMade.map((c) => c.accountId), ...(strayUsers ?? []).map((r) => r.account_id)].filter(
      Boolean,
    ),
  );
  /* Accounts reachable only from the client end, which is the silt. Domain only. */
  for (const c of strayClients) {
    const { data: viaClient } = await d
      .from("eng_customer_accounts")
      .select("id")
      .eq("client_id", c.id);
    for (const a of viaClient ?? []) accounts.add(a.id);
  }

  const clientIds = new Set(strayClients.map((c) => c.id));

  for (const id of accounts) {
    const { data: account } = await d
      .from("eng_customer_accounts")
      .select("client_id")
      .eq("id", id)
      .maybeSingle();
    if (account?.client_id) clientIds.add(account.client_id);

    const { error: ue } = await d.from("eng_customer_users").delete().eq("account_id", id);
    if (ue) errors.push(`eng_customer_users for account ${id}: ${ue.message}`);

    /*
     * ====================================================================
     * THE ACCOUNT IS SUPERSEDED. THERE IS NO DELETE PATH AND THERE WAS NEVER
     * GOING TO BE ONE. Operator ruling withdrawn 2026-10-03.
     * ====================================================================
     *
     * A hard delete on development was ruled and then withdrawn the same day,
     * because the database refuses it everywhere. Migration 0048 installs
     * `eng_forbid_account_delete()`, a trigger that raises on EVERY delete
     * against this table:
     *
     *   "An account is superseded, never deleted. Set superseded_at with a
     *    reason and an actor. The orders, statements and trade prices attached
     *    to it are the record of what somebody was charged."
     *
     * 0048's own notes say it refuses every delete rather than only priced
     * accounts, because a guarantee that holds "only for accounts that happen
     * to have been priced" is one nobody can state.
     *
     * THE ATTEMPT IS REMOVED RATHER THAN LEFT TO FAIL, on his instruction. A
     * call that is refused every time is a path somebody later reads as
     * possible, and its error handling is dead code that looks live.
     */
    const sup = await supersedeProbeAccount(d, id);
    kept.push(
      `eng_customer_accounts ${id}: superseded, never deleted (migration 0048)${sup ? "" : ", and the supersede did not take"}`,
    );
  }

  /*
   * A CLIENT IS ONLY DELETABLE WHEN NOTHING HOLDS IT, which after the above
   * means when no account references it. Asked rather than attempted, for the
   * same reason: `eng_customer_accounts_client_id_fkey` is `on delete restrict`,
   * so a client whose account survives can never go, and firing a delete at it
   * every run produced the error that masked the real state for nineteen days.
   */
  for (const cid of clientIds) {
    const { data: holders } = await d
      .from("eng_customer_accounts")
      .select("id")
      .eq("client_id", cid);
    if ((holders ?? []).length > 0) {
      kept.push(
        `eng_clients ${cid}: held by ${(holders ?? []).length} superseded account(s) through eng_customer_accounts_client_id_fkey, which is on delete restrict`,
      );
      continue;
    }
    const { error: ce } = await d.from("eng_clients").delete().eq("id", cid);
    if (ce) errors.push(`eng_clients ${cid}: ${ce.message}`);
  }
  customersMade.length = 0;

  /*
   * ALL THREE TABLES, which is the whole point. The old version read one.
   */
  /*
   * ======================================================================
   * THE COUNT IS SCOPED THE SAME WAY THE SWEEP IS.
   * ======================================================================
   *
   * Counting the whole domain under `own` would report 641 left on every
   * ordinary audit and return ok false for ever, which is a permanent red
   * about rows the run was never responsible for. A red everybody learns to
   * expect is where the next real one hides, and this file's neighbour records
   * that in those words.
   *
   * So `own` asks about the rows it was accountable for: the ones it created,
   * and anything still reachable from a probe USER row, which is the state it
   * is responsible for leaving clean. `domain` asks about everything, because
   * that is what it swept.
   */
  const counts = {};
  /*
   * A COUNT THAT COULD NOT BE READ IS NOT ZERO. Robert's ruling D1, 2026-12-27.
   * Until then every read below took data without error, so a failed read
   * counted as nothing left and the teardown reported clean over rows nobody
   * had looked at. Each failure is named here and the result is not ok.
   */
  const unread = [];
  const counted = (table, data, error) => {
    if (error || !Array.isArray(data)) {
      unread.push(`${table}: ${error ? error.message : "the read returned no rows array"}`);
      return null;
    }
    return data.length;
  };
  if (scope === "domain") {
    for (const [table, column] of [
      ["eng_customer_users", "email"],
      ["eng_clients", "email"],
    ]) {
      const { data, error } = await d
        .from(table)
        .select("id")
        .like(column, `%@${PROBE_DOMAIN}`)
        .not(column, "like", `${SEED_MARK}%`);
      counts[table] = counted(table, data, error);
    }
    const { data: acctLeft, error: acctError } = await d
      .from("eng_customer_accounts")
      .select("id, eng_clients!inner(email)")
      .like("eng_clients.email", `%@${PROBE_DOMAIN}`);
    counts.eng_customer_accounts = counted("eng_customer_accounts", acctLeft, acctError);
  } else {
    /* Anything that can still sign in, which is the half that matters most. */
    const { data: usersLeft, error: usersError } = await d
      .from("eng_customer_users")
      .select("id")
      .like("email", `%@${PROBE_DOMAIN}`)
      .not("email", "like", `${SEED_MARK}%`);
    counts.eng_customer_users = counted("eng_customer_users", usersLeft, usersError);

    /* And the rows THIS RUN made, asked for by id rather than by address. */
    const mineClients = [...clientIds];
    const mineAccounts = [...accounts];
    counts.eng_clients = 0;
    counts.eng_customer_accounts = 0;
    if (mineClients.length) {
      const { data, error } = await d.from("eng_clients").select("id").in("id", mineClients);
      counts.eng_clients = counted("eng_clients", data, error);
    }
    if (mineAccounts.length) {
      const { data, error } = await d.from("eng_customer_accounts").select("id").in("id", mineAccounts);
      counts.eng_customer_accounts = counted("eng_customer_accounts", data, error);
    }
  }

  /*
   * ======================================================================
   * KEPT IS NOT LEFT BEHIND. Operator ruling, 2026-10-03.
   * ======================================================================
   *
   * "Teardown supersedes probe accounts and reports them as kept by design,
   * with the 0048 reason, NOT as a failure."
   *
   * The first version counted the superseded account and the client it holds
   * towards `left`, so an ordinary run returned ok false with left 2 every
   * time. That is a permanent red about the schema working exactly as designed,
   * and this file's neighbour already records what a red everybody expects does
   * to the next real one.
   *
   * So `left` is what should NOT be there: anything that can still sign in, and
   * any delete that failed for a reason nobody predicted. What the schema
   * refuses by design is in `kept`, counted and named, and says why.
   *
   * It is the same three valued answer the board uses. A refusal that was
   * designed is not a failure, and calling it one teaches people to skip the
   * line.
   */
  const keptIds = new Set(
    kept.map((k) => (k.match(/\b([0-9a-f-]{36})\b/) ?? [])[1]).filter(Boolean),
  );
  const left = counts.eng_customer_users;

  return {
    ok: left === 0 && errors.length === 0 && unread.length === 0,
    left,
    scope,
    counts,
    errors,
    /** Counts that could not be read, so this teardown is not known to be clean. */
    unread,
    /** Per run, as the operator asked: what could not be removed, and why. */
    kept,
    keptCount: kept.length,
    note: unread.length
      ? `COULD NOT TELL whether teardown is clean: ${unread.length} count(s) could not be read: ${unread.join(" | ")}`
      : left === 0 && errors.length === 0
        ? `nothing that can sign in remains (scope ${scope})${kept.length ? `; ${kept.length} row(s) kept by design: ${kept.join(" | ")}` : ""}`
        : `${counts.eng_customer_users} customer user(s) can still sign in${errors.length ? `; ${errors.length} unexpected delete failure(s): ${errors.slice(0, 3).join(" | ")}` : ""}`,
  };
}

/** The partner cookie, shaped for a Playwright context. */
export function partnerCookieFor(probe, base) {
  if (!probe?.cookie) return [];
  return [
    { name: "eng_partner", value: probe.cookie, url: base, httpOnly: true, sameSite: "Lax" },
  ];
}

/**
 * Remove every probe partner, then VERIFY by sweeping the domain.
 *
 * Deliberately broader than this run, exactly as destroyProbes is, so a run
 * that crashed before teardown is cleaned up by the next one rather than
 * reported forever as a failure nobody is deleting.
 *
 * A partner that has EARNED something cannot be removed: eng_partner_entries
 * references it with on delete restrict, by design, because a ledger entry
 * outlives the relationship it came from. No audit creates entries for a probe
 * partner, and if one ever does, this returns the refusal rather than swallowing
 * it, because a probe partner with earnings is a thing somebody has to look at.
 */
export async function destroyPartnerProbes(label = "audit") {
  const d = client(label);
  if (!d) return { ok: true, left: 0, note: "no database client, nothing was created" };

  /* The seeded partner is never swept: see SEED_MARK above. */
  const { data: strays } = await partnerSweepSubjects(d);

  const ids = new Set([...partnersMade.map((p) => p.partnerId), ...(strays ?? []).map((r) => r.id)]);
  const refused = [];

  /*
   * =========================================================================
   * EVERY DELETE'S ERROR IS READ, AND WHAT CANNOT BE DELETED IS DISABLED.
   * =========================================================================
   *
   * Operator ruling, 2026-10-02, after this function left a LIVE partner
   * account on development and three board audits caught it.
   *
   * WHAT IT USED TO DO, and the three faults are one fault. It deleted tokens,
   * then users, then the partner. The token delete and the USER delete had no
   * error check at all. The partner delete's error was captured, and
   * `eng_partner_acceptances` references the partner and is append only, so that
   * delete fails by design. Then the verification counted `eng_partners`.
   *
   * So the user delete failed silently, the partner delete failed loudly, and
   * the read back looked at the wrong table. It reported "1 probe partner left
   * behind", which sounds like a stray row, and what was actually left was a
   * partner user WITH A PASSWORD, able to sign in, on the database every audit
   * points at.
   *
   * CLAUDE.md records both halves already. A delete whose error is discarded is
   * how two customer probes outlived their runs by seventeen and eight days. And
   * a sweep that derives, deletes and verifies against one table agrees with
   * itself by construction; the fix there was to verify against something the
   * delete did not read, and the same applies here.
   *
   * THE APPEND ONLY TABLE IS RIGHT AND IS NOT THE PROBLEM. An acceptance is the
   * record that somebody agreed to the partner terms, and a test run must not be
   * able to delete one. The customer path already settled this shape: an account
   * is SUPERSEDED rather than removed, because the records attached to it are the
   * record of what somebody was charged. So a partner that cannot be deleted is
   * disabled instead, which is what actually matters: the thing that can sign in
   * is the USER and its password, never the partner row.
   */
  const disabled = [];

  for (const id of ids) {
    const { data: users } = await d.from("eng_partner_users").select("id").eq("partner_id", id);

    for (const u of users ?? []) {
      const { error: te } = await d.from("eng_partner_tokens").delete().eq("user_id", u.id);
      if (te) refused.push(`${id}: tokens: ${te.message}`);
    }

    const { error: ue } = await d.from("eng_partner_users").delete().eq("partner_id", id);
    if (ue) {
      refused.push(`${id}: users: ${ue.message}`);
      /*
       * THE CREDENTIAL IS NEUTRALISED BEFORE ANYTHING ELSE IS TRIED. A user that
       * cannot be removed must at least be unable to authenticate, and that is
       * the password rather than the status alone: a status is checked by
       * application code, and a null password cannot be verified against by any
       * code at all.
       */
      const { error: de } = await d
        .from("eng_partner_users")
        .update({ password_hash: null, password_salt: null, status: "suspended" })
        .eq("partner_id", id);
      if (de) refused.push(`${id}: could not even disable its user(s): ${de.message}`);
      else disabled.push(`${id}: user(s) suspended and password cleared`);
    }

    const { error: pe } = await d.from("eng_partners").delete().eq("id", id);
    if (pe) {
      refused.push(`${id}: ${pe.message}`);
      const { error: spe } = await d.from("eng_partners").update({ status: "suspended" }).eq("id", id);
      if (spe) refused.push(`${id}: could not even suspend it: ${spe.message}`);
      else disabled.push(`${id}: partner suspended`);
    }
  }
  partnersMade.length = 0;

  /*
   * THE VERIFICATION READS THE THING THAT CAN SIGN IN, which is the user, and
   * reads the partner separately. Counting partners alone is what let a live
   * credential be reported as a stray row.
   *
   * A suspended user with no password is not counted as left behind, because it
   * cannot authenticate and its partner's acceptance may not be deleted. It is
   * reported in `disabled` instead, so nothing about it is silent.
   */
  /* The seeded partner and its attached readers are not probes: see SEED_MARK. */
  const { data: partnersLeft } = await d
    .from("eng_partners")
    .select("id, status")
    .like("contact_email", `%@${PROBE_DOMAIN}`)
    .not("contact_email", "like", `${SEED_MARK}%`);

  const { data: usersLeft } = await d
    .from("eng_partner_users")
    .select("id, status, password_hash")
    .like("email", `%@${PROBE_DOMAIN}`)
    .not("email", "like", `${SEED_MARK}%`);

  const liveUsers = (usersLeft ?? []).filter(
    (u) => u.password_hash !== null || u.status !== "suspended",
  );
  const activePartners = (partnersLeft ?? []).filter((p) => p.status !== "suspended");

  const left = liveUsers.length + activePartners.length;

  return {
    ok: left === 0,
    left,
    disabled,
    note: left
      ? `${liveUsers.length} probe partner user(s) can still sign in and ${activePartners.length} probe partner(s) are still active${refused.length ? `: ${refused.join(", ")}` : ""}`
      : disabled.length
        ? `nothing can sign in. ${(partnersLeft ?? []).length} probe partner row(s) could not be deleted and were disabled instead: ${disabled.join("; ")}`
        : "",
  };
}

/** The cookie shaped the way Playwright wants it, for a context. */
export function cookieFor(probe, base) {
  if (!probe?.cookie) return [];
  return [
    { name: "eng_ops", value: probe.cookie, url: base, httpOnly: true, sameSite: "Lax" },
  ];
}

/**
 * Remove every probe this run made, then VERIFY by sweeping the domain.
 *
 * The sweep is deliberately broader than the ids just created, so a probe left
 * behind by an earlier run that crashed is found and removed too. forms-audit
 * recorded the lesson this implements: a delete that matched nothing returned
 * no error, and the audit reported green.
 */
export async function destroyProbes(label = "audit") {
  const d = client(label);
  if (!d) return { ok: true, left: 0, note: "no database client, nothing was created" };

  /*
   * EVERYTHING ON THE PROBE DOMAIN, not only what this run made.
   *
   * The first version deleted the ids in `made` and then verified by sweeping
   * the domain. So a run that crashed before teardown left its accounts
   * behind, and every later run reported them as a failure it was not
   * deleting: the cleanup and the verification were looking at different sets.
   * Deleting exactly what the verification looks for is the only version where
   * they agree.
   */
  const { data: strays } = await d
    .from("eng_profiles")
    .select("id, email")
    .like("email", `%@${PROBE_DOMAIN}`);

  /*
   * AND THE AUTH USERS, WHICH THIS SWEEP COULD NOT SEE UNTIL 2026-09-22.
   *
   * Operator ruling. The subject was derived from eng_profiles alone, so an
   * auth user whose PROFILE had already been removed was invisible to both the
   * deletion and the verification. The verification counted profiles too, which
   * is what made it quiet: `left` read 0 while real sign-in-capable accounts sat
   * in auth.users, and the green said the domain was clean.
   *
   * It was found on development by a survey rather than by any check: two
   * roles-audit probes from 2026-09-05 and 2026-09-14, profiles gone, auth users
   * alive, seventeen days after the runs that made them. That is a credential
   * outliving its run on a database every audit points at.
   *
   * A profile is the thing the platform reads and an auth user is the thing that
   * can SIGN IN. Sweeping the first and verifying the first is a check on the
   * easier half of the problem.
   */
  const authIds = await probeAuthUsers(d);

  const ids = new Set([
    ...made.map((m) => m.id),
    ...(strays ?? []).map((r) => r.id),
    ...authIds.map((u) => u.id),
  ]);

  /*
   * THE NAMED KEPT ACCOUNTS ARE NOT DELETED AND NOT COUNTED, and are NAMED.
   * Every address known for an id is consulted, so the fixture is recognised
   * whether the profile or only the auth user carries its address.
   */
  const addressOf = new Map();
  for (const r of [...(strays ?? []), ...authIds, ...made]) {
    if (r?.id && r.email) addressOf.set(r.id, r.email);
  }
  const kept = [];
  for (const id of [...ids]) {
    const entry = keptProbe({ id, email: addressOf.get(id) });
    if (entry) {
      ids.delete(id);
      kept.push(`${id} (${entry.why})`);
    }
  }

  /*
   * The deleteUser failure is no longer swallowed. `.catch(() => {})` is how
   * both stranded accounts got there: the call failed, nothing said so, and the
   * verification was looking at profiles where the failure does not show.
   */
  const refusals = [];
  /*
   * PROBE ONBOARDINGS AND APPLICATIONS GO FIRST. Robert's ruling P1,
   * 2026-11-01, migration 0105: the profile that recorded an identity or I-9
   * verification is a restricting foreign key on eng_onboardings, so a probe
   * onboarding left by a crashed onboarding-walk-audit would refuse the
   * deletion of the administrator probe that verified it, in every audit's
   * sweep. Swept by the probe domain, like everything else here: only a run on
   * development makes an onboarding at that address. A refusal is said, never
   * swallowed.
   */
  for (const table of ["eng_onboardings", "eng_applications"]) {
    const { error } = await d.from(table).delete().like("email", `%@${PROBE_DOMAIN}`);
    if (error) refusals.push(`${table}: ${error.message ?? error}`);
  }
  /*
   * A PROBE OWNER'S MEMBERSHIP OF THE FRANCHISE SEED GOES BEFORE ITS PROFILE.
   * Robert's order of 2026-11-12, item 1 (scripts/lib/franchise-seed.mjs): a
   * probe franchisee owner joins the seeded franchisee for the run, and
   * eng_franchisee_members restricts the deletion of a profile it names. The
   * row is the probe's own, on development; a real membership names no probe.
   * One id at a time, like every other delete in this loop.
   */
  for (const id of ids) {
    const { error: memberError } = (await d.from("eng_franchisee_members").delete().eq("profile_id", id)) ?? {};
    if (memberError) refusals.push(`eng_franchisee_members ${id}: ${memberError.message ?? memberError}`);
    await d.from("eng_auth_tokens").delete().eq("profile_id", id);
    await d.from("eng_profiles").delete().eq("id", id);
    const { error } = await d.auth.admin.deleteUser(id).then(
      (r) => r,
      (e) => ({ error: e }),
    );
    if (error) refusals.push(`${id}: ${error.message ?? error}`);
  }
  made.length = 0;

  /* VERIFIED IN BOTH PLACES, because a sweep verified in one is a sweep of one. */
  const { data } = await d.from("eng_profiles").select("id, email").like("email", `%@${PROBE_DOMAIN}`);
  const profilesLeft = (data ?? []).filter((r) => !keptProbe(r)).length;
  const usersLeft = (await probeAuthUsers(d)).filter((u) => !keptProbe(u)).length;
  const left = profilesLeft + usersLeft;

  const parts = [];
  if (profilesLeft) parts.push(`${profilesLeft} profile(s)`);
  if (usersLeft) parts.push(`${usersLeft} auth user(s) with no profile, which can still sign in`);
  if (refusals.length) parts.push(`deleteUser refused: ${refusals.join("; ")}`);
  const keptNote = kept.length ? `kept by design (${kept.length}, named list of 2026-10-23 and answer 30 of 2026-11-14):${kept.join("; ")}` : "";

  return {
    ok: left === 0 && refusals.length === 0,
    left,
    kept,
    note: [parts.length ? `left behind on ${PROBE_DOMAIN}: ${parts.join(", ")}` : "", keptNote].filter(Boolean).join(". "),
  };
}

/*
 * EVERY auth user on the probe domain, paged to exhaustion.
 *
 * listUsers is paged and answers a bounded page with no indication that more
 * exist, which is the silent-ceiling shape this repository has already paid for
 * at PostgREST's 1000 and at a hand written .limit(20) reported as a queue
 * depth. It pages until a short page comes back, so the count is the count.
 */
async function probeAuthUsers(d) {
  const found = [];
  const perPage = 200;
  for (let page = 1; page <= 100; page += 1) {
    const { data, error } = await d.auth.admin.listUsers({ page, perPage });
    const users = data?.users ?? [];
    if (error) break;
    for (const u of users) {
      if (typeof u.email === "string" && u.email.endsWith(`@${PROBE_DOMAIN}`)) {
        found.push({ id: u.id, email: u.email });
      }
    }
    if (users.length < perPage) break;
  }
  return found;
}

/**
 * WHICH TABLES CARRY A FIRM, DECLARED ONCE. SealNorth phase 1 prep.
 *
 * Robert's ruling of 2026-11-29 (issue #1, 7265982865) and his answers 1 to 16
 * to the scope, all yes as recommended. The classification is section 1 of
 * docs/sealnorth/scope.md, which derived it from the migrations: 130 tables,
 * 112 carry a firm id, 7 carry a nullable firm id, 11 stay platform wide.
 *
 * Only the two short lists are typed. Every other table in the chain is firm
 * scoped by default, so a table added tomorrow is firm scoped until somebody
 * names it here on purpose, which is the closed direction. Whatever reads this
 * file refuses unless the lists name only tables the replayed chain creates,
 * and unless the counts below agree with what the replay derives.
 *
 * DEFERRED is window 1's. Robert's instruction of 2026-11-29: stay off every
 * file and table window 1 is touching. Window 1's franchise build (0126, 0128,
 * 0140 and 0141) made these five tables, so no phase 1 draft alters them yet.
 * They are still firm scoped, and the proof still asks about them, which is
 * why its staged run is expected to stay red on exactly these five until they
 * are drafted.
 *
 * 0140 and 0141 reached main in cbe56f9 and this branch merged it on
 * 2026-12-03 (Robert's answer 4 to 7376724558). 0141 added the chain's 131st
 * table, eng_franchise_invoices, one invoice per franchisee per month keyed to
 * eng_franchisees, so it is the franchisee's firm's row like its parent. The
 * scope's figure of 130 in docs/sealnorth/scope.md section 1 predates it.
 */

/** 254 Engineering, firm one. A fixed id so every staged file and the proof agree. */
export const FIRM_ONE_ID = "00000000-0000-4000-8000-000000000254";

/** The second firm. It exists only in the harness and is never written to any database. */
export const FIRM_TWO_ID = "5e000000-0000-4000-8000-000000000002";

/** Platform wide: no firm id, and the firm role holds no privilege on them. */
export const PLATFORM = {
  eng_auth_tokens: "a person's set-password token, read before any firm context exists",
  eng_cron_runs: "machine telemetry",
  eng_error_types: "machine telemetry, fingerprints shared across firms",
  eng_roles: "the role vocabulary, one for the platform (question 9)",
  eng_role_grants: "the grants of that vocabulary (question 9)",
  eng_mfa_enrolments: "a person's second factor; no firm admin may read a secret",
  eng_mfa_recovery_codes: "a person's recovery codes; same",
  eng_retention_runs: "the retention job's own record",
  eng_sign_in_attempts: "the sign-in limiter, keyed before a firm is known",
  eng_push_subscriptions: "a person's device; reached through the profile, never a firm query",
  eng_device_sessions: "a kept sign-in on a phone; same",
};

/** Nullable firm id: null is a platform row, which the firm role never sees. */
export const NULLABLE = {
  eng_audit_events: "append only; firm events carry the firm, SealNorth staff and platform events carry null",
  eng_jobs: "a job touching firm data carries the firm so its handler runs in that firm's context",
  eng_error_events: "which firm a fault reached, after scrubbing",
  eng_metrics_daily: "per firm and platform totals",
  eng_alert_state: "a firm's queue alert and the platform's",
  eng_incidents: "a platform security incident names no single firm",
  eng_alert_recipients: "a firm's list and SealNorth's own list",
};

/** Firm scoped, but not drafted yet: window 1 is building on them. */
export const DEFERRED = {
  eng_franchisees: "window 1's franchise build; 0140 and 0141 added columns to it, on main since cbe56f9",
  eng_franchisee_territories: "window 1's franchise build (0126)",
  eng_franchisee_members: "window 1's franchise build (0126)",
  eng_franchisee_certificates: "window 1's franchise build (0128)",
  eng_franchise_invoices: "window 1's franchise build (0141, on main since cbe56f9)",
};

/**
 * The tables phase 1 itself adds. Each carries its own firm rule rather than a
 * firm_id column: sn_firms is the firm, so the firm role reads the one row
 * whose id is its own.
 */
export const SEALNORTH_OWN = {
  sn_firms: "the firm; the firm role reads its own row only, by id",
};

/**
 * Unique keys on a firm table that stay unique across the whole platform, on
 * Robert's word. Keyed as `table(columns)`. The proof's route K exempts each by
 * name, counts the exemptions, and fails if one stops matching a real key, so
 * this list cannot quietly grow into the check covering nothing.
 */
export const PLATFORM_UNIQUE = {
  "eng_profiles(id)": "Robert's answer 1 of 2026-11-29 (issue #1): one sign-in is one person in one firm (answer 5), so the sign-in's id is unique across the platform",
};

/**
 * SECURITY DEFINER functions the firm role may execute, on Robert's word.
 * Keyed by signature as `regprocedure` prints it. Route L exempts each by name
 * and counts it, and it fails if an entry stops matching a function the replay
 * holds, or if the function stops being what it was exempted for: it must
 * return a uuid and its body may name no table but sn_firms. A by-name
 * exemption that excused a rewritten body would excuse anything.
 */
export const PERMITTED_DEFINER = {
  "sn_object_firm(text)": "Robert's answer 4 of 2026-11-30 (issue #1, 7279814076): an object with no firm prefix stays 254's where it is, and the firm role cannot read sn_firms beyond its own row, so the test of whether a folder is a firm's id runs as the owner. What it gives away is whether a guessed uuid is a firm's id (staged 09, STORAGE.md)",
};

/**
 * Pinned as literals, as CLAUDE.md section 6c pins a ruling: the expectation
 * is never imported from what it checks. A new table on main moves the first
 * figure and the firm figure together, and that costs an edit here.
 */
export const PINNED = {
  tablesAtMain: 131,
  platform: 11,
  nullable: 7,
  firm: 113,
  deferred: 5,
  platformUnique: 1,
  permittedDefiner: 1,
};

/**
 * Splits the replayed chain's tables into the classes, and refuses when this
 * declaration has drifted from the chain.
 */
export function classify(tableNames) {
  const all = new Set(tableNames);
  const named = [...Object.keys(PLATFORM), ...Object.keys(NULLABLE), ...Object.keys(DEFERRED)];
  const stray = named.filter((t) => !all.has(t));
  const engTables = tableNames.filter((t) => t.startsWith("eng_"));
  const other = tableNames.filter((t) => !t.startsWith("eng_") && !(t in SEALNORTH_OWN));
  const platform = engTables.filter((t) => t in PLATFORM);
  const nullable = engTables.filter((t) => t in NULLABLE);
  const firm = engTables.filter((t) => !(t in PLATFORM) && !(t in NULLABLE));
  const deferred = firm.filter((t) => t in DEFERRED);
  const drafted = firm.filter((t) => !(t in DEFERRED));
  const refusals = [];
  if (stray.length) refusals.push(`the declaration names tables the chain does not create: ${stray.join(", ")}`);
  if (other.length) refusals.push(`the chain creates tables outside eng_ and sn_: ${other.join(", ")}`);
  if (engTables.length !== PINNED.tablesAtMain) refusals.push(`the chain creates ${engTables.length} eng_ tables, pinned ${PINNED.tablesAtMain}`);
  if (platform.length !== PINNED.platform) refusals.push(`platform ${platform.length}, pinned ${PINNED.platform}`);
  if (nullable.length !== PINNED.nullable) refusals.push(`nullable ${nullable.length}, pinned ${PINNED.nullable}`);
  if (firm.length !== PINNED.firm) refusals.push(`firm ${firm.length}, pinned ${PINNED.firm}`);
  if (deferred.length !== PINNED.deferred) refusals.push(`deferred ${deferred.length}, pinned ${PINNED.deferred}`);
  return { platform, nullable, firm, deferred, drafted, refusals };
}

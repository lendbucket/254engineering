import "server-only";

/**
 * WHAT THE FIRM KEEPS, FOR HOW LONG, AND WHO SAID SO.
 *
 * Phase 12 Section 3. One declaration for all 74 `eng_` tables. A table missing
 * from it fails the board; a table declared here that is not in the schema fails
 * the board. Same idiom as `scripts/lib/surfaces.mjs` and `supabase/applied.mjs`
 * and for the same reason: a list nothing reads is a list that stops being true
 * without telling anybody.
 *
 * THE REPOSITORY STATES NO RETENTION PERIOD FOR ANY RECORD, AND THAT IS THE
 * MOST IMPORTANT LINE IN THIS FILE
 * ------------------------------------------------------------------------
 * Searched and reported at gate 0, 2026-09-09. Not the customer terms, not the
 * partner agreement, not the employment agreement, not one of the five TBPELS
 * and Occupations Code citations in `src/content/insights.ts`. The privacy
 * policy is the only place retention is addressed at all, and what it publishes
 * is a POINTER rather than a period:
 *
 *   "Records relating to engineering work, once the firm is performing it, are
 *    retained for the periods required of a registered engineering firm in
 *    Texas. Those obligations sit above a deletion request, and this policy
 *    does not promise otherwise."
 *
 * The firm has therefore already told the public that engineering records are
 * kept as long as Texas requires, and this repository cannot say how long that
 * is. **A floor set below it would make a published privacy policy false.**
 *
 * The one "ten years" anywhere in the repository is a design rationale in
 * BACKLOG.md about the responsible charge log outliving an engineer's
 * employment. It cites no rule. **It is not evidence of a period and must not
 * be used as one.**
 *
 * SO THE DELETION SCOPE OF THIS SECTION IS TELEMETRY ONLY
 * -------------------------------------------------------
 * Operator ruling, 2026-09-09. Every table holding a business record is
 * `kept_pending_counsel`, which retention treats exactly as kept forever until
 * the operator replaces the line. The question is with counsel and TBPELS.
 *
 * Exactly two tables have a real floor, and both are machine telemetry that
 * grows from the clock rather than from the firm.
 *
 * WHAT MOVED, AND WHY THERE ARE NO NUMBERS IN THIS COMMENT
 * --------------------------------------------------------
 * This paragraph used to open with a tally of how many tables sat in each
 * state. It was wrong by 2026-09-22, having drifted as the schema grew, and
 * nothing could have caught it: a count in a comment is prose, and every check
 * in this repository reads the declaration below instead. The figures were not
 * corrected, they were removed. Operator ruling.
 *
 * `retention-audit` prints the real figures on every run, derived from the
 * array below, which is the one place they can be right. Read them there.
 *
 * Three entries changed after gate 0 and all three are recorded
 * rather than silently different. `eng_deletion_requests` is new, added by 0036
 * as the customer side of this section: somebody asking to be forgotten is
 * recorded, and the record of the asking is one of the things that can never be
 * removed. `eng_retention_runs` is new, added by 0031 as the manifest
 * retention writes before it takes anything, and it is kept forever because a
 * run that could age out its own manifests has a floor on its own history.
 * `eng_evidence_items` moved from kept_pending_counsel to kept_forever when
 * retention-audit compared this declaration against the operator ruling it pins
 * as a literal: the evidence of a SEALED file is kept forever, this table holds
 * the evidence of every file, and nothing in its shape tells the two apart. The
 * stricter rule takes the whole table.
 */

/**
 * How a table is treated. Three states and no fourth, which is the same
 * discipline the reports module applies to a figure.
 */
export type RetentionRule =
  /**
   * Never deleted by anything, ever. Either the database already refuses, or a
   * ruling says so. `because` says which.
   */
  | { kind: "kept_forever"; because: string; ruledBy: string }
  /**
   * Kept, and the period is a business ruling nobody has made yet. Retention
   * treats this identically to kept_forever. It is a separate state so that the
   * declaration says out loud which lines are waiting on an answer rather than
   * settled, and so a check can count them.
   */
  | { kind: "kept_pending_counsel"; because: string }
  /**
   * Deleted after `floorDays` of age, measured on `ageColumn`.
   *
   * `rollupRequired` names the metric that must exist and reconcile for a day
   * before any row of that day may be deleted. A source is never deleted before
   * the thing that replaces it exists.
   */
  | {
      kind: "delete_after";
      floorDays: number;
      ageColumn: string;
      because: string;
      ruledBy: string;
      rollupRequired: string | null;
      /** Rows matching this are never aged out whatever their age. */
      neverDelete?: { column: string; values: string[]; because: string };
    }
  /**
   * Not retention's business at all: configuration, catalogue, or a table whose
   * rows are the platform's own definition of itself rather than a record of
   * anything that happened.
   */
  | { kind: "not_a_record"; because: string };

export type RetentionEntry = { table: string; rule: RetentionRule };

const COUNSEL =
  "Holds a business record. The repository states no Texas retention period and the privacy policy " +
  "has already promised the public that engineering records are kept for as long as Texas requires, " +
  "so any floor set here could make a published policy false. Operator ruling 2026-09-09: kept until " +
  "counsel and TBPELS answer.";

const REFUSES_DELETE = (fn: string) =>
  `The database refuses DELETE on this table through ${fn}. Proved rather than read: attempting one ` +
  `with the service role, the most privileged credential this platform has, returns "append only. ` +
  `DELETE is not permitted on it." and loses no rows. Retention cannot touch it whatever this file says.`;

/**
 * A REFERENCE POINTS ONE WAY, AND SO DOES THE PROTECTION IT GIVES.
 *
 * ON DELETE RESTRICT on an OUTBOUND foreign key keeps the table it points AT.
 * It gives the table holding the column nothing. Three entries in this file
 * cited an outbound key as the reason they were kept forever, which read as a
 * database guarantee and was a sentence about a different table.
 *
 * Kept as its own helper rather than folded into prose so the mistake has a
 * name, and so a search for it finds every instance.
 */
const OUTBOUND_ONLY = (what: string) =>
  `KEPT BY THIS RULING, NOT BY THE DATABASE, AND THE FIRST VERSION OF THIS LINE SAID OTHERWISE. It ` +
  `claimed to be kept forever by the foreign keys, citing that ${what}. That sentence is true and it ` +
  `is about the WRONG TABLE: an outbound reference with ON DELETE RESTRICT protects the table it ` +
  `POINTS AT, so it keeps eng_profiles and does nothing to stop a row HERE being deleted. Read ` +
  `against pg_constraint on 2026-09-09, this table has no delete trigger and nothing references it ` +
  `with RESTRICT: the database would allow every row to go. It is kept because it records money, or ` +
  `time somebody is paid for, and this ruling is the only thing keeping it. migration-audit checks ` +
  `the claim against the replayed catalogue now, in the direction the claim is actually made.`;

/**
 * WHAT 0032 PUT UNDERNEATH THE PROMISE.
 *
 * Five tables were declared kept forever and held by nothing but this file.
 * Three of them said in writing that a foreign key kept them, citing a key
 * that protects a different table. 0032 attached a real refusal, so the
 * sentence and the schema now say the same thing, and migration-audit
 * compares the function named here against the trigger actually attached.
 */
const REFUSES_RECORD_DELETE =
  'The database refuses DELETE on this table through eng_forbid_record_delete, added by 0032. ' +
  'Proved rather than read: attempting one with the service role, the most privileged credential ' +
  'this platform has, is refused and loses no rows. A correction here is a new row rather than a ' +
  'removed one, which is the rule eng_order_payments has carried since 0006.';

/**
 * AND THE NARROWER ONE, FOR ROWS THAT ARE NOT ALL IN THE SAME POSITION.
 *
 * eng_forbid_sealed_work_delete refuses a sealed deliverable, and anything
 * belonging to a file that has one, including a delete cascading from
 * eng_files. Evidence on an UNSEALED file is untouched, because that
 * question is still with counsel and a blanket refusal would have answered
 * it by accident.
 *
 * IT REFUSES NOTHING TODAY. Registration is pending, no licensed PE is on
 * staff, and nothing in this platform is sealed or can be, so every row in
 * both tables is deletable right now and stops being deletable the moment a
 * sealed deliverable is uploaded against its file. It is proved inside
 * migration-audit's replayed database, which is thrown away, because proving
 * it live would mean writing a fabricated sealing record.
 */
const REFUSES_SEALED_DELETE =
  'The database refuses DELETE on this table through eng_forbid_sealed_work_delete, added by 0032, ' +
  'for a sealed deliverable and for every row belonging to a file that has one, cascade included. ' +
  'Rows on an unsealed file are not refused, because that question is with counsel.';

const RESTRICTED = (what: string) =>
  `Kept forever by the FOREIGN KEYS rather than by a ruling: ${what}. The schema already decided this, ` +
  `and the declaration says the same thing so the two cannot drift apart.`;

/**
 * THE DECLARATION. Every table in the schema, in alphabetical order.
 *
 * Alphabetical rather than grouped, because a group is a judgement and this list
 * has to be diffable against `information_schema` without anybody deciding
 * where a new table belongs.
 */
export const RETENTION_POLICY: RetentionEntry[] = [
  {
    table: "eng_academy_attempts",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_mutation_allow_cascade") +
        " EVERY QUIZ ATTEMPT IN THE TECHNICIAN TRAINING ACADEMY, against the approval of the exact course it was taken on. " +
        "Whether a technician had graduated when they were enrolled is answered from it. It goes only when its onboarding does.",
      ruledBy: "Robert's ruling P3 of 2026-11-01 (every attempt recorded), and the trigger in 0106",
    },
  },
  {
    table: "eng_academy_course_approvals",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_mutation") +
        " WHO APPROVED EXACTLY WHICH CONTENT OF A TRAINING COURSE: the engineer of record for the protocol course, the owner for " +
        "the safety course. Every attempt references one, so it is the record a graduation rests on.",
      ruledBy: "Robert's ruling P3 of 2026-11-01 (nothing graduated against a draft), and the trigger in 0106",
    },
  },
  { table: "eng_account_api_keys", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_account_api_requests",
    rule: {
      kind: "kept_pending_counsel",
      because:
        "Telemetry in shape, but it is the evidence behind a rate limit dispute with a paying account, " +
        "which makes it a business record. " + COUNSEL,
    },
  },
  /* 0122, money audit F6. A lock, not a record: which submission holds an account's credit and until when. */
  {
    table: "eng_account_credit_holds",
    rule: {
      kind: "not_a_record",
      because:
        "One row per invoice account: which submission holds its credit check and until when. It is a lock, not a " +
        "history: a row only ever says who may read the balance next, and a lapsed hold means nothing. 0122.",
    },
  },
  { table: "eng_account_properties", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /*
   * Phase 13 Section 2. A trade price is what a customer was charged, so it is
   * a money fact rather than telemetry about the machine, and the table refuses
   * DELETE at the database anyway. Declared kept rather than left undeclared,
   * because retention-audit fails on a table nobody has ruled on and an
   * undeclared money table is exactly the shape that ruling exists to catch.
   */
  { table: "eng_account_trade_prices", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /*
   * 0137. What the platform sent GA4 and Google Ads, about which lead or order,
   * and with what answer (Robert's add-on of 2026-11-15, /start). It records
   * a disclosure of a person's activity to a third party, so it is kept with
   * the leads and orders it names until counsel rules on all of them.
   */
  { table: "eng_ad_conversions", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /*
   * 0099. Where the office's alerts go. Robert's addendum of 2026-10-25, item
   * 8b: a list the owner edits. Removal is stamped, never a delete, so who was
   * told about the firm's faults and from when stays readable.
   */
  {
    table: "eng_alert_recipients",
    rule: {
      kind: "kept_forever",
      because:
        "WHO RECEIVED THE FIRM'S ALERTS, AND FROM WHEN. Robert's addendum of 2026-10-25, item 8b: a list the owner " +
        "edits. A removal stamps removed_at and removed_by once; eng_alert_recipient_guard refuses DELETE and any " +
        "change to an address, so the history of who was told cannot be rewritten.",
      ruledBy: "Robert's addendum of 2026-10-25, item 8b",
    },
  },
  {
    table: "eng_alert_state",
    rule: {
      kind: "not_a_record",
      because:
        "One row per thing that can alert and the last time it did. It is a cooldown, not a history: " +
        "deleting a row makes the next alert fire early and nothing else. 0023 argues this at length.",
    },
  },
  { table: "eng_applications", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_assignments", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_audit_events",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_mutation") +
        " Operator ruling 2026-09-09: kept forever because that is what an audit trail IS. Its growth " +
        "is bounded by paging its readers, which was Section 1's work, and NOBODY SHOULD EXPECT " +
        "RETENTION TO BOUND IT. On production it grows at about 2,309 rows a month with the firm not " +
        "yet trading.",
      ruledBy: "operator, 2026-09-09",
    },
  },
  {
    table: "eng_auth_tokens",
    rule: {
      kind: "kept_pending_counsel",
      because:
        "Expired sign in tokens look like pure telemetry and are the evidence of who was invited and " +
        "when. " + COUNSEL,
    },
  },
  {
    table: "eng_certification_attempts",
    rule: {
      kind: "kept_forever",
      because: REFUSES_DELETE("eng_forbid_mutation_allow_cascade") + " It goes only when the person does.",
      ruledBy: "0003, and the trigger",
    },
  },
  { table: "eng_certifications", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /*
   * 0051. What a technician could NOT observe, and why.
   *
   * KEPT WITH THE FILE RATHER THAN ON ITS OWN CLOCK, because it is part of the
   * evidence package an engineer weighed. Section 7 of 254-RC-001 makes a
   * recorded absence one of the two honest outcomes for an item, so deleting
   * these while keeping the photographs would leave a package that reads as
   * complete with no account of the items nobody could reach. That is a worse
   * record than either keeping or deleting the whole thing.
   */
  {
    table: "eng_checklist_exceptions",
    rule: {
      kind: "kept_pending_counsel",
      because:
        "Part of the evidence package, and the half that explains the gaps in it. " + COUNSEL,
    },
  },
  {
    table: "eng_clients",
    rule: {
      kind: "kept_forever",
      because: RESTRICTED("eng_files references a client with ON DELETE RESTRICT, so a client with any file cannot be removed"),
      ruledBy: "the schema, confirmed by the operator 2026-09-09",
    },
  },
  /*
   * 0079. Every call, email and note staff record against a prospect, client,
   * order or file. The database refuses any change or removal, so retention
   * could not touch it whatever this file said, and a record of a call that
   * can be deleted is not a record of the call.
   */
  {
    table: "eng_contact_log",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_mutation") +
        " It is the record of who told a customer or a prospect what, and when.",
      ruledBy: "0079, and the trigger",
    },
  },
  { table: "eng_contacts", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_credentials", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /*
   * 0119 (Robert's CRM R8). The attribution chain, prospect to account to
   * order: who a sale is credited to, decided once. A financial fact, append
   * only, and no floor is ruled.
   */
  { table: "eng_crm_attributions", rule: { kind: "kept_pending_counsel", because: "Which rep an account and each of its orders are credited to, decided once. A financial fact. No floor is ruled. " + COUNSEL } },
  /*
   * 0118 (Robert's CRM R7). The replies to sales emails and the ledger of the
   * sends: a record of what the firm wrote to a prospect and what came back,
   * and the ledger is what proves one send per address per day. No floor is
   * ruled, so both are kept like their neighbours.
   */
  { table: "eng_crm_email_replies", rule: { kind: "kept_pending_counsel", because: "A reply to a sales email, as the webhook delivered it. No floor is ruled. " + COUNSEL } },
  { table: "eng_crm_email_sends", rule: { kind: "kept_pending_counsel", because: "One sales sequence email sent, the record that one address got at most one a day. No floor is ruled. " + COUNSEL } },
  /*
   * The sales list's import runs and their verdicts, 0114 (Robert's CRM R2).
   * Telemetry in shape: a run describes a pull, not a customer. A floor is
   * defensible and none is ruled, and the tables retention may delete from are
   * pinned at eng_cron_runs and eng_jobs (CLAUDE.md 6c), so both are kept.
   */
  { table: "eng_crm_import_rows", rule: { kind: "kept_pending_counsel", because: "Telemetry in shape, one verdict per record a source gave in an import run. No floor is ruled. " + COUNSEL } },
  { table: "eng_crm_import_runs", rule: { kind: "kept_pending_counsel", because: "Telemetry in shape, one preview of one source and what a person did with it. No floor is ruled. " + COUNSEL } },
  /* 0115 (Robert's CRM R4). One person's named filter and sort on the sales list. A preference, not a record about a customer; no floor is ruled, so kept like its neighbours. */
  { table: "eng_crm_saved_views", rule: { kind: "kept_pending_counsel", because: "A person's saved filter and sort on the sales list. No floor is ruled. " + COUNSEL } },
  /* 0116 (Robert's CRM R5). Sales territories, their counties and who holds them: working settings a manager redraws, each change audited first. No floor is ruled, so kept like their neighbours. */
  { table: "eng_crm_territories", rule: { kind: "kept_pending_counsel", because: "A named sales territory and its round robin cursor. No floor is ruled. " + COUNSEL } },
  { table: "eng_crm_territory_counties", rule: { kind: "kept_pending_counsel", because: "The counties in a sales territory. No floor is ruled. " + COUNSEL } },
  { table: "eng_crm_territory_reps", rule: { kind: "kept_pending_counsel", because: "Who holds a sales territory. No floor is ruled. " + COUNSEL } },
  {
    table: "eng_cron_runs",
    rule: {
      kind: "delete_after",
      floorDays: 30,
      ageColumn: "started_at",
      because:
        "THE ONE TABLE IN THIS SCHEMA WITH A REAL FLOOR, AND THE ONLY ONE WHOSE GROWTH DOES NOT DEPEND " +
        "ON THE FIRM. Measured on production over 4.46 days with no trading at all: 51,878 rows a " +
        "month, from empty to a thousand in about fourteen hours. A firm doing one file a month and a " +
        "firm doing a thousand produce the same cron history. It is read in exactly one place, as the " +
        "most recent 500 runs, and nothing aggregates it, which is why the rollup below had to be " +
        "built before a floor could exist.",
      ruledBy: "operator, 2026-09-09",
      rollupRequired: "cron.runs",
    },
  },
  { table: "eng_customer_access", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_customer_accounts", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_customer_auth_tokens", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_customer_users", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_deletion_requests",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_RECORD_DELETE +
        " AND THE IRONY IS THE POINT. This is the record of somebody asking to be forgotten, and it " +
        "is one of the tables that can never be removed. Deleting it would mean the firm could not " +
        "show what it was asked or what it answered, so 'we never received that' would be " +
        "unfalsifiable, which is worse for the person who asked than for the firm. The request " +
        "outlives whatever is decided about the records it concerns, and it says so on the screen " +
        "that takes it rather than only here.",
      ruledBy: "operator, 2026-09-09, and 0036",
    },
  },
  /*
   * 0050. Somebody asked whether the firm could do a piece of design work.
   *
   * An inquiry is personal data about a person who may never become a client,
   * which is exactly the shape counsel is being asked about for the contact and
   * lead tables, so it joins them rather than getting a floor invented for it
   * here.
   */
  {
    table: "eng_design_inquiries",
    rule: {
      kind: "kept_pending_counsel",
      because: "An enquiry from somebody who may never become a client. " + COUNSEL,
    },
  },
  /*
   * 0051. The engineer of record's determination on a job.
   *
   * KEPT FOREVER, and it is not a judgement call. This is the record of a
   * professional opinion given under a signed protocol, naming the items and
   * the photographs it rested on, and the reason the table exists at all is
   * that somebody may ask years later what the engineer actually looked at. The
   * migration puts eng_forbid_mutation_allow_cascade on it, so retention could
   * not touch it whatever this file said.
   */
  {
    table: "eng_determinations",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_mutation_allow_cascade") +
        " It is a professional opinion given under a signed protocol, and the protocol exists so " +
        "somebody can be asked years later what the engineer relied on.",
      ruledBy: "0051, and the trigger",
    },
  },
  /* 0125 (Robert's answer of 2026-11-10, 6766967932). A phone's sign in token, kept as its sha256 only. */
  { table: "eng_device_sessions", rule: { kind: "not_a_record", because: "Which phone may renew one technician's session, held as a hash. A sign in credential for a device, not a record of anything done; revoked rows are stamped and kept, and every exchange is in the audit trail." } },
  {
    table: "eng_documents",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_SEALED_DELETE +
        " A sealed deliverable and the evidence binder of a sealed file are kept with the file." +
        " Operator ruling: a sealed file is retained forever by default, and if a floor is ever set" +
        " for one it is set on the advice of counsel with that advice recorded as its reason.",
      ruledBy: "operator, 2026-09-09, and 0032",
    },
  },
  /*
   * RULED 2026-11-21, Robert's answer 7 (issue #1, 7072967992): the third table
   * retention may delete from, at the same 30-day floor as the other two. It was
   * "telemetry in shape, a floor is defensible and none has been ruled", and
   * nothing aged it, so it grew forever. Its count per day is already rolled up
   * as errors.recorded (ops-metrics), which is the rollup the executor
   * reconciles against before it deletes a day, and nothing reads it further
   * back than the alert and rate windows. The fault's own row, eng_error_types,
   * keeps its first and last seen times and its occurrence count, and stays.
   */
  {
    table: "eng_error_events",
    rule: {
      kind: "delete_after",
      floorDays: 30,
      ageColumn: "occurred_at",
      because:
        "Machine telemetry: one row per occurrence of a fault, read only within the alert and rate windows. " +
        "The daily count survives as errors.recorded and each fault's totals survive on eng_error_types.",
      ruledBy: "operator, 2026-11-21 (answer 7, issue #1 7072967992)",
      rollupRequired: "errors.recorded",
    },
  },
  { table: "eng_error_types", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_evidence_items",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_SEALED_DELETE +
        " THE RULING IS ABOUT ROWS AND THIS DECLARATION IS ABOUT TABLES, SO THE STRICTER RULE TAKES " +
        "THE " +
        "WHOLE TABLE. The operator ruled that sealed documents and the evidence binders of sealed files " +
        "are kept forever with no configuration able to shorten them. This table holds the evidence for " +
        "every file, sealed and unsealed alike, and nothing in its shape tells the two apart without " +
        "joining to the file and asking what happened to it. A rule that said kept_pending_counsel here " +
        "would be a table whose eventual floor silently included evidence the operator ruled untouchable, " +
        "and the join that was supposed to protect it would be one query somebody wrote wrong.\n\n" +
        "It was declared kept_pending_counsel until retention-audit compared the declaration against the " +
        "ruling pinned in the audit as a literal and disagreed. Nothing could have been deleted either " +
        "way, because retention treats the two states identically, so this is a record made accurate " +
        "rather than a deletion prevented. That is exactly the value of pinning a ruling somewhere the " +
        "file under test cannot reach. 0032 then put a trigger underneath the sealed half of it, so " +
        "the declaration and the schema say the same thing about the rows the ruling is actually " +
        "about.",
      ruledBy: "operator, 2026-09-09, and 0032",
    },
  },
  {
    table: "eng_fee_schedule",
    rule: { kind: "not_a_record", because: "The price list. Configuration the firm sets, not a record of anything that happened." },
  },
  { table: "eng_file_contacts", rule: { kind: "kept_pending_counsel", because: "Who else on a file gets the letter and who pays, removed by marking rather than deleting, because who was sent a sealed letter is a fact about the past (0132). It goes only when its file does. " + COUNSEL } },
  {
    table: "eng_file_events",
    rule: {
      kind: "kept_forever",
      because: REFUSES_DELETE("eng_forbid_mutation_allow_cascade") + " It goes only when its file does.",
      ruledBy: "0001, and the trigger",
    },
  },
  { table: "eng_file_inputs", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_files", rule: { kind: "kept_pending_counsel", because: "The central record of the firm's work. " + COUNSEL } },
  {
    table: "eng_franchise_invoices",
    rule: {
      kind: "kept_forever",
      because:
        "One Stripe invoice per franchisee per month with the statement's cents on it, a financial record. The database " +
        "refuses DELETE through eng_franchise_invoice_guard, whose message says to void it in Stripe instead, and lets " +
        "only its standing in Stripe move (0141).",
      ruledBy: "0141, and the trigger",
    },
  },
  { table: "eng_franchisee_certificates", rule: { kind: "kept_pending_counsel", because: "A franchisee's certificates of insurance, withdrawn with a reason and never removed; the database refuses DELETE through eng_franchisee_certificate_guard, and each PDF is in the private eng-franchisee-certificates bucket (0128). No floor is ruled. " + COUNSEL } },
  { table: "eng_franchisee_members", rule: { kind: "kept_pending_counsel", because: "Who belonged to a franchisee and when, ended rather than deleted (0126). No floor is ruled. " + COUNSEL } },
  { table: "eng_franchisee_territories", rule: { kind: "kept_pending_counsel", because: "Which territories a franchisee held and when, ended rather than deleted (0126). No floor is ruled. " + COUNSEL } },
  { table: "eng_franchisees", rule: { kind: "kept_pending_counsel", because: "The firm's record of each franchisee it has an agreement with (0126). No floor is ruled. " + COUNSEL } },
  /*
   * KEPT FOREVER, AND IT WANTS THE OPERATOR'S WORD.
   *
   * THIS COMMENT SITS OUTSIDE THE ENTRY ON PURPOSE. migration-audit parses this
   * declaration one entry at a time by matching `{ table: "..."`, and it slices
   * each entry's body from one match to the next to check that no kept-forever
   * rule claims a database guarantee the catalogue does not give it.
   *
   * Putting a comment between the brace and `table:` made this entry
   * unparseable, so 74 of 75 parsed and the body slice for eng_files ran
   * straight through this one and inherited the delete-refusal claim made
   * below. eng_files was reported as asserting a guarantee it does not have,
   * and naming that helper in this sentence caused the same thing a second
   * time, so it is described rather than spelled. That is
   * the neighbour-attribution defect CLAUDE.md already records, and the parser
   * was right to be sharp about it: both checks went red rather than one
   * quietly mis-attributing a guarantee.
   *
   * 0042 added this table during Phase 12 Section 6 and retention-audit
   * caught it undeclared on the first board run, which is exactly what that
   * check is for: a table added without a retention rule is a table whose
   * deletion nobody has decided.
   *
   * The rule is kept_forever because an incident record is the firm's account
   * of something that affected a person and what was decided about it, and a
   * record of that which expires is not a record. The table already refuses
   * DELETE at the database, so this declaration agrees with the trigger
   * rather than adding a promise on top of it.
   *
   * IT IS ON retention-audit's KEPT_FOREVER_BY_RULING, by the operator's ruling
   * of 2026-09-12, for the same reason eng_deletion_requests is there: AN
   * INCIDENT RECORD THAT CAN BE REMOVED IS AN INCIDENT THAT CAN BE DENIED.
   *
   * It was declared here and left off that list until they ruled, because that
   * array is the operator's own rulings written out as literals so no
   * configuration can shorten them, and a session cannot put one in their
   * mouth.
   */
  {
    table: "eng_incidents",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_RECORD_DELETE +
        " An incident record is the firm's account of something that affected a person and what was " +
        "decided about it. A record of that which expires is not a record. Operator ruling 2026-09-12, on " +
        "the pinned kept-forever list for the same reason eng_deletion_requests is there: an incident " +
        "record that can be removed is an incident that can be denied.",
      ruledBy: "operator, 2026-09-12, and the trigger",
    },
  },
  /*
   * 0090, Robert's addendum of 2026-10-25. The insurance register and the
   * warnings sent from it. Both kept forever: whether the firm was insured, by
   * whom and for how much on a given day, and whether it was warned before a
   * policy lapsed, are what a claim years later asks.
   */
  {
    table: "eng_insurance_alerts",
    rule: {
      kind: "kept_forever",
      because:
        "THE RECORD THAT THE FIRM WAS WARNED BEFORE A POLICY LAPSED, AND WHEN. One row per policy and " +
        "threshold, refused any change or removal by eng_insurance_alert_guard.",
      ruledBy: "Robert's addendum of 2026-10-25, item 1, and the trigger in 0090",
    },
  },
  {
    table: "eng_insurance_policies",
    rule: {
      kind: "kept_forever",
      because:
        "WHETHER THE FIRM WAS INSURED, WITH WHOM AND FOR HOW MUCH, ON ANY GIVEN DAY. A claim arrives " +
        "years after the work, and the policy in force on the day of the work is the question. A policy " +
        "recorded in error or replaced is withdrawn with a reason, never removed; the database refuses " +
        "DELETE and any change but a single withdrawal through eng_insurance_policy_guard. The " +
        "certificates live in the private eng-insurance bucket, keyed by these rows.",
      ruledBy: "Robert's addendum of 2026-10-25, item 1, and the trigger in 0090",
    },
  },
  {
    table: "eng_job_capture_additions",
    rule: {
      kind: "kept_forever",
      because:
        "THE ENGINEER'S OWN CAPTURE ITEMS FOR ONE FILE, in his words. They are part of what the file's evidence was " +
        "collected against. Append only, and gone only with the file (0085).",
      ruledBy: "operator ruling 7 of 2026-10-23 (PL-5), and the trigger in 0085",
    },
  },
  {
    table: "eng_job_triage",
    rule: {
      kind: "kept_forever",
      because:
        "THE ENGINEER'S SITE JOB OR DESK JOB DECISION FOR A FILE. A sealed letter's basis sentence comes only from " +
        "it, so it is what that sentence is checked against. Append only, and gone only with the file (0085).",
      ruledBy: "operator ruling 7 of 2026-10-23 (PL-4), and the trigger in 0085",
    },
  },
  {
    table: "eng_jobs",
    rule: {
      kind: "delete_after",
      floorDays: 30,
      ageColumn: "finished_at",
      because:
        "Completed queue rows only. Measured on production: 8,675 rows a month, and 1,290 of the 1,290 " +
        "rows there are done. A done job older than a month is a log line.",
      ruledBy: "operator, 2026-09-09",
      rollupRequired: "jobs.completed",
      neverDelete: {
        column: "status",
        values: ["pending", "running", "dead"],
        because:
          "Operator ruling: failed and pending rows are NEVER aged out by a timer. A pending job older " +
          "than the floor is a defect somebody has to see, and a dead one is the evidence of what " +
          "failed. Deleting either on a schedule destroys the thing the queue exists to make visible.",
      },
    },
  },
  { table: "eng_leads", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_letter_facts",
    rule: {
      kind: "kept_forever",
      because:
        "THE FACTS A SEALED LETTER PRINTS THAT THE OFFICE OR THE ENGINEER RECORDED: the authority's address and " +
        "salutation, the confirmed foundation type, the reviewed element. A letter is checked against them. " +
        "Append only, every correction kept, and gone only with the file (0085).",
      ruledBy: "operator ruling 7 of 2026-10-23 (FC-3, PL-2, PL-3), and the trigger in 0085",
    },
  },
  { table: "eng_letter_links", rule: { kind: "kept_pending_counsel", because: "Which copy contact was given a link to which sealed letter, and when it was opened (0133). Who was given a sealed letter is a fact about the past; a link is stopped by revoking it, never by deleting it. " + COUNSEL } },
  {
    table: "eng_marketing_suppressions",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_RECORD_DELETE +
        " NEVER EXPIRES. Operator ruling: a person who asked not to be contacted stays asked. A floor" +
        " here would mean the firm resumes writing to somebody because time passed, which is the one" +
        " thing this list exists to prevent, and the one outcome nobody can take back once an email" +
        " has gone.",
      ruledBy: "operator, 2026-09-09, and 0032",
    },
  },
  { table: "eng_messages", rule: { kind: "kept_pending_counsel", because: "A file's thread is part of what the firm would produce about that file, and the binder now carries it. " + COUNSEL } },
  {
    table: "eng_metrics_daily",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_RECORD_DELETE +
        " THE ROLLUP THAT OUTLIVES ITS SOURCES. Deleting a rollup row would destroy the only" +
        " remaining record of a day whose source rows retention had already removed, which is the" +
        " exact inversion of the rule that a source may go only once its rollup exists. It is the one" +
        " table here that retention itself makes irreplaceable.",
      ruledBy: "operator, 2026-09-09, and 0032",
    },
  },
  { table: "eng_mfa_enrolments", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_mfa_recovery_codes", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_no_access_visits", rule: { kind: "kept_pending_counsel", because: "Each time the technician recorded that he could not get in, which a trip fee and his pay for that visit both point at (0134). A record of something that happened at a property, and the table refuses update and delete. " + COUNSEL } },
  {
    table: "eng_notification_prefs",
    rule: { kind: "not_a_record", because: "One row per person saying how they want to be told things. Configuration." },
  },
  { table: "eng_notifications", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_onboarding_items", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_onboardings", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_order_batches", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_order_events",
    rule: {
      kind: "kept_forever",
      because: REFUSES_DELETE("eng_forbid_mutation_allow_cascade") + " It goes only when its order does.",
      ruledBy: "0006, and the trigger",
    },
  },
  { table: "eng_order_inputs", rule: { kind: "kept_pending_counsel", because: "Checkout evidence, written once. 0016 argues why it is not the same table as eng_file_inputs. " + COUNSEL } },
  {
    table: "eng_order_payments",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_payment_delete") +
        " Its own message is \"Record a refund instead\": money that moved is not a row somebody gets " +
        "to remove. Retention respects that rather than restating it.",
      ruledBy: "0006, and the trigger",
    },
  },
  { table: "eng_orders", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_partner_acceptances",
    rule: {
      kind: "kept_forever",
      because: REFUSES_DELETE("eng_forbid_mutation") + " It is the proof of which agreement version somebody accepted.",
      ruledBy: "0013, and the trigger",
    },
  },
  { table: "eng_partner_agreements", rule: { kind: "kept_forever", because: "An agreement whose text changed after acceptance is an agreement nobody can prove the terms of. 0013 says so and the acceptances above reference it.", ruledBy: "0013" } },
  {
    table: "eng_partner_asset_versions",
    rule: { kind: "kept_forever", because: REFUSES_DELETE("eng_forbid_mutation"), ruledBy: "0020, and the trigger" },
  },
  { table: "eng_partner_assets", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_partner_billing",
    rule: {
      kind: "kept_pending_counsel",
      because: "What a partner owes 254 now, one row per partner, updated in place. A billing record. " + COUNSEL,
    },
  },
  {
    table: "eng_partner_billing_events",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_mutation") +
        " It is the record of every billing transition a partner went through and the Stripe event that caused it.",
      ruledBy: "0074, and the trigger",
    },
  },
  {
    table: "eng_partner_entries",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_partner_entry_delete") +
        " 0019 forbids removal outright: a partner ledger entry is what a payment is justified by.",
      ruledBy: "0019, and the trigger",
    },
  },
  { table: "eng_partner_statements", rule: { kind: "kept_pending_counsel", because: "What a partner was told they are owed. " + COUNSEL } },
  { table: "eng_partner_submissions", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_partner_terms", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_partner_tokens", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_partner_touches",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_mutation") +
        " 0014 keeps every touch INCLUDING the ones that lost, so a dispute can be settled by showing " +
        "a partner the touch that beat theirs. Evidence that can be deleted after the decision is not " +
        "evidence.",
      ruledBy: "0014, and the trigger",
    },
  },
  { table: "eng_partner_users", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_partners",
    rule: {
      kind: "kept_forever",
      because: RESTRICTED("eng_partner_touches, eng_partner_entries and eng_partner_statements all reference a partner with ON DELETE RESTRICT, so a partner who was ever touched cannot be removed"),
      ruledBy: "the schema, confirmed by the operator 2026-09-09",
    },
  },
  {
    table: "eng_payment_events",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_guard_payment_event") +
        " It is the record of which payment events were applied, and a deleted row is an event the next " +
        "delivery would apply again.",
      ruledBy: "0075, and the trigger",
    },
  },
  {
    table: "eng_production_ledger",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_RECORD_DELETE +
        " This is what an engineer is paid on. " +
        OUTBOUND_ONLY("it references eng_profiles with ON DELETE RESTRICT, so a person with earnings cannot be removed"),
      ruledBy: "operator, 2026-09-09, and 0032",
    },
  },
  {
    table: "eng_profiles",
    rule: {
      kind: "kept_forever",
      because: RESTRICTED("eng_production_ledger, eng_tech_pay_ledger and eng_time_log all reference a profile with ON DELETE RESTRICT, so a person with earnings or logged time cannot be removed"),
      ruledBy: "the schema, confirmed by the operator 2026-09-09",
    },
  },
  /* 0112. The people at a company on the sales list: names, telephones and emails. Personal contact details, so counsel decides, as for eng_prospects. */
  { table: "eng_prospect_contacts", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /* 0112. Where each company on the sales list came from, with the fields the source gave, names and telephones among them. Counsel decides, as for eng_prospects. */
  { table: "eng_prospect_sources", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /* 0115. Which direct thread holds a company's notes. The notes themselves are eng_messages, kept with the thread; counsel decides, as for eng_prospects. */
  { table: "eng_prospect_threads", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /* 0079. The sales list: companies the firm is calling and how to reach them. Personal contact details, so counsel decides. */
  { table: "eng_prospects", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_protocol_items", rule: { kind: "not_a_record", because: "Part of a protocol template. Configuration an engineer authors." } },
  { table: "eng_protocol_questions", rule: { kind: "not_a_record", because: "Part of a protocol template. Configuration an engineer authors." } },
  { table: "eng_protocol_templates", rule: { kind: "not_a_record", because: "What a service requires captured. Configuration an engineer authors, referenced by files with ON DELETE RESTRICT." } },
  /* 0124 (Robert's T9, 2026-11-07). A phone allowed to hear of an offer: the push service's endpoint and nothing about any job. */
  { table: "eng_push_subscriptions", rule: { kind: "not_a_record", because: "Where to reach one person's phone by web push. A device setting, not a record of anything done; revoked rows are stamped and kept." } },
  /*
   * 0098. A file a customer attached to a quote request, keyed to the request.
   * Robert's addendum of 2026-10-25, item 3: "Files attached to a quote request
   * are kept, not dropped." The database refuses change and removal.
   */
  {
    table: "eng_quote_files",
    rule: {
      kind: "kept_forever",
      because:
        "WHAT A CUSTOMER SENT THE FIRM TO PRICE. Robert's addendum of 2026-10-25, item 3: files attached to a " +
        "quote request are kept, not dropped. The rows refuse UPDATE and DELETE through eng_quote_file_guard, and " +
        "the objects live in the private eng-uploads bucket, keyed by these rows.",
      ruledBy: "Robert's addendum of 2026-10-25, item 3",
    },
  },
  { table: "eng_quote_requests", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  /*
   * 0079. The operator's refund approval limit, as dated rows, and refund
   * requests and their decisions. All three refuse change and removal at the
   * database: a limit that can be rewritten is a limit nobody can show was in
   * force when a refund was approved under it, and a decision that can be
   * deleted is money that moved with no record of who said so.
   */
  {
    table: "eng_refund_approval_limits",
    rule: {
      kind: "kept_forever",
      because: REFUSES_DELETE("eng_forbid_mutation") + " It is the record of what limit applied on any given day, and who set it.",
      ruledBy: "0079, and the trigger",
    },
  },
  {
    table: "eng_refund_decisions",
    rule: {
      kind: "kept_forever",
      because: REFUSES_DELETE("eng_forbid_mutation") + " It is the record of who decided a refund, under what limit, and what moved.",
      ruledBy: "0079, and the trigger",
    },
  },
  {
    table: "eng_refund_requests",
    rule: {
      kind: "kept_forever",
      because: REFUSES_DELETE("eng_forbid_mutation") + " It is the record of who asked for money to go back, and why.",
      ruledBy: "0079, and the trigger",
    },
  },
  /*
   * 0053. What an engineer required before he would certify.
   *
   * KEPT FOREVER, and it is the same class as a determination rather than a
   * judgement call. A repair item is the record of a condition a licensed
   * engineer found and refused to certify around, and of who verified that it
   * had been put right. Somebody asked years later what was wrong with this
   * roof before the letter was issued is asking for exactly these rows.
   *
   * The database already refuses: eng_freeze_repair_item forbids DELETE and
   * permits only the three closing columns to be written, so retention could
   * not touch it whatever this file said.
   */
  {
    table: "eng_repair_items",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_freeze_repair_item") +
        " It is the record of a condition an engineer would not certify around, and of who verified " +
        "the repair. A file cannot be sealed while any of these is open, so deleting one would be " +
        "deleting the thing standing between a property and a seal.",
      ruledBy: "0053, and the trigger",
    },
  },
  {
    table: "eng_responsible_charge_log",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_DELETE("eng_forbid_mutation") +
        " THE KEPT FOREVER LIST NAMES THIS FIRST AND NO CONFIGURATION CAN SHORTEN IT. It is the record " +
        "an engineer's license stands on and the artefact an enforcement action reads. Retention never " +
        "touches it, and retention-audit proves no path can, including a retention job run as admin.",
      ruledBy: "operator, standing law",
    },
  },
  {
    table: "eng_retention_runs",
    rule: {
      kind: "kept_forever",
      because:
        "THE RECORD OF WHAT RETENTION ITSELF DID, AND THE ONE TABLE WHERE THAT BEING DELETABLE WOULD " +
        "BE CIRCULAR. A retention run that could age out its own manifests is a retention run whose " +
        "history has a floor on it, and the whole reason the manifest is written before the rows go " +
        "is so that the account of a deletion outlives the deletion. The database refuses DELETE on " +
        "this table through eng_forbid_retention_run_delete, and that is proved rather than read: " +
        "attempting one with the service role, the most privileged credential this platform has, " +
        "returns \"eng_retention_runs rows cannot be deleted. A retention run that can erase its own " +
        "record is a retention run with no record.\" and loses no rows. " +
        "UPDATE is allowed and DELETE is not, because a run's progress, outcome and reconciliation " +
        "are all updates to the row that planned it, while a manifest disappearing is the failure " +
        "this table exists to make impossible.",
      ruledBy: "0031, and the trigger",
    },
  },
  { table: "eng_review_sessions", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_role_grants",
    rule: { kind: "not_a_record", because: "The permission matrix. Configuration, seeded by migrations and edited on the roles screen." },
  },
  { table: "eng_roles", rule: { kind: "not_a_record", because: "The roles themselves. Configuration, seeded by 0018." } },
  /*
   * 0113. A roofing company's partner application: its owner's name, email and
   * telephone, its references' names and telephones, and the decision a person
   * made with the reason. Personal contact details, so counsel decides, as for
   * eng_prospects (Robert, 2026-11-05).
   */
  { table: "eng_roofer_applications", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_scope_addenda",
    rule: {
      kind: "kept_forever",
      because:
        "EVERY SCOPE ADDENDUM TO THE ENGINEER'S AGREEMENT: the design job, the scope, the fee, his share and " +
        "his pay, with the text he signed and its SHA-256. It is what a design job's pay is owed under, and " +
        "what a dispute about that pay is settled against. Append only through eng_forbid_mutation (0082); a " +
        "replacement is a new addendum, and its signature is a seal act voided like any other.",
      ruledBy: "operator rulings of 2026-10-22 (custom design paid 35% under a signed scope addendum), and the trigger in 0082",
    },
  },
  {
    table: "eng_seal_acts",
    rule: {
      kind: "kept_forever",
      because:
        "EVERY ACT OF SEALING A LETTER OR SIGNING A PROTOCOL: what was sealed, by its SHA-256, which " +
        "of the engineer's images sealed it, and when his second factor was verified. It is the record " +
        "a sealed deliverable is checked against for as long as anybody relies on it. A seal that no " +
        "longer stands is voided with a reason and stays. The database refuses DELETE and any change " +
        "but a voiding through eng_seal_act_guard, and migration-audit proves it by firing it.",
      ruledBy: "operator rulings 2 and 2a of 2026-10-06, and the trigger in 0062",
    },
  },
  {
    table: "eng_seal_images",
    rule: {
      kind: "kept_forever",
      because:
        "THE RECORD OF WHICH SEAL AND SIGNATURE THE ENGINEER UPLOADED, AND WHEN. A document sealed " +
        "last month carries last month's seal, and somebody asking years later which image was on it, " +
        "and whether it was the engineer's own, needs this row. A replaced image is superseded, never " +
        "removed. The database refuses DELETE through eng_seal_image_guard, which also refuses any " +
        "change but a single supersession, and migration-audit proves both by firing them. " +
        "The images themselves live in the private eng-seals bucket, keyed by these rows.",
      ruledBy: "operator ruling 2 of 2026-10-06, and the trigger in 0061",
    },
  },
  { table: "eng_service_orders", rule: { kind: "kept_pending_counsel", because: "An order that ever took money additionally cannot be deleted at all: eng_order_payments references it with ON DELETE RESTRICT and payments are kept forever. " + COUNSEL } },
  /* 0071, decision 14 of 2026-10-10: the sign in limiter's count, moved out of process memory. */
  {
    table: "eng_sign_in_attempts",
    rule: {
      kind: "kept_pending_counsel",
      because:
        "Telemetry in shape, like the ordering API's request log, and the evidence behind a lockout somebody " +
        "disputes. Nothing deletes from it: a reset is a row. " + COUNSEL,
    },
  },
  /* 0100, Robert's ruling 6 of 2026-10-27: the per-site limit on /api/orders, counted from rows. */
  {
    table: "eng_site_order_requests",
    rule: {
      kind: "kept_pending_counsel",
      because:
        "Telemetry in shape, like the ordering API's request log, and the evidence behind a rate limit a sister " +
        "site disputes. " + COUNSEL,
    },
  },
  { table: "eng_statement_lines", rule: { kind: "kept_pending_counsel", because: "What a customer was billed, line by line. " + COUNSEL } },
  { table: "eng_statements", rule: { kind: "kept_pending_counsel", because: "What a customer was billed. " + COUNSEL } },
  { table: "eng_tasks", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_tech_pay_ledger",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_RECORD_DELETE +
        " This is what a technician is paid on. " +
        OUTBOUND_ONLY("it references eng_profiles with ON DELETE RESTRICT, so a person with earnings cannot be removed"),
      ruledBy: "operator, 2026-09-09, and 0032",
    },
  },
  { table: "eng_thread_participants", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  { table: "eng_threads", rule: { kind: "kept_pending_counsel", because: COUNSEL } },
  {
    table: "eng_time_log",
    rule: {
      kind: "kept_forever",
      because:
        REFUSES_RECORD_DELETE +
        " These are the hours somebody is paid for. " +
        OUTBOUND_ONLY("it references eng_profiles with ON DELETE RESTRICT, so a person with logged time cannot be removed"),
      ruledBy: "operator, 2026-09-09, and 0032",
    },
  },
  {
    table: "eng_training_confirmations",
    rule: {
      kind: "kept_forever",
      because:
        "THE ENGINEER OF RECORD'S WRITTEN CONFIRMATION of an approval he gave by phone, the text or email as " +
        "received. It is the written evidence behind a relayed approval that opened a line, so it is kept as " +
        "long as the approval it confirms. Append only, gone only with its decision (0086).",
      ruledBy: "operator ruling of 2026-10-23 21:56 CT (an approval by phone is its own kind), and the trigger in 0086",
    },
  },
  {
    table: "eng_training_decisions",
    rule: {
      kind: "kept_forever",
      because:
        "THE ENGINEER OF RECORD'S APPROVAL OR REFUSAL OF EACH SUPERVISED TRAINING, from his own session, a " +
        "refusal with his reason, or since 0086 an approval he gave by phone and the owner relayed, marked as " +
        "that kind. Whether a line could take orders on a given day turns on it, so it is the record a " +
        "question about a job is answered from. Append only through eng_forbid_mutation (0084).",
      ruledBy: "operator ruling of 2026-10-23 (a line opens only when signed and trained, recorded in the portal), and the trigger in 0084",
    },
  },
  {
    table: "eng_training_records",
    rule: {
      kind: "kept_forever",
      because:
        "EVERY SUPERVISED TRAINING ON A PROTOCOL VERSION: the technician, the exact template, the date and who " +
        "supervised. It is what a technician's competence on a line rests on and what the engineer approved. " +
        "Append only through eng_forbid_mutation (0084).",
      ruledBy: "operator ruling of 2026-10-23 (a line opens only when signed and trained, recorded in the portal), and the trigger in 0084",
    },
  },
  /*
   * 0054. Somebody asked whether an existing building could be certified.
   *
   * THE SAME RULE AS eng_design_inquiries AND FOR THE SAME REASON: personal
   * data about a person who may never become a client, which is the question
   * counsel is being asked about for the contact and lead tables. It gets no
   * floor invented for it here.
   *
   * The two are separate TABLES because the questions differ, which 0054 argues
   * at length. They are not separate retention decisions, and pretending they
   * were would be inventing a distinction to match a schema rather than a
   * reason.
   *
   * IT SITS HERE RATHER THAN BESIDE ITS SIBLING BECAUSE THE LIST IS
   * ALPHABETICAL, and the audit enforces that so nobody has to decide where a
   * new table belongs. The first version of this entry was put next to
   * eng_design_inquiries on the reasoning that they are the same decision, and
   * the audit refused it by name. Grouping by meaning is exactly the judgement
   * the ordering exists to remove: a list that can be diffed against the schema
   * needs no opinion about which tables are alike.
   */
  {
    table: "eng_windstorm_inquiries",
    rule: {
      kind: "kept_pending_counsel",
      because: "An enquiry from somebody who may never become a client. " + COUNSEL,
    },
  },
];

/** Every table the declaration names, for a check to compare against the schema. */
export const DECLARED_TABLES = RETENTION_POLICY.map((e) => e.table);

/** The entries retention may actually delete from. Exactly two today. */
export function deletableEntries(): RetentionEntry[] {
  return RETENTION_POLICY.filter((e) => e.rule.kind === "delete_after");
}

/**
 * Whether a table may ever be deleted from by retention.
 *
 * Everything that is not explicitly `delete_after` answers false, which is the
 * safe direction: a table added to the schema and forgotten here is refused by
 * the job AND fails the board, rather than being swept because nobody said not
 * to.
 */
export function mayDelete(table: string): boolean {
  const entry = RETENTION_POLICY.find((e) => e.table === table);
  return entry?.rule.kind === "delete_after";
}

/** The rule for a table, or null when the declaration does not name it. */
export function ruleFor(table: string): RetentionRule | null {
  return RETENTION_POLICY.find((e) => e.table === table)?.rule ?? null;
}

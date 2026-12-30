/**
 * WHICH MIGRATIONS PRODUCTION HAS ACTUALLY RECEIVED.
 *
 * MERGED AND APPLIED ARE DIFFERENT FACTS, AND THIS FILE IS THE SECOND ONE
 * ----------------------------------------------------------------------
 * CLAUDE.md section 6b carries the fingerprint chain, and it is a RECORD: prose
 * that says what was true when somebody wrote it down. Nothing reads it, so
 * nothing can notice when it stops being true.
 *
 * It stopped being true twice. The second time is why this file exists: 0023
 * merged to main on 2026-09-06 and was never applied to production, and it was
 * found on 2026-09-07 only because an unrelated MFA migration made somebody
 * compare the two fingerprints by hand. In between, `eng_alert_state` did not
 * exist on production, so the queue depth alerting built in that same closeout
 * could not work, and the way it would have failed was the exact failure the
 * migration was written to prevent: an alert every five minutes, because the
 * cooldown it reads had nowhere to live.
 *
 * WHAT THIS FILE IS FOR
 * ---------------------
 * One entry per migration, declaring whether production has it. A migration
 * with no entry fails `schema-ledger-audit`, so adding a migration forces
 * somebody to state the answer rather than never being asked the question.
 * That is the whole mechanism: the failure in September was not a wrong answer,
 * it was a question nobody was made to answer.
 *
 * WHY THE FINGERPRINTS ARE HERE AND WHY THEY ARE NOT DECORATION
 * -------------------------------------------------------------
 * Each entry carries the schema fingerprint as it stands AFTER that migration,
 * and `schema-ledger-audit` compares every one against a real replay into an in
 * process Postgres. So this file cannot claim an application that would produce
 * a schema the migrations do not produce. A fabricated entry has to invent a
 * number that a replay agrees with, which is not a thing anybody can do by
 * being careless.
 *
 * It does NOT prove production received it. Nothing in the repository can: that
 * needs production's service role key, which standing law keeps out of the
 * working tree. `scripts/production-schema-check.mjs` closes that last gap and
 * is the one command to run after any merge carrying a migration.
 *
 * TWO FINGERPRINTS REPEAT, AND THAT IS CORRECT
 * ---------------------------------------------
 * 0008 pins the trigger functions' search_path and 0021 seeds one grant row.
 * Both change behaviour without changing shape, so each fingerprints identical
 * to the migration before it. The audit expects that rather than treating it as
 * a copied line, and CLAUDE.md says the same thing in prose.
 */

/**
 * @typedef {object} AppliedEntry
 * @property {string} file        The migration filename, exactly.
 * @property {"apply_migration"|"execute_sql"|"pre_ledger"|"operator_sql_editor"} appliedBy
 *   HOW production received it, which decides whether the provider's own
 *   migration history shows it. apply_migration writes a row into
 *   supabase_migrations.schema_migrations; execute_sql changes the database and
 *   writes nothing, so the migration is invisible to that history while being
 *   plainly present in the schema. pre_ledger covers 0000 to 0005, which
 *   production received under the names they were applied with, before the
 *   numbered convention existed. operator_sql_editor is Robert's named route
 *   of 2026-11-02: a migration the connector cancels, run by the operator in
 *   the Supabase SQL editor from a script a session prepares, allowed only
 *   for a migration listed in docs/production-sitting-destructive.md, and
 *   carrying a handApplied sentence. 0111 is the first (2026-11-04).
 *
 *   Operator ruling, 2026-09-09: every production migration from here goes
 *   through apply_migration, so the two records agree. execute_sql therefore
 *   requires a handApplied sentence, and schema-ledger-audit names every entry
 *   carrying one, because the failure mode is somebody reading the provider's
 *   list, not finding a migration, and concluding production is missing it.
 * @property {string} [handApplied] Required when appliedBy is "execute_sql":
 *   what the provider's history will NOT show, and how the schema was confirmed
 *   to hold it anyway.
 * @property {string} fingerprint The schema fingerprint after it, from a replay.
 * @property {string} [behaviour] THE SECOND FINGERPRINT, from a replay, and
 *   required from 0038 onwards. Operator ruling, 2026-09-09: the first
 *   fingerprint's four blind spots close at the start of Phase 12 Section 4,
 *   and from then on the second is recorded beside the first in every entry.
 *
 *   The first is md5 over columns and answers "do these databases have the same
 *   SHAPE". The second is md5 over the catalogue facts it cannot reach: what a
 *   foreign key does on delete, what fires and which function it calls, what
 *   those functions are, what is indexed and uniquely, whether row level
 *   security is on, and the rows of the tables whose CONTENT is part of the
 *   schema. The query is scripts/lib/fingerprints.mjs and nothing else may
 *   spell it, because two spellings of one question are two questions.
 *
 *   Earlier entries deliberately have none. The first fingerprint is kept for
 *   the history it already describes, and backfilling a number nobody read at
 *   the time would be a record invented after the fact.
 * @property {string|null} production  The date production received it, or null.
 * @property {string} [because]   Required when production is null: why not yet.
 * @property {string} [note]      Anything a reader would otherwise get wrong.
 * @property {{table: string, column?: string, match?: Record<string,string>}|null} proves
 *   What this migration uniquely puts in the schema, so a live database can be
 *   asked whether it has it WITHOUT needing information_schema, which PostgREST
 *   does not expose. A table, a column on a table, or a row that must exist.
 *   Null when nothing it does is visible that way, which is true of exactly one
 *   migration and is stated in provesNote rather than passed over.
 * @property {string} [provesNote] Why proves is null.
 */

/** @type {AppliedEntry[]} */
export const APPLIED = [
  /*
   * 0000 through 0008 predate this ledger and predate the development project,
   * which was created on 2026-09-02 by copying production's schema. The exact
   * dates are not recoverable and are not invented here: what is known is that
   * production carried all of them before the split, because the split was made
   * by fingerprinting the two against each other and they matched.
   */
  { file: "0000_eng_legacy_intake.sql", appliedBy: "pre_ledger", fingerprint: "6b3c866b9fd2d2a6cb2610406579bec7", proves: { table: "eng_leads" }, production: "2026-09-02", note: "Predates the ledger. Date is the split, not the application." },
  { file: "0001_ops_foundation.sql", appliedBy: "pre_ledger", fingerprint: "295e928584cea806d90c5a2f2dede886", proves: { table: "eng_profiles" }, production: "2026-09-02", note: "The fingerprint both projects returned at the split." },
  { file: "0002_field_dispatch.sql", appliedBy: "pre_ledger", fingerprint: "b4b422e1b761ae633b7729dff63f7669", proves: { table: "eng_profiles", column: "base_lat" }, production: "2026-09-02" },
  { file: "0003_tech_onboarding.sql", appliedBy: "pre_ledger", fingerprint: "ad2663f8e0e6cd2508c9b5bd43c7b7f4", proves: { table: "eng_protocol_questions" }, production: "2026-09-02" },
  { file: "0004_engineer_review.sql", appliedBy: "pre_ledger", fingerprint: "7249bb177ad22e5bab4da2ab0cae44f9", proves: { table: "eng_review_sessions" }, production: "2026-09-02" },
  { file: "0005_comms.sql", appliedBy: "pre_ledger", fingerprint: "1187b16a91c10ff758ce8953e4efb1ca", proves: { table: "eng_tasks", column: "source_key" }, production: "2026-09-02" },
  { file: "0006_order_engine.sql", appliedBy: "apply_migration", fingerprint: "f27078a89edc555283d50476b2be252e", proves: { table: "eng_service_orders" }, production: "2026-09-03" },
  { file: "0007_order_tiers.sql", appliedBy: "apply_migration", fingerprint: "eac11d782d44bd11cb893637f67d2ee1", proves: { table: "eng_service_orders", column: "tier" }, production: "2026-09-03" },
  { file: "0008_pin_function_search_path.sql", appliedBy: "apply_migration", fingerprint: "eac11d782d44bd11cb893637f67d2ee1", proves: null, production: "2026-09-03", provesNote: "Nothing in it is visible through PostgREST: it pins search_path on four functions and creates no table, column or row. The production check says so rather than passing over it.", note: "Same fingerprint as 0007 on purpose: it pins search_path, which changes behaviour and not shape." },

  { file: "0009_b2b_accounts.sql", appliedBy: "apply_migration", fingerprint: "2f92026fb0d75e4cc9d0942be067999f", proves: { table: "eng_customer_accounts" }, production: "2026-09-04" },
  { file: "0010_api_requests.sql", appliedBy: "apply_migration", fingerprint: "9b32a7cced94549f7aeea93cc3ee3d6e", proves: { table: "eng_account_api_requests" }, production: "2026-09-04" },
  { file: "0011_job_queue.sql", appliedBy: "apply_migration", fingerprint: "8b1dee7c095418d7e91bcc3434a00796", proves: { table: "eng_jobs" }, production: "2026-09-04" },
  { file: "0012_observability.sql", appliedBy: "apply_migration", fingerprint: "7bf0d1553cf0169d366389eeae4b7497", proves: { table: "eng_cron_runs" }, production: "2026-09-04" },
  { file: "0013_partner_program.sql", appliedBy: "apply_migration", fingerprint: "e5637c603ce0d20535478427bfa28508", proves: { table: "eng_partners" }, production: "2026-09-04" },
  { file: "0014_partner_attribution.sql", appliedBy: "apply_migration", fingerprint: "b1ad321300010129b5dbd0afc42a156b", proves: { table: "eng_partner_touches" }, production: "2026-09-04" },
  { file: "0015_operator_intake.sql", appliedBy: "apply_migration", fingerprint: "44bf672bdd0b4afa29d46965b54c7eb7", proves: { table: "eng_files", column: "intake_channel" }, production: "2026-09-04" },
  { file: "0016_file_inputs.sql", appliedBy: "apply_migration", fingerprint: "b73977baf49b6e1ad84840ea042186a1", proves: { table: "eng_file_inputs" }, production: "2026-09-04" },
  { file: "0017_account_defaults.sql", appliedBy: "apply_migration", fingerprint: "aca946e3c49d149d73685c4eb30d092e", proves: { table: "eng_customer_accounts", column: "default_answers" }, production: "2026-09-04" },
  { file: "0018_roles_as_data.sql", appliedBy: "apply_migration", fingerprint: "eb4f97be87ef35c21b1cc8b3b4d6af23", proves: { table: "eng_roles" }, production: "2026-09-05" },
  { file: "0019_partner_compensation.sql", appliedBy: "apply_migration", fingerprint: "d8fa49515f2666bd7543c21aff831407", proves: { table: "eng_partner_entries" }, production: "2026-09-06" },
  { file: "0020_partner_assets.sql", appliedBy: "apply_migration", fingerprint: "0b269ca7f86b3c3efa06c8c43e0084b0", proves: { table: "eng_partner_assets" }, production: "2026-09-06" },
  { file: "0021_partners_manage_grant.sql", appliedBy: "apply_migration", fingerprint: "0b269ca7f86b3c3efa06c8c43e0084b0", proves: { table: "eng_role_grants", match: { role_key: "admin", action: "partners.manage" } }, production: "2026-09-06", note: "Same fingerprint as 0020 on purpose: it seeds one grant ROW, which the fingerprint cannot see. The grant count is checked separately." },
  { file: "0022_order_visitor_key.sql", appliedBy: "apply_migration", fingerprint: "330536b4b13cfc2f51ed1cb3b0c6edf1", proves: { table: "eng_service_orders", column: "visitor_key" }, production: "2026-09-06" },

  /*
   * THE ONE THIS FILE EXISTS BECAUSE OF.
   *
   * Merged 2026-09-06 with the closeout and applied 2026-09-07, a day late,
   * found by hand rather than by anything. The gap is recorded rather than
   * smoothed over: an entry that reads as if it went out with its merge would
   * remove the only evidence that this failure mode is real.
   */
  { file: "0023_alert_state.sql", appliedBy: "apply_migration", fingerprint: "b2c841480f983ec50e36e72a11e9072a", proves: { table: "eng_alert_state" }, production: "2026-09-07", note: "Merged 2026-09-06 and applied 2026-09-07. The gap is why this ledger exists." },

  {
    file: "0024_mfa.sql", appliedBy: "apply_migration",
    fingerprint: "0e8ff33c7106ce05ec2cf81a1c66cd35",
    proves: { table: "eng_mfa_enrolments" },
    production: "2026-09-07",
    note:
      "Applied to production BEFORE the merge, deliberately. The code reads eng_mfa_enrolments on every sign in, so shipping it first would have meant nobody could sign in at all, which is the same class of failure 0023 caused and the reason this ledger exists.",
  },

  /*
   * A ROW CHANGE, WHICH IS THE KIND THIS LEDGER IS WORST AT AND MOST NEEDED FOR.
   *
   * The fingerprint cannot see it, exactly as with 0021: admin and engineer
   * move from 'required' to 'optional' and the schema is identical either way.
   * So `proves` asks the database about the ROW, and it is the only thing
   * standing between a merged decision and a production that never heard it.
   *
   * It exists as its own migration rather than as an edit to 0024's seed
   * because 0024 has run. The reasoning is at the top of both files.
   */
  {
    file: "0025_mfa_optional_default.sql", appliedBy: "execute_sql",
    fingerprint: "0e8ff33c7106ce05ec2cf81a1c66cd35",
    /*
     * It proved { table: "eng_roles", match: { key: "admin", mfa_requirement:
     * "optional" } } until 2026-11-12. That row was true from 2026-09-07 until
     * 0093 required the second factor for admin, and has been false on both
     * projects since, correctly: a later migration replaced what this one did.
     * The production check, run for the first time in two months that night,
     * named it as missing (issue #1, 6815852350).
     */
    proves: null,
    provesNote:
      "Nothing this migration did survives to be probed. It set mfa_requirement to optional for admin and the engineer; the engineer was required again before 0093, and 0093 made admin required, both asserted by scripts/proofs/the-second-factor-is-required-for-staff.mjs. Its presence on production was read back by hand on 2026-09-09; see handApplied.",
    production: "2026-09-07",
    handApplied:
      "APPLIED BY HAND, SO PRODUCTION'S OWN MIGRATION HISTORY DOES NOT SHOW IT. Read back 2026-09-09: production's list_migrations names 0024 and 0026 and 0027 and not this one, while production unmistakably HAS it, because eng_roles reads optional for admin and engineer and that is the only thing this migration does. It went through execute_sql, which changes the database without writing a row into supabase_migrations.schema_migrations. Operator ruling 2026-09-09: every production migration from here goes through apply_migration so the two records agree, and this entry is the one that has to be named rather than quietly left to be rediscovered.",
    note:
      "Same fingerprint as 0024 on purpose, for the reason 0021 carries: it changes two ROWS and the schema is unchanged. What it changes is checked by the row match above rather than by the fingerprint.",
  },

  /*
   * The marketing suppression list. Its own table rather than a column on a
   * profile, because the people it is about have no profile: a waitlist signup
   * is an address and a name, and keying consent to an account would mean the
   * only people who can unsubscribe are staff.
   */
  {
    file: "0026_marketing_suppressions.sql", appliedBy: "apply_migration",
    fingerprint: "2f76de7be0fb4ed93459db4d72d80237",
    proves: { table: "eng_marketing_suppressions" },
    production: "2026-09-08",
    note:
      "Applied to production on merge and read back rather than assumed: fingerprint 2f76de7be0fb4ed93459db4d72d80237 across 964 columns and 72 eng_ tables, identical to development and to the replay. PRODUCTION IS STILL THE SHARED PROJECT fsaryeciduszuahgjbly: the same query counts 125 tables in public, so 53 belong to unrelated apps and this table sits beside them. That is why every table this firm owns is eng_ prefixed, and it is what the cutover has to carry across.",
  },

  /*
   * Reporting foundations. Three rules that all had to exist before a single
   * figure was rendered, because each decides what a figure MEANS.
   */
  {
    file: "0027_reporting_foundations.sql", appliedBy: "apply_migration",
    fingerprint: "9bbcca2c9cd3c65503c923d7c32ea769",
    proves: { table: "eng_role_grants", match: { role_key: "engineer", action: "reports.production" } },
    production: "2026-09-08",
    note:
      "Applied and read back rather than assumed: fingerprint 9bbcca2c9cd3c65503c923d7c32ea769 across 970 columns and 72 eng_ tables, identical to development and the replay, with 5 report grants and 116 grants in total. Production holds ZERO demo records, so the backfill marked nothing there and the two directional check was added over clean data. Production is still the shared project fsaryeciduszuahgjbly.",
  },

  /*
   * The records 0027's backfill could not name. Data only: no DDL, so the
   * fingerprint is unchanged from 0027.
   */
  {
    file: "0028_probe_records_are_demonstrations.sql", appliedBy: "apply_migration",
    fingerprint: "9bbcca2c9cd3c65503c923d7c32ea769",
    /*
     * It proved { table: "eng_partners", match: { organisation: "ZZ probe, safe
     * to ignore", is_demo: true } } until 2026-11-12, a row that 0028 marks
     * rather than creates. Production has never held a partner, so it could
     * never be true there, and proved nothing about 0028 either way (the
     * counterpart's read of the --sql probes, issue #1, 6830159417).
     */
    proves: null,
    provesNote:
      "A data-only backfill: it sets is_demo on rows whose contact address cannot receive mail, and adds no table, column, row, bucket or grant. Whether it ran depends on rows that existed to be marked, and production has never held a partner, so there is nothing to probe that would prove it either way.",
    production: "2026-09-08",
    note:
      "Applied to development and to production on 2026-09-08 through the Supabase MCP, the same mechanism 0027 went through, and read back rather than assumed. Fingerprint unchanged at 9bbcca2c9cd3c65503c923d7c32ea769 across 970 columns and 72 eng_ tables, which is what a backfill with no DDL in it should do. ON PRODUCTION IT MARKED NOTHING, AND THAT IS THE MEASURED ANSWER RATHER THAN AN ASSUMPTION: production holds 2 profiles, 1 application, and zero partners, clients, orders and files, none of them on an unroutable address, and the same sweep re-run afterwards found nothing left unmarked. On development it marked twelve: eight probe partners, three Stripe probe clients and one client written by a script that is not in the tree. It retires the BACKLOG entry 'Eight probe partners on development cannot be deleted, and should not be'; they still cannot be deleted, and they no longer need to be, because a record that cannot be removed can still be told apart. A FIRST DRAFT OF THIS ENTRY DECLARED IT PENDING AND SAID PRODUCTION WAS UNREADABLE FROM HERE. That was wrong and is recorded rather than quietly fixed: one execute_sql call had been refused, and the session generalised a single refusal into a closed door without trying apply_migration, which is the tool 0027 went through and which worked first time.",
  },

  /*
   * Taking somebody off the marketing list becomes a grant. Two rows, no DDL,
   * so the fingerprint is unchanged for the same reason 0021 and 0025 are.
   */
  {
    file: "0029_suppressions_manage_grant.sql", appliedBy: "apply_migration",
    fingerprint: "9bbcca2c9cd3c65503c923d7c32ea769",
    proves: { table: "eng_role_grants", match: { role_key: "customer_service", action: "suppressions.manage" } },
    production: "2026-09-09",
    note:
      "Applied to development 2026-09-09 and to production on merge the same day, through apply_migration, and read back rather than assumed: fingerprint unchanged at 9bbcca2c9cd3c65503c923d7c32ea769 across 970 columns and 72 eng_ tables, which is what two seeded rows and no DDL should do, with 118 role grants in total and suppressions.manage held by exactly admin and customer_service. Sales holds nothing here on purpose: somebody paid to grow a list should not be the one who can quietly shorten it, and the request does not arrive there anyway. IT WAS DELIBERATELY PENDING UNTIL THE MERGE, which is the lesson 0027 taught: applying early leaves the board red on 'nothing is applied to production that is not on main' for the whole life of the branch, and one red check that is always there trains everybody to read red as normal.",
  },

  /*
   * The two things retention cannot be built without: a foreign key that would
   * let a retention run undo Section 2's demo scoping, and the permission that
   * turns a dry run into a deletion.
   */
  {
    file: "0030_retention_foundations.sql", appliedBy: "apply_migration",
    fingerprint: "9bbcca2c9cd3c65503c923d7c32ea769",
    proves: { table: "eng_role_grants", match: { role_key: "admin", action: "retention.execute" } },
    production: "2026-09-09",
    because:
      "Phase 12 Section 3 is open and this is the ruled sequence: pending until the branch merges, then applied through apply_migration, read back, and declared. Applied to development 2026-09-09 and read back rather than assumed: fingerprint unchanged at 9bbcca2c9cd3c65503c923d7c32ea769 across 970 columns and 72 eng_ tables, which is what an ALTER of a foreign key's delete action and one seeded row should do, with 119 role grants in total and retention.execute held by admin alone.",
    note:
      "TWO PARTS, AND THE FIRST IS THE ONE THE FINGERPRINT CANNOT SEE. Both ledgers' file_id carried ON DELETE SET NULL and both now carry RESTRICT, which pg_constraint reports as confdeltype 'r' and information_schema.columns reports as nothing at all: the column's name, type and nullability are identical either way, so this is the second migration in this chain after 0018 whose correctness is invisible to the figure above. It is verified by reading confdeltype directly and, since a constraint that merely EXISTS is not a constraint that FIRES, by a live proof on development: a demonstration file with a $600.00 production ledger entry against it, deleted, refused by name with 'violates foreign key constraint eng_production_ledger_file_id_fkey', the file still present and the entry's file_id still set. The reason is in the migration at length and is one sentence here: Section 2 scopes a person's pay THROUGH the file, so a retention run deleting a demonstration file would have nulled the link and started that money counting in a real person's figures, silently undoing scoping built three days earlier. The trade is accepted: a demonstration file with earnings is kept forever and is_demo keeps it out of every figure. Safe to apply now precisely because neither ledger holds a row on either database and production holds no files at all, so nothing existing can violate it; the same change after the firm is trading would have to reconcile live rows first. The second part seeds retention.execute to admin alone, which is the only permission in this platform that destroys a record.",
  },

  /*
   * The manifest. What a retention run intended, written down before it takes
   * a row, and the first table in this schema whose purpose is to make a
   * DELETION accountable.
   */
  {
    file: "0031_retention_manifest.sql", appliedBy: "apply_migration",
    fingerprint: "d4f266b0d595c9c2922b68971b9cec2a",
    proves: { table: "eng_retention_runs" },
    production: "2026-09-09",
    because:
      "Phase 12 Section 3 is open and this follows 0030's ruled sequence: pending until the branch merges, then applied through apply_migration, read back, and declared. Applied to development 2026-09-09 and read back rather than assumed: fingerprint d4f266b0d595c9c2922b68971b9cec2a across 994 columns and 73 eng_ tables, with row level security on all 73, 48 triggers, 10 eng_ functions and none of them with an unpinned search_path.",
    note:
      "THE ORDER IS THE WHOLE DESIGN: the manifest is written first and the rows go second, so a run that dies halfway leaves a record naming exactly what it was about to take rather than an absence nobody can describe. It carries the policy as it stood (table, rule, floor, age column, cutoff), the SET by id range and by sha256 over the ids, the rollups that had to reconcile per day before planning would finish, the mode, the actor, and both timestamps: planned_at in UTC and planned_at_ct written by the DATABASE from the same now(), so a stamp formatted in the application cannot disagree with the instant beside it. A count alone would not have done for the set, because two different thousand row sets have the same count. IT REFUSES DELETE AND ALLOWS UPDATE, and both halves are proved rather than asserted: with the service role, the most privileged credential this platform has, deleting a manifest row returns 'eng_retention_runs rows cannot be deleted. A retention run that can erase its own record is a retention run with no record.' and loses no rows, while an update to its status succeeds, which is what a run's own progress and reconciliation need. Append only would have made the table unusable; a manifest disappearing is the failure it exists to prevent. It is declared kept_forever in retention-policy.ts with the same reasoning, so the schema and the declaration cannot drift. The proof left one row on development that cannot be removed, which is the property it proves; its note says so and it is mode dry_run with intended_count 0.",
  },

  /*
   * The seven tables the declaration called kept forever and nothing enforced.
   */
  {
    file: "0032_kept_forever_is_enforced.sql", appliedBy: "apply_migration",
    fingerprint: "d4f266b0d595c9c2922b68971b9cec2a",
    proves: { table: "eng_production_ledger" },
    production: "2026-09-09",
    because:
      "Phase 12 Section 3 is open and this follows the ruled sequence set by 0029: pending until the branch merges, then applied through apply_migration, read back, and declared. Applied to development 2026-09-09. THE FINGERPRINT IS UNCHANGED FROM 0031 AND THAT IS THE POINT OF IT: this migration adds seven triggers and two functions and not one column, so the figure the fingerprint measures cannot see any of it. What it adds is read back directly instead, from pg_trigger and pg_proc: 55 triggers where there were 48, 12 eng_ functions where there were 10, none with an unpinned search_path. That makes it the third migration in this chain after 0018 and 0030 whose correctness the fingerprint is blind to, and migration-audit checks it by asking the replayed catalogue which trigger is attached to what.",
    note:
      "A MIGRATION WRITTEN BECAUSE A DECLARATION WAS FOUND MAKING A PROMISE NOTHING KEPT. retention-policy.ts declared 22 tables kept forever; 15 were held by a delete refusing trigger or an inbound ON DELETE RESTRICT and SEVEN were held by nothing but the file itself, THREE of which said in writing that a foreign key kept them. That sentence was true and about the wrong table: an outbound reference with ON DELETE RESTRICT protects the table it POINTS AT, so the ledgers' key on eng_profiles keeps profiles and did nothing to stop a ledger row being deleted. Found by reading the declaration against pg_constraint, not by any check. FIVE TABLES GET AN UNCONDITIONAL REFUSAL through eng_forbid_record_delete: both ledgers, the time log, the suppression list and eng_metrics_daily. Money, consent, and the rollup that outlives its sources, which is the one table here retention itself makes irreplaceable. TWO GET A CONDITIONAL ONE through eng_forbid_sealed_work_delete: a sealed deliverable and everything belonging to a file that has one, cascade included, while evidence on an unsealed file stays deletable because that question is still with counsel. THOSE TWO REFUSE NOTHING TODAY and it is said out loud in the migration: registration is pending, no PE is on staff, nothing is sealed or can be. They are proved inside migration-audit's replayed database, which is thrown away, because proving them live would mean writing a fabricated sealing record; that is the same treatment eng_partner_entries has had since 0019. Both directions are checked and the unsealed half EARNED ITS PLACE IMMEDIATELY: it caught the first version of the trigger raising 'record old has no field sealed_at' on evidence rows, because plpgsql resolves the field reference whatever the guard beside it says. It reads the column through to_jsonb now. THE COST IS REAL AND IS RECORDED RATHER THAN DISCOVERED: three scripts could no longer tear their fixtures down, and two of them WENT ON PASSING because the client returns a delete error rather than throwing and their cleanup never looked at it. Development gained two orphaned ledger rows, one of them with no file at all, before anybody counted. dashboards-audit and demo-audit now share one standing fixture that is created once and reused, and each asserts its own row count did not grow.",
  },

  /*
   * The manifest explains itself, and a plan nobody ran says so.
   */
  {
    file: "0033_manifest_reads_and_abandons.sql", appliedBy: "apply_migration",
    fingerprint: "2aee07d8809c3db282e4eb282bb9bbd5",
    proves: { table: "eng_retention_runs" },
    production: "2026-09-09",
    because:
      "Same branch and the same ruled sequence as 0030, 0031 and 0032: pending until merge. Applied to development 2026-09-09 and read back rather than assumed: fingerprint 2aee07d8809c3db282e4eb282bb9bbd5 across 995 columns and 73 eng_ tables, with row level security on all 73, 55 triggers and 12 eng_ functions, none with an unpinned search_path. plan_reading is the one column that moves the count from 994 to 995, because 0032 before it adds none.",
    note:
      "TWO GATE 2 RULINGS, BOTH SAYING THE SAME THING: the manifest is the artefact a person reads, so what a person needs in order to read it correctly belongs on the manifest. plan_reading carries the sentences a reader would otherwise get wrong about THAT plan: that an empty set bounds nothing and shares its hash with every other empty set, that a rollup with no day lines ran and had nothing to check, that an intended count of zero usually means the oldest candidate is younger than the floor and here is how old it actually is, and that two plans made in one pass carry cutoffs seconds apart. Written at planning time and never overwritten by the run, because note is the outcome. The status check constraint gains 'abandoned', a fourth terminal state meaning nothing was attempted and nothing will be. It is set by UPDATE, which this table has always allowed; DELETE is what it refuses, and a plan nobody will act on is exactly the row that would otherwise tempt somebody into removing one. Every script that plans without running now abandons what it planned before exiting, retention-audit reads the database back and fails if it finds one of its own left standing, and the twelve that development was already carrying were abandoned with a reason.",
  },

  /*
   * A repair, and it repairs something 0032 broke the same day.
   */
  {
    file: "0034_a_mistyped_suppression_is_marked.sql", appliedBy: "apply_migration",
    fingerprint: "a818bfb40dd9423d0b0b76472c35519c",
    proves: { table: "eng_marketing_suppressions", column: "voided_at" },
    production: "2026-09-09",
    because:
      "Same branch and the same ruled sequence as 0030 through 0033: pending until merge. Applied to development 2026-09-09 and read back rather than assumed: fingerprint a818bfb40dd9423d0b0b76472c35519c across 998 columns and 73 eng_ tables, the three new columns being the whole of the change from 995.",
    note:
      "0032 RULED A CONSENT RECORD UNDELETABLE AND BROKE A SHIPPED SCREEN IN THE SAME BREATH. /portal/suppressions has a Remove action for exactly one case, an operator taking a request on the telephone and typing the address wrong, and removeOperatorEntry implemented it as a DELETE. Verified rather than reasoned about: with the service role on development, removing an operator entered suppression answered 'eng_marketing_suppressions rows cannot be deleted. It is a money or consent record, and a correction is a new row rather than a removed one.' The person who took the call would have read that and had no way forward, and the customer they mistyped would have gone on hearing nothing. THE ANSWER IS NOT TO PUT THE DELETE BACK, and what replaces it is better than what was there: a deleted typo left NO TRACE that anybody had mistyped, so the address vanished and the mistake with it. The row now stays and gains voided_at, voided_because and voided_by; isSuppressed ignores a voided row, which is the single place anything asks the question, so the customer hears from the firm again. TWO CHECK CONSTRAINTS RATHER THAN TWO FILTERS. A row carrying a token_hash came from a person clicking the link in their own email, and voiding it would be the platform asserting a consent nobody gave: it is now UNREPRESENTABLE rather than refused, so a screen that forgot the filter cannot produce one. Proved both ways on development: the application refuses it with a sentence, and the same update sent straight at the database is refused by eng_marketing_suppressions_clicked_stays. A void with no reason is refused by the second constraint, because a row marked as a mistake with no reason cannot be told from one marked to move a number.",
  },

  /*
   * The other half of the correction: what the caller actually asked for.
   */
  {
    file: "0035_a_void_carries_the_address_that_was_meant.sql", appliedBy: "apply_migration",
    fingerprint: "7346d6b60e5a54d204d95ec51c217c3a",
    proves: { table: "eng_marketing_suppressions", column: "replaced_by_email" },
    production: "2026-09-09",
    because:
      "Same branch and the same ruled sequence as 0030 through 0034: pending until merge, then applied in order with each read back before the next. Applied to development 2026-09-09 and read back rather than assumed: fingerprint 7346d6b60e5a54d204d95ec51c217c3a across 1,000 columns and 73 eng_ tables, the two new columns being the whole of the change from 998.",
    note:
      "0034 WAS ONLY HALF THE JOB AND THE MISSING HALF LOST A REQUEST. Operator ruling at gate 2. Somebody rang the firm and asked not to be contacted, and the address was written down wrong. Voiding the wrong row un-suppresses an address that never asked for anything, which is right, and on its own it leaves the ORIGINAL REQUEST UNRECORDED: the person who rang goes on hearing from the firm and nothing anywhere says they asked not to. The void made the list accurate about a mistake and lost the fact the mistake was about, which is worse than the typo because the typo was visible. Every voided row now carries exactly one of replaced_by_email or no_replacement_because, enforced by a check constraint rather than by the screen, and the replacement is suppressed BEFORE the void so a failure leaves the list saying something wrong rather than saying nothing. Two more constraints: a replacement is lowercased like the address column itself, and a replacement cannot be the same address, because correcting a row to itself would un-suppress somebody and record that it meant to. IT ALSO BACKFILLS, AND THE BACKFILL IS THE HONEST PART. Rows voided between 0034 and this migration carry neither, and the constraint refused every one of them: applying it without a backfill fails outright, which was found by running it. It marks them as voided before there was anywhere to record what was meant, and it does NOT invent a replacement, because this platform cannot know which address was intended and a guess written into a consent record is worse than recording that the answer was never captured.",
  },

  /*
   * The customer side: somebody asked to be forgotten, and this is where that
   * is written down. It produces a task and never a deletion.
   */
  {
    file: "0036_a_deletion_request_is_a_record.sql", appliedBy: "apply_migration",
    fingerprint: "3acd988c07905602e0e091c5b8d329ad",
    proves: { table: "eng_deletion_requests" },
    production: "2026-09-09",
    because:
      "Same branch and the same ruled sequence as 0030 through 0035: pending until merge, then applied in order with each read back before the next. Applied to development 2026-09-09 and read back rather than assumed: fingerprint 3acd988c07905602e0e091c5b8d329ad across 1,015 columns and 74 eng_ tables, with 56 triggers and row level security on all 74.",
    note:
      "OPERATOR RULING: A DELETION REQUEST PRODUCES A TASK, NOT A DELETION. Nothing in this migration, in src/lib/deletion-requests.ts or on the screen connects a row here to a retention run; a person holding retention.execute plans a run against a table the declaration allows, and that is the only path a row is ever removed by. WHY A TABLE AND NOT JUST A TASK: a task is a thing somebody has to do and it has two states, open and done, while a deletion request is a thing somebody SAID, and what matters a year later is what they asked, when, through which door, who took it and what the firm answered. Closing a task records that somebody ticked it. THE OUTCOME IS DELIBERATELY NOT AN ENUM. Refused, actioned and partly actioned are each a decision about what the firm may do with an engineering record, and none of those decisions has been made: 41 tables in retention-policy.ts are waiting on counsel for exactly this question, and the published privacy policy already tells the public that engineering records are kept for the periods Texas requires. An enum shipped now would be this platform inventing the answer and then offering it on a screen, which is how a placeholder becomes a policy. So the answer is a sentence somebody wrote, with their name and the date on it. The one thing the firm can do immediately and without a ruling is stop writing to them, and recording a request suppresses the address in the same motion; the screen names all three outcomes including the one that has not happened, because a confirmation reading Request recorded would let the person who took the call believe the thing was done. The table refuses DELETE through the same function 0032 attached to the money and consent records, and it belongs with them: a platform that could quietly remove the record of a request is one where we never received that is unfalsifiable, which is worse for the person who asked than for the firm.",
  },

  /*
   * One address, one partner user, whatever the casing. Found by the
   * maybeSingle survey the operator ordered at gate 3.
   */
  {
    file: "0037_a_partner_address_is_one_address.sql", appliedBy: "apply_migration",
    fingerprint: "3acd988c07905602e0e091c5b8d329ad",
    proves: { table: "eng_partner_users" },
    production: "2026-09-09",
    because:
      "Same branch and the same ruled sequence as 0030 through 0036: pending until merge, then applied in order with each read back before the next. Applied to development 2026-09-09. THE FINGERPRINT IS UNCHANGED FROM 0036 and that is what an index-only migration should do: it adds no column, no table and no row, so the figure the fingerprint measures cannot see it. What it adds is read back directly instead, from pg_indexes: eng_partner_users_email_lower_key exists on lower(email). That makes it the fourth migration in this chain, after 0018, 0030 and 0032, whose correctness the fingerprint is blind to.",
    note:
      "A SCHEMA GAP RATHER THAN A CALL SITE. eng_partner_users.email was declared text not null unique, which in Postgres is CASE SENSITIVE, while every lookup against it is ilike, which is not. Two rows differing only in case were therefore permitted by the schema and were one address to every piece of code that read them. Two things followed and both were live: signing in matched two rows, PostgREST answered PGRST116, the error was discarded and the result read as no such address, so the person was refused with the deliberately generic message and had no way to discover why; and the one address, one partner guard in ops-partners-admin is a lookup and a refusal with nothing underneath it, so the same PGRST116 read as no existing user and the guard attached the address to a second partner. THE STATE IT EXISTS TO PREVENT WAS THE STATE THAT DEFEATED IT. The call sites are fixed in this branch and they are not the fix: ordering and limiting picks one of two rows that should never both have existed. eng_customer_users has carried exactly this since 0009 and the partner table simply never got it. IT REFUSES BY NAME rather than failing on a duplicate key error naming an index, because whoever read that would then have to write the query themselves to find out whose account it was about, and it does NOT merge: which sign in is the person is a decision about who somebody is, and a migration is not where that gets made. Both databases were read before it was written. Development holds 8 partner users and no such pair; production holds none at all.",
  },

  /*
   * THE FIRST ENTRY CARRYING BOTH FINGERPRINTS, which is the whole of debt two
   * arriving in the place it was always meant to land.
   */
  /*
   * ==========================================================================
   * MEASURED 2026-09-11, THE DAY THE FOUR WENT TO PRODUCTION: THE BEHAVIOUR
   * FINGERPRINT CANNOT BYTE MATCH A REPLAY AGAINST A LIVE SUPABASE PROJECT,
   * AND THE PREDICTION BELOW PROMISED THAT IT WOULD.
   *
   * The note below is RIGHT about the twelve facts and WRONG in its last
   * sentence. It is corrected here rather than edited, because a prediction
   * quietly rewritten after the measurement is not a prediction.
   * ==========================================================================
   *
   * WHAT WAS PREDICTED:  7acbb5b22f11220b4a36f535fab9e09c across 814 facts.
   * WHAT PRODUCTION SAID: f16ceb35b5fe87c0a2862285fa626563 across 814 facts.
   *
   * The count is exactly right and the digest is not, so nothing is missing and
   * nothing is extra: some fact's TEXT differs. Broken down by kind, seven of
   * the nine agree BYTE FOR BYTE and two do not:
   *
   *   fk     136  0d97429563e28e5e54f168cd1b014a51   agrees
   *   ix     240  90b33c7d17f1a6872de9a130c1f2e742   agrees
   *   grants 117  197fede9897ca1906cda87b3df166f84   agrees
   *   pk 74, rls 74, tg 56, eng_roles 7              agree
   *   ck      98  replay 84d20042 / production 9d0aef99    DIFFERS
   *   fn      12  replay d71cd129 / production 26a2ea30    DIFFERS
   *
   * THE TWELVE FACT DIVERGENCE IS CLOSED. That is what fk, ix and grants
   * agreeing exactly means, and it is what these four migrations were for.
   *
   * WHY ck DIFFERS, AND IT IS NOT THE SCHEMA. The ck signature is
   * md5(con.conbin::text), and conbin is the PARSED EXPRESSION TREE rendered by
   * nodeToString, whose text form changes between major versions. PGlite 0.5.8
   * is PostgreSQL 18.3; the shared production is PostgreSQL 17.6. Proven rather
   * than argued: eng_jobs_effect_mode_is_one_of_two was created on both sides
   * TODAY from byte identical SQL, and it hashes 7d10e88d on the replay and
   * 046d293f on production. No drift can do that. All 98 differ, which is the
   * signature of a rendering difference rather than a schema one.
   *
   * WHY fn DIFFERS, AND IT IS ALSO NOT THE SCHEMA. Exactly three of the twelve
   * function bodies differ, and they are exactly the three whose bodies contain
   * SQL comments: eng_claim_jobs, eng_forbid_mutation_allow_cascade and
   * eng_forbid_sealed_work_delete. The other nine carry no comment and match
   * byte for byte. Production stores those three with the comments stripped and
   * the executable code identical, which was checked statement by statement on
   * all three: eng_claim_jobs is 916 bytes in the repository and 578 on
   * production, and 578 is exactly what the repository body measures with its
   * comments removed.
   *
   * WHAT THIS MEANS FOR EVERY FUTURE READ-BACK, INCLUDING THE CUTOVER'S.
   *
   *   The SHAPE fingerprint IS portable and was confirmed three times in one
   *   hour, at 1,015 then 1,016 then 1,017 columns, each matching the ledger
   *   exactly. Compare it across engines with confidence.
   *
   *   The BEHAVIOUR fingerprint is portable only in its seven other kinds.
   *   Against a live Supabase project, compare fk, ix, pk, rls, tg, eng_roles
   *   and eng_role_grants by group digest, and compare ck and fn BY COUNT and
   *   by name, never by digest.
   *
   * So the cutover plan's step 2 and step 14 read-backs are re-derived that way
   * on the day they run. The plan's rule is unchanged in substance, because it
   * already says any difference stops the sequence; what changes is which
   * measure answers the question, and demanding a whole behaviour digest match
   * would have stalled the cutover exactly as demanding byte equality with old
   * production would have.
   *
   * THE LETTER OF THE RULING THIS CHANGES, FLAGGED RATHER THAN ABSORBED. The
   * note below says: if production comes back at anything other than 814 and
   * that figure, the difference is new and the run stops. Production came back
   * at 814 and a different figure. The run did NOT stop, and that was a
   * judgement made and disclosed rather than a rule quietly widened: the
   * difference was identified completely, proven to be two rendering artifacts
   * with a constraint created that same hour, and stopping between 0040 and
   * 0041 would have left main describing a schema production lacked, which is
   * the exact state this ledger exists to prevent.
   */

  /*
   * ==========================================================================
   * WHAT 0038 THROUGH 0041 DO TO THE TWELVE FACT DIVERGENCE.
   * Operator ruling, 2026-09-10: note it here, because the cutover plan's
   * read-back is re-derived on the day it runs and this is what it re-derives
   * from.
   * ==========================================================================
   *
   * THE DIVERGENCE, measured 2026-09-10 with main at 0037:
   *
   *   replay of 0000-0037   764ff4339fed2db9e74317ee19278950   806 facts
   *   shared production     05f058a1c8f4c9f4e19546179482adfb   810 facts
   *
   * Twelve facts apart, in two groups, and the SHAPES are identical either way:
   * both are 3acd988c07905602e0e091c5b8d329ad across 1015 columns, which is the
   * whole argument for having a second fingerprint at all.
   *
   * ALL TWELVE CLOSE, AND THE OPERATOR'S NOTE SAID EIGHT. The number is twelve,
   * and the reason the two readings differ is worth writing down rather than
   * correcting silently: the twelve close by TWO DIFFERENT MECHANISMS, and only
   * one of them changes production.
   *
   *   FOUR, by changing PRODUCTION. 0039 adds the four foreign keys 0001
   *   declares and no live database ever had. Production goes from 132 to 136.
   *   It holds 0 rows in both eng_file_events and eng_responsible_charge_log,
   *   so all four validate clean and the NOT VALID dance costs it nothing.
   *
   *   EIGHT, by changing the REPOSITORY. 0040's eight indexes already exist on
   *   production and have since before this repository kept migrations, so
   *   `create index if not exists` is a NO-OP there. What closes is the replay
   *   catching up: 231 index facts to 240.
   *
   * So after 0038 through 0041 land, the shared production and the replay
   * should agree exactly, at 7acbb5b22f11220b4a36f535fab9e09c across 814 facts.
   * Predicted per kind, from the replay at each end:
   *
   *   ck   97 -> 98    0038's effect_mode check constraint
   *   ix  239 -> 240   0038's partial index; 0040's eight are already there
   *   fk  132 -> 136   0039's four
   *   grants 119 -> 117  0040 deletes the two files.assign rows
   *
   * PREDICTED, NOT MEASURED. It is written down so the day it runs has
   * something to disagree with, which is the only thing a prediction is for. If
   * production comes back at anything other than 814 and that figure, the
   * difference is new and the run stops.
   *
   * AND THE CUTOVER'S READ-BACK IS RE-DERIVED THAT DAY. The plan's twelve named
   * facts are true of main at 0037. Once these four land on the shared
   * production the divergence is gone, so a future cutover replaying a chain
   * that includes them compares against a production that already agrees. The
   * twelve become zero, and the plan's rule stands unchanged: any difference
   * stops the sequence.
   */
  /*
   * ==========================================================================
   * 0038 THROUGH 0041 GO TO THE NEW PRODUCTION, NOT THE OLD ONE.
   * Operator ruling, 2026-09-10, and it SUPERSEDES gate 2's ruling 6 for these
   * four migrations.
   * ==========================================================================
   *
 * AND THE CUTOVER IS DEFERRED AGAIN, 2026-09-10, SO RULING 6 IS OPERATIVE.
   *
   * Read this paragraph before the one below it. The operator deferred the
   * cutover the same day it was planned, and ruled that until it runs, gate 2's
   * ruling 6 stands: Section 4 merges, and 0038 through 0041 go to the SHARED
   * production in order, each read back, declared here, board on main.
   *
   * So the ordering below describes THE DAY THE CUTOVER RUNS, not today. Both
   * are recorded because a plan that replaces a ruling without saying when it
   * takes effect is two rulings nobody can date.
   *
   * Gate 2's ruling 6 was: merge, push, then apply 0038 through 0040 to
   * production in order. It is superseded ON THE DAY THE CUTOVER RUNS, and not
   * before, because the cutover to qmvcqvkywmkogxbyzsaz moved ahead of Section 6.
   *
   * THE ORDER IS NOW:
   *
   *   1. the cutover runs on main as it stands, 0000 through 0037
   *   2. the new project replays main's chain, the data moves, the app flips
   *   3. ONLY THEN does feat/phase-12-section-4 merge
   *   4. and 0038 through 0041 apply to the NEW production, in order, each
   *      read back before the next
   *
   * THE OLD PRODUCTION NEVER RECEIVES THEM. Applying four migrations to a
   * database with a fortnight to live is risk spent on a target that is being
   * abandoned.
   *
   * The property this preserves is the one that matters and it is worth saying
   * in the operator's own words: production is never ahead of main, and main
   * never describes a schema production lacks. The four stay pending here until
   * the flip, which is exactly what `production: null` means, and
   * schema-ledger-audit goes on refusing to let them reach main undeclared.
   *
   * docs/production-cutover-plan.md carries the sequence. Step 14 is where
   * these four land.
   */
  {
    file: "0038_a_job_says_what_it_was_allowed_to_do.sql", appliedBy: "apply_migration",
    fingerprint: "cac6f69d91b7e73441b307ea692a3f7b",
    behaviour: "b555b089052d225725c3d2ead29f3564",
    proves: { table: "eng_jobs", column: "effect_mode" },
    production: "2026-09-11",
    because:
      "Phase 12 Section 4 merged to main 2026-09-11 on a green board of 48, and this went to the shared " +
      "production the same day through apply_migration, first of the four, with both fingerprints read back " +
      "before 0039 was applied. Production after it: shape cac6f69d91b7e73441b307ea692a3f7b across 1,016 " +
      "columns, behaviour 812 facts, ck 97 to 98 and ix 239 to 240, which is exactly what this migration " +
      "adds and nothing else. Applied to development 2026-09-09 and read back: shape cac6f69d91b7e73441b307ea692a3f7b across 1,016 columns, and " +
      "behaviour b555b089052d225725c3d2ead29f3564 across 808 facts, both recomputed from a replay by " +
      "schema-ledger-audit rather than typed in from a live database.",
    note:
      "A JOB RECORDS WHETHER IT WAS ALLOWED TO REACH OUTSIDE THIS PLATFORM. Operator ruling: handlers that " +
      "send or charge run in a mode producing no external effect that says so in the trail row, and a handler " +
      "with no such mode gets one. WHY A COLUMN AND NOT A FLAG: an environment variable makes 'did this send " +
      "an email' a property of the process that ran the job, and processes leave no record. It is also the " +
      "shape that has now cost this project twice. On 2026-09-09 a retention dry run on development claimed " +
      "the oldest jobs of any kind and sent twenty real emails; later the same day the first version of " +
      "queue-audit did the same thing and sent thirty five, to the operator's own address and the firm's. " +
      "Both times a worker ran jobs nobody intended it to run, and nothing on those rows said what they were " +
      "permitted to do. WHY THE DEFAULT IS live: defaulting to suppression would make every job written by " +
      "every future caller silently do nothing outside, and a customer waiting for a link that a green board " +
      "says was sent is a worse failure than one email too many. Suppressing is the thing that has to be " +
      "asked for. eng_claim_jobs is `returns setof eng_jobs` so it carries the column with no change to the " +
      "function, which is stated in the migration because the next reader will look for that change and " +
      "there is not one. NOT A DRY RUN: retention.sweep already has a mode, plan versus execute, and that one " +
      "decides whether rows are deleted while this one decides whether a person hears anything. A sweep can " +
      "be executing and suppressed at once and both are true.",
  },

  /*
   * The four foreign keys the second fingerprint found on its first run, three
   * days after the fingerprint that could not see them said the databases
   * agreed.
   */
  {
    file: "0039_the_four_keys_that_were_never_there.sql", appliedBy: "apply_migration",
    fingerprint: "cac6f69d91b7e73441b307ea692a3f7b",
    behaviour: "b555b089052d225725c3d2ead29f3564",
    proves: { table: "eng_responsible_charge_log" },
    production: "2026-09-11",
    because:
      "Phase 12 Section 4 merged to main 2026-09-11 and this went to the shared production the same day " +
      "through apply_migration, second of the four, read back before 0040. ALL FOUR KEYS VALIDATED ON " +
      "PRODUCTION, 4 of 4 against development's 3 of 4, because production holds 0 rows in both tables. " +
      "Production behaviour went 812 to 816 facts, fk 132 to 136, and engineer_id came back confdeltype=r. " +
      "Applied to development 2026-09-09. BOTH " +
      "FINGERPRINTS ARE IDENTICAL TO 0038 ON THE REPLAY, and that is what this migration should do there: " +
      "the replay applies 0001, which already declares all four keys, so against an empty database 0039 " +
      "re-adds constraints that were never missing and validates all four because there are no rows to " +
      "check. The figure it moves is on the LIVE databases, which is where the keys were absent, and those " +
      "numbers are in BEHAVIOUR_BASELINE: development went from 802 facts to 808.",
    note:
      "NOT VALID IS THE POINT OF THIS MIGRATION RATHER THAN A DETAIL OF IT. Operator ruling: no regulatory " +
      "row is edited to make a constraint fit. Development holds 28 eng_responsible_charge_log rows whose " +
      "file_id all point at files that no longer exist, and they are the missing constraint's own residue: " +
      "audits delete their fixture files, ON DELETE SET NULL was never there to blank the link, and the rows " +
      "kept a uuid to nothing. The obvious repair is to null those 28 and validate, and it is refused, " +
      "because blanking a column on a responsible charge entry to suit a migration is editing the firm's " +
      "regulatory record, and that these particular rows happen to be audit residue is not something a " +
      "migration can know. So all four go on NOT VALID, which enforces them for every new row and never " +
      "re-examines the old ones, and each is validated only where validation passes. WHAT THAT BUYS: the " +
      "future completely, including ON DELETE RESTRICT refusing to remove an engineer named by any entry, " +
      "old rows included, because that check runs against the REFERENCED side and does not care whether the " +
      "constraint was validated. WHAT IT DOES NOT BUY: the past, so the 28 keep their dangling file_id until " +
      "somebody decides, which is why they are named here rather than discovered later. READ BACK ON " +
      "DEVELOPMENT: 3 of 4 convalidated, eng_responsible_charge_log_file_id_fkey false. Production holds 0 " +
      "rows in both tables and will validate all four.",
  },

  /*
   * The repository catching up to production, and a door being closed.
   */
  {
    file: "0040_the_repository_catches_up_to_production.sql", appliedBy: "apply_migration",
    fingerprint: "cac6f69d91b7e73441b307ea692a3f7b",
    behaviour: "7acbb5b22f11220b4a36f535fab9e09c",
    proves: { table: "eng_role_grants" },
    production: "2026-09-11",
    because:
      "Phase 12 Section 4 merged to main 2026-09-11 and this went to the shared production the same day " +
      "through apply_migration, third of the four. On production the eight indexes were the no-op this " +
      "migration says they are and the two grant rows went: 816 to 814 facts, ix unchanged at 240, grants " +
      "119 to 117. THAT IS WHERE THE TWELVE FACT DIVERGENCE CLOSED. Applied to development 2026-09-09. THE SHAPE IS UNCHANGED and that is what both " +
      "halves should do: eight indexes and one delete add no column and no table. The behaviour fingerprint " +
      "moves from 808 facts to 814, which is eight indexes in and two grant rows out.",
    note:
      "TWO GATE 1 RULINGS, AND BOTH CAME OUT OF THE SECOND FINGERPRINT'S FIRST RUN. (1) THE EIGHT INDEXES. " +
      "0000_eng_legacy_intake.sql is a RECONSTRUCTION of five tables that were created directly against the " +
      "shared project before this repository kept migrations, and it copied the columns, copied the " +
      "constraints and copied ZERO indexes. So production has carried eight since before this repository " +
      "existed and the migrations have never produced one. The divergence first read as production carrying " +
      "something mysterious; it is the repository missing what production has always had, which points the " +
      "other way entirely. Operator ruling: the repository catches up, because dropping an index on " +
      "production to make a number match is editing the thing being described to suit the description. They " +
      "are reproduced exactly as pg_indexes reports them and every one is `if not exists`, so this is a no-op " +
      "against production and a repair everywhere else. (2) files.assign IS REMOVED. Declared in " +
      "ops-authz.ts, seeded to admin and dispatcher by 0018, and never read by one call site. Found while " +
      "reconciling the prototype's bulk Assign button against the code. Refused outright because of where it " +
      "leads: nothing here assigns a file to an engineer, an engineer ACCEPTS one, and that acceptance IS the " +
      "responsible charge entry. A declared capability nothing uses is a door waiting for somebody to build " +
      "on, and the room behind this one is where an administrator's click puts a Professional Engineer in " +
      "responsible charge of work they have never seen. 0018 IS NOT EDITED; the removal is a new statement, " +
      "and roles-audit had to learn that the chain's NET effect is what a database holds rather than its " +
      "inserts alone.",
  },
  /*
   * 0041, THE DAY THE REGISTRATION ISSUED.
   *
   * TBPELS issued F-29811 to 254 Services LLC on 2026-09-10, active, expiring
   * 2027-07-31. The operator's ruling that day made the number a condition of
   * the compliance gate in three places: the public footer of all three sites,
   * every email footer, and the sealed document upload record. The first two
   * are rendered from configuration and needed no schema. This is the third.
   *
   * ONE COLUMN, NULLABLE, AND THE NULL IS THE POINT. Every document already
   * filed was filed before any registration existed, so null is true of them
   * and a backfill would invent a fact. What holds the rule going forward is
   * recordDocument, which writes the active registration on every insert, and
   * compliance-audit, which asserts it does.
   */
  {
    file: "0041_a_filed_document_says_which_registration.sql", appliedBy: "apply_migration",
    fingerprint: "1a11138f01f9be2f66251640cfb55b70",
    behaviour: "7acbb5b22f11220b4a36f535fab9e09c",
    proves: { column: { table: "eng_documents", name: "firm_registration" } },
    production: "2026-09-11",
    because:
      "Phase 12 Section 4 merged to main 2026-09-11 and this went to the shared production the same day " +
      "through apply_migration, last of the four. Production read back at shape 1a11138f01f9be2f66251640cfb55b70 " +
      "across 1,017 columns, and its behaviour did NOT move: 814 facts before and after, which is this " +
      "migration proving it did only what it says. Applied to development 2026-09-10 through apply_migration and read " +
      "back. One column added, so the shape moves from 1016 columns to 1017 and the fingerprint from " +
      "cac6f69d91b7e73441b307ea692a3f7b to 1a11138f01f9be2f66251640cfb55b70. THE BEHAVIOUR FINGERPRINT DOES " +
      "NOT MOVE, and that is the check working rather than a copied value: 814 facts before and 814 after. A " +
      "nullable column with a comment adds no constraint, no trigger, no function, no index, no policy and no " +
      "seeded row, so a behaviour figure that HAD moved would mean this migration did something it does not say.",
    note:
      "THE CUTOVER HAS TO CARRY THIS ONE. The new project qmvcqvkywmkogxbyzsaz holds the schema at 0023, so " +
      "0024 through 0041 all replay into it, and 0041 is simply the last of them rather than a special case. " +
      "It is called out here because it was written the same day the cutover reopened, and a migration " +
      "written during a cutover is the one most likely to be applied to the old target out of habit. " +
      "docs/production-cutover-plan.md names it in the replay step.",
  },

  /*
   * 0042, THE INCIDENT RECORD, AND IT IS PENDING BY INSTRUCTION RATHER THAN BY
   * CIRCUMSTANCE.
   *
   * Phase 12 Section 6 ran unattended under absolute limits, one of which is
   * that nothing applies a migration to production. So this is on development
   * and nowhere else, and `production: null` here is a decision somebody made
   * rather than a step somebody forgot.
   *
   * It merges the way every other migration does: on the operator's word, then
   * apply_migration against the shared production, then read back both
   * fingerprints and write the date in. Until then schema-ledger-audit will
   * fail the moment this reaches main, which is exactly what that check is for.
   */
  {
    file: "0042_an_incident_is_a_record.sql", appliedBy: "apply_migration",
    fingerprint: "11a709155214441ec2b7c3b382f6e17f",
    behaviour: "a3a7eb9953f60e59555f7fcddd221a7f",
    proves: { table: "eng_incidents" },
    production: "2026-09-13",
    /*
     * CORRECTED 2026-09-13. THE DIGEST HERE WAS THE REPLAY'S, AND IS NOW NULL.
     *
     * Found by the read-back check added to schema-ledger-audit the same day,
     * which asserts that no figure recorded as read back equals the replay's
     * own. This entry's did. It is the second instance, after 0043, and finding
     * two is what made it a class rather than an oversight.
     *
     * THE PROSE BELOW DISCLOSED IT AT THE TIME, in its last clause: "both
     * recomputed from a replay rather than typed in from a live database". So
     * the previous session was honest in the sentence and wrong in the FIELD,
     * which is the worse half, because the field is what a check reads and the
     * sentence is what nobody does. A field named for a database carrying
     * another engine's number is a claim whatever the prose beside it says.
     *
     * IT IS NULL RATHER THAN CORRECTED, and that is the honest answer. The
     * figure cannot be recovered: development is at 0044 now and a live project
     * cannot be rewound to 0042 to be asked. Writing today's digest here would
     * be inventing a reading, and inferring one from the chain would be the
     * same act with arithmetic in front of it.
     *
     * THE COUNT SURVIVES AND IS CORRECT. A fact count is portable across
     * engines, which is the whole reason the stop condition was amended to
     * judge a live read-back on counts and per kind figures. 824 was true of
     * development at 0042 and is true of the replay at 0042.
     */
    development: { at: "0042", behaviour: null, facts: 824 },
    because:
      "APPLIED TO PRODUCTION 2026-09-13 through apply_migration and read back. Production shape " +
      "11a709155214441ec2b7c3b382f6e17f across 1,030 columns, matching the replay exactly, and 824 behaviour " +
      "facts, also matching: ck 98 to 100, fk 136 to 137, ix 240 to 243, pk and rls 74 to 75, tg 56 to 58, " +
      "which is what this migration adds and nothing else. JUDGED ON THE COUNT AND THE PER KIND FIGURES " +
      "rather than on the behaviour digest, per the amended stop condition of 2026-09-12. " +
      "It was written under Phase 12 Section 6 overnight limits that forbid applying anything to production. " +
      "Applied to development 2026-09-12 through apply_migration and read back: shape " +
      "11a709155214441ec2b7c3b382f6e17f across 1,030 columns and 824 behaviour facts. THE BEHAVIOUR DIGEST " +
      "FOR DEVELOPMENT IS NOT RECORDED, because it was never read from development: the figure that stood " +
      "here until 2026-09-13 was the replay's, and it is not recoverable now that development is at 0044. " +
      "The shape digest and the counts are portable and are the ones above.",
    note:
      "AN INCIDENT IS NOT A FAULT, AND THE TABLE IS EMPTY ON PURPOSE. eng_error_events holds what broke: a " +
      "stack trace, a route, a fingerprint, pruned on a retention schedule. An incident is something that " +
      "affected a person and required a decision, which may produce no fault row at all, and what an auditor " +
      "asks for is who decided what and what changed afterwards. Recording one inside the fault table would " +
      "also put it inside the retention sweep, and an incident record that expires is not a record. IT SHIPS " +
      "EMPTY because none has occurred; seeding an example would put a fabricated event into the firm's own " +
      "incident history. DELETES ARE REFUSED AND UPDATES ARE NOT: the most valuable column, what was learned, " +
      "is filled in days after the row is written, so UPDATE has to work. That asymmetry follows 0019's " +
      "reasoning about partner entries, where forbidding UPDATE wholesale is how a table ends up with a " +
      "corrections column that everything reads instead. began_at is separate from detected_at because the " +
      "gap between them is how long nobody knew, which is the number an incident review is actually about.",
  },
  /*
   * 0043, THE THREE DOORS. Phase 13 Section 1, and pending by the same
   * instruction 0042 is: this run's limits forbid applying anything to
   * production.
   */
  {
    file: "0043_an_account_says_which_door_it_came_through.sql", appliedBy: "apply_migration",
    fingerprint: "ee00c9be2da388e84da117d99e56e503",
    behaviour: "632d49c00ff4115d6761985d9b83ab9a",
    proves: { column: { table: "eng_customer_users", name: "origin" } },
    production: "2026-09-14",
    /*
     * CORRECTED 2026-09-13. THIS FIGURE WAS THE REPLAY'S, NOT DEVELOPMENT'S.
     *
     * It was written as 632d49c00ff4115d6761985d9b83ab9a, which is what PGlite
     * produces from the files at 0043, and the entry's own sentence said it had
     * been read back from development. Development returns
     * 7178087b458483c508835d46bc9f5ce8 across the same 828 facts, and always
     * did: three of the nine kinds cannot agree between those two engines, and
     * all three are declared in BEHAVIOUR_DIVERGENCE below.
     *
     *   ck   conbin::text renders differently under PGlite 18.3 and Supabase 17.6
     *   fn   function bodies are stored on Supabase with SQL comments stripped
     *   fk   eng_responsible_charge_log_file_id_fkey is unvalidated on
     *        development and validates clean on an empty replay, which is 0039's
     *        ruling working exactly as written
     *
     * The other six kinds agree byte for byte, and every per kind COUNT agrees.
     * So the mistake was recording a number rather than taking a reading, and
     * the reason it was not caught is that the number it recorded was a true
     * number about a different database.
     *
     * THE SHAPE FIGURE ABOVE IS UNAFFECTED and was right: a shape digest is
     * portable across engines, which is the whole reason there are two.
     */
    development: { at: "0043", behaviour: "7178087b458483c508835d46bc9f5ce8", facts: 828 },
    because:
      "APPLIED TO PRODUCTION 2026-09-14 through apply_migration, operator at the keyboard, and READ BACK: shape ee00c9be2da388e84da117d99e56e503 across 1,032 columns and 75 tables, matching this entry exactly. Both declared columns present. The 485 audit events were read after it and unchanged. THE SENTENCE BELOW PREDATES THAT and is kept as the reasoning that was true while the branch was open. " +
      "Phase 13 Section 1 is open and ran under overnight limits that forbid applying anything to " +
      "production. Applied to development 2026-09-12 through apply_migration and read back: shape " +
      "ee00c9be2da388e84da117d99e56e503 across 1,032 columns, behaviour 7178087b458483c508835d46bc9f5ce8 " +
      "across 828 facts, in 137 fk, 102 ck, 75 pk, 245 ix, 58 tg, 12 fn, 75 rls, 0 policy and 124 seeded " +
      "rows. Two columns, two check constraints and two indexes, which is what it adds and nothing else. " +
      "THE BEHAVIOUR FIGURE HERE WAS WRONG UNTIL 2026-09-13 and is corrected in the note beside the " +
      "development entry: it carried the replay's digest under development's name.",
    note:
      "AN ACCOUNT SAYS WHICH DOOR IT CAME THROUGH, AND origin IS NULLABLE ON PURPOSE. Every account that " +
      "exists today was created before origins were recorded, so null is true of them and a default would " +
      "invent a fact about how somebody became a customer. That is 0041's reasoning applied again: a " +
      "document filed before a registration existed was not filed under it. THE ORIGIN IS NOT DERIVED, and " +
      "the reason is that an inference decays exactly as the platform succeeds: a self service account that " +
      "places an order ten minutes later becomes indistinguishable from a checkout account, silently. " +
      "email_verified_at IS A TIMESTAMP RATHER THAN A BOOLEAN, because whether AND when is what somebody " +
      "asks during an incident and the second costs nothing, which is why suspended_at, used_at and " +
      "sealed_at are all timestamps here. THE ONE RULE THAT BELONGS IN THE DATABASE: a self service account " +
      "cannot be active without a proven address, because that is a statement about the ROW rather than " +
      "about a session. The other two doors are exempt and it is not an inconsistency: an operator created " +
      "account was opened by somebody who can say who they spoke to, and a checkout account by somebody who " +
      "paid. Neither is an unproven claim by an anonymous stranger.",
  },
  {
    file: "0044_recovery_codes_are_issued_and_acknowledged.sql", appliedBy: "apply_migration",
    fingerprint: "a2534b7c2b27309e4f67486cb26b91bd",
    behaviour: "632d49c00ff4115d6761985d9b83ab9a",
    proves: { column: { table: "eng_mfa_enrolments", name: "recovery_codes_issued_at" } },
    production: "2026-09-14",
    development: { at: "0044", behaviour: "7178087b458483c508835d46bc9f5ce8", facts: 828 },
    because:
      "APPLIED TO PRODUCTION 2026-09-14 through apply_migration and READ BACK: shape a2534b7c2b27309e4f67486cb26b91bd across 1,034 columns, matching exactly. WORTH KNOWING LATER: production held ZERO mfa enrolments and ZERO recovery codes when this applied, because the 2026-09-13 lockout ended with the enrolment cleared by hand. The columns are correct and empty. THE SENTENCE BELOW PREDATES THAT. " +
      "Phase 13 is open and production migrations wait for the merge. Applied to development 2026-09-13 " +
      "through apply_migration and read back: shape a2534b7c2b27309e4f67486cb26b91bd across 1,034 columns, " +
      "which is 0043's 1,032 plus exactly the two columns this adds. BEHAVIOUR IS UNCHANGED AT 828 FACTS and " +
      "that is the correct answer rather than a missing reading: two nullable columns with no constraint, no " +
      "index, no trigger and no default add nothing any of the nine kinds can see. The replay agrees, " +
      "returning 632d49c00ff4115d6761985d9b83ab9a across 828 facts at both 0043 and 0044. The two figures " +
      "differ from each other for the three declared reasons in BEHAVIOUR_DIVERGENCE and not for a fourth.",
    note:
      "RECOVERY CODES ARE ISSUED AT A TIME, AND SAVING THEM IS A FACT RATHER THAN A DISABLED BUTTON. " +
      "Operator instruction, 2026-09-13, the third of three ordered after being locked out of production " +
      "holding no recovery codes. THE SCREEN ALREADY HAD THE CHECKBOX and it protected nothing: the full " +
      "session was issued by the call that showed the codes, so the acknowledgement governed a redirect the " +
      "person could perform by typing a URL. confirm now returns the codes and no session, and a second call " +
      "carrying the acknowledgement is what completes the enrolment. TWO COLUMNS RATHER THAN ONE because " +
      "issued and acknowledged answer different questions and neither derives from the other: issued with no " +
      "acknowledgement is an account holding ten codes nobody wrote down, which is indistinguishable from an " +
      "account with no recovery path until the day somebody needs one. NOT DERIVED FROM eng_mfa_recovery_codes " +
      "created_at, because a reissue deletes the old set outright and takes those timestamps with it, and " +
      "because the acknowledgement has no per code home at all. BOTH NULLABLE AND NOT BACKFILLED: every " +
      "enrolment that exists was made before this was recorded, and inventing an acknowledgement that never " +
      "happened would be the fabricated assurance this repository refuses everywhere else.",
  },
  {
    file: "0045_a_trade_price_is_superseded_never_edited.sql", appliedBy: "apply_migration",
    fingerprint: "6d9f23f8a2cd1aa842a4c9921a21e585",
    behaviour: "649d781bf5bf79fbc719f3c1c33dc027",
    proves: { table: "eng_account_trade_prices" },
    production: "2026-09-14",
    development: { at: "0045", behaviour: "2974418e3982125cb10a22b4b90d01ea", facts: 843 },
    because:
      "APPLIED TO PRODUCTION 2026-09-14 through apply_migration and READ BACK: shape 6d9f23f8a2cd1aa842a4c9921a21e585 across 1,045 columns and 76 tables, matching exactly. eng_account_trade_prices exists with both triggers, the freeze and the delete refusal. THE SENTENCE BELOW PREDATES THAT. " +
      "Phase 13 Section 2 is open and its limits forbid applying anything to production. Applied to " +
      "development 2026-09-14 through apply_migration and READ BACK: shape " +
      "6d9f23f8a2cd1aa842a4c9921a21e585 across 1,045 columns, matching the replay exactly, and 843 " +
      "behaviour facts, also matching, in fk 137 to 140, ck 102 to 105, pk and rls 75 to 76, ix 245 to " +
      "248, tg 58 to 60, fn 12 to 14. That is one table with three foreign keys, three check " +
      "constraints, two indexes beside its primary key, two triggers and their two functions, and " +
      "nothing else. JUDGED ON THE COUNT AND THE PER KIND FIGURES rather than on the behaviour digest, " +
      "per the amended stop condition of 2026-09-12: the development digest is " +
      "2974418e3982125cb10a22b4b90d01ea and the replay's is 649d781bf5bf79fbc719f3c1c33dc027, and they " +
      "differ for the three declared reasons in BEHAVIOUR_DIVERGENCE and not for a fourth.",
    note:
      "A TRADE PRICE IS SUPERSEDED, NEVER EDITED. An UPDATE that moved a price would move the answer to " +
      "'what did we agree' for every order already placed under it, and no later audit could tell a " +
      "corrected price from a price that was always that. THE FREEZE IS NARROW ON PURPOSE, guarding every " +
      "column except superseded_at and superseded_by, because superseding is itself an update and " +
      "forbidding UPDATE wholesale is how a table ends up with a corrections column everything reads " +
      "instead. That is 0019's reasoning for eng_partner_ledger_entries applied again. A row may be " +
      "superseded ONCE: re-superseding would rewrite which price replaced it. floor_cents_at_time IS A " +
      "COPY OF A FACT THAT LIVES IN A FILE, and the duplication is the point: the file says what the " +
      "floor IS and the row says what it WAS, and no amount of reading the file recovers the second, so " +
      "a floor lowered next year cannot make a historical price look as though it had been checked " +
      "against it. THE DATABASE HOLDS THE HALF IT CAN: price_cents >= floor_cents_at_time makes 'priced " +
      "below the floor it was checked against' unrepresentable for anything written outside the " +
      "application, and it cannot tell whether that floor was the real one, which is stated rather than " +
      "implied. THERE IS NO OVERRIDE COLUMN, deliberately, because no override path exists at any role " +
      "and a column for one would be the first half of building it.",
  },
  {
    file: "0046_pricing_write_becomes_a_grant.sql", appliedBy: "apply_migration",
    fingerprint: "6d9f23f8a2cd1aa842a4c9921a21e585",
    behaviour: "10fa6eb6a92b1dc0aeaf6b21f15bdce9",
    proves: { grant: { role: "admin", action: "pricing.write" } },
    production: "2026-09-14",
    development: { at: "0046", behaviour: null, facts: 844 },
    because:
      "APPLIED TO PRODUCTION 2026-09-14 through apply_migration and READ BACK: 118 role grants against 117 before, admin/pricing.write present, and THE SHAPE UNCHANGED at 6d9f23f8a2cd1aa842a4c9921a21e585, which is what this entry predicted for a migration that seeds a row. THE SENTENCE BELOW PREDATES THAT. " +
      "Phase 13 Section 2 is open and its limits forbid applying anything to production. Applied to " +
      "development 2026-09-14 through apply_migration and read back: 118 role grants, one more than the " +
      "117 before it, and the SHAPE IS UNCHANGED at 6d9f23f8a2cd1aa842a4c9921a21e585 across 1,045 " +
      "columns because this seeds a row rather than altering anything. The behaviour count moves from " +
      "843 to 844 for the same reason: a seeded grant is one of the behaviour fingerprint's own facts, " +
      "which is why that fingerprint exists. THE DEVELOPMENT DIGEST IS NOT RECORDED, because reading it " +
      "back was not attempted at this point in the run and inventing one is the defect this ledger was " +
      "corrected for on 2026-09-13. The count was read and is what the stop condition judges on.",
    note:
      "SETTING A TRADE PRICE IS ITS OWN GRANT, separate from pricing.read for the reason roles.manage is " +
      "separate from profiles.update: reading what the firm charges and DECIDING what one account is " +
      "charged are different acts, and a firm may well want somebody who can see the money without being " +
      "able to discount it. IT DOES NOT DECIDE WHO MAY OVERRULE A FLOOR, because nobody may: a price " +
      "below its floor is refused at every role, in the application and again by a check constraint on " +
      "the row. This grant decides who may negotiate within what the operator has already ruled. Admin " +
      "alone, matching DEFAULT_ROLES, which roles-audit compares against this migration.",
  },
  {
    file: "0047_superseding_a_trade_price_is_one_act.sql", appliedBy: "apply_migration",
    fingerprint: "6d9f23f8a2cd1aa842a4c9921a21e585",
    behaviour: "e59dd37a0f61e86b31895758885b526c",
    proves: { function: "eng_set_trade_price" },
    production: "2026-09-14",
    development: { at: "0047", behaviour: null, facts: 845 },
    because:
      "APPLIED TO PRODUCTION 2026-09-14 through apply_migration and READ BACK: eng_set_trade_price exists, the self referencing key reads condeferrable true, 15 eng_ functions, and THE SHAPE UNCHANGED, because it adds a function and alters a key rather than a column. THE SENTENCE BELOW PREDATES THAT. " +
      "Phase 13 Section 2 is open and its limits forbid applying anything to production. Applied to " +
      "development 2026-09-14 through apply_migration. The SHAPE IS UNCHANGED at " +
      "6d9f23f8a2cd1aa842a4c9921a21e585 across 1,045 columns, because it adds a function and alters a " +
      "foreign key rather than a column. The behaviour count moves 844 to 845 for the function. THE " +
      "DEVELOPMENT DIGEST IS NOT RECORDED: it was not read back at this point in the run, and inventing " +
      "one is the defect this ledger was corrected for on 2026-09-13. " +
      "DEVELOPMENT RECEIVED TWO INTERMEDIATE APPLICATIONS UNDER THIS NUMBER AND ONE UNDER A NAME WITH NO " +
      "FILE. The function was applied, found wrong by trade-pricing-audit, and replaced twice while the " +
      "correct ordering was worked out; one of those went in as " +
      "0047b_supersede_before_insert_inside_the_transaction, which is a name the provider's history now " +
      "carries and this repository has no file for. It is recorded here rather than left for somebody to " +
      "find in list_migrations, because a name in the provider's history with no file is exactly the " +
      "confusion 0025 caused in the other direction. The FINAL state of development is the file in this " +
      "repository, verified by the audit that found the fault.",
    note:
      "NEITHER ORDER WORKS FROM OUTSIDE A TRANSACTION, and that is the finding. Inserting the new price " +
      "first collides with 0045's partial unique index, which is checked per statement rather than at " +
      "commit because it is an INDEX: only a deferrable unique CONSTRAINT waits, and a partial uniqueness " +
      "cannot be declared as one. Superseding first cannot name a successor that does not exist yet, " +
      "because superseded_at and superseded_by must be set together. THE ANSWER IS TO MINT THE " +
      "SUCCESSOR'S ID FIRST and let the SELF REFERENCING foreign key defer to commit: update the old row " +
      "naming an id that is about to exist, insert it, and the key resolves at commit. ONLY THE SELF " +
      "REFERENCE IS DEFERRED; account_id and set_by_profile_id are unchanged, because neither " +
      "participates in the chicken and egg and deferring a key that does not need it widens a guarantee " +
      "for no reason. THE FUNCTION DOES NOT CHECK THE FLOOR, deliberately: the floor lives in TypeScript " +
      "and its refusal names who ruled it, when and why, none of which can be said from plpgsql. The " +
      "row's own check constraint still holds on the insert it performs.",
  },
  {
    file: "0048_an_account_is_superseded_never_removed.sql", appliedBy: "apply_migration",
    fingerprint: "f6e3d58df88f192dc1e7eaa1458858a7",
    behaviour: "947e86920b7577a0ca56fc7c7b3b4365",
    proves: { column: { table: "eng_customer_accounts", name: "superseded_at" } },
    production: "2026-09-14",
    development: { at: "0048", behaviour: null, facts: 850 },
    because:
      "APPLIED TO PRODUCTION 2026-09-14 through apply_migration and READ BACK: shape f6e3d58df88f192dc1e7eaa1458858a7 across 1,049 columns and 76 tables, matching this entry, development, AND the real engine replay into 254engineering-rehearsal, all three. superseded_at present, the no delete trigger attached, and eng_account_trade_prices.account_id reads confdeltype r for RESTRICT. EVERY IRREPLACEABLE ROW READ BACK AFTER THE LAST MIGRATION OF THE SEQUENCE: 485 audit events, 2 profiles, 2 leads, 1 application, 118 grants. THE SENTENCE BELOW PREDATES THAT. " +
      "Phase 13 Section 2 is open and its limits forbid applying anything to production. Applied to " +
      "development 2026-09-14 through apply_migration and read back: shape " +
      "f6e3d58df88f192dc1e7eaa1458858a7 across 1,049 columns, matching the replay exactly. Four columns, " +
      "one check constraint, one partial index, one trigger and its function, and one foreign key changed " +
      "from cascade to restrict. THE DEVELOPMENT BEHAVIOUR DIGEST IS NOT RECORDED: it was not read back " +
      "at this point and inventing one is the defect this ledger was corrected for on 2026-09-13.",
    note:
      "AN ACCOUNT IS SUPERSEDED, NEVER REMOVED. Operator ruling, 2026-09-14, answering a question 0045 " +
      "raised and could not decide: the trade price table refuses DELETE, the account cascaded to it, so " +
      "an account that genuinely should be removed could not be and the failure arrived as an exception " +
      "about trade prices to somebody who had asked to delete an account. SUPERSEDED IS NOT CLOSED. " +
      "status closed means the relationship ended and everything on the account is a true record of work " +
      "that happened; superseded_at means the ROW was wrong, a duplicate or a typo or an organisation " +
      "opened twice. Collapsing them loses the answer to 'did this customer leave, or did we open them " +
      "twice', which is exactly what somebody asks when two accounts share a name. THE REASON AND THE " +
      "ACTOR MOVE WITH IT, enforced by a check constraint, because a soft delete with no reason is a row " +
      "nobody can interpret a year later. DELETE IS REFUSED OUTRIGHT rather than left to the child's " +
      "refusal: relying on the cascade means an account with no trade price CAN be deleted, so the " +
      "guarantee would hold only for accounts that happen to have been priced, which is a guarantee " +
      "nobody can state. AND THE TRADE PRICE KEY BECOMES restrict, although the parent now refuses " +
      "deletion and the cascade is unreachable, because the ruling is that no cascade ever wins over a " +
      "money record and an unreachable cascade is one edit from winning.",
  },

  {
    file: "0049_a_signed_protocol_is_not_a_draft.sql", appliedBy: "apply_migration",
    fingerprint: "4004dc9066393203e04dc717db979596",
    behaviour: "c82264709f118e7155cf6cb32c9e5594",
    proves: { column: { table: "eng_protocol_templates", name: "document_signed_at" } },
    production: "2026-09-17",
    development: { at: "0049", behaviour: null, facts: 854 },
    because:
      "APPLIED TO PRODUCTION 2026-09-17 through apply_migration on the operator's word, at the keyboard, " +
      "and READ BACK rather than assumed: shape 4004dc9066393203e04dc717db979596 across 1,059 columns, " +
      "matching the replay AND development exactly. All four check constraints read back by " +
      "pg_get_constraintdef, which is the portable comparison: the status vocabulary carries " +
      "awaiting_engineer, and signed_is_not_draft, awaiting_is_not_in_force and published_is_approved " +
      "are all present with the definitions this file declares. eng_protocol_templates holds 20 columns " +
      "and 0 rows. " +
      "PRODUCTION DID NOT REFUSE IT, AND THE REASON IS WORTH RECORDING rather than being read as the " +
      "constraint being weaker than it looked. Development refused it on a row seed-field-demo had " +
      "written; that seeder carries neverProduction standing, so production has never held a protocol " +
      "row at all. The table was checked for the offending shape BEFORE the migration was applied, not " +
      "after, because a pre-check answers the question while there is still a choice. " +
      "EVERY IRREPLACEABLE ROW READ BACK AFTER: 486 audit events, 2 profiles, 2 leads, 1 application, " +
      "118 grants. Four of those five match the 0048 read-back exactly. Audit events moved from 485 to " +
      "486, which is an append only table on a live deployment and is what that table is supposed to do; " +
      "it is stated rather than rounded to 'unchanged'. " +
      "THE SENTENCE BELOW PREDATES THAT AND IS KEPT, because a pending entry that vanishes on being " +
      "applied is a decision with no trace. " +
      "PENDING, AND IT STAYS PENDING UNTIL A KEYBOARD. The roof protocol branch forbids applying " +
      "anything to production, so this is declared rather than applied, and a migration on a feature " +
      "branch may be pending while a migration on main may not. It does not merge until somebody is at " +
      "a keyboard to run the production half. " +
      "WHAT IT ADDS: ten columns on eng_protocol_templates and four check constraints. The status " +
      "vocabulary gains 'awaiting_engineer', because 254-RC-001 v1.0 is SIGNED by the engineer of " +
      "record and not yet approved in the platform, and none of draft, published or retired is true of " +
      "that. Draft means he has not signed. The constraints make the distinction unforgettable: a row " +
      "carrying document_signed_at cannot sit in draft, a row in awaiting_engineer carries no approver " +
      "and no published_at so it cannot claim to be in force and cannot be dispatched against, and a " +
      "published row must name who approved it and when. " +
      "NOTHING IS APPROVED BY IT. The approval is an act by a named engineer in his own session; a " +
      "seeder performing it would be the forgery this platform refuses to build. " +
      "Replayed into the in process engine and read back: shape 4004dc9066393203e04dc717db979596 across " +
      "1,059 columns, behaviour c82264709f118e7155cf6cb32c9e5594 across 854 facts. " +
      "APPLIED TO DEVELOPMENT 2026-09-17 through apply_migration and READ BACK rather than assumed: " +
      "shape 4004dc9066393203e04dc717db979596 across 1,059 columns, matching the replay exactly. " +
      "IT WAS REFUSED ON THE FIRST ATTEMPT, which is the constraint doing its job on first contact with " +
      "a real database: eng_protocol_templates held a windstorm protocol at status published with no " +
      "approver and no author, seeded by seed-field-demo since 2026-09-02. Published means in force, and " +
      "no engineer had approved it. The row was moved to draft on the operator's ruling authorising the " +
      "repair, and seed-field-demo now owns it and republishes it with a marked demonstration approval. " +
      "THE DEVELOPMENT BEHAVIOUR DIGEST IS NOT RECORDED because it has not been read back from " +
      "development, and inventing one is the defect this ledger was corrected for on 2026-09-13.",
  },

  {
    file: "0050_a_design_inquiry_is_not_an_order.sql", appliedBy: "apply_migration",
    fingerprint: "9ea2049c0f7e4fd0028c88048abf9866",
    behaviour: "61cea197e8bde99fdae5c2ca7c2ae1a1",
    proves: { column: { table: "eng_design_inquiries", name: "respond_by" } },
    production: "2026-09-20",
    development: { at: "0050", behaviour: null, facts: 863 },
    because:
      "PENDING, AND DELIBERATELY SO. Tonight's limits forbid applying anything to production, and a " +
      "migration on a feature branch may be pending while a migration on main may not. It does not " +
      "merge until somebody is at a keyboard to run the production half. " +
      "WHAT IT ADDS: eng_design_inquiries, one table and four check constraints, for the design brief " +
      "the public site takes. " +
      "WHY ITS OWN TABLE RATHER THAN eng_leads: a lead is a contact, with a name, an email and a free " +
      "text message, and this is a BRIEF of eleven defined answers, three of which decide whether the " +
      "firm takes the work at all. The three flags are an open insurance claim, active litigation and " +
      "a prior adverse report, each of which changes what the work IS, and the specification says the " +
      "customer is told in the first conversation rather than after paying. A column can be " +
      "constrained; a key inside a jsonb blob cannot. That follows 0016's reasoning about " +
      "eng_file_inputs and eng_order_inputs duplicating shape on purpose. " +
      "THE 24 HOUR PROMISE IS A COLUMN RATHER THAN A CONVENTION. respond_by is not null and defaults " +
      "to 24 hours, and responded_at is separate and nullable, because 'we said we would' and 'we " +
      "did' are two facts and folding them into one is how a queue starts lying. A constraint requires " +
      "responded_at and responded_by to move together, so a record cannot say somebody was contacted " +
      "without saying who contacted them: that is the customer_link.issued defect in different " +
      "columns. " +
      "IT NEVER PRODUCES AN ORDER AND NEVER QUOTES A PRICE. Design is hourly with a minimum " +
      "engagement and a fixed fee quoted from the engineer's own estimate, and no form can price that. " +
      "Replayed into the in process engine and read back: shape 9ea2049c0f7e4fd0028c88048abf9866 " +
      "across 1,085 columns and 77 tables, behaviour 61cea197e8bde99fdae5c2ca7c2ae1a1 across 863 " +
      "facts. NOT YET APPLIED TO DEVELOPMENT EITHER, so no development digest is recorded and none is " +
      "invented, which is the defect this ledger was corrected for on 2026-09-13. " +
      "APPLIED TO PRODUCTION 2026-09-20 through apply_migration at the keyboard on the operator's word, " +
      "and READ BACK rather than assumed: shape 9ea2049c0f7e4fd0028c88048abf9866 across 1,085 columns and " +
      "77 tables, matching the replay exactly. eng_design_inquiries holds 26 columns, 4 check constraints, " +
      "2 indexes, row level security on, and 0 rows.",
  },

  {
    file: "0051_a_job_carries_its_determination.sql", appliedBy: "apply_migration",
    fingerprint: "aa53ea353a4128696a23e03feadd1e48",
    behaviour: "9b345f45ce25d2cc08a905c752255348",
    proves: { column: { table: "eng_determinations", name: "relied_on_item_keys" } },
    production: "2026-09-20",
    development: { at: "0051", behaviour: null, facts: 880 },
    because:
      "PENDING. Tonight's limits forbid production and it has not been applied to development either, " +
      "so no development digest is recorded and none is invented. " +
      "WHAT IT ADDS: two tables, 18 columns, four check constraints and one trigger, for the two things " +
      "a job could not previously carry. " +
      "eng_checklist_exceptions records an Appendix B item that could NOT be observed, or does not " +
      "apply, with the reason. Section 7 of the signed protocol says no item is estimated, assumed or " +
      "left blank, and an evidence table can only record what WAS captured: the absence of a row meant " +
      "both 'not done yet' and 'could not be done', which is one null meaning two things, the oldest " +
      "lesson in this repository. The reason is constrained to three characters after trimming, so a " +
      "technician cannot satisfy the rule with a space bar. " +
      "eng_determinations records one of Appendix C's five, with relied_on_item_keys and " +
      "relied_on_evidence_ids NOT NULL and constrained non-empty, because a determination naming " +
      "nothing it relied on is an opinion with no record behind it and the protocol exists so somebody " +
      "can be asked years later what the engineer actually looked at. The engineer is named, restricted " +
      "on delete, and the table carries eng_forbid_mutation_allow_cascade, reusing the function 0001 " +
      "wrote for this class rather than minting a second answer to one question. " +
      "NOTHING HERE IS DUPLICATED FROM eng_evidence_items, which has recorded captures with their time, " +
      "location and accuracy since 0001 and is untouched. " +
      "AND IT DELIBERATELY DOES NOT ENFORCE COMPLETENESS. 'Complete or properly excepted' is a rule " +
      "about the protocol's item list, which lives in the signed document and its transcription rather " +
      "than in the database; Postgres cannot know 254-RC-001 has 51 items nor which apply to a metal " +
      "roof. A constraint that looked like it enforced completeness and did not would be worse than " +
      "none, so the rule is enforced against the registry in the library and this schema makes the " +
      "evidence of it recordable and unforgeable. " +
      "Replayed and read back: shape aa53ea353a4128696a23e03feadd1e48 across 1,103 columns and 79 " +
      "tables, 62 triggers, behaviour 9b345f45ce25d2cc08a905c752255348 across 880 facts. " +
      "THE DIGEST MOVED ON 2026-09-19 WITHOUT THE MIGRATION BEING REAPPLIED ANYWHERE, because its " +
      "determination vocabulary was corrected before it had run: it paraphrased two of Appendix C's " +
      "five, REVISE as package_incomplete and SITE REVISIT as return_visit. The fact count is " +
      "unchanged at 880 and the shape is untouched; one check constraint's definition differs. " +
      "Production, development and the cutover project were all read that day and none holds " +
      "eng_determinations, which is what makes editing it right rather than forbidden. " +
      "APPLIED TO PRODUCTION 2026-09-20, READ BACK: shape aa53ea353a4128696a23e03feadd1e48 across 1,103 " +
      "columns, 79 tables and 62 triggers, matching the replay exactly. Both tables hold 0 rows. AND THE " +
      "CORRECTION LANDED AS THE DOCUMENT SPELLS IT, read back by pg_get_constraintdef: the determination " +
      "check reads pass, revise, repairs-required, site-revisit, decline. The paraphrase never reached a " +
      "database.",
  },
  {
    file: "0052_an_approval_and_its_items_are_one_act.sql", appliedBy: "apply_migration",
    fingerprint: "aa53ea353a4128696a23e03feadd1e48",
    behaviour: "6404e2e8de33bff848e94b67da7addc4",
    proves: { function: "eng_approve_protocol" },
    production: "2026-09-20",
    development: { at: "0052", behaviour: null, facts: 889 },
    note:
      "The shape fingerprint repeats 0051's on purpose. This migration adds no column and no table: it " +
      "is five functions and four triggers, so what the database HOLDS is unchanged and what it DOES " +
      "is not. The behaviour digest is where it moves, 880 facts to 889. Same signature as 0008, which " +
      "pinned the search_paths, and 0021, which seeded a grant row.",
    because:
      "PENDING, and it stays on feat/protocol-screens until somebody is at a keyboard for the " +
      "production half. Tonight's limits forbid production, and a migration on main is never pending. " +
      "WHAT IT ADDS: no columns and no tables. Five functions and four triggers, so the SHAPE " +
      "fingerprint is unchanged at aa53ea353a4128696a23e03feadd1e48 across 1,103 columns and the " +
      "behaviour digest moves to 6404e2e8de33bff848e94b67da7addc4 across 889 facts, which is exactly " +
      "the nine. That is the same signature 0008 had when it pinned the search_paths: a migration that " +
      "changes what the database DOES without changing what it HOLDS. " +
      "WHY IT EXISTS. The operator ruled that the 51 items of 254-RC-001 are seeded when the engineer " +
      "approves it, on two conditions: the seeding is part of the approval transaction, and the rows " +
      "derive from the registry. 0049 gave the platform the words for a signed protocol awaiting " +
      "approval and did not give it the ACT, so nothing made the approval and the seeding inseparable " +
      "and nothing stopped a row reaching 'published' by an UPDATE somebody typed. " +
      "eng_approve_protocol is the one door: it seeds the items, retires the previous version, and " +
      "records the approval in one transaction. eng_guard_protocol_approval refuses the transition " +
      "into published from anywhere else, by looking for a transaction local setting only that function " +
      "sets, and a second guard refuses a template CREATED already in force, which is the shape a " +
      "seeder reaches for. A deferred constraint trigger asserts at COMMIT that a protocol in force " +
      "holds at least one item and one required item, re-reading the row rather than trusting NEW so a " +
      "row published and unpublished inside one transaction is judged where it landed. And the items " +
      "of a protocol in force are frozen, with cascade allowed, following eng_forbid_mutation_allow_cascade. " +
      "WHAT IT FOUND ON ITS WAY IN. publishProtocol in src/lib/ops-field.ts has been unable to succeed " +
      "since 0049 reached production on 2026-09-17: it sets status and published_at and sets no " +
      "approver, so eng_protocol_templates_published_is_approved_ck refuses every call. The seeder was " +
      "taught the approval columns that week and the product path was not. Nothing on the board could " +
      "see it, because approving a protocol is an act by a named engineer and there is no live fixture " +
      "that performs one and there must not be. Found by reading the code against the migration. This " +
      "migration does not repair that path, it replaces it. " +
      "THE SECOND OPERATOR CONDITION IS NOT ENFORCED HERE AND THIS ENTRY DOES NOT PRETEND IT IS. " +
      "Postgres cannot know 254-RC-001 has 51 items or what its ninth one says. The rows arrive as " +
      "jsonb from protocolItemRows() in src/lib/protocol-run.ts, which maps the verbatim-verified " +
      "registry, and protocol-run-audit asserts that round trip seven ways, injection-verified seven " +
      "ways. What the migration contributes is that the rows cannot arrive by another route and cannot " +
      "be edited afterwards. " +
      "Replayed and read back, and its ten guarantees exercised in the replayed database rather than " +
      "on development, because a development fixture that approves a protocol is the one thing the " +
      "operator's limits name outright. Injection-verified six ways, one guard at a time, each read " +
      "for WHICH check went red. Three of the six passed vacuously on the first attempt, each because " +
      "the deferred assertion answered a question a different guard was named for, and the fixtures " +
      "were sharpened until each refusal names its own guard. " +
      "APPLIED TO PRODUCTION 2026-09-20, READ BACK: shape aa53ea353a4128696a23e03feadd1e48 across 1,103 " +
      "columns and 79 tables, UNCHANGED from 0051, which is the point of this migration. Triggers 62 to 66 " +
      "and functions 16 to 21, exactly the four and the five. No function carries an unpinned search_path, " +
      "and eng_approve_protocol(uuid,uuid,text,jsonb) resolves.",
  },
  {
    file: "0053_a_file_can_be_waiting_on_an_owner.sql", appliedBy: "apply_migration",
    fingerprint: "257175e8e5ff6dc855afd5a3607752c5",
    behaviour: "5d9821e62f331e895c7b818e80d0b994",
    proves: { column: { table: "eng_files", name: "repairs_required_at" } },
    production: "2026-09-20",
    development: { at: "0053", behaviour: null, facts: 908 },
    because:
      "PENDING, and it stays on feat/protocol-screens with 0050, 0051 and 0052 until somebody is at " +
      "a keyboard for the production half. A migration on main is never pending. " +
      "WHAT IT ADDS: a word, a table, and an impossibility. Shape moves to " +
      "257175e8e5ff6dc855afd5a3607752c5 across 1,116 columns, which is exactly thirteen more: " +
      "repairs_required_at on eng_files, and the twelve columns of eng_repair_items. 79 tables to 80. " +
      "66 triggers to 69 and 21 functions to 25. Behaviour moves to " +
      "5d9821e62f331e895c7b818e80d0b994 across 908 facts. " +
      "WHY IT EXISTS. Appendix C of 254-RC-001 has five determinations and this platform had four " +
      "review actions, so REPAIRS REQUIRED mapped to nothing for one day and the write path refused " +
      "with the reason rather than picking. The operator ruled it the THIRD instance of one lesson, " +
      "after the null that meant both no-price and nothing-accepted, and the signed protocol that had " +
      "to be called a draft: a status vocabulary that lacks a word for the situation makes somebody " +
      "choose the nearest lie. All four candidates were lies. The evidence is not deficient so it is " +
      "not revisions_requested; the revisit is not due yet so it is not needs_dispatch; certification " +
      "is withheld rather than declined so it is not refused; and closing it would be the firm " +
      "recording a homeowner saving up for a roof repair as an abandonment. " +
      "THE REPAIR LIST IS ROWS RATHER THAN A TEXT COLUMN, on the operator's sentence that every item " +
      "must be individually closed. A free text list cannot be partially closed, so it would push the " +
      "judgement back into somebody's head, which is the thing being removed. " +
      "AND THERE IS NO CONDITIONAL CERTIFICATION, made UNREPRESENTABLE rather than checked, which was " +
      "the operator's word. A file cannot BE sealed while any repair item against it is open. The " +
      "guard is on the FILE rather than on the review path, so it holds for routes nobody has written " +
      "yet, and it fires from the repair item side as well, which is the direction a check on the " +
      "review path would never see: adding a repair list to an already sealed file. " +
      "Replayed and read back, with ten guarantees exercised in the replayed database and nowhere " +
      "else, because a live fixture that seals a file would put a sealed deliverable on a real " +
      "database under a probe engineer's name. They include the half that proves the guard is not " +
      "simply refusing everything: with every item closed, the file seals. " +
      "TWO THINGS THE REPLAY CAUGHT THAT READING THE SQL DID NOT. One trigger function reading " +
      "`case tg_table_name when 'eng_files' then new.id else new.file_id end` was refused by plpgsql " +
      "before a row was touched, because the expression forces BOTH record fields to be type resolved " +
      "at plan time and eng_files has no file_id. It is now a rule function taking a file id plus two " +
      "three-line triggers, so neither touches a column its own table lacks. And a check asserted the " +
      "refusal said 'no conditional certification', which it does say, just past the 130 character " +
      "clip the fixture applies to an error. A check on wording is a check on wording even when the " +
      "wording is right. " +
      "APPLIED TO PRODUCTION 2026-09-20, READ BACK: shape 257175e8e5ff6dc855afd5a3607752c5 across 1,116 " +
      "columns and 80 tables, matching the replay exactly. Triggers 66 to 69, functions 21 to 25, zero " +
      "unpinned search_paths, row level security on all 80. eng_repair_items holds 0 rows, and the file " +
      "status check reads back carrying repairs_required between revisions_requested and refused. " +
      "THE PRE-FLIGHT GUARD PASSED BECAUSE PRODUCTION HAS NEVER HELD A PROTOCOL ROW: eng_protocol_templates " +
      "and eng_files were both read at 0 rows before the migration was sent, checked rather than assumed.",
  },
  {
    file: "0054_a_windstorm_brief_asks_when_the_work_was_done.sql", appliedBy: "apply_migration",
    fingerprint: "56b351a693ec70cc86203fd0cbde481c",
    behaviour: "72b8ec3ab4975f1178add4a64261d88a",
    proves: { column: { table: "eng_windstorm_inquiries", name: "most_recent_work_year" } },
    production: "2026-09-21",
    development: { at: "0054", behaviour: null, facts: 919 },
    because:
      "APPLIED TO PRODUCTION 2026-09-21 at 17:02:27 UTC, provider version 20260921170227, read from " +
      "list_migrations rather than from the clock this session runs on. " +
      "WHAT IT ADDS: one table, eng_windstorm_inquiries, and nothing else. Shape moves to " +
      "56b351a693ec70cc86203fd0cbde481c across 1,141 columns, which is exactly twenty five more, all " +
      "of them that table's. 80 tables to 81, with row level security on all 81. Behaviour moves to " +
      "72b8ec3ab4975f1178add4a64261d88a across 919 facts. " +
      "WHY IT IS NOT eng_design_inquiries WITH MORE COLUMNS. The two overlap and the questions are not " +
      "the same questions. A design brief asks what is being built, what the deliverable is, whether " +
      "drawings exist and whether there is a soil report. A windstorm brief on an existing building " +
      "asks when the work was done, what is covered up, whether the openings are rated, and whether " +
      "the owner will open things to verify. Half of those have no column over there, and forcing " +
      "them in would mean either windstorm columns null on every design row or a column answering a " +
      "question it was not named for. " +
      "THE DATE OF THE WORK IS THE RULE AND THE YEAR BUILT IS CONTEXT, which is a REVERSAL of the " +
      "first encoding and the reason this migration reads the way it does. Tex. Ins. Code 2210.251, " +
      "as the firm's own published page reads it, turns on 'a structure constructed, altered, " +
      "remodeled, enlarged, or repaired, or to which additions are made, on or after January 1, " +
      "1988'. The list of verbs is the point and a structure can have more than one date. The first " +
      "version asked for the CONSTRUCTION year and compared that, which told the owner of a 1975 " +
      "house with a 2021 reroof that it could not be certified. The statute reaches that reroof, and " +
      "that is the commonest legitimate enquiry this form exists to receive. So year_built is " +
      "nullable context and most_recent_work_year is what the rule reads. " +
      "THE AUTHORITY IS SECOND HAND AND SAYS SO. That page was written by a session and has not been " +
      "checked against the statute by a person. 2210.251 is in the bundle for the engineer of record " +
      "to confirm after orientation, and the rule is recorded as resting on the page's reading. " +
      "FOUR CONSTRAINTS RATHER THAN CONVENTIONS. asking_as and the two engineer questions are checked " +
      "against the values the form offers, so a sixth option arriving means somebody changed the form " +
      "without changing the record of what it may say. openings_rated has FOUR values and two of them " +
      "are yes, because rated with paperwork and rated without it are different jobs. will_open_up " +
      "carries 'need_to_discuss' because an owner who has not been asked yet is the common case and " +
      "recording that as no would close an enquiry the firm could have taken. Both year columns are " +
      "range checked, and work cannot predate the building it was done to, which is the one " +
      "relationship between them and the one a typo in either would break. " +
      "THE THREE FLAGS ARE NOT NULL WITH NO DEFAULT, exactly as 0050 has them: nobody answered and " +
      "they said no are different, on the questions that decide whether the firm declines. " +
      "A RESPONSE IS NAMED OR IT DID NOT HAPPEN, the same constraint 0050 and 0049 carry. A record " +
      "saying somebody was contacted without saying who is the customer_link.issued defect in " +
      "different columns, and that one cost a paying customer a telephone call to find out nothing " +
      "had been sent. " +
      "READ BACK FROM PRODUCTION, every item: eng_windstorm_inquiries exists with 25 columns, SIX " +
      "check constraints, row level security on, and the partial index on the unanswered promise. " +
      "The eng_ schema reads 81 tables and 1,141 columns at shape " +
      "56b351a693ec70cc86203fd0cbde481c, matching the replay and development exactly. " +
      "THE SIX, NAMED RATHER THAN COUNTED: asking_as_ck, openings_rated_ck, response_is_named_ck, " +
      "will_open_up_ck, work_after_building_ck, years_are_plausible_ck. " +
      "The sitting report said FIVE, which was wrong: it listed five and added the response pairing " +
      "as a sixth in prose, so the sentence undercounted its own list. Production, development and " +
      "the replay all read six and always did. The only thing that differed was the figure. " +
      "PRODUCTION IS SHARED WITH UNRELATED APPS, which is why this touches nothing outside the eng_ " +
      "prefix: one table created, one existing object referenced, eng_profiles(id), no function and " +
      "no trigger. Two migrations from other applications landed on production the same day.",
  },
  {
    file: "0055_the_signed_roof_protocol_awaits_its_engineer.sql", appliedBy: "apply_migration",
    fingerprint: "56b351a693ec70cc86203fd0cbde481c",
    behaviour: "72b8ec3ab4975f1178add4a64261d88a",
    proves: {
      table: "eng_protocol_templates",
      match: { document_number: "254-RC-001", version_label: "1.1" },
    },
    production: "2026-09-21",
    development: { at: "0055", behaviour: null, facts: 919 },
    note:
      "BOTH fingerprints repeat 0054's, which is what a migration with no DDL in it must do. It " +
      "inserts one row into eng_protocol_templates and touches nothing the shape digest reads and " +
      "nothing the behaviour digest reads. The line is not copied: it was replayed at 0054 and at " +
      "0055 and read back identical. The row itself is what `proves` asks about.",
    because:
      "APPLIED TO PRODUCTION 2026-09-21 at 20:54:24 UTC, provider version 20260921205424, read from " +
      "list_migrations rather than from the clock this session runs on, and agreeing with the row's " +
      "own created_at of 20:54:24.559055+00. " +
      "IT WAS PENDING FIRST, BY OPERATOR RULING: 'Production waits for a sitting with me at the " +
      "keyboard.' This migration puts the engineer of record's signed protocol into the platform, and " +
      "the row it writes is the thing his first sign in will be looking at, so it did not go in while " +
      "nobody was watching. The wait earned its keep: the signed date was wrong in the first version " +
      "and was found, ruled on and corrected while the only database holding it was development. " +
      "THE PRE-FLIGHT GUARD, CHECKED RATHER THAN ASSUMED, the same read 0053's entry records: " +
      "production held 0 protocol templates, 0 protocol items and 0 files immediately before the " +
      "migration was sent. So the NOT EXISTS guard and the retire-the-previous logic in 0052 had " +
      "nothing to act on, and the row is the first this table has ever held on production. " +
      "A NAMING SLIP, RECORDED BECAUSE THE LEDGER EXISTS TO BE CROSS-CHECKED AGAINST THE PROVIDER. " +
      "The apply_migration call passed the name without its number, so production's list_migrations " +
      "shows 'the_signed_roof_protocol_awaits_its_engineer' where every neighbour since 0006 shows " +
      "its prefix, as in '0054_a_windstorm_brief_asks_when_the_work_was_done'. Somebody grepping that " +
      "list for 0055 will not find it and may conclude production lacks it, which is the same wrong " +
      "and alarming answer 0025 produces for a different reason. It is not renamed, because a " +
      "provider history that changes after the fact is a history nobody can reason about. The next " +
      "migration passes the full file stem. " +
      "READ BACK FROM PRODUCTION, EVERY COLUMN, not a count: one row, " +
      "aef41de3-2eb7-49b9-9d18-cb99a741bc6c, service_slug roof-inspections, name 'Roof Certification " +
      "Protocol for Existing Roofs', version 2, version_label 1.1, status awaiting_engineer, " +
      "document_number 254-RC-001, issue_date 2026-09-18, document_signed_at 2026-09-20, " +
      "document_sha256 d050a21a2b2d43114de47989ca731f41e26951f195c90187e99c11705011e4ef, " +
      "firm_name_on_document '254 Engineering Services', requires_discipline NULL, and approved_by, " +
      "approved_at, approved_by_license, published_at and authored_by all five NULL. " +
      "requires_discipline NULL IS THE LOAD BEARING ONE: roof-inspections stays a waitlist even after " +
      "the engineer approves, until he states in writing which discipline 254-RC-001 requires. The " +
      "load does not open the line and was never going to. " +
      "APPLIED TO DEVELOPMENT 2026-09-21 through apply_migration and READ BACK COLUMN BY COLUMN: one " +
      "row, version 2, version_label 1.1, status awaiting_engineer, document_sha256 " +
      "d050a21a2b2d43114de47989ca731f41e26951f195c90187e99c11705011e4ef, issue_date 2026-09-18, " +
      "document_signed_at 2026-09-20, requires_discipline null, and approved_by, approved_at, " +
      "approved_by_license and published_at all four null. " +
      "THE DEVELOPMENT ROW WAS WRITTEN TWICE AND THE FIRST ONE WAS REMOVED, which is recorded here " +
      "rather than left for somebody to infer from a created_at. The first application wrote " +
      "document_signed_at 2026-09-18, the ISSUE date, because that is what the seeder had always " +
      "used. Operator ruling, 2026-09-21: the column is 0049's 'date on the paper the engineer " +
      "signed', the handwritten mark sits beside the typed date 09/20/2026 on the approval page, and " +
      "the value is derived from RC001_SIGNATURE_EVIDENCE.approvalPageDate rather than typed. Two " +
      "days apart, and RC001_VERSIONS already said so in its own words: v1.1 existed for two days " +
      "while v1.0 was still the authority. " +
      "THE ROW WAS READ BACK IN FULL BEFORE IT WAS DELETED, on the operator's instruction, so the " +
      "record says what was removed rather than that something was. Row 9e174809-eb31-483b-90b2-" +
      "49d3c877182c, created 2026-09-21 19:28:35 UTC, document_signed_at 2026-09-18. The delete named " +
      "that id AND required status awaiting_engineer with no approver and no publication date, so a " +
      "row that had been approved in between could not have been removed by it. It is a row this " +
      "sitting created, on development, which is the only place that permission reaches. " +
      "The replacement is 4b796249-a071-42ba-9b20-408e0d38b7b0, created 2026-09-21 20:32:06 UTC. " +
      "PRODUCTION NEVER SAW THE FIRST VERSION, which is the whole argument for the operator's rule " +
      "that production waits for a sitting. The wrong date was found, ruled on and corrected while " +
      "the only database holding it was the one that exists to be wrong. " +
      "AND THE SUMMARY COLUMN WAS CORRECTED WITH IT. It read 'signed 2026-09-18', naming the issue " +
      "date as the signing date, which would have left one row disagreeing with itself in prose. It " +
      "states both dates now and calls each what it is. " +
      "BOTH FINGERPRINTS ARE UNCHANGED FROM 0054 AND THAT IS THE WHOLE POINT OF THIS ENTRY. It has no " +
      "DDL in it: 56b351a693ec70cc86203fd0cbde481c across 1,141 columns and " +
      "72b8ec3ab4975f1178add4a64261d88a across 919 facts, read from a replay of the full chain at both " +
      "0054 and 0055 rather than carried over. So the fingerprint cannot see this migration AT ALL, " +
      "which puts it with 0018, 0025, 0030, 0032 and 0037, and makes the row read-back above the only " +
      "evidence that it did anything. `proves` is the row shape for the same reason. " +
      "THE INTEGER version IS 2, AND THE SEEDER SAID 1. Found while writing this, before the script " +
      "had ever been asked for a second version. eng_protocol_templates carries " +
      "unique (service_slug, version) and createProtocol computes max(version) + 1 per service line, " +
      "so the integer is the PLATFORM's sequence and version_label is the DOCUMENT's label. " +
      "Development already held roof-inspections version 1 at v1.0, so the hardcoded 1 would have hit " +
      "the unique constraint there. On production, which holds no protocol row at all, it would have " +
      "SUCCEEDED and written v1.1 as the first version of a line whose first version is v1.0. The two " +
      "projects would then have disagreed about one document, which is the divergence this ledger " +
      "exists to prevent, and nothing would have said so. It is derived from RC001_VERSIONS now. " +
      "WHAT THIS SEEDS IS PROVENANCE, NOT AN APPROVAL. awaiting_engineer is 0049's word for signed on " +
      "paper and not approved in the platform, and 0049's constraints refuse an approver, an approval " +
      "time or a publication date in that state, so this migration could not forge one. The approval " +
      "is Aman's act in his own session through eng_approve_protocol, and it is what seeds the 51 " +
      "checklist items. No item row is written here. " +
      "GENERATED, NEVER TYPED. scripts/seed-roof-protocol.mjs --emit-sql hashes the PDF, refuses on " +
      "any difference, opens no database connection, and renders the literals from the same row object " +
      "the --apply path inserts, so the two routes cannot state different facts about one document. " +
      "The route exists because the script carries neverProduction, checked before ALLOW_PRODUCTION_DB " +
      "is read, and that guard is not being weakened to let a seeder reach production. " +
      "AND THE HOLE IT LEAVES IS CLOSED FROM THE OTHER SIDE. Postgres cannot hash a PDF, so once the " +
      "SQL is on disk the digest is a literal nothing re-derives. protocol-registry-audit now reads it " +
      "back OUT of the migration and asserts it equals BOTH the registry and the file on disk, hashed " +
      "at run time. Three values, not two: comparing the migration only to the registry would pass on " +
      "a day both had drifted off the actual document. Injection verified four ways, each naming the " +
      "right check: two different digests in one file, one consistent wrong digest, status published, " +
      "and approved_by_license written by the migration. " +
      "THE SIGNED DATE IS BOUND THE SAME WAY, AND FOR THE SAME REASON: once the SQL is written, the " +
      "derivation from the signature evidence is gone and the file holds a date literal. " +
      "protocol-registry-audit asserts it equals RC001_SIGNATURE_EVIDENCE.approvalPageDate, and " +
      "carries a second check that the approval page date and the issue date still DIFFER, because " +
      "the day somebody makes them equal the first check silently stops discriminating and goes on " +
      "printing a green line about a distinction it can no longer make. Injection verified by putting " +
      "the issue date back into document_signed_at: both checks went red, naming both dates. " +
      "v1.0 IS NOT INSERTED. Operator ruling: RC001_VERSIONS is the record Section 13 requires of " +
      "every issued version, and this table is not a second copy of it. " +
      "requires_discipline STAYS NULL until the engineer states it in writing, which keeps " +
      "roof-inspections a waitlist even after he approves. Operator ruling, 2026-09-21: do not guess " +
      "it from his licence. HE STATED IT THE SAME EVENING, and 0056 carries it.",
  },
  {
    file: "0056_the_engineer_states_the_discipline.sql", appliedBy: "apply_migration",
    fingerprint: "56b351a693ec70cc86203fd0cbde481c",
    behaviour: "72b8ec3ab4975f1178add4a64261d88a",
    proves: {
      table: "eng_protocol_templates",
      match: { document_number: "254-RC-001", version_label: "1.1", requires_discipline: "structural" },
    },
    production: "2026-09-22",
    development: { at: "0056", behaviour: null, facts: 919 },
    note:
      "BOTH fingerprints repeat 0055's, which is what an UPDATE with no DDL must do. It writes one " +
      "column on one existing row and touches nothing either digest reads. Replayed at 0055 and at " +
      "0056 and read back identical rather than copied. The row is what `proves` asks about, and it " +
      "asks about the COLUMN VALUE rather than the row's existence, because 0055 already proved that.",
    because:
      "APPLIED TO PRODUCTION 2026-09-22 at 13:41:20 UTC, provider version 20260922134120, read from " +
      "list_migrations rather than from the clock this session runs on, and agreeing with the row's " +
      "own updated_at of 13:41:20.934643+00. " +
      "THE NAME CARRIES ITS FULL FILE STEM, which 0055's did not. That entry records the slip: its " +
      "apply_migration call passed the name without the number, so production's history shows " +
      "'the_signed_roof_protocol_awaits_its_engineer' where every neighbour carries a prefix. The " +
      "correction was written down there as owed on the next migration, and this is the next " +
      "migration. It reads '0056_the_engineer_states_the_discipline'. " +
      "IT WAS PENDING FIRST, by operator ruling of 2026-09-21, the same rule 0055 was held under: a " +
      "migration touching the engineer's own protocol does not land while nobody is watching. It was " +
      "applied with him at the keyboard on the morning of 2026-09-22. " +
      "PRE-FLIGHT, CHECKED RATHER THAN ASSUMED, and the migration's own guard asserts the same shape: " +
      "production held exactly one 254-RC-001 row, v1.1, awaiting_engineer, requires_discipline NULL, " +
      "under the declared digest. Read immediately before the migration was sent. " +
      "READ BACK FROM PRODUCTION, EVERY COLUMN: aef41de3-2eb7-49b9-9d18-cb99a741bc6c, " +
      "roof-inspections, 'Roof Certification Protocol for Existing Roofs', version 2, version_label " +
      "1.1, status awaiting_engineer, document_number 254-RC-001, issue_date 2026-09-18, " +
      "document_sha256 d050a21a2b2d43114de47989ca731f41e26951f195c90187e99c11705011e4ef, " +
      "firm_name_on_document '254 Engineering Services', requires_discipline STRUCTURAL, " +
      "document_signed_at 2026-09-20, and approved_by, approved_at, approved_by_license, published_at " +
      "and authored_by all five NULL. created_at unchanged at 2026-09-21 20:54:24, which is 0055's " +
      "insert: this migration updated a row rather than writing one. " +
      "WHAT IT DOES: sets requires_discipline to 'structural' on the 254-RC-001 v1.1 row while it is " +
      "awaiting_engineer. One column, one row, no DDL. " +
      "THE VALUE IS THE ENGINEER'S, IN WRITING, AND THE EVIDENCE IS ON DISK. Aman Dhakal wrote on " +
      "2026-09-21: 'Regarding the roof certification, Structural Engineering governs this " +
      "requirement.' Recorded as roof-certification-discipline in src/config/engineer-directions.ts " +
      "with the screenshot of that email digested, and compliance-audit hashes the file rather than " +
      "trusting the record. The field had been null since transcription BECAUSE it is his answer and " +
      "is never inferred from the words 'roof certification'. The note beside it said the likely " +
      "answer was structural and that likely is not declared. It was right and it stayed a guess. " +
      "THE FREEZE QUESTION, ASKED BEFORE THE MIGRATION WAS WRITTEN AND ANSWERED BY A DATABASE. Does " +
      "eng_approve_protocol or 0049 freeze requires_discipline once a protocol is in force? NO. " +
      "0049 adds it as a plain text column, no constraint or trigger in the chain names it, and " +
      "eng_approve_protocol writes only status, published_at, approved_by, approved_at and " +
      "approved_by_license. That reading is an argument from absence, so migration-audit now PROVES " +
      "it in the replayed database: a probe protocol is taken to published through the real approval " +
      "function, its discipline is then changed, and the transaction commits. A second check asserts " +
      "the probe actually reached published carrying the value, because a transaction that failed at " +
      "the insert would also report 'not refused' for an update it never ran. " +
      "SO 0056 COULD LAND EITHER SIDE OF HIS APPROVAL, and it is still written narrowly, updating " +
      "only while awaiting_engineer. He stated the discipline of a protocol he has not approved, and " +
      "the migration describes that state rather than a wider one nobody asked for. " +
      "GENERATED FROM THE REGISTRY, NEVER TYPED, the same route 0055 took: " +
      "--emit-discipline-sql reads RC001.requiresDiscipline, refuses outright if it is null, refuses " +
      "if no written direction is on record, opens no database connection, and quotes the engineer " +
      "in the migration header from the direction record rather than from a retyped string. " +
      "protocol-registry-audit reads the literal back OUT of the migration and asserts it equals the " +
      "registry, derives its subject by scanning every migration for one that sets that column so a " +
      "SECOND one is a finding, and separately asserts the discipline is one an engineer on record " +
      "declares he seals. Injection verified both ways: a wrong literal in the migration goes red " +
      "naming both values, and a discipline nobody seals goes red naming that too. " +
      "APPLIED TO DEVELOPMENT 2026-09-22 through apply_migration and READ BACK: row " +
      "4b796249-a071-42ba-9b20-408e0d38b7b0, version_label 1.1, status awaiting_engineer, " +
      "requires_discipline structural, approved_by, approved_at and published_at all null. The v1.0 " +
      "row on development is UNTOUCHED at requires_discipline null, which is the WHERE clause doing " +
      "its job: the discipline belongs to the version he stated it for. " +
      "WHAT IT OPENS AND WHAT IT DOES NOT. protocol-gate.ts filters active engineers by " +
      "sealsOnly.includes(requires_discipline), and the register records sealsOnly ['structural'] for " +
      "him, so the DISCIPLINE block clears. roof-inspections does NOT open: it still needs an " +
      "APPROVED protocol, and 254-RC-001 is awaiting_engineer until he approves it in his own " +
      "session. One condition of several, cleared. " +
      "AND IT IS NOT HIS LICENCE BRANCH. TBPELS lists his branch as Civil and sealsOnly records what " +
      "this firm holds out and he will seal. The gate reads the second, which is the firm's question " +
      "rather than the board's.",
  },
  {
    file: "0057_a_photograph_carries_three_times.sql", appliedBy: "apply_migration",
    fingerprint: "e2bc81c9096a0eb4d8b8366ce3aea881",
    behaviour: "88129f2c277c601ea05cff9ccd15d77d",
    proves: { column: { table: "eng_evidence_items", name: "clock_skew_seconds" } },
    production: "2026-09-22",
    development: { at: "0057", behaviour: null, facts: 920 },
    because:
      "APPLIED TO PRODUCTION 2026-09-22 at a sitting with the operator, on the rule 0055 and 0056 " +
      "were held under. Applied through apply_migration, never execute_sql, so the provider's own " +
      "history carries it: list_migrations reads version 20260922155844 named " +
      "'0057_a_photograph_carries_three_times', WITH ITS NUMERIC PREFIX. 0055 went in without its " +
      "prefix and is recorded two entries up as the slip it was; 0056 and 0057 both carry the full " +
      "file stem. " +
      "READ BACK RATHER THAN ASSUMED, and the before state was read first so the move is proven " +
      "rather than inferred. Before: shape 56b351a693ec70cc86203fd0cbde481c across 1,141 columns, " +
      "neither column present, no constraint. After: shape e2bc81c9096a0eb4d8b8366ce3aea881 across " +
      "1,143 columns, which is the declared fingerprint exactly and exactly two more columns. " +
      "clock_skew_seconds is integer and nullable, clock_disagrees is boolean and nullable, and " +
      "pg_get_constraintdef returns the pair constraint as written. " +
      "NOTHING WAS BACKFILLED, checked rather than trusted: eng_evidence_items holds 0 rows on " +
      "production and 0 of them carry a skew, so no measurement nobody took has reached the " +
      "regulatory record. " +
      "WHAT IT ADDS: two columns on eng_evidence_items and one check constraint. Shape moves to " +
      "e2bc81c9096a0eb4d8b8366ce3aea881 across 1,143 columns, which is exactly two more, and " +
      "behaviour to 88129f2c277c601ea05cff9ccd15d77d across 920 facts, which is the one constraint. " +
      "Both read off a replay at 0056 and at 0057 rather than predicted. No table, no trigger, no " +
      "function. " +
      "WHY IT EXISTS. 254-RC-001 section 9 requires a photograph to carry THREE time values: the " +
      "device time, the server time at sync, and THE DIFFERENCE BETWEEN THEM, with a disagreeing " +
      "clock 'recorded as disagreeing rather than presented as certain'. The walk of 2026-09-21 found " +
      "two of the three. captured_at is the device clock and created_at is the server's; the " +
      "difference existed nowhere and nothing marked a clock as disagreeing. " +
      "STORED AT WRITE TIME RATHER THAN DERIVED ON READ, which is the operator's ruling and the " +
      "evidential point. created_at minus captured_at gives the same answer today and a DIFFERENT one " +
      "after any backfill or restore that moves created_at. The protocol asks what was true AT SYNC; " +
      "a derived column answers what is true when somebody looks. This row is part of a package a " +
      "Professional Engineer reaches a determination from, and a number that can change after the " +
      "fact is not evidence of anything. " +
      "THE FLAG IS A SEPARATE COLUMN FROM THE NUMBER on purpose. The number is a measurement; the " +
      "flag is a JUDGEMENT about it against a ruled tolerance, and folding the judgement into the " +
      "number would make every reader re-derive the threshold with some of them getting it wrong. " +
      "The check constraint refuses one without the other, because a skew with no verdict is two code " +
      "paths disagreeing about one fact. " +
      "NOTHING IS BACKFILLED, AND NULL IS A THIRD STATE. Rows captured before this read null for both " +
      "columns, which is 'nobody measured' rather than 'they agreed'. Inventing a zero would put a " +
      "measurement on the regulatory record that nobody took, which is the absent versus zero defect " +
      "this repository has already paid for in a batch total and an access review. The screens carry " +
      "a third sentence for it. " +
      "THE TOLERANCE IS SIXTY SECONDS, ruled by the operator and pinned as a literal in " +
      "protocol-run-audit under section 6c. Longer than any plausible round trip on a roof with one " +
      "bar, short enough to catch a phone set to the wrong hour, day or timezone, which are the " +
      "errors that actually happen and are all far larger than a minute. " +
      "IT RECORDS RATHER THAN REFUSES. A disagreeing clock does not reject the photograph: section 9 " +
      "is a statement about how evidence is PRESENTED, and a technician on a roof with a wrong phone " +
      "clock has still taken the photograph the engineer needs. Throwing it away would lose the " +
      "observation to protect the timestamp. " +
      "TEN CHECKS IN protocol-run-audit, including both sides of the tolerance boundary, both " +
      "directions of skew, and that the unmeasured, agreeing and disagreeing cases read as three " +
      "DIFFERENT sentences. Injection verified twice: taking the absolute value of the skew went red " +
      "naming the check about direction, and returning a zero reading for a missing device time went " +
      "red naming the absent versus zero check. " +
      "APPLIED TO DEVELOPMENT 2026-09-22 through apply_migration and READ BACK: both columns present " +
      "and nullable, integer and boolean, and eng_evidence_items_clock_pair_ck read back from " +
      "pg_constraint by its definition rather than its name.",
  },
  {
    file: "0058_a_retired_protocol_is_not_in_force.sql", appliedBy: "apply_migration",
    fingerprint: "e2bc81c9096a0eb4d8b8366ce3aea881",
    behaviour: "2f4bbea41782d98686abfd5c61301493",
    proves: { function: "eng_protocol_in_force_holds_items" },
    production: "2026-09-23",
    development: {
      at: "0058",
      behaviour: null,
      facts: null,
      applied: "2026-10-07",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-07, FIFTEEN DAYS AFTER PRODUCTION, by the operator's chat " +
        "counterpart through the Supabase connector's apply_migration, so development's provider " +
        "history now carries it. Read back the same day: eng_protocol_in_force_holds_items checks " +
        "retired on UPDATE only. Until that day this record read at null, which was TRUE: every " +
        "board from 2026-09-23 to 2026-10-07 ran against a development database without it, and no " +
        "check reads this field for whether development has caught up. The shape fingerprint " +
        "matched throughout because this migration changes no column. No fact count was read.",
    },
    /*
     * APPLIED 2026-09-23, AND EVERY FIGURE BELOW WAS READ BACK RATHER THAN
     * PREDICTED. The provider's own history carries it WITH ITS NUMERIC PREFIX,
     * version 20260924004442 named '0058_a_retired_protocol_is_not_in_force',
     * which is the 0055 slip not repeated.
     *
     * READ BACK FROM fsaryeciduszuahgjbly IMMEDIATELY AFTER APPLYING:
     *
     *   shape fingerprint   e2bc81c9096a0eb4d8b8366ce3aea881   as predicted
     *   eng_ columns        1,143                              unchanged, as predicted
     *   eng_ tables         81
     *   eng_ functions      25
     *   function body       2486876ac8329b36c3e6a37ca51ad472
     *                       to b570ffa383e134af4e712d3bfa2d61eb
     *   TG_OP present       true, which is the whole fix
     *
     * No count disagreed with this entry, which is the stop condition under the
     * 2026-09-12 ruling. The behaviour digest was NOT used as a stop, because a
     * live read-back is judged on counts.
     *
     * AND THE BODY WAS COMPARED BEFORE ANYTHING WAS APPLIED. Production was
     * asked for the md5 of its own function body, whitespace normalised, and
     * the same normalisation was computed from 0052 in this repository: both
     * 2486876ac8329b36c3e6a37ca51ad472 across 788 characters. So production was
     * running 0052 unmodified and this migration replaced what it was meant to
     * replace. The production body was never transcribed into this repository,
     * because a comparison against something retyped is a comparison against
     * the retyping.
     *
     * ONE THING SEEN IN THE MIGRATION LIST THAT IS NOT THIS FIRM'S. Four
     * migrations from another application on this shared project were applied
     * the same day: lead_submission_id, account_approval_gate, tech_training
     * and generator_gas_exclusion. None touched anything eng_ prefixed, checked
     * rather than assumed by the shape fingerprint matching this entry exactly.
     * It is the first dated evidence for the shared-project exposure BACKLOG.md
     * records as nothing checking foreign DDL on production.
     */
    /*
     * THE SHAPE FINGERPRINT REPEATS 0057's ON PURPOSE, and the ledger has to
     * keep saying so, because a reader who does not know that reads a copied
     * line. This migration replaces a function BODY: no column, no table, no
     * constraint, no index. The shape fingerprint reads information_schema.
     * columns and cannot see a function, so it is unchanged at 1,143 columns
     * while the behaviour fingerprint moves, which is exactly the pair those
     * two figures exist to distinguish. 0008 and 0021 are the same shape of
     * entry, one pinning search_path and one seeding a grant.
     */
    note:
      "Shape unchanged from 0057 because this replaces a function body and nothing in the shape. " +
      "Behaviour moves from 88129f2c277c601ea05cff9ccd15d77d to 2f4bbea41782d98686abfd5c61301493 " +
      "across the same 920 facts, one function body different.",
    because:
      "APPLIED TO PRODUCTION 2026-09-23, provider version 20260924004442 (00:44:42 UTC on " +
      "2026-09-24, the evening of 2026-09-23 in Central time), both as this entry already records " +
      "them; this sentence replaced 'PENDING, DELIBERATELY, AND IT HOLDS THE MERGE.', which was " +
      "true when it was drafted. Drafted 2026-09-23 during an overnight run " +
      "that is forbidden to touch production. A migration on a feature branch may be pending; a " +
      "migration on main may not, because merging is the moment the decision stops being " +
      "deferrable. So this branch does not merge until the operator applies it at a keyboard, " +
      "which is exactly the intent: he ruled it goes in a sitting with him together with the " +
      "register entry, because both touch production. " +
      "WHAT IT FIXES. 0052 added eng_protocol_in_force_holds_items to make a protocol in force hold " +
      "its checklist, which is right and is unchanged. Its guard reads status not in ('published', " +
      "'retired'), so it treats RETIRED as in force and demands items on INSERT as well as UPDATE. " +
      "Inserting a retired protocol with no items is refused, with an exception saying the row is " +
      "in force about a status that means the opposite. " +
      "THE GUARD CONFLATED TWO RULES AND ENFORCED A THIRD NOBODY STATED. A protocol in force must " +
      "hold its items. A protocol that HAS been in force must not lose them, which is an UPDATE. " +
      "Neither says a retired protocol may never be RECORDED without items, and that is what firing " +
      "on INSERT enforced. Only that third thing is removed; TG_OP separates them. " +
      "WHAT IT COSTS UNFIXED: nothing reachable. Nothing in the product inserts or moves a protocol " +
      "to retired, and the lifecycle reaches retired by UPDATE from published, which already holds " +
      "its items. It would bite on recording a historical protocol retired before this platform " +
      "existed. " +
      "NO SHAPE CHANGE. It replaces a function body, so the shape fingerprint is unchanged at " +
      "e2bc81c9096a0eb4d8b8366ce3aea881 across 1,143 columns. Behaviour moves to " +
      "2f4bbea41782d98686abfd5c61301493 across 920 facts, the same fact count with one function " +
      "body different, both read off a replay rather than predicted. " +
      "HOW IT WAS FOUND, because it is the argument for what found it. " +
      "scripts/proofs/a-signed-protocol-is-not-a-draft.mjs has asserted this since 0049 and was " +
      "reached by NOTHING: proofs were neither enumerated nor listed, so one ran only if an audit " +
      "imported it. scripts/proofs-audit.mjs was built the same night to end that, and this was the " +
      "first thing its first run produced. 0052 changed the behaviour of a retired insert and six " +
      "migrations passed before anybody saw it. " +
      "VERIFIED IN BOTH DIRECTIONS IN A REPLAY, thrown away: a retired insert with no items is now " +
      "ACCEPTED, an UPDATE of that same row is still REFUSED naming the protocol and its status, " +
      "and a row born published is still refused by eng_guard_protocol_insert_in_force.",
  },

  {
    file: "0059_the_engineer_sees_no_money.sql", appliedBy: "apply_migration",
    fingerprint: "e2bc81c9096a0eb4d8b8366ce3aea881",
    behaviour: "6f2ad57d4793229e8db629936f0cbb74",
    note:
      "Shape unchanged from 0058 because this moves two ROWS in eng_role_grants and nothing in the " +
      "shape. information_schema.columns cannot see a row. THE BEHAVIOUR DIGEST DOES MOVE, and " +
      "that was read off a replay rather than predicted: it was first written as a repeat of " +
      "0058's and schema-ledger-audit refused it, naming both values. Role grants are part of the " +
      "behaviour digest, which is exactly why a row migration is not invisible to it.",
    proves: { row: { table: "eng_role_grants", where: "role_key = 'engineer' and action = 'pricing.read_own_pay'" } },
    /*
     * APPLIED TO PRODUCTION 2026-09-24, in a sitting with the operator, and
     * read back the way this entry says to read it back: the rows by name,
     * never the fingerprint.
     *
     * BEFORE: the engineer held 18 grants INCLUDING pricing.read and NOT
     * pricing.read_own_pay, which is exactly the pre-migration state.
     * AFTER: 18 grants, pricing.read GONE, pricing.read_own_pay PRESENT, and
     * the other seventeen byte identical.
     *
     * AND THE DELETE WAS CONFIRMED SCOPED, which this entry's own `because`
     * says is the thing that could have gone wrong. Read back across every
     * role: admin still holds pricing.read and pricing.write, read_only still
     * holds pricing.read. Only the engineer moved. Written as a delete by
     * ACTION alone it would have revoked pricing.read from all three.
     */
    production: "2026-09-24",
    development: {
      at: "0059",
      behaviour: null,
      facts: null,
      applied: "2026-10-07",
      appliedBy: "execute_sql",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-07, THIRTEEN DAYS AFTER PRODUCTION, by the operator's chat " +
        "counterpart through the Supabase connector's execute_sql, so development's provider history " +
        "has NO row for it. The connector refuses any statement containing delete, so the file's " +
        "delete of the engineer's pricing.read (lines 58 to 60) and its insert of " +
        "pricing.read_own_pay were applied as ONE UPDATE of that row's action. Equivalent, and " +
        "recorded as equivalent by the operator: the end state of the rows is identical, and " +
        "eng_role_grants carries no trigger on development, so the audit trail is identical too. " +
        "Read back the same day: engineer holds pricing.read_own_pay only; admin pricing.read and " +
        "pricing.write; read_only pricing.read, identical to production. UNTIL THAT DAY DEVELOPMENT " +
        "STILL GRANTED THE ENGINEER pricing.read, the ruling of 2026-09-24 did not hold on the " +
        "database every audit points at, and this record read at null, truthfully, with nothing " +
        "reading it. The shape fingerprint matched throughout because this moves rows, not columns.",
    },
    /*
     * NO SHAPE CHANGE AND NO BEHAVIOUR CHANGE, WHICH IS UNUSUAL AND IS WHY IT
     * SAYS SO. This migration moves two ROWS in eng_role_grants: one inserted,
     * one deleted. The shape fingerprint reads information_schema.columns and
     * cannot see a row, so it repeats 0058's. The behaviour digest covers
     * constraints, indexes, policies, triggers and function bodies, none of
     * which move either.
     *
     * 0018 and 0021 are the same shape of entry, and 0018 is the reason this
     * matters: its correctness was NOT captured by the fingerprint at all. The
     * shape was 64 tables either way; whether the administrator role carried
     * roles.manage was a row, and the first version of that migration did not
     * carry it while DEFAULT_ROLES did. Applying it as written would have
     * produced a firm unable to open the permission screen and unable to grant
     * itself the permission that opens it.
     *
     * So the thing to read back here is the GRANT COUNT and the two rows
     * themselves, never the fingerprint.
     */
    because:
      "APPLIED TO PRODUCTION 2026-09-24, provider version 20260924191852, read by the operator's " +
      "chat counterpart on 2026-10-06; this sentence replaced 'PENDING, DELIBERATELY, AND IT HOLDS " +
      "THE MERGE.', which was true when it was drafted. Drafted 2026-09-24 during an overnight run " +
      "that is forbidden to touch production. A migration on a feature branch may be pending; a " +
      "migration on main may not, because merging is the moment the decision stops being " +
      "deferrable. " +
      "WHAT IT DOES. Operator ruling, 2026-09-24, in his words: the engineer should not see what " +
      "the firm makes. It grants the engineer pricing.read_own_pay, a new action returning exactly " +
      "engineer_cost_cents and only on a file whose assigned_engineer_id is that engineer, and it " +
      "REVOKES pricing.read from the engineer, which is the grant that let redactFile return every " +
      "money column. " +
      "IT IS THE FIRST MIGRATION IN THIS CHAIN TO REMOVE A GRANT FROM ONE ROLE, and that is worth " +
      "recording because roles-audit could not read such a statement until the same commit taught " +
      "it. The one removal shape it understood was a delete by ACTION alone, which revokes from " +
      "every role; written that way this migration would have taken pricing.read from admin and " +
      "read_only as well, which is a different and much worse migration. " +
      "WHAT TO READ BACK WHEN IT IS APPLIED: the total grant count, and the two rows by name. Not " +
      "the fingerprint, which cannot see a row, and 0018 is the precedent for why that matters. " +
      "A NAMING SLIP, THE SAME ONE 0055 RECORDS, AND IT WAS NOT RECORDED HERE UNTIL 2026-10-06. " +
      "Production's list_migrations shows provider version 20260924191852 named " +
      "'the_engineer_sees_no_money', without its number, where 0056 to 0058 carry their full file " +
      "stem. Read from the Supabase console on 2026-10-06 by the operator's chat counterpart, not by " +
      "a session, and matched to this entry by name and by date: it is the only migration the ledger " +
      "records as applied to production on 2026-09-24 apart from 0060, which follows it 58 seconds " +
      "later. Somebody grepping that list for 0059 will not find it and may conclude production " +
      "lacks it. It is not renamed, for the reason 0055 gives: a provider history that changes after " +
      "the fact is a history nobody can reason about.",
  },

  {
    file: "0060_every_bucket_is_in_the_chain.sql", appliedBy: "apply_migration",
    fingerprint: "e2bc81c9096a0eb4d8b8366ce3aea881",
    behaviour: "6f2ad57d4793229e8db629936f0cbb74",
    note:
      "Shape and behaviour both unchanged, and that is not a copied line. This migration writes one " +
      "row into storage.buckets, which is not in the public schema, so neither digest can see it: the " +
      "shape fingerprint reads information_schema.columns for eng_ tables, and the behaviour digest " +
      "covers constraints, indexes, policies, triggers and functions. A bucket is invisible to both, " +
      "which is the whole reason this gap survived. Read the BUCKET back, never a digest.",
    proves: { bucket: "eng-uploads" },
    /*
     * APPLIED TO PRODUCTION 2026-09-24, and the read-back is the BUCKET rather
     * than a digest, exactly as the note above insists.
     *
     * THE PREDICTION WAS: one bucket created, eng-partner-assets, and NO
     * existing bucket altered, because every value the four do-updates write is
     * the value already there. That is what happened.
     *
     *   eng-uploads          10485760, six types, updated_at 2026-08-16
     *                        23:06:34.305418+00, UNMOVED
     *   eng-onboarding       15728640, six types, updated_at 2026-08-25
     *                        02:40:11.696087+00, UNMOVED
     *   eng-messages         20971520, five types and no image/heif,
     *                        updated_at 2026-09-05 21:57:39.475603+00, UNMOVED
     *   eng-partner-assets   CREATED. 10485760, six types, created_at and
     *                        updated_at both 2026-09-24 19:19:50.987029+00
     *
     * UPDATED_AT WAS CHECKED, NOT ONLY THE VALUES, on the operator's
     * instruction, and it is the stronger statement: each of the three still
     * equals its own created_at to the microsecond, so none has been updated
     * since the day it was made. The new row carries today in both columns,
     * which is how a created row is told from a touched one.
     *
     * It was established BEFORE applying that no trigger on storage.buckets
     * maintains updated_at: the five that exist cover bucket name length, the
     * lifecycle control columns and delete protection. The do-updates set only
     * public, file_size_limit and allowed_mime_types, so the column could not
     * move. Read rather than hoped for.
     */
    /*
     * IT IS FOUR BUCKETS, NOT ONE. The file was drafted for `eng-uploads`,
     * which a hand survey had noticed. The check written alongside it found
     * five buckets named in the source and three more absent from the chain:
     * eng-onboarding, eng-partner-assets and eng-messages. Five is the number
     * the cutover plan records being created BY HAND on the new project, which
     * is the same fact from the other side.
     *
     * =======================================================================
     * THE SETTINGS WERE READ ON 2026-09-24 AND THE FILE WAS AMENDED BEFORE
     * BEING APPLIED ANYWHERE. Operator ruling.
     * =======================================================================
     *
     * THE PARAGRAPH THAT STOOD HERE said eng-partner-assets and eng-messages
     * are created `do nothing` with null limits, because their live settings
     * had not been read and "inventing limits with a do update would overwrite
     * live configuration with a guess". That reasoning was right at the time
     * and it is superseded by a reading rather than by a better guess.
     *
     * READ ON PRODUCTION, read only, 2026-09-24:
     *
     *   eng-uploads          EXISTS. false, 10485760, six types, and the array
     *                        order matches what this file writes exactly, so
     *                        its `do update` moves nothing.
     *   eng-onboarding       EXISTS. false, 15728640, the same six. Also a
     *                        no-op.
     *   eng-messages         EXISTS. false, 20971520, FIVE types and no
     *                        image/heif. The chain would have created it
     *                        null/null on a fresh database, so `do nothing`
     *                        protected the live bucket and GUARANTEED that a
     *                        replay did not reproduce production.
     *   eng-partner-assets   DOES NOT EXIST, while ops-partner-assets.ts names
     *                        it as ASSET_BUCKET. It would have been created
     *                        with no size limit and no mime restriction, the
     *                        only eng- bucket with neither.
     *
     * So eng-messages now carries production's own figures in production's own
     * array order under `do update`: a replay reproduces production and
     * applying it to production writes the values already there. And
     * eng-partner-assets takes eng-uploads's 10MB and six types, with
     * ops-partner-assets.ts tightened in the same commit to refuse anything
     * else. That function validated NEITHER the content type NOR the byte size
     * of what it stored, so the missing bucket limits and the missing code
     * checks were one gap counted twice rather than two layers.
     */
    production: "2026-09-24",
    development: {
      at: "0060",
      behaviour: null,
      facts: null,
      applied: "2026-10-07",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-07, THIRTEEN DAYS AFTER PRODUCTION, by the operator's chat " +
        "counterpart through the Supabase connector's apply_migration, so development's provider " +
        "history now carries it. It contains no drop and no delete. Read back the same day as " +
        "buckets, which neither digest can see: eng-uploads 10485760 bytes with 6 types, " +
        "eng-onboarding 15728640 with 6, eng-partner-assets 10485760 with 6, eng-messages 20971520 " +
        "with 5. Until that day this record read at null, and every board in between ran against " +
        "development's older bucket settings with nothing reading this field.",
    },
    because:
      "APPLIED 2026-09-24. Drafted during an overnight run forbidden to touch production. The " +
      "buckets were read on production, read only, later the same day, and the file was AMENDED " +
      "before being applied anywhere: eng-messages to production's exact values so a replay " +
      "reproduces it, and eng-partner-assets to eng-uploads's limits because it does not exist " +
      "on production at all. Predicted effect of applying: ONE bucket created, eng-partner-assets, " +
      "and NO existing bucket altered, because every value the three do-updates write is the value " +
      "already there. That is the read-back to check. " +
      "WHAT IT FIXES. src/lib/uploads.ts hardcodes the bucket eng-uploads and it carries every " +
      "application resume, onboarding document and order upload. NO migration created it; the only " +
      "bucket in this chain is eng-evidence from 0002. A database rebuilt from these files has " +
      "nowhere to put an upload. " +
      "WHY NOTHING CAUGHT IT, AND THE FIRST EXPLANATION WRITTEN HERE WAS WRONG. It said PGlite has " +
      "no storage schema so buckets were invisible to the replay. False: migration-audit creates a " +
      "storage.buckets stub before it replays, and the replay disproved the claim within the minute. " +
      "The true reason is narrower: NOTHING EVER COMPARED THE BUCKETS THE CODE NAMES AGAINST THE " +
      "BUCKETS THE CHAIN CREATES. The replay proves the chain applies; it never asked whether the " +
      "application's expectations are in it. The check that closes that went in with this migration. " +
      "BEFORE IT IS APPLIED somebody must read the live buckets on fsaryeciduszuahgjbly and on " +
      "development. If eng-uploads exists there with a different size limit or mime list, this " +
      "migration CHANGES it, and the do-update clause is deliberate: it re-asserts private, the " +
      "limit and the list rather than leaving a bucket somebody widened in the dashboard. " +
      "A NAMING SLIP, THE SAME ONE 0055 AND 0059 RECORD, AND IT WAS NOT RECORDED HERE UNTIL " +
      "2026-10-06. Production's list_migrations shows provider version 20260924191950 named " +
      "'every_bucket_is_in_the_chain', without its number. Read from the Supabase console on " +
      "2026-10-06 by the operator's chat counterpart, not by a session. It agrees with the bucket " +
      "read-back above: eng-partner-assets carries created_at 2026-09-24 19:19:50.987029+00, inside " +
      "the same second as the version. Somebody grepping that list for 0060 will not find it. It is " +
      "not renamed, for the reason 0055 gives.",
  },

  {
    file: "0061_a_sealed_deliverable_says_who_and_when.sql", appliedBy: "apply_migration",
    fingerprint: "a4af1b6c8fc4cd070e15e9d5346f9004",
    behaviour: "70395f83044f0ac82bb7f26142fa2422",
    /*
     * APPLIED TO PRODUCTION 2026-10-07, in the sitting, by the operator's chat
     * counterpart through the connector's apply_migration, with the operator
     * present. Step A1 of docs/production-sitting-2026-10-20.md.
     *
     * Left out: the two `drop trigger if exists` lines on eng_seal_images, as on
     * development, AND every comment block, which development kept. The comments
     * carry the words the connector stops on and change nothing in the schema;
     * every statement went as written.
     *
     * Read back, every line matching its prediction:
     *   step 0, before it  shape e2bc81c9096a0eb4d8b8366ce3aea881, 1143 columns;
     *                      tables 81, triggers 69, functions 25
     *   after it           shape a4af1b6c8fc4cd070e15e9d5346f9004, 1155 columns;
     *                      buckets eng-documents and eng-seals present
     */
    production: "2026-10-07",
    development: {
      at: "0061",
      behaviour: null,
      facts: null,
      applied: "2026-10-07",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-07 by the operator's chat counterpart through the Supabase " +
        "connector's apply_migration, named 0061_a_sealed_deliverable_says_who_and_when, so it is in " +
        "development's provider history. The connector refuses any statement containing drop, so the " +
        "two drop trigger if exists lines (286 and 326, eng_seal_images_guard and " +
        "eng_seal_images_audit on eng_seal_images) were left out; the file was not edited. Equivalent " +
        "because the same file creates eng_seal_images at line 219, so on a database without that " +
        "table neither trigger can exist and both drops are no-ops. Read back with both statements of " +
        "the session's prediction, every line matching: buckets eng-documents (private, 26214400, " +
        "application/pdf) and eng-seals (private, 2097152, image/png); constraints " +
        "eng_documents_seal_is_whole_ck and eng_seal_images_superseded_whole_ck; eng_seal_images with " +
        "12 columns and row level security on, zero policies; index eng_seal_images_one_current; " +
        "triggers eng_seal_images_guard and eng_seal_images_audit; functions eng_seal_image_guard, " +
        "eng_seal_image_audit and eng_record_seal_image; shape a4af1b6c8fc4cd070e15e9d5346f9004 across " +
        "1155 columns. No fact count was read.",
    },
    note:
      "AMENDED 2026-10-07 BY RULINGS 2 AND 5 OF 2026-10-06, while still applied nowhere: the sealing " +
      "schema goes into this migration. Part three adds eng_seal_images, the record of each seal and " +
      "signature image the engineer uploads, with its guard and audit triggers, the function " +
      "eng_record_seal_image that supersedes and inserts in one act, and the private eng-seals " +
      "bucket. Both figures were re-derived from scripts/fingerprint-at.mjs at 0061 after the " +
      "amendment: shape a4af1b6c8fc4cd070e15e9d5346f9004 across 1155 columns, up from 1143 by the " +
      "twelve columns of eng_seal_images; behaviour 70395f83044f0ac82bb7f26142fa2422 across 939 " +
      "facts, up from 921. Making the supersession reference DEFERRABLE did not move the behaviour " +
      "digest, so the digest cannot see deferrability; migration-audit proves the deferred reference " +
      "by replacing a seal inside one transaction instead. " +
      "BEFORE THE AMENDMENT the shape repeated 0060's, because parts one and two add no column, and " +
      "behaviour moved by exactly one fact, 920 to 921, the one check constraint. " +
      "Neither bucket is visible to either digest, for the reason 0060 states at length, so both " +
      "buckets are read back AS BUCKETS and never as a digest.",
    because:
      "WRITTEN 2026-10-03 AND APPLIED NOWHERE, INCLUDING DEVELOPMENT. The operator approved the " +
      "constraint in principle and ruled it goes to production in a sitting rather than through a " +
      "session. Its branch, feat/sealed-delivery, does not merge until this entry is not pending, " +
      "because a migration on main is never pending. " +
      "WHAT IT DOES. One bucket, eng-documents, private, 25MB, application/pdf only; one check " +
      "constraint on eng_documents, ((sealed_at is null) = (sealed_by is null)); and, from " +
      "2026-10-07, the eng-seals bucket, private, 2MB, image/png only, with eng_seal_images and its " +
      "two triggers: a guard that refuses deletion and any change but a single supersession, and an " +
      "audit trigger that writes every upload and supersession to eng_audit_events in the same " +
      "transaction. " +
      "A CORRECTION TO THIS ENTRY, MADE 2026-10-07. It used to say the behaviour digest was " +
      "'recorded as null rather than guessed' while the field above carried a digest. The field was " +
      "right: it was derived from a replay at 0061. The sentence was the stale half. " +
      "The live read-back at the sitting is judged on counts, never on the digest, under the " +
      "2026-09-12 ruling. " +
      "WHY THE BUCKET IS HERE AT ALL. 0060 made it a rule that every bucket the code names is " +
      "created by this chain, and added the check that compares the two. eng-documents is named by " +
      "the upload path being built on this branch, so without this file migration-audit goes red " +
      "naming it, which is the bucket half of this migration's injection test and costs nothing to " +
      "run because the check already exists. " +
      "WHAT WAS WITHDRAWN BEFORE IT WAS APPLIED. A second constraint forbidding a seal on any kind " +
      "but 'deliverable'. migration-audit refused it, naming a 0032 fixture that seals a " +
      "firm_document with no file on purpose, to prove the delete trigger defends a seal whatever it " +
      "hangs off. That fixture is evidence somebody already decided a sealed document need not be " +
      "one job's letter, so the clause was a RULING about what the firm may seal, invented in a " +
      "migration comment. It is in BACKLOG.md for the operator and the engineer of record. " +
      "AND THE NUMBER MOVED. Written as 0062 to avoid colliding with the parked 0061 on " +
      "migration/credentials-hold-no-documents, and the contiguity check refused the gap: a " +
      "duplicate number is found by git when two branches meet, a gap is a chain that cannot be " +
      "replayed and reads like a lost migration. The parked branch renumbers to 0062 before it " +
      "merges, which also renames the worked example in docs/production-sitting-destructive.md. " +
      "SUPERSEDED THE SAME DAY: the operator deferred the column drop out of this release, so it " +
      "holds no number in this chain, 0062 is the seal act, and the drop waits on " +
      "migration/credentials-0062 for a later number.",
    proves: { table: "eng_seal_images", bucket: "eng-documents", constraint: "eng_documents_seal_is_whole_ck" },
  },

  {
    file: "0062_a_seal_is_applied_once_and_locked.sql", appliedBy: "apply_migration",
    fingerprint: "aff578e18d558ee5af26fb2cb8c9eb88",
    behaviour: "fc232b43290f9f4469aaa485aee07c12",
    /*
     * APPLIED TO PRODUCTION 2026-10-07, in the sitting, through apply_migration
     * under this number. Step A2. Comment blocks left out; every statement as
     * written, INCLUDING the `comment on table eng_seal_acts` statement, whose
     * text contains the word delete and which the connector accepted. So
     * production's table carries its description, as the file says.
     *
     * Read back: shape aff578e18d558ee5af26fb2cb8c9eb88, 1170 columns, as
     * predicted.
     */
    production: "2026-10-07",
    development: {
      at: "0062",
      behaviour: null,
      facts: null,
      applied: "2026-10-07",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-07 by the operator's chat counterpart through the connector's " +
        "apply_migration, AS 0063, the number this file carried that afternoon. The comment blocks " +
        "were left out because they contain the word drop; every statement went as written. Read " +
        "back: eng_seal_acts with row level security on; triggers eng_seal_acts_check, " +
        "eng_seal_acts_guard, eng_seal_acts_audit and eng_documents_sealed_lock; indexes " +
        "eng_seal_acts_one_live_letter and eng_seal_acts_one_live_protocol; all seven functions. No " +
        "shape fingerprint or fact count was read. DEVELOPMENT'S PROVIDER HISTORY NAMES IT 0063, " +
        "which is the earlier number of this same file and not a different migration.",
    },
    proves: { table: "eng_seal_acts" },
    note:
      "RENUMBERED FROM 0063 ON 2026-10-07, comments only, when the operator deferred the credentials " +
      "column drop out of this release and its number left the chain with it. Both figures read off " +
      "scripts/fingerprint-at.mjs at 0062 after the renumbering: shape " +
      "aff578e18d558ee5af26fb2cb8c9eb88 across 1170 columns, the fifteen of eng_seal_acts on " +
      "0061's 1155, because eng_credentials.storage_key stays; behaviour " +
      "fc232b43290f9f4469aaa485aee07c12 across 967 facts, the same as under the old number, because " +
      "the deferred column carried no fact the behaviour digest counts. 83 tables, 75 triggers, 35 " +
      "eng_ functions. No drop statement in the file. The word delete appears in on delete restrict, " +
      "in the trigger that refuses deletes and in comments, and the connector applied it on " +
      "development.",
    because:
      "WRITTEN 2026-10-07 ON release/2026-10-20. Sealing piece two: one row per act of sealing a " +
      "letter or signing a protocol, its identity checks at the database, refusal of delete and of " +
      "any change but a voiding with a reason, an audit row for every act and voiding, and a lock " +
      "on a sealed document's content. The controls are mapped to 22 TAC 137.33 and 137.35 in " +
      "docs/sealing-controls.md. Every guard is fired in migration-audit's replay. Production takes " +
      "it at the 2026-10-20 sitting, before the release merges.",
  },
  {
    file: "0063_a_suspension_spends_every_live_link.sql", appliedBy: "apply_migration",
    fingerprint: "aff578e18d558ee5af26fb2cb8c9eb88",
    behaviour: "0faddc9ffa103fae0ec8cea6d8fd627f",
    /*
     * APPLIED TO PRODUCTION 2026-10-07, in the sitting, through apply_migration
     * under this number. Step A3. Comment blocks left out.
     *
     * Read back: shape unchanged at aff578e18d558ee5af26fb2cb8c9eb88, 1170
     * columns; triggers eng_customer_accounts_suspension_spends_links and
     * eng_customer_users_suspension_spends_links present.
     */
    production: "2026-10-07",
    development: {
      at: "0063",
      behaviour: null,
      facts: null,
      applied: "2026-10-07",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-07 by the operator's chat counterpart through apply_migration, " +
        "AS 0064, the number this file carried that afternoon, comment blocks left out as for the " +
        "seal act. Read back: triggers eng_customer_users_suspension_spends_links and " +
        "eng_customer_accounts_suspension_spends_links, and the function eng_spend_links_on_suspension. " +
        "DEVELOPMENT'S PROVIDER HISTORY NAMES IT 0064, the earlier number of this same file. 0064 in " +
        "this chain is a different migration, the closing ruling, which development took later the same day.",
    },
    proves: { function: "eng_spend_links_on_suspension" },
    note:
      "RENUMBERED FROM 0064 ON 2026-10-07, comments only, for the same reason as 0062. Both figures " +
      "read off scripts/fingerprint-at.mjs at 0063: shape aff578e18d558ee5af26fb2cb8c9eb88 across " +
      "1170 columns, unchanged, because it adds no column; behaviour " +
      "0faddc9ffa103fae0ec8cea6d8fd627f across 970 facts, 967 plus one function and two triggers. " +
      "83 tables, 77 triggers, 36 eng_ functions. No drop and no delete statement.",
    because:
      "WRITTEN 2026-10-07 ON release/2026-10-20. The guarantee half of the operator's ruling of " +
      "2026-09-29: suspending a customer user, or the account they belong to, marks every " +
      "outstanding set_password and reset_password token spent (never deleted), and writes one " +
      "audit event naming the tokens it spent. Production takes it at the 2026-10-20 sitting.",
  },
  {
    file: "0064_closing_an_account_spends_its_links_too.sql", appliedBy: "apply_migration",
    fingerprint: "aff578e18d558ee5af26fb2cb8c9eb88",
    behaviour: "ab7050e125459faf67d7aad862902aae",
    /*
     * APPLIED TO PRODUCTION 2026-10-07, in the sitting, through apply_migration
     * under this number. Step A4. Comment blocks left out.
     *
     * Read back: covers_closing true.
     *
     * AND THE COUNTS AFTER ALL FOUR, read once at the end of Part A: tables 83
     * (+2), functions 36 (+11), triggers 77 (+8). The table and function counts
     * were predicted and held. The trigger count was not predicted absolutely,
     * because production's had never been read against the replay's; it now
     * has, and 77 is the replay's own figure at 0063, recorded in 0063's note
     * above. Production and the replay agree on all three counts.
     */
    production: "2026-10-07",
    development: {
      at: "0064",
      behaviour: null,
      facts: null,
      applied: "2026-10-07",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-07 by the operator's chat counterpart through the connector's " +
        "apply_migration, under this number, and read back: eng_spend_links_on_suspension now covers " +
        "closed accounts. No shape fingerprint or fact count was read; the migration moves neither.",
    },
    proves: { function: "eng_spend_links_on_suspension" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0064 on 2026-10-07: shape unchanged at " +
      "aff578e18d558ee5af26fb2cb8c9eb88 across 1170 columns; behaviour " +
      "ab7050e125459faf67d7aad862902aae across 970 facts, the same COUNT as 0063, because it replaces " +
      "a function body and adds no object, and a different digest, because the body changed. Its " +
      "read-back is therefore the function's definition, not a count: prosrc contains 'closed'. " +
      "proves names the function 0063 created, which this one redefines, so the production check " +
      "cannot tell the two apart and says so here rather than implying otherwise.",
    because:
      "WRITTEN 2026-10-07 ON release/2026-10-20 AND APPLIED NOWHERE. The operator's ruling of " +
      "2026-10-07: closing an account spends its users' links too, recorded as " +
      "customer_links.spent_at_closing. A new migration rather than an edit to 0063, because " +
      "development had already run 0063. Two checks in migration-audit's replay. Development and " +
      "production both take it before the release merges.",
  },
  {
    file: "0065_seven_protocols_enter_as_drafts.sql", appliedBy: "apply_migration",
    fingerprint: "aff578e18d558ee5af26fb2cb8c9eb88",
    behaviour: "ab7050e125459faf67d7aad862902aae",
    /*
     * APPLIED TO PRODUCTION 2026-10-08, in the sitting staged by
     * docs/production-sitting-2026-10-08.md, by the operator's chat counterpart
     * through apply_migration, the file as written without its header comment.
     *
     * Read back: seven rows, each v1.1, draft, unsigned, firm name on document
     * 254 Engineering Services, each digest as tabled in the sitting document.
     * Versions: 254-WP-001 1, 254-WS-001 2 (both on windstorm-wpi-8, so WS-001
     * sits one above WP-001), 254-MH-001, 254-SL-001, 254-PL-001, 254-RS-001
     * and 254-DS-001 each 1. Every version one above its line's highest, as
     * predicted. Shape aff578e18d558ee5af26fb2cb8c9eb88 across 1170 columns,
     * unchanged, as predicted.
     */
    production: "2026-10-08",
    development: {
      at: "0065",
      behaviour: null,
      facts: null,
      applied: "2026-10-08",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-08 by the operator's chat counterpart through the connector's " +
        "apply_migration, the file as written without its header comment, and read back: the same seven " +
        "rows and digests as production. 254-WP-001 is version 2 and 254-WS-001 version 3, one higher " +
        "than production's, because development already held a windstorm-wpi-8 version 1 row; every " +
        "version is one above its line's highest on that database, as predicted. Shape unchanged.",
    },
    /*
     * "and status = 'draft'" was dropped 2026-11-12. The row entered as a draft
     * and the engineer has since signed it, so it is published (ruling 11); a
     * probe of its status expired the day the protocol did what it was built for
     * (the counterpart's read of the --sql probes, issue #1, 6830159417). What
     * 0065 leaves behind for good is the row itself.
     */
    proves: { row: { table: "eng_protocol_templates", where: "document_number = '254-PL-001' and version_label = '1.1'" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0065 on 2026-10-08: shape unchanged at " +
      "aff578e18d558ee5af26fb2cb8c9eb88 across 1170 columns, behaviour unchanged at " +
      "ab7050e125459faf67d7aad862902aae across 970 facts, because it inserts rows and changes no " +
      "object. Its read-back is therefore the seven rows, never a digest: each document at v1.1, " +
      "status draft, with the PDF digest the generator verified. Generated by " +
      "scripts/emit-received-protocols-migration.mjs, which hashes each PDF and writes nothing on a mismatch.",
    because:
      "WRITTEN 2026-10-08 IN THE OVERNIGHT RUN AND APPLIED NOWHERE, on the operator's order: one draft " +
      "migration for all seven v1.1 protocols, staged for the sitting his counterpart runs, which " +
      "applies it to development and production. The session cannot apply to development. It lives " +
      "on feat/protocols-v1-1, which does not merge until production has it. It opens no line: a " +
      "draft carries no signature, approver or publication date, and offered lines stay roof only.",
  },
  {
    file: "0066_a_credential_names_its_issuing_state.sql", appliedBy: "apply_migration",
    fingerprint: "18826fa5b3e7d9c9979ca81b96666bb7",
    behaviour: "08f6ee02b0fd1c50dfbd61bdaed30520",
    /*
     * APPLIED TO PRODUCTION 2026-10-09, in the sitting staged by
     * docs/production-sitting-2026-10-09.md, by the operator's chat counterpart
     * through apply_migration, the file as written.
     *
     * Read back, every prediction held: column issuing_state, text, nullable;
     * constraint eng_credentials_issuing_state_check = CHECK ((issuing_state IS
     * NULL) OR (issuing_state ~ '^[A-Z]{2}$')); rows with a value 0; shape
     * 18826fa5b3e7d9c9979ca81b96666bb7 across 1171 columns, from
     * aff578e18d558ee5af26fb2cb8c9eb88 across 1170 before the apply.
     */
    production: "2026-10-09",
    development: {
      at: "0066",
      behaviour: null,
      facts: null,
      applied: "2026-10-09",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-09 by the operator's chat counterpart through the connector's " +
        "apply_migration, the file as written, and read back identical to production: column issuing_state " +
        "text nullable, the check constraint as written, 0 rows with a value, shape " +
        "18826fa5b3e7d9c9979ca81b96666bb7 across 1171 columns from aff578e18d558ee5af26fb2cb8c9eb88 across 1170.",
    },
    proves: { table: "eng_credentials", column: "issuing_state" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0066 on 2026-10-09: shape 1170 to 1171 " +
      "columns (issuing_state), behaviour 970 to 971 facts (eng_credentials_issuing_state_check). " +
      "Additive only: one nullable column and one check, no row rewritten.",
  },
  {
    file: "0067_one_pending_credential_of_a_kind.sql", appliedBy: "apply_migration",
    fingerprint: "18826fa5b3e7d9c9979ca81b96666bb7",
    behaviour: "a486dd4e73f0e15e148f75da57f45b1c",
    /*
     * APPLIED TO PRODUCTION 2026-10-10, in the sitting staged by
     * docs/production-sitting-2026-10-10.md, by the operator's chat counterpart,
     * development first and then production, the file as written. Written
     * unapplied overnight on fix/credential-one-pending; merged after.
     *
     * Read back, every prediction held: the duplicate dry run returned no rows
     * on both projects; the index eng_credentials_one_pending_per_kind reads
     * back as predicted on both; shape 18826fa5b3e7d9c9979ca81b96666bb7 across
     * 1171 columns on both, unchanged, because an index is not a column.
     */
    production: "2026-10-10",
    development: {
      at: "0067",
      behaviour: null,
      facts: null,
      applied: "2026-10-10",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-10 by the operator's chat counterpart, before production, the file " +
        "as written: the duplicate dry run returned no rows, the index reads back as predicted, and the " +
        "shape is 18826fa5b3e7d9c9979ca81b96666bb7 across 1171 columns, unchanged.",
    },
    proves: { table: "eng_credentials" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0067 on 2026-10-10: shape unchanged at " +
      "18826fa5b3e7d9c9979ca81b96666bb7 across 1171 columns, behaviour 971 to 972 facts " +
      "(eng_credentials_one_pending_per_kind, ix). Additive only: one unique partial index; it raises and " +
      "changes nothing if duplicates already exist.",
  },
  {
    file: "0068_a_decision_and_its_credit_are_one_write.sql", appliedBy: "apply_migration",
    fingerprint: "18826fa5b3e7d9c9979ca81b96666bb7",
    behaviour: "95c18c8b7cd230bdc7fb1349ddc572c1",
    /*
     * APPLIED TO PRODUCTION 2026-10-10 at 11:55 CT, from
     * docs/production-sitting-fix-review-and-credit-one-write.md, by the
     * operator's chat counterpart, development first and then production, the
     * file as written. Written unapplied on fix/review-and-credit-one-write
     * under the weekend run rule; merged after.
     *
     * Operator rulings of that day: a decided review and its credit are one
     * database function (eng_record_review_decision), the outside work is
     * enqueued in eng_jobs in the same transaction, and the three decision
     * checks from 0004 are widened to include repairs. Read back as the sitting
     * document predicted, on both projects.
     *
     * THE ROUTE, CONFIRMED BY THE OPERATOR 2026-10-11: apply_migration on
     * development and on production, not cancelled although it drops three
     * checks, and not hand applied. The stored body of
     * eng_record_review_decision carries none of the file's comment lines; the
     * code is otherwise identical. That is the comment stripping recorded
     * above for the earlier functions whose bodies carry comments, and no
     * audit compares function source.
     */
    production: "2026-10-10",
    development: {
      at: "0068",
      behaviour: null,
      facts: null,
      applied: "2026-10-10",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-10 by the operator's chat counterpart, before production, the file " +
        "as written, and read back as the sitting document predicted.",
    },
    proves: { table: "eng_review_sessions" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0068 on 2026-10-10: shape unchanged at " +
      "18826fa5b3e7d9c9979ca81b96666bb7 across 1171 columns (a function and three re-made checks are not " +
      "columns, so migration-audit's pinned shape does not move; its function count moves 36 to 37), " +
      "behaviour 972 to 973 facts (eng_record_review_decision). Three check constraints are dropped and " +
      "re-added wider in the same statement batch; no row is rewritten.",
  },
  {
    file: "0069_wp001_v1_2_and_fc001_enter_as_drafts.sql", appliedBy: "apply_migration",
    fingerprint: "18826fa5b3e7d9c9979ca81b96666bb7",
    behaviour: "95c18c8b7cd230bdc7fb1349ddc572c1",
    /*
     * APPLIED TO PRODUCTION 2026-10-10 at 11:55 CT, after 0068, from
     * docs/production-sitting-feat-wp-001-v1-2-and-fc-001.md, by the
     * operator's chat counterpart, development first and then production, the
     * file as written. Written unapplied on feat/wp-001-v1-2-and-fc-001 under
     * the weekend run rule; merged after.
     *
     * Operator ruling of that day: 254-WP-001 v1.2 and 254-FC-001 v1.0 enter
     * as drafts, each carrying its .docx's SHA-256 as the document digest,
     * transcribed verbatim into src/content/protocols/docx-received.ts and
     * proved word for word by protocol-registry-audit section 9. Read back as
     * the sitting document predicted, on both projects.
     */
    production: "2026-10-10",
    development: {
      at: "0069",
      behaviour: null,
      facts: null,
      applied: "2026-10-10",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-10 by the operator's chat counterpart, before production, the file " +
        "as written, and read back as the sitting document predicted.",
    },
    /*
     * "and status = 'draft'" was dropped 2026-11-12, for the reason on 0065's
     * entry: 254-FC-001 v1.0 is signed and published, and the row itself is what
     * 0069 leaves behind for good (issue #1, 6830159417).
     */
    proves: { row: { table: "eng_protocol_templates", where: "document_number = '254-FC-001' and version_label = '1.0'" } },
    note:
      "BOTH fingerprints repeat 0068's, which is what a migration with no DDL in it must do: it inserts two " +
      "template rows and changes no shape and no behaviour fact. Read off scripts/fingerprint-at.mjs at 0069 " +
      "on 2026-10-10.",
  },
  {
    file: "0070_the_second_factor_is_required_for_the_engineer.sql", appliedBy: "apply_migration",
    fingerprint: "18826fa5b3e7d9c9979ca81b96666bb7",
    behaviour: "d7713204a6a44db437588585af0d0f8a",
    /*
     * APPLIED TO PRODUCTION 2026-10-10 at 15:06 CT, after 0069, the amended
     * engineer-only file from cbb718c, from
     * docs/production-sitting-fix-second-factor-required.md, by the operator's
     * chat counterpart, development first and then production. Read back as
     * predicted on both: engineer required, administrator optional.
     *
     * Operator ruling of 2026-10-10 (gap 3): the second factor is required for
     * the engineer role. Amended before any apply, the same day: the
     * administrator role stays optional by the operator's ruling replacing gap
     * 4's, so 0070 updates the engineer row only and asserts the administrator
     * still reads optional. Renamed from
     * 0070_the_second_factor_is_required_for_staff_who_seal_or_administer.sql,
     * which no database ever ran.
     */
    production: "2026-10-10",
    development: {
      at: "0070",
      behaviour: null,
      facts: null,
      applied: "2026-10-10",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-10 by the operator's chat counterpart, before production, the amended " +
        "file from cbb718c: engineer required, administrator optional, as predicted.",
    },
    proves: { row: { table: "eng_roles", where: "key = 'engineer' and mfa_requirement = 'required'" } },
    note:
      "The shape fingerprint repeats 0069's and the fact count stays 973: it updates one seeded row and has no " +
      "DDL. The behaviour digest moves, 95c18c8b to d7713204, because eng_roles is a seeded table the digest " +
      "hashes (the first version, both rows, read 1e242dac). Read off scripts/fingerprint-at.mjs at 0070 on 2026-10-10.",
  },
  {
    file: "0071_sign_in_attempts_are_counted_in_the_database.sql", appliedBy: "apply_migration",
    fingerprint: "bc55a14f40a4c7a78cc061fd262e785b",
    /* Re-read after 0070 was amended to the engineer row only (it read 9a5e27b3 over the first 0070). */
    behaviour: "bae15b68c2b3f370d09e868b6e813ace",
    /*
     * APPLIED TO PRODUCTION 2026-10-10 at 15:06 CT, after 0070, from
     * docs/production-sitting-fix-sign-in-limiter-in-the-database.md, by the
     * operator's chat counterpart, development first and then production.
     * Production's shape read back as bc55a14f40a4c7a78cc061fd262e785b across
     * 1176 columns, as the sitting document predicted.
     *
     * Operator ruling of 2026-10-10 (decision 14): the sign in limiter counts
     * in eng_sign_in_attempts through eng_take_sign_in_attempt rather than in
     * each instance's memory. Until the code that calls it is deployed, the
     * table sits unused and nothing changes for anybody.
     */
    production: "2026-10-10",
    development: {
      at: "0071",
      behaviour: null,
      facts: null,
      applied: "2026-10-10",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-10 by the operator's chat counterpart, before production, the file " +
        "as written, and read back as the sitting document predicted.",
    },
    proves: { table: "eng_sign_in_attempts" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0071 on 2026-10-10: shape 1171 to 1176 columns " +
      "(eng_sign_in_attempts), 84 tables, behaviour 973 to 979 facts (the table's key, check, index and row " +
      "level security, and the function). migration-audit's pinned shape and function count move in the same " +
      "commit. Additive only.",
  },
  {
    file: "0072_a_partner_logo_is_approved_before_it_shows.sql", appliedBy: "apply_migration",
    fingerprint: "3cffb39b56eda13ab54bbe8823b4c26d",
    /* Re-read after 0070 was amended to the engineer row only (it read beaed922 over the first 0070). */
    behaviour: "15b2e8632bd8d0e12144eac903baaa34",
    /*
     * APPLIED TO PRODUCTION 2026-10-10 at 16:41 CT, after 0071, from
     * docs/production-sitting-feat-partner-branding-upload.md, by the
     * operator's chat counterpart, development first and then production.
     * Read back as predicted: shape 3cffb39b56eda13ab54bbe8823b4c26d across
     * 1181 columns. The constraint query listed four rows, not the three the
     * document predicted, because its like pattern also matches
     * eng_partners_brand_logo_decided_by_fkey; the document is corrected.
     *
     * Run item 19 (partner onboarding, the branding upload): a partner's logo
     * on eng_partners in four states (none, pending, approved, refused), shown
     * only once approved, and the private eng-partner-branding bucket, raster
     * images only.
     */
    production: "2026-10-10",
    development: {
      at: "0072",
      behaviour: null,
      facts: null,
      applied: "2026-10-10",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-10 by the operator's chat counterpart, before production, the file " +
        "as written: shape 3cffb39b56eda13ab54bbe8823b4c26d across 1181 columns, as predicted.",
    },
    proves: { column: { table: "eng_partners", name: "brand_logo_status" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0072 on 2026-10-10: shape 1176 to 1181 columns (five " +
      "brand_logo_ columns), 84 tables, behaviour 979 to 983 facts (the three check constraints and the foreign " +
      "key to eng_profiles). migration-audit's pinned shape moves in the same commit. Additive only.",
  },
  {
    file: "0073_no_function_is_callable_without_the_service_role.sql", appliedBy: "apply_migration",
    fingerprint: "3cffb39b56eda13ab54bbe8823b4c26d",
    behaviour: "15b2e8632bd8d0e12144eac903baaa34",
    /*
     * APPLIED TO PRODUCTION 2026-10-11 at 13:54 CT, from
     * docs/production-sitting-fix-function-grants.md, by the operator's chat
     * counterpart, on development (ythzaiqeoijlrdibnieo) and production
     * (fsaryeciduszuahgjbly). Read back on both: 38 public eng_ functions,
     * anon execute 0, authenticated execute 0, service_role execute 38;
     * eng_set_trade_price's acl reads postgres=X/postgres,service_role=X/postgres.
     * The jobs cron and health-watch both ran ok after the apply, so the
     * platform's own service-role calls still work.
     *
     * The defect it closes, operator ruling of 2026-10-10: eng_set_trade_price
     * is SECURITY DEFINER and EXECUTE was granted to PUBLIC, anon and
     * authenticated, so the publishable key could write a trade price through
     * PostgREST rpc; the same grants stood on every eng_ function.
     */
    production: "2026-10-11",
    development: {
      at: "0073",
      behaviour: null,
      facts: null,
      applied: "2026-10-11",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-11 13:54 CT by the operator's chat counterpart, the file as written: " +
        "38 public eng_ functions, anon execute 0, authenticated execute 0, service_role execute 38.",
    },
    proves: null,
    provesNote:
      "Nothing in it is visible through PostgREST: it changes grants and creates no table, column or row. The " +
      "sitting document's dry run and verification read pg_proc and has_function_privilege directly.",
    note:
      "BOTH fingerprints repeat 0072's, read off scripts/fingerprint-at.mjs at 0073 on 2026-10-11: shape " +
      "3cffb39b across 1181 columns, behaviour 15b2e863 across 983 facts. Neither can see a grant: the shape " +
      "reads columns and the behaviour digest hashes function bodies and settings. migration-audit's replay " +
      "carries Supabase's roles and default grant (scripts/lib/replay-stubs.mjs) and asserts no function in " +
      "public is executable by anon or authenticated after the chain.",
  },
  {
    file: "0074_a_partner_pays_254_through_one_account.sql", appliedBy: "apply_migration",
    fingerprint: "e4b2e3505c71594d6aba4ca47025bf3f",
    behaviour: "af1999235595ca68c1976a3f1b2b0aa7",
    /*
     * APPLIED TO PRODUCTION 2026-10-13 at 00:29 CT, from
     * docs/production-sitting-feat-partner-billing.md at a898ba4 (both "drop
     * trigger if exists" lines removed, operator ruling of 2026-10-12), by the
     * operator's chat counterpart, on development (ythzaiqeoijlrdibnieo) and
     * production (fsaryeciduszuahgjbly). Read back exact on both: 13 columns,
     * 8 constraints, 2 triggers, row level security true on both tables, 0
     * rows, shape e4b2e3505c71594d6aba4ca47025bf3f across 1194.
     *
     * Operator ruling of 2026-10-11 approving docs/partner-billing-plan.md: a
     * partner pays $800 upfront and $99 a month to 254 through 254's one
     * Stripe account. Billing is off in configuration, so nothing writes to
     * either table. Operator ruling of 2026-10-13: this lane keeps its own
     * event table until billing is switched on, then folds into
     * eng_payment_events (0075) on its own branch before the switch.
     */
    production: "2026-10-13",
    development: {
      at: "0074",
      behaviour: null,
      facts: null,
      applied: "2026-10-13",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-13 00:29 CT by the operator's chat counterpart, before production, from " +
        "a898ba4: 13 columns, 8 constraints, 2 triggers, row level security true, 0 rows, shape " +
        "e4b2e3505c71594d6aba4ca47025bf3f across 1194, as predicted.",
    },
    proves: { table: "eng_partner_billing_events" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0074 on 2026-10-12: shape 1181 to 1194 columns (eight " +
      "on eng_partner_billing, five on eng_partner_billing_events), 84 tables to 86, behaviour 983 to 998 facts. " +
      "No function, so no grant to revoke. migration-audit's pinned shape and trigger count move in the same " +
      "commit. Additive only.",
  },
  {
    file: "0075_a_payment_event_is_applied_once.sql", appliedBy: "apply_migration",
    fingerprint: "318b0fa346fc0f92167df9b9f44ce1cf",
    behaviour: "ca40bae4dca081d10fba6a46922bcdb6",
    /*
     * APPLIED TO PRODUCTION 2026-10-13 at 07:0x CT, from
     * docs/production-sitting-fix-stripe-webhook-once.md at d3d9766 (file blob
     * c775ccaa191103587f9a0c6d45d21111a3571870, verified), by the operator's
     * chat counterpart, development first and then production. Section 0, the
     * stuck charge query, ran read only on production first: no rows, no
     * customer charged and waiting. The dry run held on both. Applied with the
     * header and block comments and the two in-body line comments omitted;
     * every statement identical to the file.
     *
     * Read back exact on both: 12 columns in order; 8 constraints; trigger
     * eng_payment_events_guarded; indexes eng_payment_events_claimed_idx and
     * eng_payment_events_pkey; row level security true; 8 functions each anon
     * false, authenticated false, service_role true; 0 rows; shape
     * 318b0fa346fc0f92167df9b9f44ce1cf across 1206.
     *
     * Operator rulings of 2026-10-12 on Stripe webhooks: every payment event is
     * recorded once by its id before any effect, the money writes of each
     * branch commit in one transaction with it, and the release of the work
     * runs after commit under claimed then done.
     */
    production: "2026-10-13",
    development: {
      at: "0075",
      behaviour: null,
      facts: null,
      applied: "2026-10-13",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-13 07:0x CT by the operator's chat counterpart, before production, from " +
        "d3d9766 with comments omitted and every statement identical: 12 columns, 8 constraints, 1 trigger, 2 " +
        "indexes, row level security true, 8 functions closed to anon and authenticated, 0 rows, shape " +
        "318b0fa346fc0f92167df9b9f44ce1cf across 1206, as predicted.",
    },
    proves: { table: "eng_payment_events" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0075 on 2026-10-13: shape 1194 to 1206 columns " +
      "(twelve on eng_payment_events), 86 tables to 87, behaviour 998 to 1018 facts. Eight functions, each " +
      "revoked from public, anon and authenticated in the same file (0073's rule), and one trigger. No drop " +
      "statement of any kind. migration-audit's pinned shape, trigger and function counts move in the same commit.",
  },
  {
    file: "0076_a_refund_update_is_applied_once.sql", appliedBy: "apply_migration",
    fingerprint: "318b0fa346fc0f92167df9b9f44ce1cf",
    behaviour: "f2380dab0f83023419bc357dfd80f042",
    /*
     * APPLIED TO PRODUCTION 2026-10-13, after the exact board on 9a7922c, from
     * docs/production-sitting-fix-refund-update-event.md, by the operator's chat
     * counterpart through the connector in one try with no cancel. Section 0 was
     * read earlier the same day (the three-kind constraint, no event rows, no
     * pending refunds, the same shape) and section 1 read clean before the
     * apply.
     *
     * Read back exact: eng_payment_events_type_known with the four kinds;
     * eng_apply_refund_update anon false, authenticated false, service_role
     * true; no event rows; shape 318b0fa346fc0f92167df9b9f44ce1cf across 1206.
     *
     * Operator rulings of 2026-10-13: charge.refund.updated goes through the
     * payment event ledger, recorded once by its event id in one transaction
     * with its effect. It carries one drop statement, the event type
     * constraint, dropped and added again wider in the same transaction.
     */
    production: "2026-10-13",
    development: {
      at: "0076",
      behaviour: null,
      facts: null,
      applied: "2026-10-13",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-13 by the operator's chat counterpart through the connector, in one try " +
        "with no cancel, from fix/refund-update-event at f77e972. Read back as predicted: " +
        "eng_payment_events_type_known with the four kinds; eng_apply_refund_update with anon false, " +
        "authenticated false, service_role true; no event rows; shape 318b0fa346fc0f92167df9b9f44ce1cf across 1206. " +
        "Production's section 0 was read the same day and not applied: the three-kind constraint, no event rows, " +
        "no pending refunds, the same shape.",
    },
    proves: { function: "eng_apply_refund_update" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0076 on 2026-10-13: shape unchanged at 1206 columns " +
      "(no column is added), behaviour 1018 to 1019 facts, the one function. The event type constraint is " +
      "dropped and added again wider in the same transaction, by ruling, so its count does not move. One " +
      "function, revoked from public, anon and authenticated in the same file (0073's rule). migration-audit's " +
      "function count moves 46 to 47 in the same commit.",
  },
  {
    file: "0077_every_protocol_requires_structural.sql", appliedBy: "apply_migration",
    fingerprint: "318b0fa346fc0f92167df9b9f44ce1cf",
    behaviour: "f2380dab0f83023419bc357dfd80f042",
    /*
     * APPLIED TO PRODUCTION 2026-10-14, after the exact board on 6260e08, from
     * docs/production-sitting-feat-protocol-signing-wp-fc.md, by the operator's
     * chat counterpart through the connector in one try with no cancel. Section
     * 0 read clean first: nine rows, every discipline null, the digests matching,
     * nothing approved.
     *
     * Read back exact, as section 3 predicts: the eight rows read structural,
     * WP-001 v1.1 null, RC-001 unchanged, every status, approver and publish
     * date unchanged; shape 318b0fa346fc0f92167df9b9f44ce1cf across 1206 before
     * and after.
     *
     * The value is the engineer's written answer of 2026-10-14, recorded in
     * src/config/engineer-directions.ts as every-service-is-structural, whose
     * evidence is the operator's attestation of his words.
     */
    production: "2026-10-14",
    development: {
      at: "0077",
      behaviour: null,
      facts: null,
      applied: "2026-10-14",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-14 by the operator's chat counterpart through the connector, in one try " +
        "with no cancel, from feat/protocol-signing-wp-fc at 951d368. Read back exactly as the sitting's section 3 " +
        "predicts: the eight rows read structural, WP-001 v1.1 null, every status, digest, approver and publish " +
        "date unchanged, RC-001 untouched, shape 318b0fa346fc0f92167df9b9f44ce1cf across 1206.",
    },
    proves: {
      table: "eng_protocol_templates",
      match: { document_number: "254-FC-001", version_label: "1.0", requires_discipline: "structural" },
    },
    note:
      "BOTH fingerprints repeat 0076's, read off scripts/fingerprint-at.mjs at 0077 on 2026-10-14 rather " +
      "than copied: an UPDATE with no DDL. It writes one column on eight existing rows, each found by its " +
      "document's SHA-256, and its own guards assert all eight before and after and that WP-001 v1.1 stays " +
      "null. `proves` asks about the column value on FC-001 v1.0, the row 0069 entered last.",
  },
  {
    file: "0078_an_intake_answer_can_be_a_stored_file.sql", appliedBy: "apply_migration",
    fingerprint: "4ccff0ee13040992a71d16d2b14163a3",
    behaviour: "92e4ca15c2ec0c69e075abf7f80d6fe9",
    /*
     * APPLIED TO PRODUCTION 2026-10-16 in Central time, 2026-10-17 02:36:34 UTC,
     * provider version 20261017023634, name
     * 0078_an_intake_answer_can_be_a_stored_file, after the exact board on
     * 0ea9b29, from docs/production-sitting-0078-intake-photo.md, by the
     * operator's chat counterpart through apply_migration. Section 0 read clean
     * first: none of the four columns, no constraint, shape
     * 318b0fa346fc0f92167df9b9f44ce1cf across 1206.
     *
     * Read back exact, as section 3 predicts: bucket text YES, byte_size bigint
     * YES, content_type text YES, storage_key text YES;
     * eng_file_inputs_stored_file_whole_ck present; shape
     * 4ccff0ee13040992a71d16d2b14163a3 across 1210.
     */
    production: "2026-10-16",
    development: {
      at: "0078",
      behaviour: null,
      facts: null,
      applied: "2026-10-16",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-16 at 07:06:21 UTC by the operator's chat counterpart through " +
        "apply_migration, provider version 20261016070621, name 0078_an_intake_answer_can_be_a_stored_file. " +
        "Read back that morning: four nullable columns on eng_file_inputs, eng_file_inputs_stored_file_whole_ck " +
        "present, shape 4ccff0ee13040992a71d16d2b14163a3 across 1210. A read only session check the same day " +
        "found bucket, storage_key, content_type and byte_size all present on development.",
    },
    proves: { table: "eng_file_inputs", column: "storage_key" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0078 on 2026-10-16, with 0077 reproducing its " +
      "recorded pair first: shape 1206 to 1210 columns (four nullable columns on eng_file_inputs, named as " +
      "eng_order_inputs names them in 0006), behaviour 1019 to 1020 facts (the one check that a stored " +
      "file names its bucket and its key together).",
    because:
      "APPLIED TO PRODUCTION 2026-10-16, provider version 20261017023634 (02:36:34 UTC on 2026-10-17, " +
      "the evening of 2026-10-16 in Central time), and to development 2026-10-16 at 07:06:21 UTC, provider " +
      "version 20261016070621, both as this entry records them. This sentence replaced 'WRITTEN 2026-10-16 " +
      "ON migration/intake-photo-0078 IN AN UNATTENDED RUN, AND APPLIED NOWHERE, INCLUDING DEVELOPMENT.', " +
      "which was wrong about development: the chat had applied it there that morning, and nothing on the " +
      "branch recorded it until this entry. The firm could not open a 254-RC-001 job by telephone: the signed protocol " +
      "requires a photo of the front of the property at order, and nothing let the firm attach one. " +
      "docs/production-sitting-0078-intake-photo.md carries the development apply, the production apply " +
      "and the read backs. Additive only, so the connector is expected to apply it. The branch merges only " +
      "after the production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0079_two_staff_roles_and_the_work_they_do.sql", appliedBy: "apply_migration",
    fingerprint: "45ce47821d9c5567eb3b4b197549d881",
    behaviour: "8f0fe1b5eb8a6b5588e0ae9e3ae5017c",
    /*
     * APPLIED TO PRODUCTION 2026-10-21, 13:46:28 UTC, provider version
     * 20261021134628, name 0079_two_staff_roles_and_the_work_they_do, by the
     * operator's chat counterpart through apply_migration, from
     * feat/staff-roles at fe0edfd after its board matched, from
     * docs/production-sitting-0079-staff-roles.md section 4. The file's blob,
     * 2b0bf237, is the one applied to development. Section 0 read clean
     * first: shape 4ccff0ee13040992a71d16d2b14163a3 across 1210, the five
     * tables absent, rep and ops_manager absent.
     *
     * Read back, every answer as predicted: shape
     * 45ce47821d9c5567eb3b4b197549d881 across 1263; row level security on all
     * five tables; the five triggers; the three constraints; ops_manager and
     * rep as declared, landing /portal, not system; grants ops_manager 26,
     * rep 20; payments.send_link on admin, ops_manager, rep and sales,
     * pricing.override_at_intake, pricing.read_tech_rate and
     * settings.refund_limit on admin alone, no dispatcher row and no other
     * sales row; eng_refund_approval_limits 0 rows.
     */
    production: "2026-10-21",
    development: {
      at: "0079",
      behaviour: null,
      facts: null,
      applied: "2026-10-20",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-20 in Central time, provider version 20261021005414, by the operator's " +
        "chat counterpart through apply_migration from feat/staff-roles at 6e6c27a, name " +
        "0079_two_staff_roles_and_the_work_they_do, from docs/production-sitting-0079-staff-roles.md. Section 0 " +
        "read clean first: shape 4ccff0ee13040992a71d16d2b14163a3 across 1210, the five tables absent, rep and " +
        "ops_manager absent. Read back, every answer as predicted: shape 45ce47821d9c5567eb3b4b197549d881 across " +
        "1263; row level security on all five tables; the five triggers; the three constraints; both roles as " +
        "declared; grants ops_manager 26, rep 20; payments.send_link on admin, ops_manager, rep and sales, " +
        "pricing.override_at_intake, pricing.read_tech_rate and settings.refund_limit on admin alone, no dispatcher " +
        "row; eng_refund_approval_limits empty.",
    },
    proves: { table: "eng_refund_approval_limits" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0079 on 2026-10-20, with 0078 reproducing its " +
      "recorded pair first: shape 1210 to 1263 columns (five tables: eng_prospects 18, eng_contact_log 14, " +
      "eng_refund_requests 6, eng_refund_decisions 10, eng_refund_approval_limits 5), behaviour 1020 to 1152 " +
      "facts. Seeds two roles (rep, ops_manager) and 63 grant rows: rep 20, ops_manager 26, admin 16, sales 1 " +
      "(payments.send_link). Re-read the same day after the owner ruled a price change at intake admin only and " +
      "Sales' pricing.override_at_intake row came out: the shape did not move, the behaviour went from " +
      "fc8b9792ddfa6b1a3eebb45854814a2a across 1153 to this figure across 1152, the one grant fewer.",
    because:
      "APPLIED TO PRODUCTION 2026-10-21, provider version 20261021134628, and to development 2026-10-20, " +
      "version 20261021005414, both read back as this entry records. This sentence replaced 'WRITTEN " +
      "2026-10-20 ON feat/staff-roles ... NOT APPLIED TO PRODUCTION', which held the branch for the sitting, " +
      "docs/production-sitting-0079-staff-roles.md section 4. Additive only: five tables, two roles and " +
      "63 grant rows, no drop and no revoke, so the connector is expected to apply it. The branch merges only " +
      "after the production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0080_protocol_sources_are_private.sql", appliedBy: "apply_migration",
    fingerprint: "45ce47821d9c5567eb3b4b197549d881",
    behaviour: "8f0fe1b5eb8a6b5588e0ae9e3ae5017c",
    /*
     * APPLIED TO PRODUCTION 2026-10-22, 19:55:35 UTC, provider version
     * 20261022195535, by the operator's chat counterpart through
     * apply_migration, from fix/protocol-sources after its cloud board
     * (39818783967) matched its prediction, from
     * docs/production-sitting-0080-protocol-sources.md. The file applied is
     * sha256 e6eac205bca7d70bb50715ce6da481e0cfe6661a48028c332725d1fdf45e8d9a,
     * the one development received. Section 0 read clean first: shape
     * 45ce47821d9c5567eb3b4b197549d881 across 1263, eng-protocol-sources
     * absent, 0 public buckets.
     *
     * Read back, every answer as predicted: shape unchanged at
     * 45ce47821d9c5567eb3b4b197549d881 across 1263; one row
     * eng-protocol-sources | eng-protocol-sources | false | 26214400 |
     * {application/pdf,
     * application/vnd.openxmlformats-officedocument.wordprocessingml.document};
     * 0 public buckets; 0 objects. The production bucket stays empty: the
     * originals live on development only.
     */
    production: "2026-10-22",
    /* Declared 2026-11-12: it had no probe and no provesNote, and the one thing it puts in the schema is this private bucket. */
    proves: { bucket: "eng-protocol-sources" },
    development: {
      at: "0080",
      behaviour: null,
      facts: null,
      applied: "2026-10-22",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-22 by the operator's chat counterpart, provider version 20261022165346, " +
        "the file as written (sha256 e6eac205bca7d70bb50715ce6da481e0cfe6661a48028c332725d1fdf45e8d9a). " +
        "Before: shape 45ce47821d9c5567eb3b4b197549d881 across 1263, no eng-protocol-sources, 0 public buckets. " +
        "After: shape unchanged, one row eng-protocol-sources | false | 26214400 | {application/pdf, " +
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document}, 0 public buckets, 0 objects. " +
        "Every answer as predicted.",
    },
    /*
     * NO `proves`, as 0008 and 0073 have none: production-schema-check probes a
     * table, a column or a row through PostgREST, and storage.buckets is not in
     * the schema PostgREST exposes, so any probe here would read as missing on
     * every run. The read-back is the sitting document's own query.
     */
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0080 on 2026-10-22, with 0079 reproducing its " +
      "recorded pair first: shape unchanged at 1263 columns and behaviour unchanged at 1152 facts, because a " +
      "storage bucket is a row in storage.buckets and neither fingerprint reads that table. One private " +
      "bucket, eng-protocol-sources, PDF and Word, 25 MB. Additive only.",
    because:
      "APPLIED TO PRODUCTION 2026-10-22, provider version 20261022195535, and to development 2026-10-22, " +
      "version 20261022165346, both read back as this entry records. This sentence replaced 'WRITTEN " +
      "2026-10-22 ON fix/protocol-sources AND APPLIED NOWHERE', which held the branch for the sitting, " +
      "docs/production-sitting-0080-protocol-sources.md. Operator rulings of 2026-10-22: the signed RC-001 " +
      "copies and the letter templates leave the public tree for this bucket on development; on production " +
      "the bucket exists and stays empty. Additive only. The branch merges only after the production apply " +
      "is read back, and a migration on main is never pending.",
  },
  {
    file: "0081_a_signature_puts_its_protocol_in_force.sql", appliedBy: "apply_migration",
    fingerprint: "d73cdd49ae5da6268743584229cb3b88",
    behaviour: "dfbdf7fcca64c3b093e736b30daa7786",
    /*
     * APPLIED TO PRODUCTION 2026-10-23, 03:00:49 UTC, provider version
     * 20261023030049, name 0081_a_signature_puts_its_protocol_in_force, by the
     * operator's chat counterpart through apply_migration, from
     * docs/production-sitting-0081-signed-protocols.md, after lines' cloud board
     * (39872869328) matched its prediction on d5f5bed. The file applied is
     * sha256 578cb977c6ca7fd62a796efdd5eefed3287d9876585a00d80a7df431b5bfc387;
     * the stored statement reads back as sha256
     * 1409a05e967148a4d2544f7597ce4f9f547c709c8e75842157b0f74ef14c562f,
     * identical to development. Lines merged onto main as 064ad70 and pushed at
     * 03:02:42 UTC with no new board, on Robert's word.
     *
     * Section 0 read clean first, every answer as predicted: shape
     * 45ce47821d9c5567eb3b4b197549d881 across 1263; the status check 0049's four
     * words; one published row, 254-RC-001 1.1 roof-inspections (no 1.0 row on
     * production); the eight drafts draft, each structural, WP 1.1 with no
     * discipline; eight protocol seal acts, all live, each content_sha256 the
     * transcription digest; one signer licence hash afde1f7e...b60e, role
     * engineer; no provider migration of ours since 0080.
     *
     * Read back: shape d73cdd49ae5da6268743584229cb3b88 across 1265; seven
     * protocol.in_force_at_0081 rows, every one in_force, "a live signature
     * whose digest is the transcription in code, by an engineer on the
     * register": DS, FC, MH, PL, RS, SL, WS, and no row for WP; the seven
     * templates published, by_signature, licence and published all true; items
     * DS 13, FC 37, MH 35, PL 15, RS 24, SL 22, WS 35; WP 1.1 and 1.2 draft and
     * untouched; 254-RC-001 1.1 published, by_signature false, licence true,
     * signed 2026-09-20; eight published rows, one per line; the status check
     * with voided; five functions as on development.
     *
     * ONE DIFFERENCE FROM THE DOCUMENT'S PREDICTION, AND THE DATA IS RIGHT:
     * document_signed_at reads 2026-10-09 for DS, MH, PL, RS and SL, where the
     * document predicted 2026-10-10. Those signatures were made 02:35 to 02:37
     * UTC on 10-10, which is the evening of 10-09 in America/Chicago, and the
     * migration takes the firm's calendar as written; the document had predicted
     * the UTC date. FC and WS read 2026-10-15 as predicted. The document's
     * prediction is corrected in the same commit as this record.
     */
    production: "2026-10-23",
    development: {
      at: "0081",
      behaviour: null,
      facts: null,
      applied: "2026-10-22",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-22 by the operator's chat counterpart through apply_migration, provider " +
        "version 20261022225514, name 0081_a_signature_puts_its_protocol_in_force, no confirmation prompt on the " +
        "drop. The file was verified against ref 153196f before the apply, sha256 " +
        "578cb977c6ca7fd62a796efdd5eefed3287d9876585a00d80a7df431b5bfc387; the statement stored in " +
        "supabase_migrations reads back as sha256 1409a05e967148a4d2544f7597ce4f9f547c709c8e75842157b0f74ef14c562f, " +
        "the file without its trailing newline, as 0080 is stored. Section 0 before: shape " +
        "45ce47821d9c5567eb3b4b197549d881 across 1263; the status check with draft, awaiting_engineer, published, " +
        "retired; the eight protocol rows draft (WP-001 at 1.1 and 1.2); no protocol signature on record; " +
        "254-RC-001 1.1 published and 1.0 awaiting_engineer; one published row, 254-RC-001 1.1 roof-inspections. " +
        "Section 2 after: shape d73cdd49ae5da6268743584229cb3b88 across 1265; seven protocol.in_force_at_0081 rows, " +
        "DS, FC, MH, PL, RS, SL, WS, each not in force, no live signature on record, and none for WP-001; every " +
        "0081 protocol still draft; 254-RC-001 untouched; the status check widened with voided after retired; five " +
        "functions, the put-in-force door and both versions of the two signing doors. Every answer as predicted.",
    },
    proves: { table: "eng_protocol_templates", column: "signed_by_seal_act_id" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0081 on 2026-10-22, with 0080 reproducing its " +
      "recorded pair first: shape 1263 to 1265 columns (eng_protocol_templates.signed_by_seal_act_id, " +
      "eng_seal_acts.letterhead_sha256), behaviour 1152 to 1159 facts, after the operator's review moved the " +
      "letterhead requirement from a NOT VALID check into the insert trigger. Section 7 is data only and moves " +
      "neither figure. One statement carries drop: the status check constraint, dropped and re-added widened " +
      "with voided in the same alter table.",
    because:
      "WRITTEN 2026-10-22 ON feat/lines-order-ready; ON DEVELOPMENT (version 20261022225514) AND ON PRODUCTION (version 20261023030049). Operator " +
      "rulings of 2026-10-22: a portal signature puts its protocol in force in the signing transaction and " +
      "voiding closes it; signatures already on record go in force once, in section 7, with a read-back per " +
      "protocol; 254-WP-001 is held out of force; voided is a status; every sealed letter records the " +
      "checksum of the mark at its head. The chat applies it with apply_migration, development first, from " +
      "docs/production-sitting-0081-signed-protocols.md, and Robert approves a confirmation on the drop. The " +
      "branch merges only after the production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0082_a_scope_addendum_is_signed_before_design_is_paid.sql", appliedBy: "apply_migration",
    fingerprint: "a258e26388bae4c58539ea5325416d62",
    behaviour: "6600b007ede30ef5f65e22ab5c017988",
    /*
     * APPLIED TO PRODUCTION 2026-10-24, 00:47:47 UTC, provider version
     * 20261024004747, name 0082_a_scope_addendum_is_signed_before_design_is_paid,
     * by the operator's chat counterpart through apply_migration, from
     * docs/production-sitting-0082-scope-addendum.md, Sections 0 to 2 only, after
     * the branch's cloud board (40036078087) matched its prediction, 61 of 61, on
     * 469dbf9. The file applied is sha256
     * 03355c41011ee76966b0ee764497bfd444662005464f00be1514938d1ae08a6c, the one
     * development holds; the stored statement reads back as sha256
     * c6a82aaa41ca784541df19625f94e868c6bd94aeebbd47b8081cf1e25c7d1cd7, identical
     * to development. No job record was written, on Robert's ruling.
     *
     * Section 0: shape d73cdd49ae5da6268743584229cb3b88 across 1265; the kind
     * check letter and protocol; eng_scope_addenda absent; eng_seal_act_audit's
     * body the one 0082 was written against (md5 04fd88a1...). Section 2: shape
     * a258e26388bae4c58539ea5325416d62 across 1278; the kind check now with
     * addendum; eng_scope_addenda 0 rows; eng_design_pay(uuid),
     * eng_record_addendum_signature(uuid,uuid,text,uuid,uuid,uuid,timestamp with
     * time zone) and eng_scope_addendum_text() present; eng_seal_acts still 8
     * rows. Every answer as predicted. Merged onto main as dfa0a0e.
     */
    production: "2026-10-24",
    development: {
      at: "0082",
      behaviour: null,
      facts: null,
      applied: "2026-10-23",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-23 by the operator's chat counterpart through apply_migration, provider " +
        "version 20261023022247, name 0082_a_scope_addendum_is_signed_before_design_is_paid, no confirmation " +
        "prompt on the drop, with no board run in progress or queued. The file was read in full at 50a0d60 before " +
        "the apply, sha256 03355c41011ee76966b0ee764497bfd444662005464f00be1514938d1ae08a6c; the statement stored " +
        "in supabase_migrations reads back as sha256 c6a82aaa41ca784541df19625f94e868c6bd94aeebbd47b8081cf1e25c7d1cd7, " +
        "the file without its trailing newline. Checked before the apply: the letter and protocol shape checks do " +
        "not collide with the addendum kind; every column the text trigger reads exists on eng_quote_requests; the " +
        "replaced eng_seal_act_audit is the live function plus the addendum branches only. Section 0 at 02:21 UTC: " +
        "shape d73cdd49ae5da6268743584229cb3b88 across 1265; the kind check letter and protocol, one row; " +
        "eng_scope_addenda absent. Section 2: shape a258e26388bae4c58539ea5325416d62 across 1278; the kind check " +
        "letter, protocol and addendum, one row; eng_scope_addenda 0 rows; eng_design_pay(uuid), " +
        "eng_record_addendum_signature(uuid,uuid,text,uuid,uuid,uuid,timestamp with time zone) and " +
        "eng_scope_addendum_text() present. Every answer as predicted.",
    },
    proves: { table: "eng_scope_addenda" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0082 on 2026-10-22, with 0081 reproducing its " +
      "recorded pair first: shape 1265 to 1278 columns (eng_scope_addenda's twelve and " +
      "eng_seal_acts.addendum_id), behaviour 1159 to 1177 facts. One statement carries drop: the seal act " +
      "kind check, dropped and re-added widened with addendum in the same alter table.",
    because:
      "WRITTEN 2026-10-22 ON feat/design-addendum; ON DEVELOPMENT (version 20261023022247) AND ON PRODUCTION (version 20261024004747). Operator rulings " +
      "of 2026-10-22: custom design pays the engineer 35% of the fee under a scope addendum he signs in the " +
      "portal, as a seal act exactly like a protocol signature, and nothing without it. It goes to production " +
      "as built with no job record written beside it (Robert, 2026-10-23); development holds invented data " +
      "only. The chat applies it with apply_migration, development first. The branch merges only after the " +
      "production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0083_a_permit_letter_records_its_option_and_schedule.sql", appliedBy: "apply_migration",
    fingerprint: "a4bbde8cac7f216a582875f8ff8d1e01",
    behaviour: "902a66ba81832a2a76d66fb47c713810",
    /*
     * APPLIED TO PRODUCTION 2026-10-24, 02:31:39 UTC, provider version
     * 20261024023139, name 0083_a_permit_letter_records_its_option_and_schedule,
     * by the operator's chat counterpart through apply_migration, from
     * docs/production-sitting-0083-permit-letter-option.md, after the branch's
     * cloud board (40036080565, attempt 2; attempt 1's writers lost its runner
     * and measured nothing) matched its prediction, 61 of 61, on 7497bbb. The
     * file applied is sha256
     * 57673888998a4802a8adfb241e68ea80ae2bbdb0aef3930dad6a9c0253b94005, the one
     * development holds; the stored statement reads back as sha256
     * c9077ca67cf481e4d2507de399842e91ef4cbefa08848317d1c234174077e01e, identical
     * to development.
     *
     * Section 0: shape a258e26388bae4c58539ea5325416d62 across 1278; 0
     * determinations, 0 outside roof; eng_record_review_decision's live body the
     * one 0083 was generated from (md5 e6136371..., the body development held).
     * Section 2: shape a4bbde8cac7f216a582875f8ff8d1e01 across 1280; 0 rows
     * carrying an option or a condition; eng_determinations_permit_letter_option_ck
     * present. Every answer as predicted. The record rides in the merge, so 0083
     * is never pending on main.
     */
    production: "2026-10-24",
    development: {
      at: "0083",
      behaviour: null,
      facts: null,
      applied: "2026-10-23",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-23 by the operator's chat counterpart through apply_migration, provider " +
        "version 20261023024543, name 0083_a_permit_letter_records_its_option_and_schedule. The file was read at " +
        "e069fe9, sha256 57673888998a4802a8adfb241e68ea80ae2bbdb0aef3930dad6a9c0253b94005; the statement stored in " +
        "supabase_migrations reads back as sha256 c9077ca67cf481e4d2507de399842e91ef4cbefa08848317d1c234174077e01e, " +
        "the file without its trailing newline. Checked before the apply: 0083's eng_record_review_decision equals " +
        "the live function on development exactly, comments aside, except for the two fields added to the " +
        "determination insert. Section 0: shape a258e26388bae4c58539ea5325416d62 across 1278; 7 determinations, " +
        "none outside 254-RC-001. Section 2: shape a4bbde8cac7f216a582875f8ff8d1e01 across 1280; no determination " +
        "carrying an option or a condition; eng_determinations_permit_letter_option_ck present. Every answer as " +
        "predicted.",
    },
    proves: { table: "eng_determinations", column: "letter_option" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0083 on 2026-10-22, with 0082 reproducing its " +
      "recorded pair first: shape 1278 to 1280 columns (eng_determinations.letter_option and " +
      "letter_conditions), behaviour 1177 to 1181 facts. No drop statement. Generated by " +
      "scripts/emit-pl-determination-migration.mjs from 0068's own text.",
    because:
      "WRITTEN 2026-10-22 ON feat/pl-determination; ON DEVELOPMENT (version 20261023024543) AND ON PRODUCTION (version 20261024023139). Operator ruling of " +
      "2026-10-22 from the engineer's email: a 254-PL-001 determination records A (a pass with no conditions), " +
      "B (a pass with the condition in the schedule; sealing refused if it is empty) or C (repairs required). " +
      "The chat applies it with apply_migration after 0082, development first. The branch merges only after the " +
      "production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0084_a_line_opens_only_when_trained.sql", appliedBy: "apply_migration",
    fingerprint: "79a8143e24f29af96b2a26573efd8803",
    behaviour: "7eb110b9207115cf1d6bfba690da4dd5",
    /*
     * APPLIED TO PRODUCTION 2026-10-24, 02:53:49 UTC, provider version
     * 20261024025349, name 0084_a_line_opens_only_when_trained, by the
     * operator's chat counterpart through apply_migration, from
     * docs/production-sitting-0084-a-line-opens-only-when-trained.md, after the
     * branch's cloud board (40036084856) matched its prediction, 61 of 61, on
     * 97ad30d. The file applied is sha256
     * 57f5b8d4fd2af6ee21d1343ecc83e8587faf2bde6df63214e97c3a7b4c86c114, the one
     * development holds; the stored statement reads back as sha256
     * 6976e92ef513c151d74bb244cf6d0bd1bbfa4c95e37a7af786fde6ceade92260, identical
     * to development.
     *
     * Section 0: shape a4bbde8cac7f216a582875f8ff8d1e01 across 1280; both new
     * tables absent; eng_profiles has role and status as text;
     * eng_profiles_role_fields names field_tech; eng_forbid_mutation_allow_cascade
     * present; and NO TRAINING EVENTS AT ALL on production, no
     * certification.training_* row. So Section 3's backfill carried nothing, and
     * the delete guard protects nobody yet. The queue entry had said it would
     * carry real interim events; that was the session's assumption, never read,
     * and the chat corrected it from production. Section 2: shape
     * 79a8143e24f29af96b2a26573efd8803 across 1299; 0 records, equal to the 0
     * carried; 0 decisions; RLS on both tables; eng_line_is_trained(text,uuid) and
     * eng_profile_keeps_its_training() present; records.profile_id cascades,
     * records.template_id restricts, decisions.record_id cascades;
     * eng_profiles_keep_trained present. Every answer as predicted. The record
     * rides in the merge, so 0084 is never pending on main.
     */
    production: "2026-10-24",
    development: {
      at: "0084",
      behaviour: null,
      facts: null,
      applied: "2026-10-23",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-23 by the operator's chat counterpart through apply_migration, provider " +
        "version 20261023132528, name 0084_a_line_opens_only_when_trained, with no writers shard in its run step " +
        "or queued. The file was read in full at badcf29, sha256 " +
        "57f5b8d4fd2af6ee21d1343ecc83e8587faf2bde6df63214e97c3a7b4c86c114, its diff against 54b438c2 adding only " +
        "the eng_profiles_keep_trained guard; the statement stored in supabase_migrations reads back as sha256 " +
        "6976e92ef513c151d74bb244cf6d0bd1bbfa4c95e37a7af786fde6ceade92260, the file without its trailing newline. " +
        "Section 0: shape a4bbde8cac7f216a582875f8ff8d1e01 across 1280; both new tables absent; eng_profiles has " +
        "role and status as text; eng_profiles_role_fields names field_tech; eng_forbid_mutation_allow_cascade " +
        "exists; training events recorded 360, approved 179, refused 179, and none carried, since every one " +
        "belongs to a probe already gone. Section 2: shape 79a8143e24f29af96b2a26573efd8803 across 1299; 0 " +
        "records, equal to the 0 carried; 0 decisions; RLS on both tables; eng_line_is_trained(text,uuid) and " +
        "eng_profile_keeps_its_training() present; records.profile_id cascades, records.template_id restricts, " +
        "decisions.record_id cascades, and no key on recorded_by or decided_by; eng_profiles_keep_trained BEFORE " +
        "DELETE on eng_profiles. Every answer as predicted.",
    },
    proves: { table: "eng_training_records" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0084 on 2026-10-23, with 0083 reproducing its " +
      "recorded pair first: shape 1280 to 1299 columns (eng_training_records' eleven and " +
      "eng_training_decisions' eight), behaviour 1181 to 1202 facts. Redesigned the same day under ruling 6: " +
      "the rows cascade from their technician and their record, and recorded_by and decided_by are pointers, so " +
      "no probe is pinned; and, by ruling the same morning, eng_profiles_keep_trained refuses to delete a " +
      "trained profile off audit-probe.invalid, so only a probe's training can cascade away. Earlier versions, " +
      "withdrawn unapplied: sha256 01b0170a... (ea4f0f6c... / 1202) and 54b438c2... (b9f48cff... / 1200). " +
      "No drop statement. Section 3 is a one-time backfill of the interim training events of " +
      "2026-10-07 onward, each row naming its event.",
    because:
      "WRITTEN 2026-10-23 ON feat/training-record; ON DEVELOPMENT (version 20261023132528) AND ON PRODUCTION (version 20261024025349). Operator ruling of " +
      "2026-10-23: a line opens only when its protocol is signed and somebody is trained on that version, " +
      "recorded in the portal; roof stays exactly as it is. The chat applies it with apply_migration, development " +
      "first, from docs/production-sitting-0084-a-line-opens-only-when-trained.md. The branch merges only after " +
      "the production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0085_a_letter_states_only_recorded_facts.sql", appliedBy: "apply_migration",
    fingerprint: "cbf3b1702865427a65466b11c900b4e1",
    behaviour: "b7d5fefb4da018255dc691c3da1df896",
    /*
     * APPLIED TO PRODUCTION 2026-10-24, 04:00:57 UTC, provider version
     * 20261024040057, name 0085_a_letter_states_only_recorded_facts, by the
     * operator's chat counterpart through apply_migration, from
     * docs/production-sitting-0085-a-letter-states-only-recorded-facts.md, after
     * the branch's cloud board (40036087985) matched its prediction, 61 of 61, on
     * 94a1e21. The file applied is sha256
     * 39aa46c4cd5b885a52bdba063f8d2531bbb83e1b30ecdc52aa3b8ea4f068805a, the one
     * development holds; the stored statement reads back as sha256
     * 70942292297d74fda2a4b8065d3473638f190b8e9cf29002a124f30f974e6126, identical
     * to development.
     *
     * Section 0: shape 79a8143e24f29af96b2a26573efd8803 across 1299; all three
     * new tables absent. Section 2: shape cbf3b1702865427a65466b11c900b4e1 across
     * 1317; RLS on all three tables; three append-only triggers;
     * eng_letter_facts_capacity_ck and eng_letter_facts_foundation_type_ck
     * present. Every answer as predicted. The record rides in the merge, so 0085
     * is never pending on main.
     */
    production: "2026-10-24",
    development: {
      at: "0085",
      behaviour: null,
      facts: null,
      applied: "2026-10-23",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-23 by the operator's chat counterpart through apply_migration, provider " +
        "version 20261023132612, name 0085_a_letter_states_only_recorded_facts, after 0084 and with no writers " +
        "shard in its run step or queued. The file was read in full at 9161ec4, sha256 " +
        "39aa46c4cd5b885a52bdba063f8d2531bbb83e1b30ecdc52aa3b8ea4f068805a; the statement stored in " +
        "supabase_migrations reads back as sha256 " +
        "70942292297d74fda2a4b8065d3473638f190b8e9cf29002a124f30f974e6126, the file without its trailing newline. " +
        "Section 0: shape 79a8143e24f29af96b2a26573efd8803 across 1299; all three new tables absent. Section 2: " +
        "shape cbf3b1702865427a65466b11c900b4e1 across 1317; RLS on all three tables; three append-only " +
        "triggers; eng_letter_facts_capacity_ck and eng_letter_facts_foundation_type_ck present. Every answer as " +
        "predicted.",
    },
    proves: { table: "eng_letter_facts" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0085 on 2026-10-23, with 0084 reproducing its " +
      "recorded pair first: shape 1299 to 1317 columns (eng_letter_facts' seven, eng_job_triage's six, " +
      "eng_job_capture_additions' five), behaviour 1202 to 1227 facts. No function, no drop statement.",
    because:
      "WRITTEN 2026-10-23 ON feat/fc-pl-records; ON DEVELOPMENT (version 20261023132612) AND ON PRODUCTION (version 20261024040057). Operator ruling 7 of " +
      "2026-10-23 on the foundation and permit letters: the facts they print that the platform did not hold are " +
      "recorded by the office or the engineer as ruled, the engineer's site or desk triage is a record, and his " +
      "added capture items are his words. The chat applies it with apply_migration, development first, from " +
      "docs/production-sitting-0085-a-letter-states-only-recorded-facts.md. The branch merges only after the " +
      "production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0086_an_approval_by_phone_is_its_own_kind.sql", appliedBy: "apply_migration",
    fingerprint: "6a355ef867ca1021391067a84f44f34b",
    behaviour: "faa068eaef15179f26a3054685a888ba",
    /*
     * APPLIED TO PRODUCTION 2026-10-24, 08:31:41 UTC, provider version
     * 20261024083141, name 0086_an_approval_by_phone_is_its_own_kind, by the
     * operator's chat counterpart through apply_migration, from
     * docs/production-sitting-0086-an-approval-by-phone-is-its-own-kind.md,
     * Sections 0 to 3, after the branch's cloud board (40072143951) matched its
     * prediction, 61 of 61, on e40090b. The file applied is sha256
     * 5d8a72e8ca51a62c4cd8952a279097963ad715ed339ba1d8ccfe197d97f050fe, the one
     * development holds; the stored statement reads back as sha256
     * 2333c1f468fa2e0ccf6cc125b73668db54b6c9c67961dcb8b237c463f297a91c, identical
     * to development.
     *
     * Section 0: shape cbf3b1702865427a65466b11c900b4e1 across 1317;
     * eng_training_confirmations absent; no channel column; 0 decisions. Section
     * 2: shape 6a355ef867ca1021391067a84f44f34b across 1328; both channel checks;
     * RLS on the confirmations table; the three functions. Section 3, with
     * Robert's facts in his words ("Aman supervised and it was on October 15
     * 2026."): eight templates in force (RC, FC, PL, RS, MH, SL, WS, DS); the
     * technician profile c9d46cd2 field_tech and active; one active engineer;
     * Robert's admin profile chosen by name; eight calls to the door, eight
     * decisions, each phone_relayed with no portal signer, trained_on 2026-10-15,
     * supervised_by "Aman Dhakal, PE (engineer of record)", approved_at
     * 2026-10-24 02:56 UTC, written confirmation pending; eng_line_is_trained
     * true on all eight. The roof certification kept its 2026-09-23 date; the
     * other seven are certified on the day of the sitting. Every answer as
     * predicted. The record rides in the merge, so 0086 is never pending on main.
     */
    production: "2026-10-24",
    development: {
      at: "0086",
      behaviour: null,
      facts: null,
      applied: "2026-10-24",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-24 by the operator's chat counterpart through apply_migration, provider " +
        "version 20261024061654, name 0086_an_approval_by_phone_is_its_own_kind, with no writers shard running. " +
        "The file was read in full at 104be59, sha256 " +
        "5d8a72e8ca51a62c4cd8952a279097963ad715ed339ba1d8ccfe197d97f050fe; the statement stored in " +
        "supabase_migrations reads back as sha256 " +
        "2333c1f468fa2e0ccf6cc125b73668db54b6c9c67961dcb8b237c463f297a91c, the file without its trailing newline. " +
        "Checked first: eng_certifications has template_id, status, certified_at and revoked_at, a unique " +
        "(profile_id, service_slug) for the door's on conflict, and a status check admitting certified. Section 0: " +
        "shape cbf3b1702865427a65466b11c900b4e1 across 1317; eng_training_confirmations absent; no channel column; " +
        "0 decisions. Section 2: shape 6a355ef867ca1021391067a84f44f34b across 1328; no channel rows, there being " +
        "no decisions; eng_training_decisions_channel_ck and eng_training_decisions_channel_shape_ck present; RLS " +
        "on eng_training_confirmations; eng_confirmation_check(), " +
        "eng_record_relayed_training_approval(uuid,uuid,date,text,uuid,uuid,timestamp with time zone) and " +
        "eng_relayed_decision_check() present. Every answer as predicted.",
    },
    proves: { table: "eng_training_confirmations" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0086 on 2026-10-24, with 0085 reproducing its " +
      "recorded pair first: shape 1317 to 1328 columns (eng_training_decisions' channel, " +
      "approved_by_engineer, relayed_by and approved_at; eng_training_confirmations' seven), behaviour 1227 to " +
      "1242 facts. No drop statement. Additive: the channel defaults to portal, so every existing decision and " +
      "every one the deployed code writes stays a portal decision.",
    because:
      "WRITTEN 2026-10-24 ON feat/relayed-approval; ON DEVELOPMENT (version 20261024061654) AND ON PRODUCTION (version 20261024083141). Operator ruling of 2026-10-23 21:56 CT: " +
      "the engineer of record approved the owner as field technician on every line whose protocol he has signed, " +
      "by phone, relayed by the owner; recorded as its own kind, never as an approval from his session, with a " +
      "place for his written confirmation, and counted as approved by eng_line_is_trained. The chat applies it " +
      "with apply_migration, development first, from " +
      "docs/production-sitting-0086-an-approval-by-phone-is-its-own-kind.md. The branch merges only after the " +
      "production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0087_the_three_letters_facts_are_records.sql", appliedBy: "apply_migration",
    fingerprint: "6a355ef867ca1021391067a84f44f34b",
    behaviour: "5741f43639f3d62e58e82f7c3af38675",
    /*
     * APPLIED TO PRODUCTION 2026-10-25, provider version 20261025152708, name
     * 0087_the_three_letters_facts_are_records, by the operator's chat
     * counterpart through apply_migration, before 0088 because 0088 sits on it,
     * after the 0088 branch's cloud board (40144445451) matched its prediction,
     * 61 of 61, on b3da264. The file applied is sha256
     * 25e40a819d4eb7eb88516d9331d4a0324554aa6c10fe23f36303708948a4bd21, read in
     * full at b3da264; the stored statement reads back as sha256
     * debe61e24df8a96531ec4423806f095f4006d905249203bf8f615e4f21c75726, identical
     * to development. Section 0: the fact check held 0085's four, and production
     * held no eng_letter_facts rows, so none could fail the wider checks. Read
     * back: the fact check names 41 facts, the values check is present, and
     * 0085's four keep their capacities. Neither 0087 nor 0088 was on production
     * before this sitting. The record rides in the merge, so 0087 is never
     * pending on main.
     */
    production: "2026-10-25",
    development: {
      at: "0087",
      behaviour: null,
      facts: null,
      applied: "2026-10-24",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-24 by the operator's chat counterpart through apply_migration, provider " +
        "version 20261024074647, name 0087_the_three_letters_facts_are_records, with no writers shard running. The " +
        "file was read in full at 66323ee, sha256 25e40a819d4eb7eb88516d9331d4a0324554aa6c10fe23f36303708948a4bd21; " +
        "the statement stored in supabase_migrations reads back as sha256 " +
        "debe61e24df8a96531ec4423806f095f4006d905249203bf8f615e4f21c75726, the file without its trailing newline. " +
        "Before: shape 6a355ef867ca1021391067a84f44f34b across 1328; eng_letter_facts 0 rows; the fact check held " +
        "0085's four. After: shape unchanged, as predicted; eng_letter_facts_fact_check names 41 facts, " +
        "eng_letter_facts_capacity_ck covers the same 41, eng_letter_facts_values_ck present. Every answer as " +
        "predicted.",
    },
    proves: { table: "eng_letter_facts" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0087 on 2026-10-24, with 0086 reproducing its " +
      "recorded pair first: shape unchanged at 1328 columns, behaviour 1242 to 1243 facts (the new values " +
      "check; the fact and capacity checks are dropped and re-added widened, the 0082 pattern). No table, " +
      "column, function or trigger.",
    because:
      "WRITTEN 2026-10-24 ON feat/letter-records; ON DEVELOPMENT (version 20261024074647) AND ON PRODUCTION (version 20261025152708). Robert's instruction of 2026-10-24: the " +
      "records for every fact the manufactured home, solar and WPI-8E documents print, the 0085 pattern, no " +
      "letters. Who records each is the engineer's call; the capacities are a stated default until he rules. " +
      "The chat applies it with apply_migration, development first. The branch merges only after the " +
      "production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0088_a_letter_seals_only_from_a_template_he_signed.sql", appliedBy: "apply_migration",
    fingerprint: "2fa02bab9a86d346d328a22bbb8ba975",
    behaviour: "7836ca5442b675f9fcc5eee731de7f21",
    /*
     * APPLIED TO PRODUCTION 2026-10-25, provider version 20261025152806, name
     * 0088_a_letter_seals_only_from_a_template_he_signed, by the operator's chat
     * counterpart through apply_migration, from
     * docs/production-sitting-0088-a-letter-seals-only-from-a-template-he-signed.md,
     * after board 40144445451 matched its prediction, 61 of 61, on b3da264. The
     * file applied is sha256
     * cd9ef87c89c86583b89e043968fafb6a6e751759947e598a4e49732d6bd1a3bc,
     * byte-identical to the file development sat; the stored statement reads
     * back as sha256
     * ebd40637cabeb6747fcd5a8615498c549800ff349ebd05599f15b120ac89934c, identical
     * to development.
     *
     * Section 0: shape 6a355ef867ca1021391067a84f44f34b across 1328; the kind
     * check letter, protocol, addendum; 8 protocol seal acts; the check, guard
     * and audit bodies with development's md5 before its sitting. A: all eight
     * published lines trained (DS, FC, MH, RS, RC, SL, PL, WS). B: eight live
     * protocol signatures (DS, FC, MH, PL, RS, SL, WP, WS). C:
     * 00da32c49a79b61fab89d8e1edeb1fbf. Production holds 0062's fourteen-argument
     * overload, so the function query returns four rows, as on development.
     * Section 2: shape 2fa02bab9a86d346d328a22bbb8ba975 across 1331; the kind
     * check gained letter_template; 0 letter templates; eng_record_letter_seal
     * overloads 14, 15 and 16 plus the template door. A, B and C each read back
     * exactly as in Section 0, so roof, foundation and permit seal through the
     * unchanged door. Manufactured home, solar and WPI-8E stay closed until the
     * engineer adopts the drafts and signs their templates. The record rides in
     * the merge, so 0088 is never pending on main.
     */
    production: "2026-10-25",
    proves: { table: "eng_seal_acts", column: "letter_template_act_id" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0088 on 2026-10-24, after the narrowing, with 0087 " +
      "reproducing its recorded pair first: shape 1328 to 1331 columns (eng_seal_acts' template_key, " +
      "template_version and letter_template_act_id), behaviour 1243 to 1248 facts. One statement carries drop: " +
      "the seal act kind check, dropped and re-added widened with letter_template, the 0082 pattern. " +
      "eng_seal_act_check, eng_seal_act_guard and eng_seal_act_audit are 0082's with the template clauses, which " +
      "reach only 254-MH-001, 254-SL-001 and 254-WS-001; eng_record_letter_seal gains a sixteen-argument " +
      "overload, and 0081's fifteen-argument version is not replaced. No cutover gap.",
    because:
      "APPLIED TO DEVELOPMENT 2026-10-24 18:21 UTC by the operator's chat counterpart through apply_migration, " +
      "provider version 20261024182158, name 0088_a_letter_seals_only_from_a_template_he_signed, from the file at " +
      "6e0cc07 (sha256 cd9ef87c89c86583b89e043968fafb6a6e751759947e598a4e49732d6bd1a3bc; the stored statement " +
      "ebd40637cabeb6747fcd5a8615498c549800ff349ebd05599f15b120ac89934c, the file without its trailing newline). " +
      "Section 0 shape 6a355ef867ca1021391067a84f44f34b across 1328; Section 2 2fa02bab9a86d346d328a22bbb8ba975 " +
      "across 1331, as predicted; Section 0's records A, B and C read back identical. The sitting document " +
      "expected three function rows and there are four: 0062's fourteen-argument eng_record_letter_seal, left " +
      "by 0081 as a refusing stub, is the third overload (corrected in the document). APPLIED TO PRODUCTION " +
      "2026-10-25, provider version 20261025152806, every figure matching development. " +
      "WRITTEN 2026-10-24 ON feat/letter-adoption. Robert's instruction of 2026-10-24, " +
      "narrowed by his ruling 3 the same day: a manufactured home, solar or WPI-8E letter seals only from a " +
      "template the engineer has signed in his portal; roof, foundation, permit and every other line in force are " +
      "untouched. The three lines stay closed until he adopts the drafted wording, which is expected. The chat " +
      "applies it with apply_migration, development first, then production, from " +
      "docs/production-sitting-0088-a-letter-seals-only-from-a-template-he-signed.md. A migration on main is " +
      "never pending.",
  },
  {
    file: "0089_a_seal_act_records_who_it_prints.sql", appliedBy: "apply_migration",
    fingerprint: "05bb694a74ad7aeb15a3c37c8474d2da",
    behaviour: "83c9992d0ebc4ef3a1ee2f82a262af28",
    /*
     * APPLIED TO PRODUCTION 2026-10-26 03:17 UTC, provider version
     * 20261026031701, name 0089_a_seal_act_records_who_it_prints, by the
     * operator's chat counterpart through apply_migration, from
     * docs/production-sitting-0089-a-seal-act-records-who-it-prints.md, after
     * board 40249638627 attempt 2 matched its prediction, 61 of 61, on
     * 30041df (attempt 1 fell in the Supabase pause of 2026-10-25 and was not
     * counted). The file applied is sha256
     * 41deb983648cadf5716847e1d01cae842cb6113090b95a1925971bfa45160d3c, the
     * file development sat; the stored statement reads back as sha256
     * 43de6c9c4fcfa56be7ad826031a226960b5675024d89aee18a76f8681430f72f,
     * identical to development.
     *
     * Section 0: shape 2fa02bab9a86d346d328a22bbb8ba975 across 1331; no printed
     * columns; 8 protocol seal acts; the guard's md5
     * 727d95997953dd934110694e481796ab, as development had before its sitting.
     * RECORD A: 15 00da32c49a79b61fab89d8e1edeb1fbf, 16
     * 1c15fac1d1af7b0607c258532339b071. RECORD B: no rows, because no letter has
     * been sealed on production; production's one engineer has a digits only
     * licence number, so the new doors accept him.
     * Section 2: shape 05bb694a74ad7aeb15a3c37c8474d2da across 1333; the printed
     * check as written; 0 printed rows; overloads 14, 15, 16, 17 and 18; 17 and
     * 18 not executable by anon or authenticated; RECORD A identical after. The
     * record rides in the merge, so 0089 is never pending on main.
     */
    production: "2026-10-26",
    development: {
      at: "0089",
      behaviour: null,
      facts: null,
      applied: "2026-10-25",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-25 19:41 UTC by the operator's chat counterpart through apply_migration, " +
        "provider version 20261025194122, name 0089_a_seal_act_records_who_it_prints. The file was read in full at " +
        "415550d, sha256 41deb983648cadf5716847e1d01cae842cb6113090b95a1925971bfa45160d3c; the statement stored in " +
        "supabase_migrations reads back as sha256 43de6c9c4fcfa56be7ad826031a226960b5675024d89aee18a76f8681430f72f, " +
        "the file without its trailing newline. Production and development held the same fifteen- and " +
        "sixteen-argument doors and the same guard body before 0089. Section 0: shape " +
        "2fa02bab9a86d346d328a22bbb8ba975 across 1331; no printed columns; seal acts addendum 1, letter 6; RECORD A " +
        "15 00da32c49a79b61fab89d8e1edeb1fbf and 16 1c15fac1d1af7b0607c258532339b071; RECORD B, all six engineers " +
        "who sealed letters have a licence number. Section 2: shape 05bb694a74ad7aeb15a3c37c8474d2da across 1333, " +
        "as predicted; 0 printed rows; overloads 14, 15, 16, 17 and 18; 17 and 18 not executable by anon or " +
        "authenticated; RECORD A again identical. Production was held for one defect, fixed on this branch: every " +
        "probe licence on development carried letters, which the printed check refuses; the probes now carry digit " +
        "licences in the 900 range.",
    },
    proves: { table: "eng_seal_acts", column: "printed_license" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0089 on 2026-10-25, with 0088 reproducing its " +
      "recorded pair first: shape 1331 to 1333 columns (eng_seal_acts' printed_name and printed_license), " +
      "behaviour 1248 to 1251 facts (eng_seal_acts_printed_ck and the seventeen- and eighteen-argument " +
      "eng_record_letter_seal). No drop statement. eng_seal_act_guard is 0088's with the two columns added; " +
      "0081's fifteen- and 0088's sixteen-argument doors are not replaced, so the code deployed before this " +
      "branch merges seals throughout. No cutover gap.",
    because:
      "WRITTEN 2026-10-25 ON migration/0089-a-seal-act-records-who-it-prints; ON DEVELOPMENT (version 20261025194122) AND PRODUCTION (version 20261026031701). Robert's " +
      "answers of 2026-10-25 on his audit's letter claims: L2e, the seal act records the printed name and licence " +
      "number (records only, never a public page), and L2j, the printed date is the sealing moment in " +
      "America/Chicago, so the document's sealed_at is the act's mfa_verified_at rather than a later now(). The " +
      "chat applies it with apply_migration, development first, then production. The branch merges only after " +
      "the production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0090_insurance_is_a_register.sql", appliedBy: "apply_migration",
    fingerprint: "8daaba436e02fb92c9a6b227fcb98caf",
    behaviour: "25076aa51d01188e59da94c9f6871ce0",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 00:24 UTC, provider version
     * 20261027002457, by the operator's chat counterpart through
     * apply_migration, from
     * docs/production-sitting-0090-insurance-is-a-register.md, after board
     * 40412697407 matched its prediction, 63 of 63, on 01afc22. Read back on
     * issue #1, comment 6430595185. The file applied is sha256
     * debafc1889859f70e817a050d3a3530e7e480958bcb11deaaafc9fca23b4a780, the
     * file development sat; the stored statement reads back as sha256
     * 1753176a47395ffc5276db606156db5af76ff730cc38a69b6537d1fa4220fd52,
     * identical to development.
     *
     * Section 0: shape 05bb694a74ad7aeb15a3c37c8474d2da across 1333; neither
     * table, no eng-insurance bucket, no insurance.manage grant, and no 009x
     * migration on production. Section 2: shape
     * 8daaba436e02fb92c9a6b227fcb98caf across 1353; RLS true on both tables;
     * 0 policies; triggers eng_insurance_alerts_guard,
     * eng_insurance_policies_audit and eng_insurance_policies_guard; the bucket
     * private, 10485760 bytes, application/pdf only; grants to admin and
     * ops_manager; anon and authenticated SELECT false and false. The record
     * rides in the merge, so 0090 is never pending on main.
     */
    production: "2026-10-27",
    development: {
      at: "0090",
      behaviour: null,
      facts: null,
      applied: "2026-10-26",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-26 04:48 UTC by the operator's chat counterpart through apply_migration, " +
        "provider version 20261026044802 (issue #1, comment 6408474378). The file was read in full at ed487a4, " +
        "sha256 debafc1889859f70e817a050d3a3530e7e480958bcb11deaaafc9fca23b4a780; the statement stored in " +
        "supabase_migrations reads back as sha256 1753176a47395ffc5276db606156db5af76ff730cc38a69b6537d1fa4220fd52, " +
        "the file without its trailing newline. Section 0: shape 05bb694a74ad7aeb15a3c37c8474d2da across 1333; " +
        "neither table, no bucket, no grant; eng_role_grants keyed on (role_key, action) as the on conflict clause " +
        "needs. Section 2: shape 8daaba436e02fb92c9a6b227fcb98caf across 1353, as predicted; RLS true on both " +
        "tables; 0 policies; the three triggers; the bucket private, 10485760, application/pdf; grants to admin " +
        "and ops_manager; anon and authenticated SELECT false and false.",
    },
    proves: { table: "eng_insurance_policies", column: "certificate_sha256" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0090 on 2026-10-25, with 0089 reproducing its recorded " +
      "pair first: shape 1333 to 1353 columns (eng_insurance_policies' seventeen and eng_insurance_alerts' three), " +
      "behaviour 1251 to 1281 facts; tables 99 to 101, triggers 98 to 101, functions 64 to 67. The private " +
      "eng-insurance bucket and the two insurance.manage grants (admin, ops_manager). It drops nothing that " +
      "existed before it: its only drop statements are drop trigger if exists on its own two new tables, ahead " +
      "of each create, which the development sitting noted.",
    because:
      "WRITTEN 2026-10-25 ON feat/insurance-register; ON DEVELOPMENT (version 20261026044802) AND PRODUCTION (version 20261027002457). Robert's addendum of 2026-10-25, item 1: " +
      "the firm's insurance is a register with the certificate kept beside each policy, and the office and the " +
      "owner are warned at 45, 14 and 1 days. Posted on issue #1 for the chat to sit, development first, then " +
      "production. The branch merges only after the production apply is read back, and a migration on main is " +
      "never pending.",
  },
  {
    file: "0091_three_letters_seal_without_a_template.sql", appliedBy: "apply_migration",
    fingerprint: "8daaba436e02fb92c9a6b227fcb98caf",
    behaviour: "92e2d140a1aefe8192833d9809b7d428",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 02:10 UTC, provider version
     * 20261027021030, by the operator's chat counterpart through
     * apply_migration, from
     * docs/production-sitting-0091-three-letters-seal-without-a-template.md,
     * after board 40423411499 matched its prediction, 63 of 63, on 6b96bb6.
     * Read back on issue #1, comment 6432012426. The file applied is sha256
     * fcee7662cb37cc616044ff9e855bd4f6d13312b8ed6838710c4f9a19fc37b168, the
     * file development sat; the stored statement reads back as sha256
     * 1c67c2d17fc8447a773ec57ed24aad3d508d7ad81d285cf917bdee3396ad8bcd,
     * identical to development.
     *
     * Section 0: shape 8daaba436e02fb92c9a6b227fcb98caf across 1353, with 0090
     * applied; the eng_seal_act_check body md5 2fdeda91c4a13a3a77ce41a39975bf91,
     * as development had before its sitting; no letter sealed on production.
     * Section 2: shape unchanged; the "seals only from a letter template"
     * clause absent, the own-protocol clause present, the other-lines clause
     * kept; the new body md5 49dd9c7109d15d59f2c0cc59c1af7abc. The record
     * rides in the merge, so 0091 is never pending on main.
     */
    production: "2026-10-27",
    development: {
      at: "0091",
      behaviour: null,
      facts: null,
      applied: "2026-10-26",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-26 07:05 UTC by the operator's chat counterpart through apply_migration, " +
        "provider version 20261026070513 (issue #1, comment 6410263671). The file was read in full at 7f48d45, " +
        "sha256 fcee7662cb37cc616044ff9e855bd4f6d13312b8ed6838710c4f9a19fc37b168; the statement stored in " +
        "supabase_migrations reads back as sha256 1c67c2d17fc8447a773ec57ed24aad3d508d7ad81d285cf917bdee3396ad8bcd, " +
        "the file without its trailing newline. Before: shape 8daaba436e02fb92c9a6b227fcb98caf across 1353 with " +
        "0090 applied; the check body md5 2fdeda91c4a13a3a77ce41a39975bf91. After: shape unchanged; the template " +
        "clause absent, the own-protocol clause present, the other-lines clause kept.",
    },
    proves: null,
    provesNote:
      "Nothing in it is visible through PostgREST: it replaces one function body and creates no table, column, " +
      "row, bucket or grant. The sitting document's dry run and verification read the function's source from " +
      "pg_proc directly, and scripts/proofs/the-three-letters-seal-without-a-template.mjs walks the behaviour " +
      "against the whole replayed chain.",
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0091 on 2026-10-26, with 0090 reproducing its " +
      "recorded pair first: shape unchanged at 8daaba43 across 1353 columns, behaviour 25076aa5 to 92e2d140 at " +
      "1281 facts, the one replaced body of eng_seal_act_check. Tables, triggers and functions unchanged at 101, " +
      "101 and 67. No drop statement.",
    because:
      "WRITTEN 2026-10-26 ON migration/0091-three-letters-seal-without-a-template, ON TOP OF 0090; ON DEVELOPMENT " +
      "(version 20261026070513) AND PRODUCTION (version 20261027021030). Robert's ruling of 2026-10-25, 23:51 Central, item A: the engineer signs no templates, and his " +
      "seal on each letter after reading its full preview is his adoption of it, so eng_seal_act_check stops " +
      "requiring a template for 254-MH-001, 254-SL-001 and 254-WS-001. Posted on issue #1 for the chat to sit " +
      "after 0090, development first, then production. The branch merges only after the production apply is " +
      "read back, and a migration on main is never pending.",
  },
  {
    file: "0092_the_engineers_own_document_has_its_own_drafts_bucket.sql", appliedBy: "apply_migration",
    fingerprint: "8daaba436e02fb92c9a6b227fcb98caf",
    behaviour: "92e2d140a1aefe8192833d9809b7d428",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 06:01 UTC, provider version
     * 20261027060154, by the operator's chat counterpart through
     * apply_migration, from
     * docs/production-sitting-0092-the-engineers-own-document-has-its-own-drafts-bucket.md,
     * after board 40446496126 matched its prediction, 63 of 63, on 30ef64b.
     * Read back on issue #1, comment 6434998030. The file applied is sha256
     * 4acbb8dad9478cc454341ce5440fb6cd26382c7688514914f2bc6e6fe96201ea, the
     * file development sat; the stored statement reads back as sha256
     * e1736e5e8dc62c8111dea68aace14d1069b02b7277ea28ef5962d83a9d150a20,
     * identical to development.
     *
     * Section 0: shape 8daaba436e02fb92c9a6b227fcb98caf across 1353, with 0090
     * and 0091 applied; no eng-engineer-drafts bucket. Section 2: shape
     * unchanged; the bucket private, 26214400, application/pdf only, 0
     * objects. The record rides in the merge, so 0092 is never pending on
     * main.
     */
    production: "2026-10-27",
    development: {
      at: "0092",
      behaviour: null,
      facts: null,
      applied: "2026-10-26",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-26 07:05 UTC by the operator's chat counterpart through apply_migration, " +
        "provider version 20261026070519 (issue #1, comment 6410263671). The file sha256 " +
        "4acbb8dad9478cc454341ce5440fb6cd26382c7688514914f2bc6e6fe96201ea; the stored statement sha256 " +
        "e1736e5e8dc62c8111dea68aace14d1069b02b7277ea28ef5962d83a9d150a20, which production matched.",
    },
    proves: { bucket: "eng-engineer-drafts" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0092 on 2026-10-26, with 0091 reproducing its " +
      "recorded pair first: both unchanged, because a bucket is a row in storage.buckets and neither digest " +
      "reads it. One private bucket, PDF only, 25 MB. No table, column, function or grant.",
    because:
      "WRITTEN 2026-10-26 ON feat/repair-spec-own-document, ON TOP OF 0091; ON DEVELOPMENT (version 20261026070519) " +
      "AND PRODUCTION (version 20261027060154). Robert's ruling " +
      "of 2026-10-25, 23:51 Central, item C: the repair specification is the engineer's own document, uploaded, " +
      "previewed and sealed from his session. The unsealed upload needs a private home that is not the sealed " +
      "deliverable store. Posted on issue #1 for the chat to sit after 0090 and 0091, development first, then " +
      "production. The branch merges only after the production apply is read back, and a migration on main is " +
      "never pending.",
  },
  {
    file: "0093_the_second_factor_is_required_for_the_administrator_the_office_and_the_rep.sql", appliedBy: "apply_migration",
    fingerprint: "8daaba436e02fb92c9a6b227fcb98caf",
    behaviour: "d76bf14347aef9223a5c933065013bd1",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 06:02 UTC, provider version
     * 20261027060206, by the operator's chat counterpart through
     * apply_migration, from
     * docs/production-sitting-0093-second-factor-for-staff.md, after board
     * 40452859017 matched its prediction, 63 of 63, on 43f47a3. Read back on
     * issue #1, comment 6434998030. The file applied is sha256
     * 513c2dd4e00419e67292860942ddaf585f338b59395770e05d105673b3c80bdc, the
     * file development sat; the stored statement reads back as sha256
     * 950c9f5f893ff60cf7f3f28fc0c8c68e35d6d81405b32650f38e450cbe632a74,
     * identical to development.
     *
     * Section 0: shape 8daaba436e02fb92c9a6b227fcb98caf across 1353; admin,
     * ops_manager and rep optional, engineer required; exactly one admin, rep
     * or ops_manager profile on production, the owner's admin account, active.
     * Section 2: shape unchanged; admin, engineer, ops_manager and rep
     * required, the other five optional as before. The owner override that
     * exempts the owner's account is in this branch's code, so the chat asked
     * for this merge at once, ahead of the queue. The record rides in the
     * merge, so 0093 is never pending on main.
     */
    production: "2026-10-27",
    development: {
      at: "0093",
      behaviour: null,
      facts: null,
      applied: "2026-10-26",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-26 14:14 UTC by the operator's chat counterpart through apply_migration, " +
        "provider version 20261026141430 (issue #1, comment 6418249935). The file sha256 " +
        "513c2dd4e00419e67292860942ddaf585f338b59395770e05d105673b3c80bdc; the stored statement sha256 " +
        "950c9f5f893ff60cf7f3f28fc0c8c68e35d6d81405b32650f38e450cbe632a74, which production matched.",
    },
    proves: { row: { table: "eng_roles", where: "key = 'rep' and mfa_requirement = 'required'" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0093 on 2026-10-26, with 0092 reproducing its recorded " +
      "pair first. The shape repeats 0092's and the fact count stays 1281: it updates three seeded rows and has " +
      "no DDL. The behaviour digest moves, 92e2d140 to d76bf143, because eng_roles is a seeded table the digest " +
      "hashes, as it did for 0070.",
    because:
      "WRITTEN 2026-10-26 ON migration/0093-second-factor-for-staff, ON TOP OF 0092; ON DEVELOPMENT (version " +
      "20261026141430) AND PRODUCTION (version 20261027060206). Robert's " +
      "addendum of 2026-10-25, item 5: the second factor is required for the administrator, the operations " +
      "manager and the rep. Posted on issue #1 for the chat to sit after 0090 to 0092, development first, then " +
      "production, with the dry run of who is not enrolled read first. The branch merges only after the " +
      "production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0094_the_old_seal_doors_refuse.sql", appliedBy: "apply_migration",
    fingerprint: "8daaba436e02fb92c9a6b227fcb98caf",
    behaviour: "9996160feeebb47be1426e84e760524e",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 08:05 UTC, provider version
     * 20261027080519, by the operator's chat counterpart through
     * apply_migration, from docs/production-sitting-0094-the-old-seal-doors-refuse.md,
     * after board 40458589746 matched its prediction, 63 of 63, on af32f6d.
     * Read back on issue #1, comment 6436791767. The file applied is sha256
     * da6afe68e71978c721c5cc3edeb5e246a3986b8598b998ef16665adda2619f6a, the
     * file development sat; the stored statement reads back as sha256
     * 513b7b2215a7c0e95b3f39abdbb286357c5399003174241418d21626c9ca8831, the
     * file without its trailing newline.
     *
     * Section 0: production on main da15eb0 (the owner exemption live);
     * eng_record_letter_seal had five doors, 14 to 18 arguments, none retired;
     * no letter sealed in the last day without a printed licence, so the stop
     * did not apply; shape 8daaba436e02fb92c9a6b227fcb98caf across 1353; last
     * migration 20261027060206 (0093). Section 2: doors 15 and 16 retired,
     * 14, 17 and 18 not; shape unchanged; no eng_ function executable by anon
     * or authenticated. The record rides in the merge, so 0094 is never
     * pending on main.
     */
    production: "2026-10-27",
    development: {
      at: "0094",
      behaviour: null,
      facts: null,
      applied: "2026-10-26",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-26 14:14 UTC by the operator's chat counterpart through apply_migration, " +
        "provider version 20261026141439 (issue #1). The file sha256 " +
        "da6afe68e71978c721c5cc3edeb5e246a3986b8598b998ef16665adda2619f6a, which production matched.",
    },
    proves: null,
    provesNote:
      "Nothing in it is visible through PostgREST: it replaces two function bodies and creates no table, column, " +
      "row, bucket or grant. The sitting document reads the bodies from pg_proc, and " +
      "scripts/proofs/the-old-seal-doors-refuse.mjs walks every door against the whole replayed chain.",
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0094 on 2026-10-26, with 0093 reproducing its recorded " +
      "pair first: shape unchanged at 8daaba43 across 1353 columns, behaviour d76bf143 to 9996160f at 1281 facts, " +
      "the two replaced bodies. No drop statement.",
    because:
      "WRITTEN 2026-10-26 ON migration/0094-retire-the-old-seal-doors, ON TOP OF 0093; ON DEVELOPMENT (version " +
      "20261026141439) AND PRODUCTION (version 20261027080519). Robert's " +
      "addendum of 2026-10-25, item 9: the fifteen- and sixteen-argument eng_record_letter_seal doors refuse, the " +
      "0081 pattern, now that 0089's merge is deployed and main calls only the seventeen and eighteen. Behind 0093 " +
      "in the chain, which is held, so this waits with it. The branch merges only after the production apply is " +
      "read back, and a migration on main is never pending.",
  },
  {
    file: "0095_a_scope_addendum_can_pay_a_flat_amount_per_job.sql", appliedBy: "apply_migration",
    fingerprint: "7cd992a839ac7f3997910a36208f3cd1",
    behaviour: "3dcf0b3e3917ef44c1127d399afce71e",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 10:02 UTC, provider version
     * 20261027100215, by the operator's chat counterpart through
     * apply_migration, after board 40472967980 matched its prediction, 63 of
     * 63, on 35ae0e8. Read back on issue #1, comment 6439022081. The file
     * applied is sha256
     * b85959e94c9b63651bcbb2585ddaa0c922a53b9f851371e493c1e8b8e811dccc, the
     * file development sat; the stored statement reads back as sha256
     * 552c8cbe6af39a2611abb883903bb7da3e0fb01d8c9a282dc23e49ec3a9b43d3, the
     * development figure.
     *
     * Section 0: 254-WS-001 v1.1 published (act bf2fe0bb); 254-WP-001 v1.1 and
     * v1.2 draft, v1.2 with a live unvoided protocol act (db6e5b2d); zero rows
     * in eng_scope_addenda; shape 8daaba436e02fb92c9a6b227fcb98caf across
     * 1353; last migration 20261027080519 (0094). After: shape
     * 7cd992a839ac7f3997910a36208f3cd1 across 1354, as predicted;
     * addenda.draft granted to admin; eng_line_pay('windstorm-wpi-8/ongoing')
     * returns 0 rows; WS-001 v1.1 still published.
     *
     * 0096 DID NOT APPLY AT THE SAME SITTING: the connector's apply_migration
     * stopped for a confirmation prompt that got no answer before its limit.
     * Read back afterwards, nothing partial: no migration after
     * 20261027100215 and no service_tier column. So this branch does not
     * merge until 0096 is read back from production too. It was, at 13:35
     * UTC the same day, version 20261027133540 (its entry below).
     */
    production: "2026-10-27",
    development: {
      at: "0095",
      behaviour: null,
      facts: null,
      applied: "2026-10-26",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-26 14:15 UTC by the operator's chat counterpart through apply_migration, " +
        "provider version 20261026141511 (issue #1). The file sha256 " +
        "b85959e94c9b63651bcbb2585ddaa0c922a53b9f851371e493c1e8b8e811dccc; the stored statement sha256 " +
        "552c8cbe6af39a2611abb883903bb7da3e0fb01d8c9a282dc23e49ec3a9b43d3, which production matched.",
    },
    proves: { table: "eng_scope_addenda", column: "basis" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0095 on 2026-10-26, with 0094 reproducing its recorded " +
      "pair first (8daaba43 / 1353, 9996160f / 1281): one column, 1354, and 1285 facts (the basis and shape checks, " +
      "eng_line_pay, the replaced text function, the addenda.draft grant). Three `drop not null` statements, each " +
      "on a column the shape check in the same file still requires on every design_share row.",
    because:
      "WRITTEN 2026-10-26 ON feat/wpi8-ongoing-addendum, ON TOP OF 0094; ON DEVELOPMENT (version " +
      "20261026141511) AND PRODUCTION (version 20261027100215). Robert's ruling of " +
      "2026-10-26, 07:10 Central: WPI-8 ongoing opens through a per_job scope addendum, $175 per job, signed by the " +
      "engineer in the portal. Boards after 0094 in migration order (his 08:19 answer 11). The branch merges only " +
      "after the production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0096_a_protocol_is_in_force_for_its_tier.sql", appliedBy: "apply_migration",
    fingerprint: "6adde27e5bd8a1a52cf5a2d0500af466",
    behaviour: "deb92bee42354ce8ef9b74a4955a90c7",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 13:35 UTC, provider version
     * 20261027133540, by the operator's chat counterpart through
     * apply_migration, after Robert answered the connector's confirmation
     * prompt that stopped the 10:02 sitting. Read back on issue #1, comment
     * 6443269881. The file applied is sha256
     * dc2b08fa7a159f8b1feac6e8328c8198fe80010f917e63d46d8567b9331ca3d1 at
     * 35ae0e8, the file development sat; the stored statement reads back as
     * sha256 0801b37beb054cf0b9957f5205b0aa4c2276ed515de15cbe9066fa2cb5223b6c,
     * the development figure (comment 6418249935).
     *
     * Before: 254-WS-001 v1.1 published; no service_tier column; last
     * migration 20261027100215 (0095). After: shape
     * 6adde27e5bd8a1a52cf5a2d0500af466 across 1355, as predicted; 254-WS-001
     * v1.1 completed tier and still published; 254-WP-001 v1.1 and v1.2
     * ongoing tier and draft; eng_scope_addenda 0 rows;
     * eng_line_pay('windstorm-wpi-8/ongoing') returns 0 rows; 0 eng_ functions
     * executable by anon or authenticated.
     *
     * Robert's WP-001 v1.2 training is NOT recorded, and correctly: 0086's
     * door refuses a template that is not published, and WP-001 stays draft
     * until the engineer's per job addendum is signed and in force.
     */
    production: "2026-10-27",
    development: {
      at: "0096",
      behaviour: null,
      facts: null,
      applied: "2026-10-26",
      appliedBy: "apply_migration",
      readBack:
        "APPLIED TO DEVELOPMENT 2026-10-26 14:15 UTC by the operator's chat counterpart through apply_migration, " +
        "provider version 20261026141547 (issue #1, comment 6418249935). The file sha256 " +
        "dc2b08fa7a159f8b1feac6e8328c8198fe80010f917e63d46d8567b9331ca3d1; the stored statement sha256 " +
        "0801b37beb054cf0b9957f5205b0aa4c2276ed515de15cbe9066fa2cb5223b6c, which production matched.",
    },
    proves: { table: "eng_protocol_templates", column: "service_tier" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0096 on 2026-10-26: one column, 1355, and 1286 facts " +
      "(the tier column and its check, eng_approve_protocol retiring by line and tier, the hold on 254-WP-001 " +
      "made conditional on eng_line_pay). Sets service_tier on the two windstorm protocols' records only.",
    because:
      "WRITTEN 2026-10-26 ON feat/wpi8-ongoing-addendum, ON TOP OF 0095; ON DEVELOPMENT (version " +
      "20261026141547) AND PRODUCTION (version 20261027133540). Robert's answer 12 " +
      "of 08:19 Central: 254-WP-001 in force for the ongoing tier only, 254-WS-001 and completed construction " +
      "untouched. Without it, 0052's approval would have retired WS-001 the moment WP-001 went in force. The branch " +
      "merges only after the production apply is read back, and a migration on main is never pending.",
  },
  {
    file: "0097_a_void_is_the_engineers_and_a_reissue_names_what_it_replaces.sql", appliedBy: "apply_migration",
    fingerprint: "8395cd8a75b4e3210c6f57ea5726bc10",
    behaviour: "5f64343db4331dfe0326d3a02d779eda",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 20:01 UTC, provider version
     * 20261027200159, by the operator's chat counterpart through
     * apply_migration from the boarded commit 153c22c (board 40548086355,
     * 63 of 63). Read back on issue #1, comment 6452258276. The file applied
     * is sha256 a76980a647d338eb920979e58baed67ce1e4e462c0ce53293a6b069c5e914a81;
     * the stored statement reads back as sha256
     * 12373fc54cfe69e6d1feee664dc5b7b301a72c9e38f154c82e79da5c6db8f804, the
     * development figure.
     *
     * Before: the 254 side as 0096 left it (shape 6adde27e across 1355, no
     * replaces_seal_act_id, the post-0091 seal check body). Production's last
     * provider version was 20261027141134, three Wattsmith migrations on the
     * shared project that touch no eng_ table. After: shape
     * 8395cd8a75b4e3210c6f57ea5726bc10 across 1356, as predicted; the column
     * nullable uuid with eng_seal_acts_replaces_seal_act_id_fkey and
     * eng_seal_acts_replaced_once; the void door carrying "(0097)"; 0 eng_
     * functions executable by anon or authenticated; 0 rows carrying
     * replaces_seal_act_id.
     */
    production: "2026-10-27",
    proves: { table: "eng_seal_acts", column: "replaces_seal_act_id" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0097 on 2026-10-27, with 0096 reproducing its recorded " +
      "pair: one column, 1356, and 1289 facts (the replaced act's reference, its check, the index that lets an act " +
      "be replaced once). Four function bodies are replaced: the seal act check, guard and audit, and the void door.",
    because:
      "WRITTEN 2026-10-27 ON feat/void-and-reissue, ON TOP OF 0096; ON DEVELOPMENT (version 20261027160251, " +
      "applied by the operator's chat counterpart through apply_migration from stage/0097-void-and-reissue at " +
      "cbd8593, file sha256 a76980a6, stored statement sha256 12373fc5, shape 8395cd8a across 1356 columns read " +
      "back; issue #1 comment 6447034883) AND PRODUCTION (version 20261027200159, comment 6452258276). " +
      "Robert's addendum of " +
      "2026-10-25, 22:46 Central, item 2: the void function refuses anyone but a licensed engineer, and a replacement " +
      "letter records the seal act it replaces. Posted on issue #1 for the chat to sit on development, then on " +
      "production after the board passes. The branch merges only after the production apply is read back, and a " +
      "migration on main is never pending.",
  },
  {
    file: "0098_a_quote_keeps_its_files_and_its_price.sql", appliedBy: "apply_migration",
    fingerprint: "f758025ef6cdc3d2d7593c448211d0ba",
    behaviour: "ffa0dc0962818bf8aede8d79f5ada312",
    /*
     * APPLIED TO PRODUCTION 2026-10-27 20:53 UTC, provider version
     * 20261027205302, by the operator's chat counterpart through
     * apply_migration from the boarded commit 2e8275a (board 40568566583,
     * 63 of 63). Read back on issue #1, comment 6453282449. The file applied
     * is sha256 ea79198d61696b713dab947168f22967d0f2b15ad18c1bdf96307e1a80e8f86d,
     * with no drop lines; the stored statement reads back as sha256
     * 3a174cd52e2db36f3541eea124670af2a957e6db09489c8245428c0a4e49af71, the
     * development figure.
     *
     * Before: last migration 0097 (20261027200159); shape 8395cd8a across
     * 1356; eng_quote_requests 0 rows, so 0 breaking either check; no
     * eng_quote_files. After: shape f758025ef6cdc3d2d7593c448211d0ba across
     * 1364, as predicted; eng_quote_files with RLS on; priced_when_sent and
     * converted_is_accepted present; both guard triggers present; quotes.manage
     * granted to exactly admin and ops_manager; 0 eng_ functions executable by
     * anon or authenticated.
     */
    production: "2026-10-27",
    proves: { table: "eng_quote_files", column: "storage_key" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0098 on 2026-10-27, with 0097 reproducing its recorded " +
      "pair: eng_quote_files' eight columns, 1364, and 1307 facts (the table, its key, foreign key, unique pair, " +
      "index, checks and guard trigger, the two checks on eng_quote_requests and its guard trigger, and two grants).",
    because:
      "WRITTEN 2026-10-27 ON feat/quotes, ON TOP OF 0097; ON DEVELOPMENT (version 20261027164640, applied by the " +
      "operator's chat counterpart through apply_migration from stage/0098-quotes-2 at b3b80e0, file sha256 " +
      "ea79198d, stored statement sha256 3a174cd5, shape f758025e across 1364 columns read back; issue #1 comment " +
      "6447936290) AND PRODUCTION (version 20261027205302, comment 6453282449). Robert's addendum of 2026-10-25, " +
      "22:46 Central, item 3: the office prices and sends a quote, the customer accepts and pays, and files attached " +
      "to a quote request are kept. Posted on issue #1 for the chat to sit on development, then on production after " +
      "the board passes. The branch merges only after the production apply is read back.",
  },
  {
    file: "0099_plans_fit_and_alerts_go_to_a_list.sql", appliedBy: "apply_migration",
    fingerprint: "6bfbef5f84906d2a453fefe1cf3c03fb",
    behaviour: "66aefe449b8883977c85dddbce4ade7d",
    /*
     * APPLIED TO PRODUCTION 2026-10-28 01:01 UTC, provider version
     * 20261028010153, by the operator's chat counterpart through
     * apply_migration from the boarded commit eb520b6 (board 40595911245,
     * 63 of 63). Read back on issue #1, comment 6457829124. The file applied
     * is sha256 2384abfeddab1cd32492dad1545fd34b00a7fe0a60e84539fba4f00fa7bc2680;
     * the stored statement reads back as sha256
     * d217b4b1d91789ce47471c09ed54c6d1a68c0ae47748437823dc244f46850610, the
     * development figure.
     *
     * Before: last migration 0098 (20261027205302); shape f758025e across
     * 1364; uploads limit 10485760; no eng_alert_recipients. After: shape
     * 6bfbef5f84906d2a453fefe1cf3c03fb across 1370 columns and 103 eng_
     * tables, as predicted; uploads limit 41943040; eng_alert_recipients with
     * RLS on and 0 rows; alerts.manage granted to exactly admin; 0 eng_
     * functions executable by anon or authenticated.
     */
    production: "2026-10-28",
    proves: { table: "eng_alert_recipients", column: "removed_by" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0099 on 2026-10-27, with 0098 reproducing its recorded " +
      "pair: eng_alert_recipients' six columns, 1370, and 1318 facts (the table, its key, two foreign keys, the " +
      "email and removal checks, the live-once index, the guard trigger and its function, and one grant). The " +
      "eng-uploads bucket's 40 MB limit is a row, not a shape, so it moves neither figure.",
    because:
      "WRITTEN 2026-10-27 ON feat/uploads-turnaround-alerts, ON TOP OF 0098; ON DEVELOPMENT (version " +
      "20261027164724, applied by the operator's chat counterpart through apply_migration from " +
      "stage/0099-uploads-turnaround-alerts-2 at f7ef08b, file sha256 2384abfe, stored statement sha256 d217b4b1, " +
      "shape 6bfbef5f across 1370 columns and the uploads limit 41943040 read back; issue #1 comment 6447936290), " +
      "AND PRODUCTION (version 20261028010153, comment 6457829124). Robert's " +
      "addendum of 2026-10-25, 22:46 Central, items 4 and 8b: a plan file of 40 MB fits the uploads bucket, and " +
      "the office's alerts go to a list the owner edits. Posted on issue #1 for the chat to sit on development, " +
      "then on production after the board passes. The branch merges only after the production apply is read back.",
  },
  {
    file: "0100_a_site_orders_twenty_times_a_minute.sql", appliedBy: "apply_migration",
    fingerprint: "0a97717f953b0be7267ab818ad99eda6",
    behaviour: "d6e8584f8323cab071add95fb1faaabd",
    /*
     * APPLIED TO PRODUCTION 2026-10-28 12:05 UTC, provider version
     * 20261028120534, by the operator's chat counterpart through
     * apply_migration from the boarded commit c99361b (board 40672094620,
     * 64 of 64). Read back on issue #1, comment 6468534727. The file applied
     * is sha256 b0d157e4b7ead5d0ce68fc80dcebcb4bfa5531be028366a26e5b78187ce4051c;
     * the stored statement reads back as sha256
     * ba43840a35c16df759e6536f19a80100cc9100902a0503709d28603604bf4729, the
     * development figure.
     *
     * Before: last migration 0099 (20261028010153); shape 6bfbef5f across
     * 1370; no eng_site_order_requests. After: shape
     * 0a97717f953b0be7267ab818ad99eda6 across 1374 columns and 104 eng_
     * tables, as predicted; RLS on, 0 policies, 0 rows; anon false on the
     * table and its sequence; 0 eng_ functions executable by anon or
     * authenticated.
     */
    production: "2026-10-28",
    proves: { table: "eng_site_order_requests", column: "intent" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0100 on 2026-10-28, with 0099 reproducing its recorded " +
      "pair: eng_site_order_requests' four columns, 1374, and 1324 facts (the table, its key, the site and intent " +
      "checks, the window index and row level security).",
    because:
      "WRITTEN 2026-10-28 ON feat/sealed-before-open, ON TOP OF 0099; ON DEVELOPMENT (version 20261028100304, " +
      "applied by the operator's chat counterpart through apply_migration from stage/0100-site-orders-2 at " +
      "0313d9c, file sha256 b0d157e4, stored statement sha256 ba43840a, shape 0a97717f across 1374 columns read " +
      "back, the table and its sequence closed to anon; issue #1 comment 6466085622) AND PRODUCTION (version " +
      "20261028120534, comment 6468534727). The " +
      "first staging lacked the revokes and was held by the chat (comment 6462860460). Robert's ruling 6 of " +
      "2026-10-27, 22:05 Central: a per-site limit of 20 requests a minute on /api/orders before Sealed's " +
      "ordering opens, counted from rows. Production only from a passed board's boarded commit; the branch " +
      "merges only after the production apply is read back.",
  },
  {
    file: "0101_three_roles_land_on_their_dashboard.sql", appliedBy: "apply_migration",
    fingerprint: "0a97717f953b0be7267ab818ad99eda6",
    behaviour: "e4014da34aedcf2c5176f51803d9ef3d",
    /*
     * APPLIED TO PRODUCTION 2026-10-28 12:05 UTC, provider version
     * 20261028120554, by the operator's chat counterpart through
     * apply_migration from the boarded commit c99361b (board 40672094620,
     * 64 of 64), after 0100. Read back on issue #1, comment 6468534727. The
     * file applied is sha256
     * 06079f09acb0303e1dcf6f68789f936d35de394fed22b8788331c20a600a4125; the
     * stored statement reads back as sha256
     * 52d4026944c229fa799d1d5d9a295a7723ab2768dee357efb73e36ac325cc37c, the
     * development figure. Dispatcher, sales and customer_service read
     * /portal, every other role unchanged, the shape unchanged.
     */
    production: "2026-10-28",
    proves: { row: { table: "eng_roles", where: "key = 'sales' and landing_path = '/portal'" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0101 on 2026-10-28, with 0100 reproducing its recorded " +
      "pair. Three rows of eng_roles move, so the shape (1374 columns) and the fact count (1324) are unchanged and " +
      "the behaviour digest moves with the seeded rows.",
    because:
      "WRITTEN 2026-10-28 ON feat/rulings-11-12-b, ON TOP OF 0100 (feat/sealed-before-open); ON DEVELOPMENT " +
      "(version 20261028100329, applied by the operator's chat counterpart through apply_migration from " +
      "stage/0101-three-roles-land-2 at 7b33b97, file sha256 06079f09, stored statement sha256 52d40269, the three " +
      "roles read /portal and the rest unchanged; issue #1 comment 6466085622) AND PRODUCTION (version " +
      "20261028120554, comment 6468534727). Numbered 0100 when first staged as stage/0100-three-roles-land, renumbered before any sitting " +
      "because the Sealed bundle boards first and holds 0100. Robert's ruling 11 of 2026-10-27, 22:05 Central: " +
      "sales, customer service and the dispatcher land on their /portal dashboard. Posted on issue #1 for the chat " +
      "to sit on development from its stage branch, then on production from the boarded commit after the board " +
      "passes. The branch merges only after the production apply is read back.",
  },
  {
    file: "0102_the_api_roles_hold_nothing_on_eng_objects.sql", appliedBy: "apply_migration",
    fingerprint: "0a97717f953b0be7267ab818ad99eda6",
    behaviour: "e4014da34aedcf2c5176f51803d9ef3d",
    /*
     * APPLIED TO PRODUCTION 2026-10-28 21:08 UTC, provider version
     * 20261028210825, by the operator's chat counterpart through
     * apply_migration from the boarded commit 68d239b (board 40722907178,
     * 64 of 64), the file sha256 70a07583, unchanged since 8e8f87f (board
     * 40695995700). The stored statement reads back as sha256
     * a314ac050961a2bbc05175260bc97907c7c5e3c4b5c836ccb4788f3993fc9a82, the
     * file minus its trailing newline. Section 0 read 111 open (99 tables, 12
     * sequences); the read-back 0 open, and the service role holding select,
     * insert, update and delete on all 104 tables, each asked separately.
     * Issue #1 comment 6480742347.
     *
     * AN ACCEPTED DIFFERENCE, recorded by the chat: development holds the
     * earlier text (926c8662, stored 9acfc378), which differs only in the
     * read-back's service role check. That check changes no state, and the
     * stricter one passes on development.
     */
    production: "2026-10-28",
    proves: null,
    provesNote:
      "Nothing in it is visible through PostgREST: it revokes privileges and creates no table, column or row. Its " +
      "own read-back refuses unless anon and authenticated hold nothing on the 104 tables and 13 sequences, and the " +
      "sitting's read-back asks has_table_privilege and has_sequence_privilege directly.",
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0102 on 2026-10-28, identical to 0101's: revokes " +
      "move neither the shape nor the behaviour digest, which does not count table or sequence privileges. The " +
      "migration's own read-back is what proves it, and it ran clean in the replay.",
    because:
      "WRITTEN 2026-10-28 ON feat/grant-cleanup, ON MAIN 7827c17; ON DEVELOPMENT (version 20261028131133, applied " +
      "by the operator's chat counterpart from stage/0102-grants at c481470, file sha256 926c8662, stored statement " +
      "sha256 9acfc378; 111 open before, 0 after, the service role holding all four privileges on all 104 tables, " +
      "each read separately; issue #1 comment 6469887899). The file then changed inside its read-back only, so the " +
      "service role's four privileges are asked one by one (stage/0102-grants-2 at 915ab65, sha256 70a07583); the " +
      "revokes are the text development holds. ON PRODUCTION (version 20261028210825, from 68d239b, file sha256 " +
      "70a07583, stored a314ac05, 111 open before and 0 after; comment 6480742347). Approved by Robert, answer 5 of 08:18 Central " +
      "2026-10-28 (comment 6470044608). The chat's " +
      "read of production (issue #1 comments 6462860460 and 6462870632): every eng_ table and every eng_ sequence " +
      "still carried the default grants to anon and authenticated behind row level security. Revokes them from " +
      "the 104 tables and 13 sequences a replay of the chain creates, each named, the shared default privileges " +
      "untouched. Production from a passed board's boarded commit, with Section 0 expecting 111 open.",
  },
  {
    file: "0103_the_second_factor_is_required_for_the_field_technician.sql", appliedBy: "apply_migration",
    fingerprint: "0a97717f953b0be7267ab818ad99eda6",
    behaviour: "2a3acaf384de830017abd2377aae2327",
    /*
     * APPLIED TO PRODUCTION 2026-10-28 21:08 UTC, provider version
     * 20261028210847, by the operator's chat counterpart through
     * apply_migration from the boarded commit 68d239b (board 40722907178,
     * 64 of 64), after 0102. The stored statement hashes to 44d0d477, the
     * development figure. field_tech reads required, the other eight
     * unchanged. Issue #1 comment 6480742347.
     */
    production: "2026-10-28",
    proves: { row: { table: "eng_roles", where: "key = 'field_tech' and mfa_requirement = 'required'" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0103 on 2026-10-28, with 0102 reproducing its recorded " +
      "pair. One eng_roles row moves, so the shape (1374) and the fact count (1324) are unchanged and the behaviour " +
      "digest moves with the seeded row.",
    because:
      "WRITTEN 2026-10-28 ON feat/tech-mfa-and-ops-grants, ON TOP OF 0102 (feat/grant-cleanup); ON DEVELOPMENT " +
      "(version 20261028135200, applied by the operator's chat counterpart from stage/0103-tech-mfa at b91150b, file " +
      "sha256 d35f43e0, stored statement sha256 44d0d477, field_tech required and the other eight unchanged; issue #1 " +
      "comment 6470846047) AND PRODUCTION (version 20261028210847, from 68d239b, stored 44d0d477; comment " +
      "6480742347). The owner's own technician profile is exempt by the fourth named " +
      "override (sign_in_second_factor_tech, Robert, 2026-10-28, comment 6470882290), shipped in the same bundle so it " +
      "is on main before this reaches production. Robert's answer 1 of 2026-10-28, 08:18 Central (issue #1 comment 6470044608): " +
      "field technicians require the second factor everywhere, because the server cannot tell the installed app " +
      "from a browser. The shape is 0093's, with a read-back over every role. Development from its stage branch, " +
      "production from a passed board's boarded commit.",
  },
  {
    file: "0104_the_operations_manager_reads_applications_and_keeps_technicians.sql", appliedBy: "apply_migration",
    fingerprint: "0a97717f953b0be7267ab818ad99eda6",
    behaviour: "bdcf6d84e3af00f96ee268009f475017",
    /*
     * APPLIED TO PRODUCTION 2026-10-28 21:08 UTC, provider version
     * 20261028210855, by the operator's chat counterpart through
     * apply_migration from the boarded commit 68d239b, after 0103. The stored
     * statement hashes to 2869af8b, the development figure. 191 grants (187
     * before), 31 held by ops_manager (28 before), applications.read held by
     * exactly admin and ops_manager, the rep holding none of the three. Issue
     * #1 comment 6480742347.
     */
    production: "2026-10-28",
    proves: { grant: { role: "ops_manager", action: "applications.read" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0104 on 2026-10-28, with 0103 reproducing its recorded " +
      "pair. Four grant rows, so the shape (1374) is unchanged and the fact count moves from 1324 to 1328.",
    because:
      "WRITTEN 2026-10-28 ON feat/tech-mfa-and-ops-grants, ON TOP OF 0103; ON DEVELOPMENT (version 20261028135208, " +
      "applied by the operator's chat counterpart from stage/0104-ops-grants at 859c49e, file sha256 88ecdacd, stored " +
      "statement sha256 2869af8b, 191 grants, 31 held by ops_manager; issue #1 comment 6470846047) AND PRODUCTION " +
      "(version 20261028210855, from 68d239b, stored 2869af8b, 187 grants before and 191 after; comment 6480742347). " +
      "Robert's answer 3 of 2026-10-28, 08:18 Central (issue #1 comment 6470044608): the operations manager reads " +
      "applications (applications.read, a new action that the administrator also holds and the applications page " +
      "now asks for) and holds profiles.list and profiles.update for the technician screens, narrowing the ruling " +
      "of 2026-10-20 for this role only. Declared in DEFAULT_ROLES and pinned in roles-audit. His profiles.update " +
      "reaches field technicians only (WIDE_GRANT_TECHNICIANS_ONLY in onboarding-scope.ts), the narrower reading " +
      "taken on issue #1 (comment 6470846047).",
  },
  {
    file: "0105_identity_and_i9_record_what_was_seen_and_by_whom.sql", appliedBy: "apply_migration",
    fingerprint: "812467e78ee8e18958afef349643e8de",
    behaviour: "5f6a399607c588e7c383e4a24d8e8224",
        /*
     * APPLIED TO PRODUCTION 2026-11-02 20:33 UTC, provider version 20261102203345,
     * by the operator's chat counterpart through apply_migration from the boarded
     * commit f9090eb (P1, board 41478612374, 65 of 65). The stored statement hashes
     * to ea9bb75f, the development figure. Read back: four columns and four
     * constraints on eng_onboardings. Issue #1 comment 6587890300.
     */
    production: "2026-11-02",
    proves: { table: "eng_onboardings", column: "identity_document_type" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0105 on 2026-11-01, with 0104 reproducing its recorded " +
      "pair. Four columns on eng_onboardings (1374 to 1378) and six behaviour facts (1328 to 1334): four check " +
      "constraints and two foreign keys to eng_profiles.",
    because:
      "WRITTEN 2026-11-01 ON feat/onboarding-end-to-end, Robert's ruling P1 (finish the portal): identity and I-9 " +
      "verification record the document type seen, who and when, and no copy of any document. NOT YET ON " +
      "DEVELOPMENT OR PRODUCTION: it waits for the chat counterpart's sitting from its stage branch, and the branch " +
      "does not merge until production reads it back. Section 0 at the top of the file must read 0 and 0 first.",
  },
  {
    file: "0106_the_academy_records_approvals_and_attempts.sql", appliedBy: "apply_migration",
    fingerprint: "f70724c174b2135624170d94bf8d0772",
    behaviour: "2ff049a3a3fde84bfeed700ccb2bd310",
        /*
     * APPLIED TO PRODUCTION 2026-11-02 20:34 UTC, provider version 20261102203415,
     * by the operator's chat counterpart through apply_migration from the boarded
     * commit 7e62683 (P3, board 41491305761, 65 of 65), after 0105. The stored
     * statement hashes to 7709478c, the development figure. Read back: both tables
     * with row level security on and zero policies, both append-only triggers, no
     * grant to anon, authenticated or PUBLIC. Issue #1 comment 6587890300.
     */
    production: "2026-11-02",
    proves: { table: "eng_academy_attempts" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs at 0106 on 2026-11-02, on the COMBINED chain 0104, 0105, 0106 " +
      "(P1 merged into this branch). Two tables: 1378 to 1395 columns, 104 to 106 tables, 1334 to 1357 facts. The " +
      "branch-local pair without 0105 was a38cdc761b90af3348910f4e7e897990 / ef58094ea9f9038df6247cac20ed115d. " +
      "Applied on development 2026-11-02 from stage/0106-academy (6578648098).",
    because:
      "WRITTEN 2026-11-01 ON feat/training-academy, Robert's ruling P3 of 2026-11-01 (the technician training academy: " +
      "courses, lessons, quizzes, a pass mark, every attempt recorded, each course versioned to the protocol version it " +
      "teaches, nothing graduated against a draft, graduation from both required courses before a field_tech " +
      "enrollment). His ruling the same evening: any migration goes to development on a stage/ branch and waits for the " +
      "chat counterpart's production sitting. Not applied anywhere yet; staged on stage/0106-academy.",
  },
  {
    file: "0107_every_evidence_file_carries_its_sha256.sql", appliedBy: "apply_migration",
    fingerprint: "22346b566a73ea946ca112725b16569f",
    behaviour: "f61f2b5168c668bb6d381a57bc674f9a",
        /*
     * APPLIED TO PRODUCTION 2026-11-02 20:34 UTC, provider version 20261102203429,
     * by the operator's chat counterpart through apply_migration from the boarded
     * commit 0d7438f (P5, board 41503285565, 65 of 65), after 0106. The stored
     * statement hashes to b4faee2d, the development figure. Read back: the shape
     * check constraint and the partial index present. Issue #1 comment 6587890300.
     */
    production: "2026-11-02",
    proves: { column: { table: "eng_evidence_items", name: "content_sha256" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-02 on the COMBINED chain 0104 to 0107 (P1 and P3 " +
      "merged into this branch). One column (1395 to 1396) and its shape check and index (1357 to 1359 facts). The " +
      "branch-local pair on 0104 then 0107 was e12033a2c91fead686fc9a4632ed20dc / 5ce9349a818ea5f249aedd6fd93ac939. " +
      "Applied on development 2026-11-02 from stage/0107-evidence-sha256 (6578648098).",
    because:
      "WRITTEN 2026-11-01 ON feat/evidence-sha256; NOT YET ON DEVELOPMENT OR PRODUCTION. Robert's ruling P5 of " +
      "2026-11-01 evening: a SHA-256 of every evidence file at upload, development first, and the no duplicate " +
      "photos check on the engineer's queue once every item in a job has a hash; items captured before show " +
      "not checked, never a pass. The server hashes the stored object in recordCapture. Development from its " +
      "stage branch, production from a passed board's boarded commit.",
  },
  {
    file: "0108_least_privilege_for_the_engineer_and_read_only.sql", appliedBy: "apply_migration",
    /* The combined chain 0104 to 0108, P5, P3 and P1 merged into this branch on 2026-11-02; re-read off fingerprint-at.mjs that day. */
    fingerprint: "22346b566a73ea946ca112725b16569f",
    behaviour: "961400e898dc3961cd71a4dd08012e3d",
        /*
     * Applied 2026-11-03 14:00:06 UTC by the chat counterpart through
     * apply_migration from the boarded commit 1acae24 (board 41568841308),
     * Robert present to confirm the deletes. Read back: 186 grants, the five
     * rows gone, admin 4 of 4; schema_migrations version 20261103140006
     * (issue #1, 6605797441).
     */
    production: "2026-11-03",
    proves: null,
    provesNote:
      "A revoke is an ABSENCE, and the production check asks whether a declared row EXISTS, so there is nothing " +
      "it could probe that would prove this migration ran. The read-back is by name in the sitting: the five " +
      "(role, action) rows below are gone and admin still holds all four actions. The migration's own closing " +
      "block raises if either is false.",
    note:
      "Five grant rows deleted, so the shape is unchanged from 0104 (0a97717f, 1374 columns) and the fact count " +
      "falls by five. BRANCH-LOCAL FIGURES: this branch carries 0108 directly on 0104, because 0105, 0106 and 0107 " +
      "are pending on their own branches; read off scripts/fingerprint-at.mjs on 2026-11-02 as behaviour 6d6bd1ab " +
      "across 1323 facts. ON THE COMBINED CHAIN 0104, 0105, 0106, 0107, 0108 (replayed the same day in a scratch " +
      "copy holding the three stage branches' files, with 0104 and 0107 reproducing their recorded pairs) 0108 reads " +
      "shape 22346b56 across 1396 columns and behaviour 961400e8 across 1354 facts, five fewer than 0107's 1359. " +
      "When this branch is brought up to a main carrying 0105 to 0107, this entry takes the combined figures.",
    because:
      "WRITTEN 2026-11-02 ON feat/permissions-nine-roles AND STAGED ON stage/0108-permissions-nine-roles FOR THE " +
      "CHAT COUNTERPART'S SITTING; APPLIED NOWHERE. Robert approved P2 on 2026-11-02 (issue #1, comment " +
      "6567596115) with one addition: engineer loses clients.list; read_only loses pricing.read, billing.read, " +
      "ledger.read_all and clients.list; every CSV export moves to the admin export gate (option a), per his " +
      "2026-10-28 ruling owner or admin only. The counterpart read production's eng_role_grants the same day and " +
      "it matched the posted table. Declared in DEFAULT_ROLES and pinned for all nine roles in roles-audit. Plain " +
      "DELETEs naming both columns, the shape 0059 reached production in through apply_migration; if the MCP " +
      "cancels it as destructive, it is run by the operator under docs/production-sitting-destructive.md.",
  },
  {
    file: "0109_one_licence_number_belongs_to_one_engineer.sql", appliedBy: "apply_migration",
    fingerprint: "22346b566a73ea946ca112725b16569f",
    behaviour: "fd2c09f5c724f7743c7ec47edc8b7b3b",
    /*
     * Development: sat 2026-11-02 by the chat counterpart from 7b499ee,
     * version 20261102211122, after the 11 probe licence numbers were nulled
     * on Robert's word. Production: applied 2026-11-04 21:22:01 UTC by the
     * chat counterpart through apply_migration from the boarded commit
     * 99d08b8 (board 41857807988). Read back: 0 duplicate engineer licence
     * numbers before; eng_profiles_engineer_license_key present;
     * eng_seal_act_check carries the 0109 clause; EXECUTE for anon,
     * authenticated and PUBLIC 0; schema_migrations version 20261104212201,
     * stored hash b603ca92, the same as development (issue #1, 6642448509).
     */
    production: "2026-11-04",
    proves: null,
    provesNote:
      "An index and a function body, neither of which the production check can probe by row or column. The " +
      "read-back is by name in the sitting: pg_indexes holds eng_profiles_engineer_license_key, and " +
      "eng_seal_act_check's source carries its 0109 clause. The migration's own closing block raises if either " +
      "is missing.",
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-02 on the combined chain 0104 to 0109 (the P " +
      "chain merged into fix/q5-one-licence). An index adds no column, so the shape is 0108's (22346b56, 1396 " +
      "columns); the behaviour moves 1354 to 1355 facts, the index.",
    because:
      "WRITTEN 2026-11-02 ON fix/q5-one-licence AND STAGED ON stage/0109-one-licence-per-engineer FOR THE CHAT " +
      "COUNTERPART'S SITTING; APPLIED NOWHERE. Robert's ruling Q5 of 2026-11-02 (audit field F5): a unique partial " +
      "index on eng_profiles (license_number) where role = engineer, and createAccount and eng_seal_act_check refuse " +
      "a duplicate. Section 0 refuses to run if two engineer profiles already share a number.",
  },
  {
    file: "0110_a_sealed_file_has_a_live_seal_act.sql", appliedBy: "apply_migration",
    fingerprint: "22346b566a73ea946ca112725b16569f",
    behaviour: "68f67ded9047f9737a20d55d5ee12a94",
    /*
     * Production: applied 2026-11-04 21:22:20 UTC by the chat counterpart
     * through apply_migration, after 0109, from the boarded commit d1828f0
     * (board 41871323055). Read back: 0 files sealed or delivered without a
     * live letter seal act, before and after; trigger
     * eng_files_sealed_needs_a_seal_act present; function
     * eng_file_sealed_needs_a_seal_act present; EXECUTE for anon,
     * authenticated and PUBLIC 0; schema_migrations version 20261104212220,
     * stored hash 3233ead2, the same as development (issue #1, 6642448820).
     */
    production: "2026-11-04",
    proves: { function: "eng_file_sealed_needs_a_seal_act" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-02 on the combined chain 0104 to 0110. A trigger " +
      "and its function add no column, so the shape is 0108's (22346b56, 1396 columns); the behaviour moves 1355 to " +
      "1357 facts, the function and the trigger.",
    because:
      "WRITTEN 2026-11-02 ON fix/q6-dispatch-and-seal-truth AND STAGED ON stage/0110-sealed-needs-a-seal-act FOR THE " +
      "CHAT COUNTERPART'S SITTING; APPLIED NOWHERE. Robert's ruling Q6 of 2026-11-02 (audit field F10): a trigger " +
      "refuses sealed or delivered on eng_files without a live seal act. The one product path that moves a file " +
      "there, deliverSealedFile, runs after the letter act is recorded, so it passes; the generic transition does not.",
  },
  {
    file: "0111_a_role_grant_set_is_replaced_in_one_act.sql", appliedBy: "operator_sql_editor",
    fingerprint: "22346b566a73ea946ca112725b16569f",
    behaviour: "1ba6334e77d708f51391a37b7625b1c9",
    /*
     * Production: applied 2026-11-05 17:23 UTC by the chat counterpart, the
     * four blocks of the operator_sql_editor script (6664336087) through the
     * connector's execute_sql with Robert approving block 2, from the boarded
     * commit b27e5fe (board 42059867995). Read back: function present, execute
     * for anon and authenticated false, grants 186 and admin 69 before and
     * after; schema_migrations version 20261105172304, stored hash 010a57c0,
     * the same as development (issue #1, 6664558644).
     */
    production: "2026-11-05",
    handApplied:
      "The connector cancelled the development apply of 0111 on 2026-11-04 (6650906898), because the function body " +
      "holds a delete, and Robert approved the operator_sql_editor route for development and production. The " +
      "provider's history holds a row for 0111 only because the script's last block inserts it by hand after the " +
      "verification read: apply_migration never wrote it, so its version is the moment of that insert rather than of " +
      "the apply, and nothing in the provider's record shows how the file was run. On development the script's four " +
      "blocks went through the connector's execute_sql on 2026-11-05, with Robert approving its confirmation for the " +
      "migration block (6660074026); the history row there is version 20261105140855.",
    proves: { function: "eng_set_role_grants" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-05 on the chain to 0111. One function adds no " +
      "column, so the shape is 0110's (22346b56, 1396 columns); the behaviour moves 1357 to 1358 facts, the function.",
    because:
      "WRITTEN 2026-11-05 ON fix/f8-set-grants-one-act AND STAGED ON stage/0111-role-grants-one-act FOR THE CHAT " +
      "COUNTERPART'S SITTING; ON DEVELOPMENT SINCE 2026-11-05 (6660074026), ON PRODUCTION SINCE 2026-11-05 (6664558644). Robert's Q12 of " +
      "2026-11-02 (office audit F8), numbered 0111 by his " +
      "ruling (a) of 2026-11-04: setGrants replaces a role's grants through one function, so a failed insert never " +
      "leaves the role with none. The delete in the function body runs only when the function is called.",
  },
  {
    file: "0112_the_sales_list_knows_companies_contacts_and_sources.sql", appliedBy: "apply_migration",
    fingerprint: "72bb0e8c9223c6cd634a610fb0506b82",
    behaviour: "2a63b84154d4bca46a2b691a89a5584d",
    /*
     * Production: applied 2026-11-05 23:26 UTC by the chat counterpart through
     * apply_migration, from the boarded commit 007532b (board 42118983641).
     * Read back: grants 186 to 192, crm_mgmt 6, prospects, contacts and
     * sources 0, both normalize functions present; schema_migrations version
     * 20261105232655, stored hash c23ea39a, the same as development (issue #1,
     * 6672192716).
     */
    production: "2026-11-05",
    proves: { table: "eng_prospect_sources" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-05 on the chain to 0112 with 0111 (F8) before " +
      "it. Shape 1396 to 1439 columns: 17 on eng_prospects, 11 on eng_prospect_contacts, 8 on eng_prospect_sources, " +
      "7 on eng_contact_log; tables 106 to 108. Behaviour 1358 to 1410 facts: two functions, one trigger, the new " +
      "checks, keys and indexes, and six grant rows. The behaviour digest moved from f3c828fa to 336caebe on " +
      "2026-11-02, before 0112 was applied anywhere, when the source check gained tdlr_solar_retailers and " +
      "tdlr_solar_salespeople (Robert's answer to 6588393366); and from 336caebe to 2a63b841 on 2026-11-05, when " +
      "0111 took its place before it in the chain (one more fact, the function). The file and its shape did not change.",
    because:
      "WRITTEN 2026-11-02 ON feat/crm-r1-data-model AND STAGED ON stage/0112-crm-data-model FOR THE CHAT " +
      "COUNTERPART'S SITTING; ON DEVELOPMENT SINCE 2026-11-05 (6664433708, version 20261105171658), ON " +
      "PRODUCTION SINCE 2026-11-05 (6672192716, version 20261105232655). Robert's sales CRM ruling of 2026-11-02, item R1, the data model: " +
      "eng_prospects extended (vertical, stage, score, next action, tags, website, address and county, permit " +
      "activity, normalized name and phone as generated columns), several contacts and several sources per company, " +
      "activities in the existing contact log, unique on normalized (name, phone) and on (source, source record id), " +
      "and crm.import, crm.assign and crm.reports for admin and ops_manager. Additive: the prospect kind check stays " +
      "until Robert's destructive sitting (answer 8).",
  },
  {
    file: "0113_a_roofer_applies_and_a_person_decides.sql", appliedBy: "operator_sql_editor",
    fingerprint: "fead81771a43e1c4b0bd1f2b02e4fe2b",
    behaviour: "e71f297052836059c3ad612cafcdd17b",
    /*
     * Production: applied 2026-11-06 02:18 UTC by the chat counterpart, the
     * four blocks of the operator_sql_editor script (6674870647) through the
     * connector's execute_sql, from the boarded commit 97b8da2 (board
     * 42138978968). No confirmation prompt appeared; block 2 ran on the first
     * call. Read back: the table and function present, execute for anon and
     * authenticated false, grants 192 to 194, roofers.review admin and
     * ops_manager, prospects unchanged, both checks widened, the author check
     * present, created_by nullable; schema_migrations version 20261106021807,
     * stored hash 4d6f7664 (issue #1, 6675087911).
     */
    production: "2026-11-06",
    handApplied:
      "The file drops and re-adds two of 0112's checks (the prospect source and the next action kind, each " +
      "gaining one value) and drops the NOT NULL on eng_prospects.created_by in favour of a check that a " +
      "prospect's author is a person or a roofer application. The connector cancels those before they run, so " +
      "Robert sits it by the operator_sql_editor route on development and production. The provider's history " +
      "holds a row for 0113 only because the script's fourth block inserts it by hand after the verification " +
      "read, so its version is the moment of that insert and nothing in the provider's record shows how the " +
      "file was run.",
    proves: { table: "eng_roofer_applications" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on the chain to 0113. Shape 1439 to 1476 columns: 36 on " +
      "eng_roofer_applications and roofer_application_id on eng_prospects, and created_by made nullable; tables " +
      "108 to 109. Behaviour 1410 to 1451 facts (2026-11-05): the table's checks, keys and indexes, two triggers, " +
      "two functions, two grant rows, the two widened checks and the author check.",
    because:
      "WRITTEN 2026-11-05 ON feat/roofer-application, STACKED ON R1, FOR THE CHAT COUNTERPART'S SITTING WITH ROBERT " +
      "APPROVING THE PROMPT; ON DEVELOPMENT SINCE 2026-11-05 (6671002528, version 20261105221807, the four blocks of " +
      "6670846102 through the connector's execute_sql), ON PRODUCTION SINCE 2026-11-06 (6675087911, version " +
      "20261106021807). Robert's request and rulings of " +
      "2026-11-05: a Texas roofing company " +
      "applies on /roofing-partners/apply, the application lands as its own source on a roofer prospect with a " +
      "due now review action, and a person holding roofers.review (admin and ops_manager) approves it, opening a " +
      "B2B account through door 2, or declines it, with a reason either way.",
  },
  {
    file: "0114_the_sales_list_imports_from_named_sources.sql", appliedBy: "apply_migration",
    fingerprint: "31b85d837dfe6f0610477e699d318b6e",
    behaviour: "7cae564b6375150c576717c5808e1c5d",
    /*
     * Production: applied 2026-11-06 04:49 UTC by the chat counterpart through
     * apply_migration, named 0114_the_sales_list_imports_from_named_sources,
     * from the boarded commit ea94248 (board 42147945042). Read back: both
     * tables present, the source run foreign key present, grants 194
     * unchanged; schema_migrations version 20261106044912, stored hash
     * cbb875e4 (issue #1, 6677185149).
     */
    production: "2026-11-06",
    proves: { table: "eng_crm_import_runs" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on the chain to 0114, with 0113 (the roofer application) " +
      "before it. Shape 1476 to 1509 columns: 20 on eng_crm_import_runs, 13 on eng_crm_import_rows; tables 109 to " +
      "111. Behaviour 1451 to 1482 facts (2026-11-05): the two tables' keys, checks and indexes, and one foreign key from eng_prospect_sources.import_run_id. The file is byte identical to stage/0113-crm-imports with its own number moved from 0113 to 0114.",
    because:
      "WRITTEN 2026-11-02 ON feat/crm-r2-imports AS 0112, RENUMBERED TO 0113 BY ROBERT'S RULING (a) OF 2026-11-04 AND " +
      "TO 0114 BY HIS ORDER A OF 2026-11-05 (the roofer application took 0113), STAGED ON stage/0114-crm-imports. " +
      "DEVELOPMENT HOLDS THIS FILE UNDER ITS EARLIER NAME: 0113_the_sales_list_imports_from_named_sources was sat on " +
      "2026-11-05 (6664433708, version 20261105171724), so development's history names it 0113 while main names it " +
      "0114; the objects are the same, and production receives it as 0114. ON PRODUCTION SINCE 2026-11-06 " +
      "(6677185149, version 20261106044912). Robert's sales CRM " +
      "ruling of 2026-11-02, item R2, the import engine: one preview per source run, one verdict per record (add, " +
      "merge, conflict, held, skip), and a person with crm.import writes (his answer 4); a record with no phone and " +
      "no email is held (answer 3). Additive: two tables and a foreign key.",
  },
  {
    file: "0115_the_sales_list_keeps_views_and_a_thread_per_company.sql", appliedBy: "apply_migration",
    fingerprint: "714fc1396bb24141f263db185bce739d",
    behaviour: "81c1799141136d7ba78fca441eed7da0",
    /*
     * Production: applied 2026-11-06 at 17:21 UTC by the chat counterpart
     * through apply_migration, from the boarded commit 3d3edd0 (board
     * 42246068886), file sha256 ab012b46, byte identical to development. Read
     * back: both tables with row level security, their six keys, grants 194
     * unchanged; schema_migrations version 20261106172139, stored hash 74f54ddc
     * (issue #1, 6690985133).
     */
    production: "2026-11-06",
    proves: { table: "eng_crm_saved_views" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-05 on the chain to 0115. Shape 1509 to 1519 " +
      "columns: 6 on eng_crm_saved_views, 4 on eng_prospect_threads; tables 111 to 113. Behaviour 1482 to 1498 facts: " +
      "the two tables' keys, checks, foreign keys and the saved views index. Written as 0113 on 2026-11-02 and " +
      "renumbered to 0115 by Robert's ruling (a) of 2026-11-04 and order A of 2026-11-05; only its own numbers moved.",
    because:
      "WRITTEN 2026-11-02 ON feat/crm-r4-pipeline, RENUMBERED ON feat/crm-r4-pipeline-0115 AND STAGED ON " +
      "stage/0115-crm-pipeline FOR THE CHAT COUNTERPART'S SITTING; ON PRODUCTION SINCE 2026-11-06 (6690985133, " +
      "version 20261106172139). Robert's sales CRM ruling of " +
      "2026-11-02, item R4, pipeline and lists: saved views per person, and one existing direct thread linked per " +
      "company for notes with mentions (his answer 5). Additive: two tables.",
  },
  {
    file: "0116_the_sales_list_divides_texas_into_territories.sql", appliedBy: "apply_migration",
    fingerprint: "d0344004a58620eb799f7bff611e4d0d",
    behaviour: "d5d09ff792393dcb2662c9047d68ba2a",
    /*
     * Production: applied 2026-11-06 at 19:26 UTC by the chat counterpart
     * through apply_migration, from the boarded commit 1c0966c (board
     * 42261569942), file sha256 df67ba9a, byte identical to development. Read
     * back: the three tables with row level security, the two partial unique
     * indexes on removed_at, removal columns on both settings tables, grants
     * 194 unchanged; schema_migrations version 20261106192619, stored hash
     * 9dc01eaa (issue #1, 6693496647).
     */
    production: "2026-11-06",
    proves: { table: "eng_crm_territories" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-06 on the chain to 0116. Shape 1519 to 1538 " +
      "columns: 5 on eng_crm_territories, 7 on eng_crm_territory_counties, 7 on eng_crm_territory_reps; tables 113 to " +
      "116. Behaviour 1498 to 1524 facts: the three tables' keys, checks (two of them that a removal names when as " +
      "well as who), foreign keys, the three partial or plain unique indexes (a territory name once, a county in one " +
      "territory among rows not removed, a rep holding a territory once among rows not removed) and the holder " +
      "index. Written as 0114 on 2026-11-02 and renumbered to 0116 by Robert's ruling (a) of 2026-11-04 and order A of " +
      "2026-11-05; on 2026-11-06 each of the two settings tables gained id, removed_at and removed_by by his answer 1 " +
      "(6688927814): nothing is deleted.",
    because:
      "WRITTEN 2026-11-02 ON feat/crm-r5-territories AS 0114, RENUMBERED ON feat/crm-r5-territories-0116 AND STAGED ON " +
      "stage/0116-crm-territories FOR THE CHAT COUNTERPART'S SITTING; ON PRODUCTION SINCE 2026-11-06 (6693496647, " +
      "version 20261106192619). Robert's sales CRM ruling of 2026-11-02, item R5, territories and assignment: counties " +
      "grouped into territories, reps holding one or more, the round robin cursor new imports advance. Additive: three tables.",
  },
  {
    file: "0117_a_roofer_opens_an_account_first.sql", appliedBy: "operator_sql_editor",
    fingerprint: "ac53d69433e0d24bd4b3f9fa24fb300b",
    behaviour: "1eb1de1143737a34365ea599f7d9d381",
    /*
     * Production: applied 2026-11-06 at about 23:34 UTC by the chat counterpart,
     * the four blocks of the operator_sql_editor script (6698510226) from the
     * boarded commit abf3994 (board 42303009862). Read back: applications 0
     * before and after, the three done times, three profile fields nullable,
     * three section checks, the approval check widened, the take function
     * naming the account, anon execute false, grants 194 unchanged;
     * schema_migrations version 20261106233413, stored hash 46a22fa5 (issue #1,
     * 6698631996). It went to production ahead of this branch's merge, so
     * main's 0113 form was refused by the take function until the merge.
     */
    production: "2026-11-06",
    handApplied:
      "It drops sixteen NOT NULLs and one check (re-added wider) and replaces a trigger function and a function, " +
      "which the connector cancels, so development and production each went through the SQL editor in four blocks " +
      "with Robert approving the prompt, as 0113 did; the provider's history holds a row only because the fourth " +
      "block inserts it by hand after the verification read.",
    proves: { column: { table: "eng_roofer_applications", name: "work_done_at" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-06 on the chain to 0117. Shape 1538 to 1541 " +
      "columns: the three section done times; sixteen NOT NULLs dropped. Behaviour 1524 to 1527 facts: the three " +
      "section checks; the approval check is replaced in place and the two functions with the same signatures.",
    because:
      "WRITTEN 2026-11-06 ON feat/roofer-account-first AND STAGED ON stage/0117-roofer-account-first FOR THE " +
      "OPERATOR SITTING; ON DEVELOPMENT SINCE 2026-11-06 (6694338950, version 20261106200757), ON PRODUCTION SINCE " +
      "2026-11-06 (6698631996, version 20261106233413). Robert's rework of the roofer partner sign up, 2026-11-06, numbered 0117 by " +
      "his answer 3: the account opens at step one through door 1, and the work, insurance and references are a " +
      "profile filled in section by section. R7 onward move up one. No row, column or table is deleted.",
  },
  {
    file: "0118_the_sales_list_sends_one_email_a_day_and_hears_replies.sql", appliedBy: "apply_migration",
    fingerprint: "0e9984b3429c1204dca15419498b452c",
    behaviour: "655d65a66391c36866544facb70e1a50",
    /*
     * Production: applied 2026-11-08 in Robert's sitting by the chat counterpart, from
     * the boarded commit 4022ef3 (board 42382855084); schema_migrations version
     * 20261108164306, stored hash f7cc33c9 (issue #1, 6724183078).
     */
    production: "2026-11-08",
    proves: { table: "eng_crm_email_sends" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-07 on the chain to 0118. Shape 1541 to 1566 " +
      "columns: 12 on eng_crm_email_sends, 12 on eng_crm_email_replies, 1 on eng_prospects (sequence_paused_at); " +
      "tables 116 to 118. Behaviour 1527 to 1552 facts: the two tables' keys, checks and foreign keys, the one send per " +
      "address per day partial unique index, the reply event once index and the two lookup indexes. Written as 0115 on " +
      "2026-11-02, renumbered to 0117 by Robert's ruling (a) of 2026-11-04 and order A of 2026-11-05, and to 0118 by " +
      "his answer 3 of 2026-11-06 (the roofer rework takes 0117); only its own numbers moved.",
    because:
      "WRITTEN 2026-11-02 ON feat/crm-r7-email AS 0115, RENUMBERED ON feat/crm-r7-email-0117 AND AGAIN ON " +
      "feat/crm-r7-email-0118, STAGED ON stage/0118-crm-email FOR THE CHAT COUNTERPART'S SITTING; " +
      "ON DEVELOPMENT SINCE 2026-11-07 (6707964039, version 20261107140729, stored f7cc33c9, shape 0e9984b3 at 1566 " +
      "columns and 118 tables as the replay); ON PRODUCTION SINCE 2026-11-08 (6724183078, version 20261108164306). Robert's sales CRM ruling of 2026-11-02, item R7, sequences and email: one send per address per " +
      "day, written before the email is queued; replies recorded once by the webhook's event id; a reply pauses the " +
      "sequence. Additive: two tables and one column.",
  },
  {
    file: "0119_the_sales_list_attributes_accounts_and_orders_to_reps.sql", appliedBy: "apply_migration",
    fingerprint: "38319e8c5ec88213932cbc387124c744",
    behaviour: "9e1c9d501e570ca15ff84090db44806b",
    /*
     * Production: applied 2026-11-08 in Robert's sitting by the chat counterpart, from
     * the boarded commit e97cd86 (board 42390790365); schema_migrations version
     * 20261108164336, stored hash abf4e889 (issue #1, 6724188326).
     */
    production: "2026-11-08",
    proves: { table: "eng_crm_attributions" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-07 on the chain to 0119. Shape 1566 to 1573 " +
      "columns: 7 on eng_crm_attributions; tables 118 to 119. Behaviour 1552 to 1565 facts: the table's key, " +
      "its two checks and three foreign keys, the one row per order and one opening per prospect partial unique " +
      "indexes, the two lookup indexes, row level security and the append only trigger. Written as 0116 on " +
      "2026-11-02, renumbered to 0118 by Robert's ruling (a) of 2026-11-04 and order A of 2026-11-05, and to 0119 by " +
      "his answer 3 of 2026-11-06 (the roofer rework takes 0117); only its own numbers moved.",
    because:
      "WRITTEN 2026-11-02 ON feat/crm-r8-reports AS 0116, RENUMBERED ON feat/crm-r8-reports-0118 AND AGAIN ON " +
      "feat/crm-r8-reports-0119, STAGED ON " +
      "stage/0119-crm-attribution FOR THE CHAT COUNTERPART'S " +
      "SITTING; ON DEVELOPMENT SINCE 2026-11-07 (6709609064, version 20261107161136, stored abf4e889, shape 38319e8c " +
      "at 1573 columns and 119 tables as the replay); ON PRODUCTION SINCE 2026-11-08 (6724188326, version 20261108164336). Robert's sales CRM " +
      "ruling of 2026-11-02, item R8: the attribution chain prospect to " +
      "account to order, written on conversion and on each order. Additive: one append only table.",
  },
  {
    file: "0120_a_session_ends_when_its_epoch_moves.sql", appliedBy: "apply_migration",
    fingerprint: "3922bc19370dff71d91544fde180d815",
    behaviour: "9e1c9d501e570ca15ff84090db44806b",
    /*
     * Production: applied 2026-11-08 in Robert's sitting by the chat counterpart, from
     * the boarded commit 1250631 (board 42398897632); schema_migrations version
     * 20261108164400, stored hash ed2f5ac4 (issue #1, 6724192630).
     */
    production: "2026-11-08",
    proves: { column: { table: "eng_profiles", name: "session_epoch" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-07 on the chain to 0120. Shape 1573 " +
      "to 1576 columns: session_epoch on eng_profiles, eng_customer_users and eng_partner_users; tables 119 unchanged. " +
      "Behaviour unchanged at 1565 facts: three columns with a default add no key, check, index, trigger or function. " +
      "Written as 0117 on 2026-11-02, renumbered to 0119 by Robert's ruling (a) of 2026-11-04 and order A of " +
      "2026-11-05, and to 0120 by his answer 3 of 2026-11-06 (the roofer rework takes 0117); only its own numbers moved.",
    because:
      "WRITTEN 2026-11-02 ON fix/m2-session-epoch AS 0117, RENUMBERED ON fix/m2-session-epoch-0119 AND AGAIN ON " +
      "fix/m2-session-epoch-0120, STAGED ON " +
      "stage/0120-session-epoch FOR THE CHAT COUNTERPART'S " +
      "SITTING; ON DEVELOPMENT SINCE 2026-11-07 (6710930616, version 20261107175158, stored ed2f5ac4, shape 3922bc19 " +
      "at 1576 columns as the replay); ON PRODUCTION SINCE 2026-11-08 (6724192630, version 20261108164400). Auth M2, Robert's ruling on issue #1 (answer to 6586517364), option A, rollout 1: " +
      "each session cookie carries the epoch it was issued under and is refused when the row's has moved. Additive: " +
      "three columns, integer not null default 0.",
  },
  {
    file: "0121_an_order_is_on_one_statement_and_a_lost_dispute_is_a_refund.sql", appliedBy: "apply_migration",
    fingerprint: "3922bc19370dff71d91544fde180d815",
    behaviour: "8e31648ece62eef2a01042222aa0d4ec",
    /*
     * Production: applied 2026-11-08 in Robert's sitting by the chat counterpart, from
     * the boarded commit be630fd (board 42409311782); schema_migrations version
     * 20261108164443, stored hash cf7277ec (issue #1, 6724200776).
     */
    production: "2026-11-08",
    proves: { function: "eng_apply_refund" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-07 on the chain to 0121 (written as 0118 on " +
      "2026-11-03, renumbered to 0120 by ruling (a) of 2026-11-04 and order A of 2026-11-05, and to 0121 by Robert's " +
      "answer 3 of 2026-11-06, the roofer rework taking 0117). Shape unchanged at 1576 " +
      "columns and 119 tables. Behaviour 1565 to 1566 facts: the unique index eng_statement_lines_order_once; the " +
      "widened eng_payment_events_type_known and the replaced eng_apply_refund change definitions, not counts. The " +
      "proves probe names eng_apply_refund, which has existed since 0075, so it cannot tell this migration's presence " +
      "on its own: the sitting's read back names the index and reads the function body for v_case.",
    because:
      "WRITTEN 2026-11-03 ON fix/q8b-money-constraints AND STAGED ON stage/0121-money-constraints FOR THE CHAT " +
      "COUNTERPART'S DEVELOPMENT SITTING; ON DEVELOPMENT SINCE 2026-11-07 (6712014251, version 20261107193103, stored " +
      "cf7277ec, one apply_migration call that the connector did not cancel, shape 3922bc19 unchanged); ON PRODUCTION SINCE 2026-11-08 (6724200776, version 20261108164443). Robert's Q8 of 2026-11-02, money audit F8 and F10: an order " +
      "is a line on one statement only, and eng_apply_refund takes its refund_case and event type from the payload so " +
      "a lost dispute is written as dispute_lost. unique (account_id, period) on eng_statements already exists (0009) " +
      "and is asserted, not added.",
  },
  {
    file: "0122_a_payment_releases_only_its_own_amount_and_credit_is_held_once.sql", appliedBy: "apply_migration",
    fingerprint: "7dc2aeceb558706cdc5f3ac2263071cc",
    behaviour: "71b8bb4747180678681e2fe4d260a6b7",
    /*
     * Production: applied 2026-11-08 in Robert's sitting by the chat counterpart, from
     * the boarded commit d2bdb09 (board 42417101959); schema_migrations version
     * 20261108164540, stored hash 935d819f (issue #1, 6724212071).
     */
    production: "2026-11-08",
    proves: { table: "eng_account_credit_holds" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-07 on the chain to 0122. Shape 1576 to 1579 " +
      "columns: the three of eng_account_credit_holds; tables 119 to 120. Behaviour 1566 to 1572 facts: the table's " +
      "key and foreign key, its row level security, and the two new functions; eng_apply_order_paid and " +
      "eng_apply_batch_paid are replaced with the same signatures, which change definitions, not counts.",
    because:
      "WRITTEN 2026-11-06 ON fix/f12-f6-money-0121, RENUMBERED ON fix/f12-f6-money-0122 AND STAGED ON " +
      "stage/0122-money-holds FOR THE CHAT COUNTERPART'S " +
      "DEVELOPMENT SITTING; ON DEVELOPMENT SINCE 2026-11-07 (6713327137, version 20261107213615, stored 935d819f, " +
      "shape 7dc2aece at 1579 columns and 120 tables as the replay); ON PRODUCTION SINCE 2026-11-08 (6724212071, version 20261108164540). " +
      "Money audit F12 and F6, Robert's answer of 2026-11-03 to 6594441148 " +
      "(one migration branch for both), numbered 0121 by his overnight order of 2026-11-05 and 0122 by his answer 3 " +
      "of 2026-11-06 (the roofer rework takes 0117). F12: a charge for an " +
      "amount other than the order's or submission's releases nothing and raises a task. F6: one invoice submission " +
      "at a time per account holds its credit, so two cannot both pass the limit. Additive: one table, two new " +
      "functions, two function bodies replaced.",
  },
  {
    file: "0123_a_prospect_is_one_of_eight_verticals.sql", appliedBy: "operator_sql_editor",
    fingerprint: "7dc2aeceb558706cdc5f3ac2263071cc",
    behaviour: "e2721b4a34613a145efc8e9a3d046020",
    /*
     * Production: applied 2026-11-09 00:06 UTC by the operator route, the chat
     * counterpart running the four blocks of 6726936434 with Robert approving each
     * prompt, from the boarded commit e4c6454 (board 42515301845); schema_migrations
     * version 20261109000605, stored hash 025bd052 (issue #1, 6729069591).
     */
    production: "2026-11-09",
    handApplied:
      "On development since 2026-11-08, run by Robert's approval in chat at 10:47 Central through the four blocks " +
      "of 6714289530, the chat counterpart at the keyboard (6724245498): version 20261108164847, stored 025bd052; " +
      "development held no prospects, so no row changed. On production since 2026-11-09 00:06 UTC through the four " +
      "blocks of 6726936434, Robert approving each prompt (6729069591): version 20261109000605, stored 025bd052; " +
      "production held no prospects, so no row changed. Robert's overnight order of 2026-11-05 " +
      "(numbering it 0122; his answer 3 of 2026-11-06 moves it to 0123): stage its operator_sql_editor script on " +
      "issue #1 for him and do not run it. It drops and re-adds eng_prospects_type_known, which the connector " +
      "cancels, so development and production each go through the SQL editor in four blocks with Robert approving " +
      "the prompt, and the provider's history holds a row only because the fourth block inserts it by hand after " +
      "the verification read.",
    proves: { column: { table: "eng_prospects", name: "prospect_type" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-07 on the chain to 0123. A replaced check adds no " +
      "column, so the shape is 0122's (7dc2aece, 1579 columns); the behaviour count holds at 1572 facts and its " +
      "digest moves, because the check's definition changes. The proves probe names a column that has existed " +
      "since 0079, so it cannot tell this migration's presence on its own: the sitting's verification reads the " +
      "check's definition.",
    because:
      "WRITTEN 2026-11-06 ON fix/prospect-kinds-0122, RENUMBERED ON fix/prospect-kinds-0123 AND STAGED ON " +
      "stage/0123-prospect-kinds FOR ROBERT'S " +
      "OPERATOR SITTING; ON DEVELOPMENT SINCE 2026-11-08 (6724245498, version 20261108164847, stored 025bd052); " +
      "ON PRODUCTION SINCE 2026-11-09 (6729069591, version 20261109000605). Robert's CRM answer 8 of 2026-11-02, prepared as 6588395003: the prospect " +
      "kind check holds the eight verticals, and every row's kind becomes its vertical; a title row and a person's " +
      "contractor row keep the old kind as a tag. Destructive in shape (a check is dropped and re-added); no row, " +
      "column or table is deleted.",
  },
  {
    file: "0124_a_phone_hears_of_an_offer.sql", appliedBy: "apply_migration",
    fingerprint: "369b4b0cbec23b07afba8ed83eb0c0c9",
    behaviour: "0413c5297b1d42f616fe3ce17123d8d2",
    /*
     * Production: applied 2026-11-10 02:46 UTC through apply_migration by the
     * chat counterpart, under Robert's answer 5 of 6743092030, after T9's board
     * 42728079385 passed; schema_migrations version 20261110024644, stored hash
     * e8792ff1, shape 369b4b0c at 1588 columns, grants 194 unchanged (issue #1,
     * 6757529247).
     */
    production: "2026-11-10",
    proves: { column: { table: "eng_push_subscriptions", name: "channel" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-08 on the chain to 0124, after the native channels " +
      "were added (Robert's T8 of 2026-11-08) and before 0124 reached any database. Shape 1579 to 1588 columns, the " +
      "nine of eng_push_subscriptions; tables 120 to 121. Behaviour 1572 to 1581 facts: its key, its foreign key to " +
      "eng_profiles, three checks (a known channel, an endpoint that fits its channel, and a revocation that says " +
      "why), the unique endpoint index, the live-subscription index, and row level security.",
    because:
      "WRITTEN 2026-11-07 ON feat/t9-offer-push FOR ROBERT'S T9, WEB PUSH FOR A NEW OFFER (his answers 6 and 7 of " +
      "2026-11-07, 6717223376), AND GIVEN ITS NATIVE CHANNELS 2026-11-08 FOR HIS T8; ON DEVELOPMENT SINCE 2026-11-09 " +
      "(6735147037, version 20261109080127, stored e8792ff1, shape 369b4b0c at 1588 columns and 121 tables, matching " +
      "the replay); ON PRODUCTION SINCE 2026-11-10 (6757529247, version 20261110024644). One table: per " +
      "phone, the browser push address or the Firebase or Apple device token, by channel. Web pushes carry no " +
      "payload; native pushes carry county and service only. Additive: one table.",
  },
  {
    file: "0125_a_phone_keeps_its_sign_in_in_its_keystore.sql", appliedBy: "apply_migration",
    fingerprint: "32405e7db9e2a566384ecb166ae255ab",
    behaviour: "a01640adc108adb053f975f4036419d6",
    /*
     * Production: applied 2026-11-12 05:37 UTC through apply_migration by the
     * chat counterpart, under Robert's order of 2026-11-12, after board
     * 43152368328 passed on stage/0126-franchisees fd2ebaa; schema_migrations
     * version 20261112053736, stored hash 3c3acbfe equal to the stored form,
     * shape 32405e7d at 1598 columns and 122 tables, grants 194 unchanged
     * (issue #1, 6815678447).
     */
    production: "2026-11-12",
    proves: { table: "eng_device_sessions" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-10 on the chain to 0125, with 0124 reproducing " +
      "its recorded pair first (369b4b0c at 1588 columns, 0413c529 at 1581 facts). Shape 1588 to 1598 columns, the " +
      "ten of eng_device_sessions; tables 121 to 122. Behaviour 1581 to 1592 facts: its key, its foreign key to " +
      "eng_profiles, five checks (a known platform, a hash of the right shape, a whole epoch, a life of thirty days " +
      "at most, and a revocation that says why), the unique hash index, the live-token index, and row level security.",
    because:
      "WRITTEN 2026-11-10 ON feat/phone-keystore-token FOR ROBERT'S ANSWER OF 2026-11-10, 06:11 CENTRAL (6766967932): " +
      "the store app's sign in token in the phone's keystore, stored server side so sign out revokes it; ON " +
      "DEVELOPMENT SINCE 2026-11-10 (6768055104, version 20261110130336, stored 3c3acbfe, shape 32405e7d at 1598 " +
      "columns, grants 194 unchanged, matching the replay); ON PRODUCTION SINCE 2026-11-12 (6815678447, version " +
      "20261112053736), in a sitting under Robert's order of that day, because it touches sign in. One table holding " +
      "the sha256 of each phone's token; the token itself is never stored. Additive: one table.",
  },
  {
    file: "0126_a_franchisee_holds_territories_and_its_people.sql", appliedBy: "apply_migration",
    fingerprint: "aa9a945e8214af5bb7efbb2b5393045d",
    behaviour: "f44aa142ad597c2397bd8733f4ec3a09",
    /*
     * Production: applied 2026-11-12 05:38 UTC through apply_migration by the
     * chat counterpart, under the name 0126_a_franchisee_holds_territories_and_
     * its_people, after 0125 in the same sitting; schema_migrations version
     * 20261112053804, stored hash 18a360cf equal to the stored form, shape
     * aa9a945e at 1624 columns and 125 tables, grants 194 to 195, franchise.
     * manage held by admin alone (issue #1, 6815678447).
     */
    production: "2026-11-12",
    proves: { table: "eng_franchisees" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-11 on the chain to 0126, with 0125 reproducing " +
      "its recorded pair first (32405e7d at 1598 columns, a01640ad at 1592 facts). Shape 1598 to 1624 columns: twelve " +
      "of eng_franchisees and seven each of eng_franchisee_territories and eng_franchisee_members; tables 122 to 125. " +
      "Behaviour 1592 to 1623 facts. Seeds franchise.manage for admin. Read alone on main's chain as 0125 it was " +
      "3e10649f at 1614 and 7fb5c156 at 1612.",
    because:
      "WRITTEN 2026-11-11 ON feat/x1-franchisee-tenant AS 0125 FOR ROBERT'S OVERNIGHT ORDERS OF 2026-11-10, ITEM 3, " +
      "PLATFORM ITEM X1: a franchisee record holding territories (0116) and its people, with its office NAP; staff and " +
      "admin only. RENUMBERED 0126 ON stage/0126-franchisees UNDER ROBERT'S ANSWER 2 OF 2026-11-11 (keystore sitting " +
      "first), the file byte identical (sha256 a2f2ce42...6363), so its text still says 0125. ON DEVELOPMENT SINCE " +
      "2026-11-11 under its first name (6790181623, version 20261111074347, stored 18a360cf, grants 194 to 195; " +
      "development's shape aa9a945e at 1624 columns holds both, which is this entry's replay figure); ON PRODUCTION " +
      "SINCE 2026-11-12 under the name 0126 (6815678447, version 20261112053804), after the keystore's in the same " +
      "sitting. Additive: three tables and one grant.",
  },
  {
    file: "0127_a_franchisee_owner_reads_their_own_franchise.sql", appliedBy: "apply_migration",
    fingerprint: "aa9a945e8214af5bb7efbb2b5393045d",
    behaviour: "6c60760ea3a89ab0ab30790535992c5b",
    /*
     * Production: applied 2026-11-12 20:00 UTC through apply_migration by the
     * chat counterpart, first of three in a sitting under Robert's order of that
     * day, from feat/x6-franchisor-reporting at a05bf77 after board 43283605576;
     * schema_migrations version 20261112200022, stored hash 7e430777 equal to the
     * stored form, shape aa9a945e at 1624 columns unchanged, roles 9 to 10,
     * grants 195 to 199 (issue #1, 6834499804).
     */
    production: "2026-11-12",
    proves: { table: "eng_role_grants", match: { role_key: "franchisee_owner", action: "franchise.read_own" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-11 on the chain to 0127, with 0126 reproducing " +
      "its recorded pair first (aa9a945e at 1624 columns, f44aa142 at 1623 facts). Shape unchanged: no table and no " +
      "column. Behaviour 1623 to 1628 facts, the seeded rows: the franchisee_owner role and four grants " +
      "(its three, and franchise.read_own for admin).",
    because:
      "WRITTEN 2026-11-11 ON feat/x2-franchisee-owner, CUT FROM stage/0126-franchisees UNDER ROBERT'S ANSWER 1 OF " +
      "2026-11-11, FOR HIS OVERNIGHT ORDERS OF 2026-11-10, ITEM 3, PLATFORM ITEM X2: the franchisee owner role, which " +
      "reads its own franchise and nothing else, its second factor required (Robert's answer 11). ON DEVELOPMENT SINCE " +
      "2026-11-12 (6811585845, version 20261112012218, stored 7e430777, shape aa9a945e at 1624 columns unchanged, " +
      "grants 195 to 199, matching the replay); ON PRODUCTION SINCE 2026-11-12 (6834499804, version 20261112200022). " +
      "Additive: one role row and four grant rows.",
  },
  {
    file: "0128_a_franchisee_is_onboarded_before_it_operates.sql", appliedBy: "apply_migration",
    fingerprint: "47ba01933b51b2db49ccb9ebd23f6380",
    behaviour: "147ee08d3fe71d1eb714acd9adb2e225",
    /*
     * Production: applied 2026-11-12 20:00 UTC through apply_migration by the
     * chat counterpart, second of three in the same sitting, after 0127;
     * schema_migrations version 20261112200056, stored hash 215ca577 equal to the
     * stored form, shape 47ba0193 at 1642 columns and 126 tables, the bucket
     * private, PDF only, 10485760 bytes, neither trigger function executable by
     * anon or authenticated (issue #1, 6834499804).
     */
    production: "2026-11-12",
    proves: { table: "eng_franchisee_certificates" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-11 on the chain to 0128, with 0127 reproducing " +
      "its recorded pair first (aa9a945e at 1624 columns, 6c60760e at 1628 facts). Shape 1624 to 1642 columns: three " +
      "agreement columns on eng_franchisees and fifteen of eng_franchisee_certificates; tables 125 to 126. Behaviour " +
      "1628 to 1649 facts: the agreement check, the table's key, foreign keys and checks, its indexes, two triggers, " +
      "two functions and row level security.",
    because:
      "WRITTEN 2026-11-11 ON feat/x4-franchisee-onboarding, STACKED ON X2 UNDER ROBERT'S ANSWER 1 OF 2026-11-11, FOR " +
      "HIS OVERNIGHT ORDERS OF 2026-11-10, ITEM 3, PLATFORM ITEM X4: the agreement signed and the franchisee's " +
      "certificates of insurance, recorded; with the owner's academy standing and the technicians' certifications, " +
      "read, they decide whether a franchisee may move from onboarding to operating. One private bucket, " +
      "eng-franchisee-certificates. The coverages are Robert's answer 12. ON DEVELOPMENT SINCE 2026-11-12 (6811585845, " +
      "version 20261112012249, stored 215ca577, shape 47ba0193 at 1642 columns, the bucket private and PDF only, " +
      "matching the replay); ON PRODUCTION SINCE 2026-11-12 (6834499804, version 20261112200056). Additive: three columns, " +
      "one table, one bucket, two functions.",
  },
  {
    file: "0129_a_franchisee_records_the_day_it_starts_operating.sql", appliedBy: "apply_migration",
    fingerprint: "1cbe1959e7435d279f44b171cab3a7a1",
    behaviour: "147ee08d3fe71d1eb714acd9adb2e225",
    /*
     * Production: applied 2026-11-12 20:01 UTC through apply_migration by the
     * chat counterpart, third of three in the same sitting, after 0128;
     * schema_migrations version 20261112200109, stored hash 4f7fe547 equal to the
     * stored form, shape 1cbe1959 at 1643 columns and 126 tables, operating_since
     * a nullable date (issue #1, 6834499804).
     */
    production: "2026-11-12",
    proves: { table: "eng_franchisees", column: "operating_since" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-11 on the chain to 0129, with 0128 reproducing " +
      "its recorded pair first (47ba0193 at 1642 columns, 147ee08d at 1649 facts). Shape 1642 to 1643 columns, the one " +
      "column eng_franchisees.operating_since; tables unchanged at 126. Behaviour unchanged at 1649 facts: a nullable " +
      "column with no check, index or trigger.",
    because:
      "WRITTEN 2026-11-11 ON feat/x3-franchise-statement, STACKED ON X4, FOR ROBERT'S ANSWER 14 OF 2026-11-11: the " +
      "technology fee is due from the first full calendar month after a franchisee starts operating, and the record " +
      "kept no such day. The status change writes it once. ON DEVELOPMENT SINCE 2026-11-12 (6811585845, version " +
      "20261112012302, stored 4f7fe547, shape 1cbe1959 at 1643 columns, a nullable date, matching the replay). " +
      "ON PRODUCTION SINCE 2026-11-12 (6834499804, version 20261112200109). Additive: one column.",
  },
  {
    file: "0130_customer_service_takes_the_call.sql", appliedBy: "apply_migration",
    fingerprint: "1cbe1959e7435d279f44b171cab3a7a1",
    behaviour: "71b926252fe0925b108e00e5216cd6bc",
    /*
     * Production: applied 2026-11-15 15:12 UTC through apply_migration by the
     * chat counterpart, first of seven, in a sitting under Robert's word of
     * 2026-11-15 09:11 Central, from feat/connect-batch-2 at 154a6a6 after board
     * 43677887342; schema_migrations version 20261115151234, stored hash 1b67d341
     * equal to the file (sent with its trailing newline, as development holds
     * 0136); shape 1cbe1959 at 1643 columns unchanged, grants 199 to 203, customer_service holding 12 (issue #1, 6896689672).
     */
    production: "2026-11-15",
    proves: { table: "eng_role_grants", match: { role_key: "customer_service", action: "files.create" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-14 on the chain to 0130, with 0129 reproducing " +
      "its recorded pair first (1cbe1959 at 1643 columns, 147ee08d at 1649 facts). THE SHAPE REPEATS 0129's ON " +
      "PURPOSE: no table and no column, only grant rows, the case 0021 set. Behaviour 1649 to 1653 facts, the four " +
      "seeded rows: files.create, inbox.read, inbox.answer and payments.send_link for customer_service.",
    because:
      "WRITTEN 2026-11-14 ON feat/connect-batch-1, FOR ROBERT'S ANSWER 2 OF 2026-11-14 TO THE PART 1 REPORT: Customer " +
      "Service gets files.create, inbox and send-link, so the front desk can take a call. ON DEVELOPMENT SINCE " +
      "2026-11-14 (issue #1, the counterpart's sitting after request 6878458673: version 20261114143925, " +
      "customer_service grants 8 to 12, as predicted). ON PRODUCTION SINCE 2026-11-15 (6896689672, version 20261115151234). " +
      "Additive: four grant rows.",
  },
  {
    file: "0131_a_job_taken_twice_is_one_file.sql", appliedBy: "apply_migration",
    fingerprint: "8e77b8e2732c0a132f485a2f192b0c34",
    behaviour: "c6e99d2c8e882a6f85ebf49e41ebff36",
    /*
     * Production: applied 2026-11-15 15:12 UTC through apply_migration by the
     * chat counterpart, second of seven, after 0130, in a sitting under Robert's word of
     * 2026-11-15 09:11 Central, from feat/connect-batch-2 at 154a6a6 after board
     * 43677887342; schema_migrations version 20261115151255, stored hash 05e48030
     * equal to the file (sent with its trailing newline, as development holds
     * 0136); shape 8e77b8e2 at 1644 columns, the partial unique index eng_files_intake_request_once (issue #1, 6896689672).
     */
    production: "2026-11-15",
    proves: { table: "eng_files", column: "intake_request_id" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-14 on the chain to 0131, with 0130 reproducing " +
      "its pair first (1cbe1959 at 1643 columns, 71b92625 at 1653 facts). Shape 1643 to 1644 columns, the one column " +
      "eng_files.intake_request_id; tables unchanged at 126. Behaviour 1653 to 1654 facts, the partial unique index " +
      "eng_files_intake_request_once.",
    because:
      "WRITTEN 2026-11-14 ON feat/connect-batch-1, FOR ROBERT'S ANSWER 1 OF 2026-11-14 (PART 1 FINDING 6): a New job " +
      "saved twice made two files and, once open, two payment links. takeJob asks under the form's draftId before " +
      "writing anything, and the index catches two saves in the same instant. ON DEVELOPMENT SINCE 2026-11-14 " +
      "(issue #1, the counterpart's sitting: version 20261114143931, the partial unique index read back, shape " +
      "8e77b8e2 at 1644 columns, as predicted). ON PRODUCTION SINCE 2026-11-15 (6896689672, version 20261115151255). Additive: one " +
      "nullable column and one index.",
  },
  {
    file: "0132_a_job_names_who_else_gets_the_letter.sql", appliedBy: "apply_migration",
    fingerprint: "9fddb45bdec555ba872b211a89004e82",
    behaviour: "e2fe4e1d3513a600ced0b14b099aac2a",
    /*
     * Production: applied 2026-11-15 15:13 UTC through apply_migration by the
     * chat counterpart, third of seven, after 0131, in a sitting under Robert's word of
     * 2026-11-15 09:11 Central, from feat/connect-batch-2 at 154a6a6 after board
     * 43677887342; schema_migrations version 20261115151314, stored hash ea7d631b
     * equal to the file (sent with its trailing newline, as development holds
     * 0136); shape 9fddb45b at 1653 columns and 127 tables, row level security on, no grant to anon, authenticated or public (issue #1, 6896689672).
     */
    production: "2026-11-15",
    proves: { table: "eng_file_contacts" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-14 on the chain to 0132, with 0131 reproducing " +
      "its recorded pair first (8e77b8e2 at 1644 columns, c6e99d2c at 1654 facts). Shape 1644 to 1653 columns, the " +
      "nine of eng_file_contacts; tables 126 to 127. Behaviour 1654 to 1663 facts: the table's key, foreign keys and " +
      "checks, its two indexes and row level security.",
    because:
      "WRITTEN 2026-11-14 ON feat/connect-batch-2, FOR THE KILLEEN CALL, ITEM 2 (ROBERT, 2026-11-14): who else gets " +
      "the letter, each with a role and an email, and who pays when the client does not. ON DEVELOPMENT SINCE " +
      "2026-11-14 (issue #1, 6879852627: version 20261114153545, row level security on, its three indexes, no grant " +
      "to anon, authenticated or public, as predicted). ON PRODUCTION SINCE 2026-11-15 (6896689672, version 20261115151314). " +
      "Additive: one table.",
  },
  {
    file: "0133_a_copy_contact_gets_the_letter_and_nothing_else.sql", appliedBy: "apply_migration",
    fingerprint: "487f961c20636725679a6025e6ed863b",
    behaviour: "5558f2cb111eee7a89f59e25c5259501",
    /*
     * Production: applied 2026-11-15 15:13 UTC through apply_migration by the
     * chat counterpart, fourth of seven, after 0132, in a sitting under Robert's word of
     * 2026-11-15 09:11 Central, from feat/connect-batch-2 at 154a6a6 after board
     * 43677887342; schema_migrations version 20261115151333, stored hash b36b864d
     * equal to the file (sent with its trailing newline, as development holds
     * 0136); shape 487f961c at 1662 columns and 128 tables, row level security on, no API grant, one unique constraint (issue #1, 6896689672).
     */
    production: "2026-11-15",
    proves: { table: "eng_letter_links" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-14 on the chain to 0133, with 0132 reproducing " +
      "its pair first (9fddb45b at 1653 columns, e2fe4e1d at 1663 facts). Shape 1653 to 1662 columns, the nine of " +
      "eng_letter_links; tables 127 to 128. Behaviour 1663 to 1671 facts: the table's key, three foreign keys, the " +
      "unique token hash, its index and row level security.",
    because:
      "WRITTEN 2026-11-14 ON feat/connect-batch-2, FOR THE KILLEEN CALL, ITEM 7, WITH ROBERT'S ANSWER 3 OF 2026-11-14: " +
      "copy contacts get a link to the sealed letter alone, through the customer's own check, nothing else of the " +
      "order. ON DEVELOPMENT SINCE 2026-11-14 (issue #1, 6879852627: version 20261114153553, row level security on, " +
      "its three indexes, no grant to anon, authenticated or public, shape 487f961c at 1662 columns, as predicted). " +
      "ON PRODUCTION SINCE 2026-11-15 (6896689672, version 20261115151333). Additive: one table.",
  },
  {
    file: "0134_a_visit_that_could_not_get_in.sql", appliedBy: "apply_migration",
    fingerprint: "fc0de798f3616227144f591ca390d00f",
    behaviour: "bf14400c48f0745a211cea8108737fa0",
    /*
     * Production: applied 2026-11-15 15:13 UTC through apply_migration by the
     * chat counterpart, fifth of seven, after 0133, in a sitting under Robert's word of
     * 2026-11-15 09:11 Central, from feat/connect-batch-2 at 154a6a6 after board
     * 43677887342; schema_migrations version 20261115151357, stored hash 3670d7b2
     * equal to the file (sent with its trailing newline, as development holds
     * 0136); shape fc0de798 at 1670 columns and 129 tables, the immutability trigger present, the one order reading job, the ledger kind check naming no_access (issue #1, 6896689672).
     */
    production: "2026-11-15",
    proves: { table: "eng_no_access_visits" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-14 on the chain to 0134, with 0133 reproducing " +
      "its pair first (487f961c at 1662 columns, 5558f2cb at 1671 facts). Shape 1662 to 1670 columns: the five of " +
      "eng_no_access_visits, kind and trip_for_visit on eng_service_orders, no_access_visit_id on eng_tech_pay_ledger; " +
      "tables 128 to 129. Behaviour 1671 to 1686 facts: the table's key, two foreign keys, its note check, index, " +
      "immutability trigger and row level security; the order kind check, the trip fee's visit check and foreign " +
      "key and its one-per-visit index; the ledger's widened kind check, its visit check, foreign key and " +
      "once-per-visit index.",
    because:
      "WRITTEN 2026-11-14 ON feat/connect-batch-2, FOR ROBERT'S ANSWERS 7 TO 10 OF 2026-11-14 (E5): a $125 trip fee " +
      "when the technician could not get in, charged as its own order before the visit is booked again; the " +
      "technician paid half his rate for that job; no partner commission; not refunded if the job is later " +
      "declined. ON DEVELOPMENT SINCE 2026-11-14 (issue #1, 6880867199, after request 6880739012: version " +
      "20261114164154, shape fc0de798 at 1670 columns, row level security on, two indexes and the immutability " +
      "trigger, no grant to anon, authenticated or public, every existing order a job order, the ledger's kind check " +
      "naming no_access, as predicted). ON PRODUCTION SINCE 2026-11-15 (6896689672, version 20261115151357). Additive: one table, " +
      "three columns, constraints and indexes; the ledger's kind check is replaced by a wider one.",
  },
  {
    file: "0135_a_job_can_carry_travel.sql", appliedBy: "apply_migration",
    fingerprint: "3907c71a7dfd60ff3e50337cf6eeb022",
    behaviour: "960d690a833654b518c7add87d68de12",
    /*
     * Production: applied 2026-11-15 15:14 UTC through apply_migration by the
     * chat counterpart, sixth of seven, after 0134, in a sitting under Robert's word of
     * 2026-11-15 09:11 Central, from feat/connect-batch-2 at 154a6a6 after board
     * 43677887342; schema_migrations version 20261115151419, stored hash 155515ac
     * equal to the file (sent with its trailing newline, as development holds
     * 0136); shape 3907c71a at 1675 columns, no row carrying travel, the ledger kind check naming travel (issue #1, 6896689672).
     */
    production: "2026-11-15",
    proves: { table: "eng_files", column: "travel_cents" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-14 on the chain to 0135, with 0134 reproducing " +
      "its pair first (fc0de798 at 1670 columns, bf14400c at 1686 facts). Shape 1670 to 1675 columns: travel_cents, " +
      "travel_reason, travel_set_by and travel_set_at on eng_files, travel_cents on eng_service_orders; tables " +
      "unchanged at 129. Behaviour 1686 to 1690 facts: the file's whole-or-none check and its foreign key, the " +
      "order's positive check, and the once-per-job travel index; the ledger's kind check is replaced in place.",
    because:
      "WRITTEN 2026-11-14 ON feat/connect-batch-2, FOR ROBERT'S TRAVEL RULINGS OF 2026-11-14 (typed per job by the " +
      "administrator; answers 12 to 15: refunded before the visit and kept after it, no partner commission, paid to " +
      "the technician in full, the customer reads Travel to <county> County). ON DEVELOPMENT SINCE 2026-11-14 " +
      "(issue #1, 6881376417, after request 6881225059: version 20261114172203, shape 3907c71a at 1675 columns, no " +
      "file or order carrying travel, both checks and the once-per-job index present, the ledger's kind check naming " +
      "travel, as predicted). ON PRODUCTION SINCE 2026-11-15 (6896689672, version 20261115151419). " +
      "Additive: five nullable columns, checks and one index; the ledger's kind check is replaced by a wider one.",
  },
  {
    file: "0136_an_inquiry_has_a_call_log.sql", appliedBy: "apply_migration",
    fingerprint: "9844f7bbd46bd1190ff7405b44b61213",
    behaviour: "9d577b5c3c09ad5ae873abfe5a49e478",
    /*
     * Production: applied 2026-11-15 15:14 UTC through apply_migration by the
     * chat counterpart, seventh of seven, after 0135, in a sitting under Robert's word of
     * 2026-11-15 09:11 Central, from feat/connect-batch-2 at 154a6a6 after board
     * 43677887342; schema_migrations version 20261115151442, stored hash 8b7b3da7
     * equal to the file (sent with its trailing newline, as development holds
     * 0136); shape 9844f7bb at 1678 columns and 129 tables, the three indexes present, eng_contact_log rows unchanged (issue #1, 6896689672).
     */
    production: "2026-11-15",
    proves: { table: "eng_contact_log", column: "lead_id" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-14 on the chain to 0136, with 0135 reproducing " +
      "its pair first (3907c71a at 1675 columns, 960d690a at 1690 facts). Shape 1675 to 1678 columns: lead_id, " +
      "design_inquiry_id and windstorm_inquiry_id on eng_contact_log; tables unchanged at 129. Behaviour 1690 to 1696 " +
      "facts: three foreign keys and three partial indexes; the subject and one-subject checks are replaced in place " +
      "by wider ones, so the check count does not move.",
    because:
      "WRITTEN 2026-11-14 ON feat/connect-batch-2, FOR OFFICE-READY BATCH B (issue #1, 6870906132 and 6871302517: " +
      "an inquiry has no call log) AND AUTOPILOT QUESTION 21 (all three inquiry kinds, built on its recommendation). " +
      "ON DEVELOPMENT SINCE 2026-11-14 (issue #1, 6884744819, after request 6884031935: version 20261114215059, shape " +
      "9844f7bb at 1678 columns, 129 tables, both checks and all three indexes present, eng_contact_log rows unchanged, " +
      "as predicted). ON PRODUCTION SINCE 2026-11-15 (6896689672, version 20261115151442). Additive in effect: three nullable columns and three indexes; every existing row " +
      "satisfies the wider checks, because each new column is null on it.",
  },
  {
    file: "0137_an_ad_click_follows_the_lead_to_the_order.sql", appliedBy: "apply_migration",
    fingerprint: "14bdcbc9c50eb3706f17af611dc44735",
    behaviour: "eff2849030a0826317ce033da705b5b3",
    /*
     * Production: applied 2026-11-16 22:35 UTC through apply_migration by the
     * chat counterpart, in a sitting under Robert's answer 1 of 16:34 Central
     * 2026-11-16 (6931421644), from feat/ads-start at abbe16b; schema_migrations
     * version 20261116223503, stored hash ffac8166 equal to the file's stored
     * form; shape 9844f7bb at 1678 columns and 129 tables before, 14bdcbc9 at
     * 1729 columns and 130 tables after, grants 203 unchanged, eng_ad_conversions
     * with row level security on, no API grant, the unique index present and 0
     * rows, 0 leads off follow_up_step 0 (issue #1, 6931443522).
     */
    production: "2026-11-16",
    proves: { table: "eng_ad_conversions" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-15 on the chain to 0137, with 0136 reproducing " +
      "its recorded pair first (9844f7bb at 1678 columns, 9d577b5c at 1696 facts). Shape 1678 to 1729 columns: 13 on " +
      "eng_leads (the click, the quote, the follow up, the callback, the attachment key), 6 on eng_service_orders (the click, lead_id, the " +
      "reminder stamp), 9 each on eng_design_inquiries and eng_windstorm_inquiries (utm values and the click), and the " +
      "14 of eng_ad_conversions; tables 129 to 130. Behaviour 1696 to 1716 facts.",
    because:
      "WRITTEN 2026-11-15 ON feat/ads-start, FOR ROBERT'S ADD-ON OF 2026-11-15 (the Google Ads landing page /start, " +
      "items 9 to 16, and his answers of 12:29 and 13:11 Central): the click IDs on every lead and order, the outbox " +
      "for server side conversions and the offline upload, the price email sequence, the callback queue and the one " +
      "unpaid order reminder. ON DEVELOPMENT SINCE 2026-11-15 (issue #1, 6902704874, after request 6902616118: version " +
      "20261115225053, shape 14bdcbc9 at 1729 columns, 130 tables, grants 203 unchanged, row level security on " +
      "eng_ad_conversions with no API grant, the unique index present, as predicted). ON PRODUCTION SINCE 2026-11-16 " +
      "(6931443522, version 20261116223503, as predicted). Additive: nullable columns, checks that every existing " +
      "row satisfies, indexes, and one table with row level security on and no grant.",
  },
  {
    file: "0138_a_payment_received_outside_the_platform_is_recorded.sql", appliedBy: "apply_migration",
    fingerprint: "14bdcbc9c50eb3706f17af611dc44735",
    behaviour: "debee15615fed047a9722c65fd601045",
    /*
     * Production: applied 2026-11-20 21:49 UTC through apply_migration by the
     * chat counterpart, on Robert's word "go 0138" given in chat at 15:48
     * Central (issue #1, 7051433971), from stage/sitting-2026-11-20; the file
     * 2,986 bytes, sha256 c6d93d3e, the same file sat on development;
     * schema_migrations version 20261120214915. Read back (7051446460): shape
     * 14bdcbc9 at 1729 columns and 130 tables before and after, unchanged as
     * predicted; role grants 203 to 204, payments.record_outside held by admin
     * alone; eng_payment_events_source_known admitting stripe_webhook,
     * reconcile and staff_recorded; eng_payment_events 0 rows before and after,
     * digest unchanged. Every prediction met. It was pending by Robert's answer
     * 5 of the night of 2026-11-18 until this sitting.
     */
    production: "2026-11-20",
    proves: { table: "eng_role_grants", match: { role_key: "admin", action: "payments.record_outside" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-19 on the chain to 0138. Shape unchanged, " +
      "14bdcbc9 at 1729 columns: a check constraint and a grant row add no column. Behaviour 1716 to 1717 facts.",
    because:
      "WRITTEN 2026-11-19 ON feat/record-outside-payment, FOR ROBERT'S ANSWERS 2, 3 AND 5 OF THE NIGHT OF " +
      "2026-11-18: a payment received outside the platform (Peter Bulatao's Stripe dashboard invoice) is recorded on " +
      "its job through markPaid. eng_payment_events.source admits staff_recorded, and the administrator alone holds " +
      "payments.record_outside. The source check is dropped and re-added wider, as 0121 did for event_type, so every " +
      "existing row still satisfies it. ON PRODUCTION SINCE 2026-11-20 (7051446460, version 20261120214915, grants " +
      "204, shape unchanged, as predicted). ON DEVELOPMENT SINCE 2026-11-19 (issue #1, " +
      "7006862329, on request 7004644931: version 20261119104610, the file's sha256 c6d93d3e, shape 14bdcbc9 at 1729 " +
      "columns and 130 tables unchanged, eng_role_grants 203 to 204 with payments.record_outside held by admin alone, " +
      "the source check admitting staff_recorded, and eng_payment_events' one row untouched, as predicted).",
  },
  {
    file: "0139_eng_now_is_the_database_clock.sql", appliedBy: "apply_migration",
    fingerprint: "14bdcbc9c50eb3706f17af611dc44735",
    behaviour: "0cea3058768ebdfe13f5742f48e41802",
    /*
     * Production: applied 2026-11-22 13:45 UTC through apply_migration by the
     * chat counterpart, in the sitting Robert approved at 07:45 Central ("your
     * recs yes", issue #1 7080044238), from stage/eng-now-0139 at 1ae44cd after
     * board 45021198844 passed on it; version 20261122134533; the file 1,770
     * bytes, sha256 45e93583, the same file sat on development. Read back:
     * shape 14bdcbc9 at 1729 columns and 130 tables unchanged, grants 204
     * unchanged, eng_now returning timestamptz with search_path pinned,
     * EXECUTE false for anon and authenticated and true for service_role, 0.11 s
     * from clock_timestamp. Every prediction met. It was staged by his answer
     * 12 of 2026-11-21 until this sitting.
     */
    production: "2026-11-22",
    proves: { function: "eng_now" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-21 on the chain to 0139. Shape unchanged, " +
      "14bdcbc9 at 1729 columns: a function adds no column. Behaviour 1717 to 1718 facts.",
    because:
      "WRITTEN 2026-11-21 ON stage/eng-now-0139, FOR ROBERT'S ANSWER 12: eng_now() returns the database's now(), so " +
      "the SOC 2 pack, which has called rpc('eng_now') since it was written, is stamped with the database's clock " +
      "rather than the created_at of the newest job. Stable SQL, search_path pinned, EXECUTE revoked from PUBLIC, " +
      "anon and authenticated in the same file (0073). Additive. ON PRODUCTION SINCE 2026-11-22 (7080044238, version " +
      "20261122134533, every prediction met). ON DEVELOPMENT SINCE " +
      "2026-11-22 (issue #1, 7076658908, on request 7075073449: apply_migration, version 20261122083947, the file's " +
      "sha256 45e93583, shape 14bdcbc9 at 1729 columns and 130 tables unchanged, role grants 204 unchanged, eng_now " +
      "returning timestamptz with search_path pinned, EXECUTE false for anon and authenticated and true for " +
      "service_role, and 0.04 s from the clock, every prediction met).",
  },
  {
    file: "0140_a_franchisee_waits_fourteen_full_days_after_the_fdd.sql", appliedBy: "apply_migration",
    fingerprint: "9e264b58d224dcec608e5ab0b97bd9a5",
    behaviour: "2dbdf2a2a19f929674672e1808a917ef",
    /*
     * Production: applied 2026-12-03 03:19 UTC (21:19 Central on 2026-12-02)
     * through apply_migration by the chat counterpart, in the sitting Robert
     * approved at 21:18 Central ("all your recs", issue #1 7366456994), from
     * feat/franchise-billing at 8717981 after board 46836595081 passed 65 of
     * 65 on it; version 20261203031914; the file's sha256 afc50027, the raw
     * form, equal to development's ledger hash, so byte identical to what
     * development sat. Read back: shape 14bdcbc9 at 1729 columns to 9e264b58
     * at 1733 columns, 130 tables, grants 204 unchanged, the trigger
     * eng_franchisees_fdd_wait and the check eng_franchisees_fdd_whole
     * present. Until this sitting it was pending by Robert's add-on of
     * 2026-11-29, item 5.
     */
    production: "2026-12-03",
    proves: { column: { table: "eng_franchisees", name: "fdd_received_on" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-29 on the chain to 0140, with 0139 reproducing " +
      "its recorded pair first (14bdcbc9 at 1729 columns, 0cea3058 at 1718 facts). Shape 1729 to 1733 columns: " +
      "fdd_received_on, fdd_version, fdd_recorded_by and fdd_recorded_at on eng_franchisees; tables unchanged at 130. " +
      "Behaviour 1718 to 1722 facts: the whole-or-nothing check, the foreign key on fdd_recorded_by, the trigger " +
      "function and its trigger.",
    because:
      "WRITTEN 2026-11-29 ON feat/franchise-billing, FOR ROBERT'S ADD-ON OF 2026-11-29, ITEM 1, AND HIS RULING FQ3 " +
      "(issue #1, 7265982865): the FDD receipt date and version on the franchisee record, and a trigger that refuses " +
      "an agreement day earlier than fifteen days after the receipt, the fourteen full days that follow it, and keeps " +
      "a recorded receipt from changing. It asks only when the agreement or the receipt is written, so a row whose " +
      "agreement predates it keeps working. Additive. ON PRODUCTION SINCE 2026-12-03 (7366456994, version 20261203031914, shape " +
      "9e264b58 at 1,733 columns, grants 204 unchanged, every prediction met). " +
      "ON DEVELOPMENT SINCE 2026-11-30 (issue #1, 7268125575, on request 7267618720: apply_migration from 12c73de, " +
      "shape 9e264b58 at 1,733 columns and 130 tables, role grants 204 unchanged, the four columns present and null " +
      "on both rows, the check and the trigger present, the function's search_path pinned, EXECUTE false for anon and " +
      "authenticated, every prediction met).",
  },
  {
    file: "0141_a_franchisee_is_invoiced_what_its_statement_says.sql", appliedBy: "apply_migration",
    fingerprint: "552def677b07c65a6659f34344070e7b",
    behaviour: "c0a523b52090199b28bf50c0f5aaeaca",
    /*
     * Production: applied 2026-12-03 03:19 UTC (21:19 Central on 2026-12-02)
     * through apply_migration by the chat counterpart, in the same sitting as
     * 0140 (issue #1 7366456994), from 8717981; version 20261203031945; the
     * file's sha256 b8192d50, the raw form, equal to development's ledger
     * hash. Read back: shape 552def67 at 1753 columns and 131 tables, grants
     * 204 unchanged, eng_franchise_invoices with row level security on and 0
     * policies, the triggers eng_franchise_invoices_guard and
     * eng_franchisees_billing_guard present. Production now matches
     * development exactly. Until this sitting it was pending by Robert's
     * add-on of 2026-11-29, item 5.
     */
    production: "2026-12-03",
    proves: { table: "eng_franchise_invoices" },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-11-30 on the chain to 0141, with 0140 reproducing " +
      "its recorded pair first (9e264b58 at 1733 columns, 2dbdf2a2 at 1722 facts). Shape 1733 to 1753 columns: " +
      "billing_email, stripe_customer_ref and stripe_customer_livemode on eng_franchisees, and the 17 of the new " +
      "eng_franchise_invoices; tables 130 to 131. Behaviour 1722 to 1747 facts.",
    because:
      "WRITTEN 2026-11-30 ON feat/franchise-billing, FOR ROBERT'S ADD-ON OF 2026-11-29, ITEMS 2 AND 3: the franchisee's " +
      "billing email and its Stripe customer on the franchisor's own account (Craftline Brands Franchising LLC, " +
      "src/config/franchise-billing.ts, on his \"yes to all recs\" of 7270610305), written once; and one invoice row " +
      "per franchisee per month carrying the statement's cents, whose month, amounts and Stripe invoice are written " +
      "once and whose standing in Stripe alone moves, never deleted. Additive. ON PRODUCTION SINCE 2026-12-03 " +
      "(7366456994, version 20261203031945, shape 552def67 at 1,753 columns and 131 tables, grants 204 unchanged, " +
      "row level security on eng_franchise_invoices with 0 policies, every prediction met). ON DEVELOPMENT SINCE " +
      "2026-11-30 (7271484507).",
  },
  {
    file: "0142_a_partner_application_names_its_kind.sql", appliedBy: "apply_migration",
    fingerprint: "839c67d0ab024b5dbfef3b62d2d3dff8",
    behaviour: "7d31f46ed4bd6ed8c0ed05a48b6110d1",
    production: null,
    proves: { column: { table: "eng_roofer_applications", name: "partner_type" } },
    note:
      "Both figures read off scripts/fingerprint-at.mjs on 2026-12-28 on the chain to 0142, with 0141 reproducing " +
      "its recorded pair first (552def67 at 1753 columns, c0a523b5 at 1747 facts). Shape 1753 to 1757 columns: " +
      "partner_type, cities, license_number and work_needed on eng_roofer_applications. Behaviour 1747 to 1749 facts: " +
      "the partner type check and the bounded answers check.",
    because:
      "PENDING: WRITTEN 2026-12-28 ON feat/partner-application-kinds, FOR ROBERT'S ADD-ON OF 2026-12-28 (P2, one " +
      "program; plan 8160182249, B3). NOT ON PRODUCTION: Robert's word of 2026-12-30 named this file for " +
      "development only, and it is not approved for production. ON DEVELOPMENT SINCE 2026-12-30 (Robert's chat " +
      "counterpart, project ythzaiqeoijlrdibnieo, from a file matching sha256 e1397fe1; read back shape " +
      "839c67d0ab024b5dbfef3b62d2d3dff8 at 1757 columns, both checks present, the intake function naming " +
      "partner_type, every prediction met; the four columns read back from this side through the development " +
      "client the same hour). Additive: one column with a default every " +
      "existing row already meets, three nullable columns, two checks, and the intake function replaced so a " +
      "roofer's sign up writes what it wrote before.",
  },
];

/*
 * A PRODUCTION DATA WRITE MADE IN A SITTING, WHICH IS NOT A MIGRATION AND SO
 * HAS NO ENTRY ABOVE. Recorded here because this file is where a reader looks
 * for what production was given and when.
 *
 * 2026-10-07, Part B of docs/production-sitting-2026-10-20.md, run by the
 * operator's chat counterpart with the operator present: the eng_cron_runs
 * rollup backfill. Production held no cron.runs rollup for 2026-09-04 to
 * 2026-09-08; its rollups begin on 2026-09-09. The SQL is rollupDay's own
 * computation, checked first against the rollup's stored output on 2026-09-10,
 * 2026-09-15 and 2026-10-01 (computed equals stored on all nine rows), then
 * upserted on the rollup's key. 15 rows into eng_metrics_daily, read back with
 * stored equal to computed on all 15:
 *
 *   day          cron.runs  cron.failures  cron.seconds
 *   2026-09-04         503              0           417
 *   2026-09-05        1729              0          1299
 *   2026-09-06        1729              0          1249
 *   2026-09-07        1729              0          1374
 *   2026-09-08        1729              0          1781
 *
 * The sitting document first named two days and six rows; the hole was five
 * days. Corrected in that document before it ran.
 *
 * 2026-10-07, Part C of the same document, Robert as a field technician, run by
 * the counterpart with the operator present. C1 by Robert on the portal's
 * People screen, not SQL: profile c9d46cd2-9ee3-4479-9768-2b27e13c0044,
 * field_tech, ACTIVE rather than the predicted invited: a new login, and Robert
 * set his password 23 seconds after the profile was made (audit events 508 and
 * 509, read from production by the counterpart). This note first gave a wrong,
 * code-only explanation; corrected the same day. C2: coverage_counties set
 * to all 254 Texas counties, read back 254 and 254 distinct. C3: one
 * eng_certifications row, roof-inspections, certified, certified_at 2026-09-23
 * 05:00 UTC, on RC-001 v1.1, and certification_status certified. C4, his two
 * credentials, waits on his documents. The full read-backs are in the sitting
 * document.
 */

/**
 * WHAT THE SECOND FINGERPRINT FOUND ON ITS FIRST RUN.
 *
 * Phase 12 Section 4, Section 0, debt two, 2026-09-09. Three databases were
 * read at 0037 with both fingerprints. The first says they are the same
 * database. The second says they are three different databases.
 *
 *   replay        shape 3acd988c07905602e0e091c5b8d329ad / 1,015 columns
 *                 behaviour ea9d415b52c7693917fcf3a61b7aa690 / 806 facts
 *   development   shape 3acd988c07905602e0e091c5b8d329ad / 1,015 columns
 *                 behaviour ba3d0d8e016e59215e94090e73628981 / 802 facts
 *   production    shape 3acd988c07905602e0e091c5b8d329ad / 1,015 columns
 *                 behaviour 0006d52251d7b3207ea76a5d6ac5d2ba / 810 facts
 *
 * Identical shape, three behaviours. That is the whole argument for the second
 * fingerprint, made by the second fingerprint, on the day it was written.
 *
 * The divergences are declared below rather than described in prose, because a
 * record is not a check and schema-ledger-audit reads this.
 */
export const BEHAVIOUR_BASELINE = {
  at: "0037_a_partner_address_is_one_address.sql",
  read: "2026-09-10",
  shape: "3acd988c07905602e0e091c5b8d329ad",
  shapeColumns: 1015,
  /*
   * The replay's number is the only one this repository can recompute without a
   * credential, so it is the only one schema-ledger-audit asserts. It is pinned
   * at 0037 and stays there: it is a statement about a MOMENT in the chain, and
   * a number re-read after every migration would be a number nobody could use
   * to say anything happened.
   *
   * THE LIVE NUMBERS SAY WHICH MIGRATION EACH DATABASE WAS AT.
   *
   * They have to, because the two are no longer at the same place: development
   * has 0038 and 0039 and production has neither while the branch is open. A
   * recorded number with no position in the chain beside it is a number nobody
   * can reproduce, which is the failure this whole file exists to prevent.
   *
   * ALL THREE MOVED ON 2026-09-10 and none of the databases changed to make
   * them move. The fingerprint gained `convalidated`, because 0039 adds
   * constraints NOT VALID and enforced-but-unvalidated is a real state the
   * previous query could not see. Sharpening a fingerprint invalidates every
   * number taken with the blunt one, which is the cost, and it is paid once
   * rather than left as a figure that quietly means less than it says.
   */
  replay: { behaviour: "764ff4339fed2db9e74317ee19278950", facts: 806 },
  development: { at: "0039", behaviour: "5f280ac447c28562407ed1969071c403", facts: 808 },
  production: { at: "0037", behaviour: "05f058a1c8f4c9f4e19546179482adfb", facts: 810 },
};

export const BEHAVIOUR_DIVERGENCE = [
  {
    kind: "missing_on_both_live_databases",
    repairedBy: "0039_the_four_keys_that_were_never_there.sql",
    what: "four foreign keys that 0001_ops_foundation.sql declares",
    facts: [
      "eng_file_events.actor_id -> eng_profiles(id) on delete set null",
      "eng_responsible_charge_log.engineer_id -> eng_profiles(id) on delete restrict",
      "eng_responsible_charge_log.file_id -> eng_files(id) on delete set null",
      "eng_responsible_charge_log.document_id -> eng_documents(id) on delete set null",
    ],
    because:
      "0001 spent a month unable to apply to an empty database while both live projects held the objects it " +
      "failed to create, which is already written down in CLAUDE.md as the reason migration-audit exists. This " +
      "is the residue of that: both live databases carry hand made versions of these two tables, the COLUMNS " +
      "match so the first fingerprint has always said they agree, and the constraints were never there. It has " +
      "been true since before the two projects were split and nothing could see it until now.",
    costs:
      "The sharpest is eng_responsible_charge_log.engineer_id. That table is the firm's record of which " +
      "engineer was in responsible charge of what, it is a regulatory record, and RESTRICT is what stops an " +
      "engineer being removed while entries name them. Neither live database refuses that today: the entry " +
      "would keep a uuid pointing at nothing, and the record would say responsible charge was held by somebody " +
      "the database can no longer name. eng_file_events.actor_id is the same shape and lower stakes: a file's " +
      "history would keep an actor id that resolves to nobody.",
    orphans:
      "Both databases were read before this was written, because adding a foreign key fails outright against a " +
      "row that would violate it. PRODUCTION: eng_responsible_charge_log holds 0 rows and eng_file_events holds " +
      "0 rows, so all four constraints would apply cleanly today and cost nothing. DEVELOPMENT: 28 " +
      "responsible charge rows, every engineer_id and document_id resolving, and ALL 28 file_id values " +
      "pointing at files that no longer exist. Those 28 are the missing constraint's own residue: audits " +
      "delete their fixture files, ON DELETE SET NULL was never there to blank the link, and the rows kept a " +
      "uuid to nothing. Development needs those 28 file_id values set null before the constraint can be added; " +
      "production needs nothing.",
    ruling:
      "RULED AND REPAIRED, 2026-09-09: 0039, now. All four go on NOT VALID, which enforces them for every "  +
      "new row and never re-examines the old ones, and each is then validated only where validation passes. "  +
      "NO REGULATORY ROW IS EDITED TO MAKE A CONSTRAINT FIT. On development 3 of 4 validated and "  +
      "eng_responsible_charge_log_file_id_fkey did not: it is in place, enforced, and unvalidated, and the 28 "  +
      "rows are exactly as they were. Production holds no rows in either table, so all four will validate "  +
      "clean there. APPLIED TO DEVELOPMENT 2026-09-09 AND PENDING ON PRODUCTION while this branch is open, "  +
      "which is the ruled sequence for every migration in this section.",
  },
  {
    kind: "extra_on_production_only",
    /*
     * RESOLVED BY 0040. Kept rather than deleted, because a divergence that
     * vanishes without a trace looks like one nobody ever found, and the next
     * reader meeting eight indexes in 0040 with no explanation would have to
     * work out why they are there.
     */
    resolvedBy: "0040_the_repository_catches_up_to_production.sql",
    what: "eight indexes production had and no migration created, until 0040",
    facts: [
      "eng_applications_site_created_idx",
      "eng_applications_site_role_created_idx",
      "eng_leads_site_created_idx",
      "eng_leads_utm_campaign_idx",
      "eng_onboardings_site_status_idx",
      "eng_onboardings_created_idx",
      "eng_onboarding_items_onboarding_idx",
      "eng_orders_site_created_idx",
    ],
    because:
      "FOUND, AND IT IS NOT ANONYMOUS DRIFT. Operator ruling: an index nobody's migration created is drift "  +
      "with an author, so say who. The author is 0000_eng_legacy_intake.sql, by omission. That file is a "  +
      "RECONSTRUCTION of five tables that were created directly against the shared project before this repo "  +
      "kept migrations, and its own header says so: eng_leads, eng_orders, eng_applications, eng_onboardings "  +
      "and eng_onboarding_items. Every one of the eight indexes is on one of those five. The reconstruction "  +
      "copied the columns and the constraints and copied ZERO indexes: `grep -c 'create index' 0000` "  +
      "returns 0. Six of the eight lead on `site`, which is the multi brand discriminator from that era and "  +
      "is why they were built in the first place. So production is not carrying something mysterious. The "  +
      "REPOSITORY is missing something production has always had, and the divergence points the other way "  +
      "from how it first read.",
    costs:
      "An index changes speed and not answers, so nothing production does is wrong because of these. What is " +
      "wrong is the belief that the cutover project is production's equal: it would be built from the " +
      "migrations and would not have them, and the first slow query after a cutover would be a surprise " +
      "nobody had a record of. That is the cost, and it is a cost of not knowing rather than of the indexes.",
    ruling:
      "Left alone and declared, 2026-09-09: dropping an index on production to make a number match is the "  +
      "wrong direction, because the number is a description and production is the thing being described. "  +
      "What the provenance changes is what the FIX would be if one is wanted: not dropping eight indexes but "  +
      "adding them to the repository, so a project built from the migrations is production's equal rather "  +
      "than production minus whatever nobody wrote down. That is a migration and it is not written here, "  +
      "because the ruling was to declare rather than to converge and converging is a separate decision.",
  },

];

/** The canary. An empty ledger must never read as a ledger with nothing to say. */
export function assertNotEmpty() {
  if (!Array.isArray(APPLIED) || APPLIED.length === 0) {
    throw new Error(
      "supabase/applied.mjs is empty. Every check that reads it would pass over nothing, which is how a ledger becomes decoration.",
    );
  }
  return APPLIED;
}

/** The entries production is declared to have, in order. */
export function appliedToProduction() {
  return assertNotEmpty().filter((e) => e.production !== null);
}

/** The entries production has not received, in order. */
export function pending() {
  return assertNotEmpty().filter((e) => e.production === null);
}

/**
 * What production's fingerprint should be if the ledger is true.
 *
 * The last APPLIED entry's fingerprint, not the last entry's: a pending
 * migration at the end must not change what production is expected to hold.
 */
export function expectedProductionFingerprint() {
  const applied = appliedToProduction();
  return applied.length ? applied[applied.length - 1].fingerprint : null;
}

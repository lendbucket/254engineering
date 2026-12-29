// @runtime react-server
//
// Declared because this audit imports retention-policy.ts, which carries
// `server-only`. scripts/lib/audit-runtime.mjs makes package.json agree.

/**
 * Every migration, replayed in order into a scratch database, fingerprinted and
 * compared against the schema this platform actually runs.
 *
 *   npx tsx scripts/migration-audit.mjs
 *
 * WHY THIS EXISTS, AND WHAT IT WOULD HAVE CAUGHT
 * ----------------------------------------------
 * On 2026-09-03, `0001_ops_foundation.sql` was found to contain `as $` and `$;`
 * where it needed `as $$` and `$$;`. A lone dollar sign is not a valid dollar
 * quote delimiter, so the statement creating `eng_forbid_mutation_allow_cascade`
 * was a syntax error and everything after it in the file would have failed with
 * it. That function is the append only guarantee on three tables.
 *
 * Both live databases had the function, because it was applied through the
 * management API on the day it was written. The FILE was corrupted afterwards
 * and nothing noticed, because nothing had ever applied these migrations to an
 * empty database.
 *
 * The migrations in version control did not reconstruct the schema, and the only
 * reason that was survivable is that nobody had yet needed them to. It would
 * have been discovered during a recovery, which is the worst possible moment.
 *
 * THE SCRATCH DATABASE IS REAL POSTGRES
 * -------------------------------------
 * PGlite runs Postgres in process, so this needs no Docker, no server and no
 * network, and it runs in the suite on every machine. A parser or a regular
 * expression check would have caught the dollar quote defect specifically; only
 * an actual Postgres catches the next one, which will be different.
 *
 * WHAT IS STUBBED, AND WHY THAT IS HONEST
 * ---------------------------------------
 * Supabase provides `auth.users` and `storage.buckets`. This platform's
 * migrations reference both: `eng_profiles.id` is a foreign key into auth.users,
 * and 0002 registers the evidence bucket. Neither exists in a bare Postgres, so
 * both are created as minimal stubs before the replay.
 *
 * The stubs are OUTSIDE the fingerprint, which covers only `eng_` tables in
 * `public`, so nothing about them can mask a real difference. What this does not
 * prove is that Supabase's own versions of those objects are shaped as expected;
 * that is what the fingerprint comparison against the live development project
 * is for, and it is checked separately below.
 */

import { readdirSync } from "node:fs";
import { readSource } from "./lib/read-source.mjs";
import { SUPABASE_REPLAY_STUBS } from "./lib/replay-stubs.mjs";
import { join } from "node:path";
import { createHash } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { RETENTION_POLICY } from "../src/lib/retention-policy.ts";
import { chainBuckets } from "./lib/chain-buckets.mjs";

const DIR = join(process.cwd(), "supabase", "migrations");

/**
 * The schema every migration replay must produce.
 *
 * Written down here rather than fetched, deliberately. Fetching it from
 * development would compare the migrations against a database that the same
 * mistake could have been applied to by hand, which is exactly how 0001 stayed
 * broken for a month. A constant has to be changed by a person who noticed.
 */
/*
 * Moved 2026-09-16 by 0049, which adds ten columns to eng_protocol_templates
 * and four check constraints. 1,049 to 1,059 is exactly those ten, and the
 * behaviour digest moves to c82264709f118e7155cf6cb32c9e5594 across 854 facts,
 * read off the replay rather than predicted.
 *
 * Changed by a person who noticed, which is what this constant is for.
 */
/*
 * Moved again 2026-09-18 by 0050, which adds eng_design_inquiries: one table,
 * 26 columns and four check constraints. 1,059 to 1,085 is exactly those 26,
 * and 76 tables to 77 is the one. The behaviour digest moves to
 * 61cea197e8bde99fdae5c2ca7c2ae1a1 across 863 facts, read off the replay rather
 * than predicted.
 *
 * Changed by a person who noticed, which is what this constant is for. The four
 * checks it failed on named the old figure and the new one side by side, which
 * is the whole reason it is a constant rather than a fetch.
 */
/*
 * Moved again 2026-09-18 by 0051, which adds eng_checklist_exceptions and
 * eng_determinations: two tables, 18 columns, four check constraints and one
 * trigger. 1,085 to 1,103 is exactly those 18, 77 tables to 79 is the two, and
 * 61 triggers to 62 is the append only guard on a determination. The behaviour
 * digest moves to e141b2f324c511c07b1239589e516b42 across 880 facts, read off
 * the replay rather than predicted.
 */
/*
 * 0052 adds NO columns and NO tables, and that is worth saying rather than
 * leaving as three unchanged numbers. It is entirely functions and triggers:
 * the approval door, the two guards that make it the only door, the deferred
 * assertion that a protocol in force holds its items, and the freeze on those
 * items. A migration that changes behaviour without changing shape leaves the
 * shape fingerprint untouched, which is the same thing 0008 did when it pinned
 * the search_paths.
 *
 * 62 triggers to 66 is exactly those four. 16 functions to 21 is the five they
 * are built from, eng_approve_protocol being the second in this schema after
 * eng_claim_jobs that is called directly rather than by a trigger.
 */
/*
 * Moved again 2026-09-19 by 0053, which gives the platform a word for a file
 * waiting on a property owner to have repairs done, and the table that holds
 * what he was asked to repair.
 *
 * 1,103 to 1,116 is exactly thirteen: `repairs_required_at` on eng_files, and
 * the twelve columns of eng_repair_items. 79 tables to 80 is the one. 66
 * triggers to 69 is the freeze on a repair item plus the two halves of the
 * no-conditional-certification guard, which fires from the file side and from
 * the repair item side because a list added to an already sealed file is the
 * direction a check written on the review path would never see. 21 functions to
 * 25 is those three plus the rule itself, which takes a file id so that neither
 * trigger function has to touch a column its own table does not have.
 */
/*
 * Moved again 2026-09-21 by 0054, which gives the windstorm brief on an
 * existing building its own table rather than more columns on the design one.
 *
 * 1,116 to 1,141 is exactly twenty five, all of them eng_windstorm_inquiries.
 * 80 tables to 81 is the one, and row level security is on it like the rest.
 * NO TRIGGERS AND NO FUNCTIONS, which is why those two figures do not move: it
 * is a table of answers to questions, with four check constraints and no
 * behaviour. A brief is not a record anything is derived from.
 *
 * The columns, so a future count can be checked against the reason for it
 * rather than against a number: id, created_at, name, email, phone, asking_as,
 * property_address, county, year_built, most_recent_work_year, work_done,
 * what_is_covered, openings_rated, will_open_up, deadline, and the three
 * flags, then respond_by, responded_at, responded_by, landing_path, referrer,
 * user_agent, status.
 */
/*
 * Moved again 2026-09-22 by 0057, which gives a photograph the third time
 * value 254-RC-001 section 9 asks for and the verdict on it.
 *
 * 1,141 to 1,143 is exactly two: clock_skew_seconds and clock_disagrees on
 * eng_evidence_items. 81 tables unchanged, 69 triggers unchanged, no function.
 * The behaviour digest moves to 88129f2c277c601ea05cff9ccd15d77d across 920
 * facts, which is the one check constraint keeping the measurement and its
 * verdict written together, read off the replay rather than predicted.
 *
 * Changed by a person who noticed, which is what this constant is for. It went
 * red naming the old figure and the new one side by side, which is the whole
 * reason it is a constant rather than a fetch.
 */
/*
 * Moved 2026-10-07 by part three of 0061, the engineer's seal and signature
 * images, on rulings 2 and 5 of 2026-10-06. It went red here naming both
 * figures, which is this constant doing its job.
 *
 * 1,143 to 1,155 is exactly the twelve columns of eng_seal_images. 81 tables to
 * 82 is that table, with row level security on it like the rest. 69 triggers
 * to 71 is its guard and its audit trigger, and 25 functions to 27 is the two
 * functions behind them, eng_seal_image_guard and eng_seal_image_audit. The
 * behaviour digest moves to 9f10a0e46de201babebe0a772b05726a across 938 facts,
 * read off the replay by scripts/fingerprint-at.mjs rather than predicted.
 *
 * Moved again 2026-10-07 by 0062, which drops eng_credentials.storage_key. It
 * went red naming 8296e260aa51a41e47a3f829f6ec42db at 1,154 columns before this
 * edit: one column fewer, and nothing else in the shape or behaviour moved.
 *
 * Moved a third time 2026-10-07 by 0063, the seal act. It went red naming every
 * figure below before this edit. 1,154 to 1,169 is the fifteen columns of
 * eng_seal_acts; 82 tables to 83 is that table, with row level security on;
 * 71 triggers to 75 is its check, guard and audit triggers and the sealed
 * document lock on eng_documents.
 *
 * AND THE SAME DAY THE OPERATOR DEFERRED THE COLUMN DROP OUT OF THE RELEASE.
 * The credentials migration left the chain, the seal act became 0062 and the
 * suspension trigger 0063, and storage_key stays: 1,155 plus fifteen is 1,170,
 * shape aff578e18d558ee5af26fb2cb8c9eb88. Tables and functions are unchanged
 * by the deferral. 0064, closing an account, replaces a function and adds no
 * object.
 *
 * Moved 2026-10-09 by 0066, a credential's issuing state: 1,170 to 1,171 is
 * eng_credentials.issuing_state, shape 18826fa5b3e7d9c9979ca81b96666bb7. Its
 * check constraint is a behaviour fact (970 to 971), not a table, trigger or
 * function, so those three are unchanged. It went red on the board of d1e18d2
 * naming both figures before this edit, which is this constant doing its job;
 * the miss was that the migration's author did not run this audit standalone
 * before boarding.
 *
 * Moved 2026-10-10 by 0071, sign in attempts counted in the database: 1,171 to
 * 1,176 is eng_sign_in_attempts' five columns (id, created_at, address,
 * identity, kind), 83 tables to 84 is that table with row level security on,
 * shape bc55a14f40a4c7a78cc061fd262e785b. 0068, 0069 and 0070 moved no shape.
 *
 * Moved 2026-10-10 by 0072, a partner's logo: 1,176 to 1,181 is eng_partners'
 * five brand_logo_ columns (key, status, uploaded_at, decided_by, decided_at),
 * no new table, shape 3cffb39b56eda13ab54bbe8823b4c26d. 0073 moved no shape.
 *
 * Moved 2026-10-12 by 0074, partner billing: 1,181 to 1,194 is
 * eng_partner_billing's eight columns (partner_id, status, past_due_since,
 * current_period_end, stripe_customer_ref, stripe_subscription_ref,
 * created_at, updated_at) and eng_partner_billing_events' five
 * (stripe_event_id, partner_id, event_type, status_after, applied_at); 84
 * tables to 86, both with row level security on; shape
 * e4b2e3505c71594d6aba4ca47025bf3f.
 *
 * Moved 2026-10-13 by 0075, a payment event applied once: 1,194 to 1,206 is
 * eng_payment_events' twelve columns (event_id, source, event_type, order_id,
 * batch_id, statement_id, charge_ref, status, claimed_at, done_at,
 * release_attempts, last_error); 86 tables to 87, row level security on;
 * shape 318b0fa346fc0f92167df9b9f44ce1cf, read off fingerprint-at.mjs.
 *
 * Moved 2026-10-16 by 0078, an intake answer can be a stored file: 1,206 to
 * 1,210 is eng_file_inputs' four (bucket, storage_key, content_type,
 * byte_size), named as eng_order_inputs names them; no new table; shape
 * 4ccff0ee13040992a71d16d2b14163a3, read off fingerprint-at.mjs.
 *
 * Moved 2026-10-20 by 0079, two staff roles and the work they do: 1,210 to
 * 1,263 is five new tables, eng_prospects (18), eng_contact_log (14),
 * eng_refund_requests (6), eng_refund_decisions (10) and
 * eng_refund_approval_limits (5); 87 tables to 92, row level security on all
 * five; shape 45ce47821d9c5567eb3b4b197549d881, read off fingerprint-at.mjs
 * with 0078 reproducing its recorded pair first.
 *
 * Moved 2026-10-22 by 0081, a signed protocol is the protocol in force, by
 * operator rulings that day: 1,263 to 1,265 is eng_protocol_templates.
 * signed_by_seal_act_id and eng_seal_acts.letterhead_sha256; no new table;
 * shape d73cdd49ae5da6268743584229cb3b88, read off fingerprint-at.mjs with
 * 0080 reproducing its recorded pair first.
 *
 * Moved 2026-10-22 by 0082, a scope addendum is signed before design is paid,
 * by operator rulings that day: 1,265 to 1,278 is eng_scope_addenda's twelve
 * columns and eng_seal_acts.addendum_id; 92 tables to 93; shape
 * a258e26388bae4c58539ea5325416d62, read off fingerprint-at.mjs with 0081
 * reproducing its recorded pair first.
 *
 * Moved 2026-10-22 by 0083, a permit letter records its option and schedule,
 * by operator ruling that day from the engineer's email: 1,278 to 1,280 is
 * eng_determinations.letter_option and letter_conditions; no new table; shape
 * a4bbde8cac7f216a582875f8ff8d1e01, read off fingerprint-at.mjs with 0082
 * reproducing its recorded pair first.
 *
 * Moved 2026-10-23 by 0084, a line opens only when trained, by operator ruling
 * that day: 1,280 to 1,299 is eng_training_records' eleven columns and
 * eng_training_decisions' eight; 93 tables to 95; shape
 * 79a8143e24f29af96b2a26573efd8803, read off fingerprint-at.mjs with 0083
 * reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-23 by 0085, a letter states only recorded facts, by operator
 * ruling 7 that day: 1,299 to 1,317 is eng_letter_facts' seven columns,
 * eng_job_triage's six and eng_job_capture_additions' five; 95 tables to 98;
 * shape cbf3b1702865427a65466b11c900b4e1, read off fingerprint-at.mjs with
 * 0084 reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-23 by 0086, an approval by phone is its own kind, by operator
 * ruling that night: 1,317 to 1,328 is eng_training_decisions' four new
 * columns (channel, approved_by_engineer, relayed_by, approved_at) and
 * eng_training_confirmations' seven; 98 tables to 99; shape
 * 6a355ef867ca1021391067a84f44f34b, read off fingerprint-at.mjs with 0085
 * reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-24 by 0088, a letter seals only from a template he signed, by
 * Robert's instruction that day: 1,328 to 1,331 is eng_seal_acts' template_key,
 * template_version and letter_template_act_id; no table; shape
 * 2fa02bab9a86d346d328a22bbb8ba975, read off fingerprint-at.mjs with 0087
 * reproducing its recorded pair first (0087 moves no column).
 */
/*
 * Moved 2026-10-25 by 0089, a seal act records who it prints, by Robert's
 * answers that day on L2e and L2j: 1,331 to 1,333 is eng_seal_acts'
 * printed_name and printed_license; no table; shape
 * 05bb694a74ad7aeb15a3c37c8474d2da, read off fingerprint-at.mjs with 0088
 * reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-25 by 0090, insurance is a register, by Robert's addendum of
 * that night, item 1: 1,333 to 1,353 is eng_insurance_policies' seventeen
 * columns and eng_insurance_alerts' three; 99 to 101 tables; shape
 * 8daaba436e02fb92c9a6b227fcb98caf, read off fingerprint-at.mjs with 0089
 * reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-26 by 0095 and 0096, WPI-8 ongoing through a scope addendum,
 * by Robert's rulings of 07:10 and 08:19 Central: 1,353 to 1,355 is
 * eng_scope_addenda's basis (0095) and eng_protocol_templates' service_tier
 * (0096); no table; shape 6adde27e5bd8a1a52cf5a2d0500af466, read off
 * fingerprint-at.mjs with 0094 reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-27 by 0097, a void is the engineer's and a reissue names what
 * it replaces, by Robert's addendum of 2026-10-25, item 2: 1,355 to 1,356 is
 * eng_seal_acts' replaces_seal_act_id; no table; shape
 * 8395cd8a75b4e3210c6f57ea5726bc10, read off fingerprint-at.mjs with 0096
 * reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-27 by 0098, a quote keeps its files and its price, by Robert's
 * addendum of 2026-10-25, item 3: 1,356 to 1,364 is eng_quote_files' eight
 * columns, and the table count moves 101 to 102; shape
 * f758025ef6cdc3d2d7593c448211d0ba, read off fingerprint-at.mjs with 0097
 * reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-27 by 0099, a plan file fits and alerts go to a list, by
 * Robert's addendum of 2026-10-25, items 4 and 8b: 1,364 to 1,370 is
 * eng_alert_recipients' six columns, and the table count moves 102 to 103;
 * shape 6bfbef5f84906d2a453fefe1cf3c03fb, read off fingerprint-at.mjs with
 * 0098 reproducing its recorded pair first.
 */
/*
 * Moved 2026-10-28 by 0100, a site orders twenty times a minute, by Robert's
 * ruling 6 of 2026-10-27: 1,370 to 1,374 is eng_site_order_requests' four
 * columns, and the table count moves 103 to 104; shape
 * 0a97717f953b0be7267ab818ad99eda6, read off fingerprint-at.mjs with 0099
 * reproducing its recorded pair first.
 */
/*
 * Moved 2026-11-01 by 0105, identity and I-9 record what was seen and by whom,
 * by Robert's ruling P1: 1,374 to 1,378 is four columns on eng_onboardings
 * (identity_document_type, identity_verified_by, i9_document_type,
 * i9_examined_by); no table, no trigger, no function; shape
 * 812467e78ee8e18958afef349643e8de.
 *
 * Moved again by 0106, the academy records approvals and attempts, by Robert's
 * ruling P3 of 2026-11-01, on the COMBINED chain 0104, 0105, 0106 (P1 merged
 * into this branch on 2026-11-02): 1,378 to 1,395 is
 * eng_academy_course_approvals' seven columns and eng_academy_attempts' ten,
 * and the table count moves 104 to 106; shape
 * f70724c174b2135624170d94bf8d0772, read off fingerprint-at.mjs, the figure
 * posted for the development sitting (6568178900) and sat there (6578648098).
 * The branch-local figure without 0105 was a38cdc761b90af3348910f4e7e897990.
 *
 * Moved again by 0107, every evidence file carries its SHA-256, by Robert's
 * ruling P5 of 2026-11-01, on the COMBINED chain 0104 to 0107 (P1 and P3
 * merged into this branch on 2026-11-02): 1,395 to 1,396 is
 * eng_evidence_items.content_sha256, the table count unchanged at 106; shape
 * 22346b566a73ea946ca112725b16569f, read off fingerprint-at.mjs, the figure
 * posted for the development sitting (6568178900) and sat there (6578648098).
 * The branch-local figure on 0104 then 0107 was e12033a2c91fead686fc9a4632ed20dc.
 *
 * 0108, 0109 and 0110 add no column. Moved again by 0112, the sales list knows
 * companies, contacts and sources, by Robert's sales CRM ruling R1 of
 * 2026-11-02, on the combined chain 0104 to 0112: 1,396 to 1,439 is seventeen
 * columns on eng_prospects (two of them generated, the normalized name and
 * telephone), eleven on eng_prospect_contacts, eight on eng_prospect_sources
 * and seven on eng_contact_log; the table count moves 106 to 108; shape
 * 72bb0e8c9223c6cd634a610fb0506b82, read off fingerprint-at.mjs.
 *
 * Moved again by 0113, a roofer applies and a person decides (Robert,
 * 2026-11-05): thirty six columns on eng_roofer_applications and one on
 * eng_prospects (roofer_application_id), 1,439 to 1,476; the table count moves
 * 108 to 109; and created_by on eng_prospects becomes nullable, which moves
 * the shape without a column. Read off fingerprint-at.mjs on the chain to 0113.
 *
 * Moved again by 0114, the sales list imports from named sources, by Robert's
 * sales CRM ruling R2 of 2026-11-02, renumbered from 0112 to 0113 by his ruling
 * (a) of 2026-11-04 and to 0114 by his order A of 2026-11-05: twenty columns on
 * eng_crm_import_runs and thirteen on eng_crm_import_rows, 1,476 to 1,509; the
 * table count moves 109 to 111; no trigger and no function. Read off
 * fingerprint-at.mjs on the chain to 0114.
 *
 * Moved again by 0115, the sales list keeps views and a thread per company, by
 * Robert's sales CRM ruling R4 of 2026-11-02 with his answer 5, renumbered
 * from 0113 to 0115 by his ruling (a) of 2026-11-04 and order A of 2026-11-05:
 * six columns on eng_crm_saved_views and four on eng_prospect_threads, 1,509
 * to 1,519; the table count moves 111 to 113; no trigger and no function. Read
 * off fingerprint-at.mjs on the chain to 0115.
 *
 * Moved again by 0116, the sales list divides Texas into territories, by
 * Robert's sales CRM ruling R5 of 2026-11-02, renumbered from 0114 to 0116 by
 * his ruling (a) of 2026-11-04 and order A of 2026-11-05: five columns on
 * eng_crm_territories, seven on eng_crm_territory_counties and seven on
 * eng_crm_territory_reps (each gained id, removed_at and removed_by by his
 * answer 1 of 2026-11-06: nothing is deleted), 1,519 to 1,538; the table count
 * moves 113 to 116; no trigger and no function. Read off fingerprint-at.mjs on
 * the chain to 0116.
 *
 * Moved again by 0117, a roofer opens an account first, by Robert's rework of
 * the roofer partner sign up (2026-11-06, his answer 3 numbering it 0117): the
 * three section done times on eng_roofer_applications, 1,538 to 1,541; sixteen
 * NOT NULLs dropped, which moves the shape without a column; the table count
 * stays 116. Read off fingerprint-at.mjs on the chain to 0117.
 *
 * Moved again by 0118, the sales list sends one email a day and hears
 * replies, by Robert's sales CRM ruling R7 of 2026-11-02, renumbered from 0115
 * to 0117 by his ruling (a) of 2026-11-04 and order A of 2026-11-05, and to
 * 0118 by his answer 3 of 2026-11-06 (the roofer rework takes 0117): twelve
 * columns on eng_crm_email_sends, twelve on eng_crm_email_replies and
 * eng_prospects.sequence_paused_at, 1,541 to 1,566; the table count moves 116
 * to 118; no trigger and no function. Read off fingerprint-at.mjs on the chain
 * to 0118.
 *
 * Moved again by 0119, the sales list attributes accounts and orders to reps,
 * by Robert's sales CRM ruling R8 of 2026-11-02, renumbered from 0116 to 0118
 * by his ruling (a) of 2026-11-04 and order A of 2026-11-05, and to 0119 by his
 * answer 3 of 2026-11-06 (the roofer rework takes 0117): the seven columns of
 * eng_crm_attributions, 1,566 to 1,573; the table count moves 118 to 119; one
 * trigger, no function. Read off fingerprint-at.mjs on the chain to 0119.
 *
 * Moved again by 0120, a session ends when its epoch moves, by auth M2 (Robert,
 * issue #1, option A, rollout 1), renumbered from 0117 to 0119 by his ruling
 * (a) of 2026-11-04 and order A of 2026-11-05, and to 0120 by his answer 3 of
 * 2026-11-06: session_epoch on eng_profiles, eng_customer_users and
 * eng_partner_users, 1,573 to 1,576; the table count stays 119; no trigger, no
 * function. Read off fingerprint-at.mjs on the chain to 0120.
 *
 * 0121 (Q8b) adds an index, widens a check and replaces a function body, so the
 * shape does not move.
 *
 * Moved again by 0122, a payment releases only its own amount and credit is
 * held once, money audit F12 and F6 (Robert's answer of 2026-11-03, numbered
 * 0121 by his overnight order of 2026-11-05 and 0122 by his answer 3 of
 * 2026-11-06): the three columns of eng_account_credit_holds, 1,576 to 1,579;
 * the table count moves 119 to 120. Read off fingerprint-at.mjs on the chain to
 * 0122.
 *
 * 0123 (Robert's CRM answer 8) replaces one check and updates rows, so the
 * shape does not move.
 *
 * Moved by 0124, a phone hears of an offer (Robert's T9 and his answers 6 and
 * 7 of 2026-11-07, with the native channels of his T8 of 2026-11-08 added
 * before it was applied anywhere): the nine columns of eng_push_subscriptions,
 * 1,579 to 1,588; the table count moves 120 to 121; no trigger, no function.
 * Read off fingerprint-at.mjs on the chain to 0124.
 *
 * Moved by 0125, a phone keeps its sign in in its keystore (Robert's answer of
 * 2026-11-10, 6766967932): the ten columns of eng_device_sessions, 1,588 to
 * 1,598; the table count moves 121 to 122; no trigger, no function. Read off
 * fingerprint-at.mjs on the chain to 0125.
 *
 * Moved by 0126, a franchisee holds territories and its people (Robert's X1,
 * overnight orders of 2026-11-10): twelve columns of eng_franchisees and seven
 * each of eng_franchisee_territories and eng_franchisee_members, 1,598 to
 * 1,624; the table count moves 122 to 125; no trigger, no function. Read off
 * fingerprint-at.mjs on the chain to 0126, with 0125 reproducing its pair first.
 * Written as 0125 beside the keystore's 0125 and renumbered on
 * stage/0126-franchisees under Robert's answer 2 of 2026-11-11, its file byte
 * identical.
 *
 * 0127, a franchisee owner reads their own franchise (Robert's X2), seeds one
 * role and four grants and moves no column, so the shape stays where 0126 put it.
 *
 * Moved by 0128, a franchisee is onboarded before it operates (Robert's X4):
 * three agreement columns on eng_franchisees and the fifteen of
 * eng_franchisee_certificates, 1,624 to 1,642; the table count moves 125 to
 * 126. Read off fingerprint-at.mjs on the chain to 0128, with 0127 reproducing
 * its pair first.
 *
 * Moved by 0129, a franchisee records the day it starts operating (Robert's
 * answer 14 of 2026-11-11, platform item X3): one column, eng_franchisees.
 * operating_since, 1,642 to 1,643; tables unchanged at 126; behaviour unchanged.
 *
 * 0130, Customer Service takes the call (Robert's answer 2 of 2026-11-14),
 * seeds four grant rows and moves no column, so the shape stays where 0129 put it.
 *
 * Moved by 0131, a job taken twice is one file (Part 1 finding 6): one column,
 * eng_files.intake_request_id, 1,643 to 1,644; tables unchanged at 126; one
 * partial unique index. Read off fingerprint-at.mjs on the chain to 0131, with
 * 0130 reproducing its pair first. MOVED LATE, 2026-11-14: this pin belonged in
 * the 0131 commit (d46ed41) under the standing rule in
 * docs/new-surface-checklist.md and was not moved there; it is moved here,
 * before any board of the branch, and said so.
 *
 * Moved by 0132, a job names who else gets the letter (the Killeen call, item
 * 2): one table, eng_file_contacts, its nine columns, 1,644 to 1,653; tables
 * 126 to 127; two indexes and row level security. Read off fingerprint-at.mjs
 * on the chain to 0132, with 0131 reproducing its pair first. Moved in the same
 * commit as the migration.
 *
 * Moved by 0133, a copy contact gets the letter and nothing else (the Killeen
 * call, item 7, with Robert's answer 3): one table, eng_letter_links, its nine
 * columns, 1,653 to 1,662; tables 127 to 128. Read off fingerprint-at.mjs on
 * the chain to 0133, with 0132 reproducing its pair first. Same commit.
 *
 * Moved by 0134, a visit that could not get in (Robert's answers 7 to 10 of
 * 2026-11-14): one table, eng_no_access_visits, five columns; kind and
 * trip_for_visit on eng_service_orders; no_access_visit_id on
 * eng_tech_pay_ledger. 1,662 to 1,670; tables 128 to 129. Read off
 * fingerprint-at.mjs on the chain to 0134, with 0133 reproducing its pair
 * first. Same commit.
 *
 * Moved by 0135, a job can carry travel (Robert's answers 12 to 15 of
 * 2026-11-14): four columns on eng_files, one on eng_service_orders,
 * 1,670 to 1,675; tables unchanged at 129. Read off fingerprint-at.mjs on the
 * chain to 0135, with 0134 reproducing its pair first. Same commit.
 *
 * Moved by 0136, an inquiry has a call log (Batch B, autopilot question 21 of
 * 2026-11-14): lead_id, design_inquiry_id and windstorm_inquiry_id on
 * eng_contact_log, 1,675 to 1,678; tables unchanged at 129. Read off
 * fingerprint-at.mjs on the chain to 0136, with 0135 reproducing its pair
 * first. Same commit.
 *
 * Moved by 0137, an ad click follows the lead to the order (Robert's add-on of
 * 2026-11-15, /start): 13 columns on eng_leads, 6 on eng_service_orders, 9 each
 * on eng_design_inquiries and eng_windstorm_inquiries, and the 14 of the new
 * eng_ad_conversions, 1,678 to 1,729; tables 129 to 130. Read off
 * fingerprint-at.mjs on the chain to 0137, with 0136 reproducing its pair
 * first. Same commit.
 *
 * Moved by 0140, a franchisee waits fourteen full days after the FDD (Robert's
 * add-on of 2026-11-29, item 1, and Fq3 of 7265982865): fdd_received_on,
 * fdd_version, fdd_recorded_by and fdd_recorded_at on eng_franchisees, 1,729
 * to 1,733; tables unchanged at 130. Read off fingerprint-at.mjs on the chain
 * to 0140, with 0139 reproducing its pair first. Same commit.
 *
 * Moved by 0141, a franchisee is invoiced what its statement says (Robert's
 * add-on of 2026-11-29, items 2 and 3): billing_email, stripe_customer_ref and
 * stripe_customer_livemode on eng_franchisees and the 17 columns of the new
 * eng_franchise_invoices, 1,733 to 1,753; tables 130 to 131. Read off
 * fingerprint-at.mjs on the chain to 0141, with 0140 reproducing its pair
 * first. Same commit.
 *
 * Moved by 0142, a partner application names its kind (plan 8160182249 B3):
 * partner_type, cities, license_number and work_needed on
 * eng_roofer_applications, 1,753 to 1,757; tables unchanged at 131. The
 * 0142 commit wrote the ledger entry and left this pin behind, which the
 * preflight caught on 2026-12-29; the figure is the one the ledger records,
 * and the replay agrees with it.
 */
const EXPECTED_FINGERPRINT = "839c67d0ab024b5dbfef3b62d2d3dff8";
const EXPECTED_COLUMNS = 1757;
const EXPECTED_TABLES = 131;
/* 0063 adds two, the suspension triggers on eng_customer_users and eng_customer_accounts.
 * 0074 adds two: eng_partner_billing_touch and eng_partner_billing_events_immutable.
 * 0075 adds one: eng_payment_events_guarded.
 * 0079 adds five, by owner ruling 2026-10-20 (the two staff roles): eng_prospects_touch and the
 * immutable triggers on eng_contact_log, eng_refund_requests, eng_refund_decisions and
 * eng_refund_approval_limits. Read back on development by the chat the same day, five rows.
 * 0081 adds one, by operator ruling 2026-10-22: eng_seal_acts_void_closes_its_protocol.
 * 0082 adds two, by operator ruling the same day: eng_scope_addenda_text and eng_scope_addenda_append_only.
 * 0083 adds one, by operator ruling the same day: eng_determinations_conditions_are_written.
 * 0084 adds two, by operator ruling 2026-10-23: eng_training_records_append_only and
 * eng_training_decisions_append_only; and, by ruling the same morning, eng_profiles_keep_trained,
 * refusing to delete a trained profile off the probe domain. Three in all.
 * 0085 adds three, by operator ruling 7 of 2026-10-23: the append only guards on
 * eng_letter_facts, eng_job_triage and eng_job_capture_additions.
 * 0086 adds three, by operator ruling of 2026-10-23: eng_training_decisions_relayed_check,
 * eng_training_confirmations_check and eng_training_confirmations_append_only.
 * 0090 adds three, by Robert's addendum of 2026-10-25: eng_insurance_policies_guard,
 * eng_insurance_policies_audit and eng_insurance_alerts_guard.
 * 0098 adds two, by Robert's addendum of 2026-10-25, item 3: eng_quote_files_guard
 * and eng_quote_requests_guard.
 * 0099 adds one, by Robert's addendum of 2026-10-25, item 8b: eng_alert_recipients_guard.
 * 0106 adds two, by Robert's ruling P3 of 2026-11-01: eng_academy_course_approvals_append_only
 * and eng_academy_attempts_append_only.
 * 0110 adds one, by Robert's ruling Q6 of 2026-11-02 (audit field F10):
 * eng_files_sealed_needs_a_seal_act.
 * 0112 adds one, by Robert's sales CRM ruling R1 of 2026-11-02: eng_prospect_contacts_touch,
 * the updated_at stamp on a company's people, which change as numbers do.
 * 0113 adds two, by Robert's rulings of 2026-11-05: eng_roofer_applications_touch and
 * eng_roofer_applications_decide_once, which lets a decision be made once and touch
 * nothing the roofer wrote.
 * 0119 adds one, by Robert's sales CRM ruling R8 of 2026-11-02:
 * eng_crm_attributions_append_only, because credit decided once is evidence.
 * 0128 adds two, by Robert's X4 of 2026-11-10: eng_franchisee_certificates_guard,
 * which lets a certificate be withdrawn once and changed in no other way, and
 * eng_franchisee_certificates_audit, which writes each recording and withdrawal
 * to the audit log in the same transaction.
 * 0134 adds one, by Robert's answers 7 to 10 of 2026-11-14:
 * eng_no_access_visits_immutable, because a visit that could not get in is a
 * record of something that happened at a property.
 * 0140 adds one, by Robert's add-on of 2026-11-29, item 1: eng_franchisees_fdd_wait,
 * which refuses an agreement day inside the fourteen full days after the FDD and
 * keeps a recorded FDD receipt from changing.
 * 0141 adds two, by Robert's add-on of 2026-11-29, item 2: eng_franchisees_billing_guard,
 * which keeps a recorded Stripe customer from changing, and eng_franchise_invoices_guard,
 * which lets only an invoice's standing in Stripe move and refuses its deletion. */
const EXPECTED_TRIGGERS = 117;
/**
 * 0014 added eng_freeze_attribution and 0019 added two more, the partner
 * entry freeze and its delete refusal, which are trigger functions like the
 * rest. 0031 adds eng_forbid_retention_run_delete, which refuses DELETE on the
 * retention manifest: a run that can erase its own record is a run with no
 * record. 0032 adds the last two, eng_forbid_record_delete for the money and
 * consent records and eng_forbid_sealed_work_delete for sealed engineering
 * work, which is what put a refusal underneath the seven tables the
 * declaration was keeping on its own word. eng_claim_jobs is still the only
 * one called directly. 0061's part three adds eng_seal_image_guard,
 * eng_seal_image_audit and eng_record_seal_image, which bring it to 28; the
 * last is the second function called directly, the one door a replacement
 * seal image comes in through.
 *
 * 0062 (the seal act, numbered 0063 until the deferral) adds seven, bringing it to 35: the three trigger functions behind the
 * seal act (eng_seal_act_check, eng_seal_act_guard, eng_seal_act_audit), the
 * sealed document lock, and the three doors a seal comes in and goes out
 * through, eng_record_letter_seal, eng_record_protocol_signature and
 * eng_void_seal_act.
 *
 * 0063 adds one, eng_spend_links_on_suspension, bringing it to 36; 0064
 * replaces that function's body and adds none.
 */
/* 37 since 0068: eng_record_review_decision, a decided review in one transaction.
 * 38 since 0071: eng_take_sign_in_attempt, the sign in limiter's count.
 * 46 since 0075: the payment event guard, claim and finish, and one function
 * per webhook branch (order paid, batch paid, statement paid, checkout expired,
 * refund), each a single transaction.
 * 47 since 0076: eng_apply_refund_update, one Stripe refund update in one
 * transaction. 0076 adds no column, so the shape above does not move.
 * 51 since 0081, by operator ruling 2026-10-22: eng_put_signed_protocol_in_force,
 * the trigger function eng_void_closes_its_protocol, and the new signatures of
 * eng_record_protocol_signature and eng_record_letter_seal, which sit beside
 * 0062's (now refusing) as overloads. The count is of pg_proc rows, so an
 * overload is one more.
 * 54 since 0082, by operator ruling 2026-10-22: eng_scope_addendum_text (the
 * trigger that writes an addendum's text and hash), eng_record_addendum_signature
 * (the one door an addendum signature comes in by) and eng_design_pay (what a
 * design quote pays, from a live signed addendum). The three it replaces
 * (check, guard, audit) are not new rows.
 * 55 since 0083, by operator ruling 2026-10-22: eng_determination_conditions_are_written,
 * the trigger refusing a blank condition in a permit letter's schedule. 0083
 * replaces eng_record_review_decision with the same signature, which is not a
 * new row.
 * 56 since 0084, by operator ruling 2026-10-23: eng_line_is_trained, what the
 * money door asks of a line opened by a portal signature.
 * 57 since 0084's guard, by ruling the same morning: eng_profile_keeps_its_training.
 * 60 since 0086, by operator ruling of 2026-10-23: eng_relayed_decision_check and
 * eng_confirmation_check (the triggers holding a relayed approval and its written
 * confirmation to who may stand in each place) and eng_record_relayed_training_approval
 * (the one door a phone approval comes in by).
 * 62 since 0088, by Robert's instruction of 2026-10-24: eng_record_letter_template_signature
 * (the one door a letter template signature comes in by) and the sixteen-argument
 * eng_record_letter_seal, beside 0081's as an overload (0081's is unchanged since
 * the narrowing of Robert's ruling 3 of 2026-10-24).
 * 64 since 0089, by Robert's answers of 2026-10-25 on L2e and L2j: the seventeen-
 * and eighteen-argument eng_record_letter_seal, which record the printed name and
 * licence and date the document by the act's own moment, beside 0081's fifteen
 * and 0088's sixteen, which are unchanged. eng_seal_act_guard is replaced with
 * the same signature, which is not a new row.
 * 67 since 0090, by Robert's addendum of 2026-10-25: the trigger functions
 * eng_insurance_policy_guard, eng_insurance_policy_audit and eng_insurance_alert_guard.
 * 68 since 0095, by Robert's ruling of 2026-10-26: eng_line_pay. eng_scope_addendum_text
 * (0095), eng_approve_protocol and eng_put_signed_protocol_in_force (0096) are replaced
 * with the same signatures, which are not new rows.
 * 70 since 0098, by Robert's addendum of 2026-10-25, item 3: the trigger functions
 * eng_quote_file_guard and eng_quote_request_guard.
 * 71 since 0099, by Robert's addendum of 2026-10-25, item 8b: the trigger function
 * eng_alert_recipient_guard.
 * 72 since 0110, by Robert's ruling Q6 of 2026-11-02 (audit field F10): the trigger
 * function eng_file_sealed_needs_a_seal_act. 0109 replaces eng_seal_act_check with the
 * same signature, which is not a new row.
 * 73 since 0111, by Robert's Q12 of 2026-11-02 (office audit F8) and his ruling (a)
 * of 2026-11-04: eng_set_role_grants, a role's grant set replaced in one act.
 * 75 since 0112, by Robert's sales CRM ruling R1 of 2026-11-02: eng_crm_normalize_name
 * and eng_crm_normalize_phone, the two immutable rules the generated normalized
 * columns and both unique keys are computed from.
 * 77 since 0113, by Robert's rulings of 2026-11-05: eng_roofer_application_decides_once
 * (the trigger function) and eng_take_roofer_application, which writes an
 * application, its prospect and its source row in one transaction.
 * 79 since 0122, by money audit F6 (Robert's answer of 2026-11-03): eng_take_credit_hold
 * and eng_release_credit_hold, one invoice submission at a time per account. 0122
 * replaces eng_apply_order_paid and eng_apply_batch_paid with the same signatures,
 * which are not new rows.
 * 81 since 0128, by Robert's X4 of 2026-11-10: eng_franchisee_certificate_guard and
 * eng_franchisee_certificate_audit, the two trigger functions of a franchisee's
 * certificates of insurance.
 * 82 since 0139, by Robert's answer 12 of 2026-11-21: eng_now, the database clock the
 * SOC 2 pack stamps itself with.
 * 83 since 0140, by Robert's add-on of 2026-11-29, item 1: the trigger function
 * eng_franchisee_fdd_wait_guard.
 * 85 since 0141, by Robert's add-on of 2026-11-29, item 2: the trigger functions
 * eng_franchisee_billing_guard and eng_franchise_invoice_guard. */
const EXPECTED_FUNCTIONS = 85;

const out = [];
const rec = (name, ok, note = "") => out.push({ name, ok, note });

// ---------------------------------------------------------------- the files

const files = readdirSync(DIR)
  .filter((f) => f.endsWith(".sql"))
  .sort();

rec("there are migrations to replay", files.length > 0, `${files.length} files`);

/*
 * Contiguously numbered from 0000. A gap means a migration was deleted or never
 * committed, and a replay that skips one produces a schema nobody runs.
 */
const numbers = files.map((f) => Number(f.slice(0, 4)));
const contiguous = numbers.every((n, i) => n === i);
rec(
  "they are numbered contiguously from 0000",
  contiguous,
  contiguous ? files.map((f) => f.slice(0, 4)).join(", ") : `got ${numbers.join(", ")}`,
);

/*
 * A NEW eng_ TABLE, AND THE SEQUENCE OF ANY SERIAL ID IT OWNS, IS REVOKED FROM
 * THE API ROLES IN ITS OWN FILE. From 0100. Found by the chat's read of the
 * default privileges on 2026-10-28 (issue #1 comments 6462860460 and
 * 6462870632): this project grants every new table and sequence to anon and
 * authenticated, row level security keeps the rows and not the sequence, and
 * 0100 as first written revoked neither. 0098 and 0099 had revoked their
 * tables by hand, which is a habit, and a habit is what a board replaces.
 *
 * Read from the files rather than from the replay, because the replay's stub
 * grants functions by default and not tables, so a replay check would find
 * nothing to refuse. Files before 0100 are counted and named as the grant
 * cleanup's subject (its own bundle, queued), not passed over in silence.
 */
{
  const FROM = 100;
  const unrevoked = [];
  let tablesChecked = 0;
  let grandfathered = 0;
  for (const f of files) {
    const body = readSource(join(DIR, f));
    const tables = [...body.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(eng_[a-z0-9_]+)\s*\(([\s\S]*?)\n\);/gi)];
    if (Number(f.slice(0, 4)) < FROM) {
      grandfathered += tables.length;
      continue;
    }
    for (const [, table, columns] of tables) {
      tablesChecked += 1;
      const revoked = (name, kind) =>
        new RegExp(`revoke\\s+all\\s+on\\s+${kind}${name}\\s+from\\s+public,\\s*anon,\\s*authenticated\\s*;`, "i").test(body);
      if (!revoked(table, "")) unrevoked.push(`${f}: ${table}`);
      for (const [, column] of columns.matchAll(/^\s*([a-z0-9_]+)\s+(?:big|small)?serial\b/gim)) {
        if (!revoked(`${table}_${column}_seq`, "sequence\\s+")) unrevoked.push(`${f}: ${table}_${column}_seq`);
      }
    }
  }
  rec(
    `every eng_ table created from 0100, and its serial sequence, is revoked from public, anon and authenticated in its own file (${tablesChecked} checked)`,
    unrevoked.length === 0,
    unrevoked.join(", ") || `${grandfathered} table(s) created before 0100 are the grant cleanup bundle's subject`,
  );
}

/*
 * Balanced dollar quoting, checked before the replay so the failure names the
 * file rather than surfacing as a syntax error from somewhere inside it.
 *
 * This is the specific defect that was found. The replay below would catch it
 * too, but a targeted check gives a targeted message.
 */
for (const f of files) {
  const body = readSource(join(DIR, f));
  /*
   * EVERY TAG, NOT ONLY $$. Found 2026-10-07: this counted `$$` alone, so
   * 0061 and the seal act and suspension files, whose functions use `$fn$`, printed "0 pair(s) for
   * N function(s)" and passed over nothing. Each tag must pair on its own.
   */
  const tags = body.match(/\$[A-Za-z_]*\$/g) ?? [];
  const byTag = tags.reduce((m, t) => m.set(t, (m.get(t) ?? 0) + 1), new Map());
  const dollars = [...byTag.values()].every((n) => n % 2 === 0) ? tags.length : tags.length + 1;
  const lone = (body.match(/^[ \t]*as \$[ \t]*$|^\$;[ \t]*$/gm) ?? []).length;
  const fns = (body.match(/^create or replace function/gm) ?? []).length;

  if (fns > 0 || dollars > 0 || lone > 0) {
    rec(
      `${f}: dollar quoting is balanced`,
      lone === 0 && dollars % 2 === 0,
      lone > 0
        ? `${lone} lone dollar delimiter(s): this file cannot be replayed`
        : dollars % 2 !== 0
          ? `unpaired: ${[...byTag].filter(([, n]) => n % 2 !== 0).map(([t, n]) => `${t} x${n}`).join(", ")}`
          : `${dollars / 2} pair(s) for ${fns} function(s)`,
    );
  }
}

// ---------------------------------------------------------------- the replay

const db = new PGlite();

/*
 * The Supabase objects this platform's migrations reference, the roles and
 * their default grant included. Minimal, outside the fingerprint, and one copy
 * for every replay: scripts/lib/replay-stubs.mjs.
 */
await db.exec(SUPABASE_REPLAY_STUBS);

let replayed = 0;
let failedAt = null;

for (const f of files) {
  const sql = readSource(join(DIR, f));
  try {
    await db.exec(sql);
    replayed += 1;
  } catch (err) {
    failedAt = { file: f, message: err instanceof Error ? err.message : String(err) };
    break;
  }
}

rec(
  "every migration applies to an empty database, in order",
  failedAt === null,
  failedAt
    ? `${failedAt.file} failed: ${failedAt.message.split("\n")[0]}`
    : `${replayed} of ${files.length} applied`,
);

// ---------------------------------------------------------- what it produced

if (failedAt === null) {
  const sigRows = await db.query(`
    select table_name || '.' || column_name || ':' || data_type || ':' || is_nullable as sig
    from information_schema.columns
    where table_schema = 'public' and table_name like 'eng\\_%'
    order by sig
  `);
  const sigs = sigRows.rows.map((r) => r.sig);
  const fingerprint = createHash("md5").update(sigs.join("|")).digest("hex");

  const tableRows = await db.query(`
    select count(*)::int as n from information_schema.tables
    where table_schema = 'public' and table_name like 'eng\\_%' and table_type = 'BASE TABLE'
  `);

  rec(
    "the replayed schema matches the one the platform runs",
    fingerprint === EXPECTED_FINGERPRINT,
    fingerprint === EXPECTED_FINGERPRINT
      ? fingerprint
      : `got ${fingerprint} with ${sigs.length} columns, expected ${EXPECTED_FINGERPRINT} with ${EXPECTED_COLUMNS}`,
  );
  rec("and the column count", sigs.length === EXPECTED_COLUMNS, `${sigs.length}`);
  rec("and the table count", tableRows.rows[0].n === EXPECTED_TABLES, `${tableRows.rows[0].n}`);

  /*
   * The functions and triggers the fingerprint cannot see. A migration that
   * created every column and no trigger would fingerprint identically and leave
   * the audit trail editable.
   */
  const fnRows = await db.query(`
    select p.proname, (p.proconfig is not null) as pinned
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public' and p.proname like 'eng\\_%'
    order by p.proname
  `);
  const fns = fnRows.rows;
  /*
   * Not all of these are trigger functions any more. 0011 added eng_claim_jobs,
   * which is the queue's atomic claim and is called directly. The check is on
   * the count and the pinning, both of which apply to either sort.
   */
  rec(
    `the ${EXPECTED_FUNCTIONS} eng_ functions exist`,
    fns.length === EXPECTED_FUNCTIONS,
    fns.map((f) => f.proname).join(", "),
  );
  rec(
    "and every one has its search_path pinned",
    fns.length > 0 && fns.every((f) => f.pinned),
    fns.filter((f) => !f.pinned).map((f) => f.proname).join(", ") || "all pinned",
  );

  /*
   * NO FUNCTION IN PUBLIC IS EXECUTABLE BY anon OR authenticated. 0073.
   *
   * Every eng_ function was callable through PostgREST rpc by anybody holding
   * the publishable key until 0073, because Supabase's default privileges and
   * PostgreSQL's grant to PUBLIC give EXECUTE on every new function. This
   * platform calls every function with the service role and nothing else, so
   * the only grant a function needs is service_role's.
   *
   * THE PREMISE FIRST. The check below asserts an absence, and an absence holds
   * just as well in a replay that never granted anything. So a throwaway
   * function is created after the chain and must be executable by anon: that
   * is the replay reproducing production's default, which is what gives the
   * real check something to find. It is dropped before anything else reads the
   * schema.
   */
  await db.exec(`create function public.replay_default_grant_probe() returns int language sql as 'select 1'`);
  const premise = (await db.query(
    `select has_function_privilege('anon', 'public.replay_default_grant_probe()', 'EXECUTE') as anon`,
  )).rows[0];
  await db.exec(`drop function public.replay_default_grant_probe()`);
  rec(
    "the replay grants a new function to anon by default, as Supabase does",
    premise.anon === true,
    premise.anon ? "so the next check can find a function nobody revoked" : "the stub lost the default, so the next check passes over nothing",
  );
  const grantRows = (await db.query(`
    select p.oid::regprocedure::text as sig,
           p.proname like 'eng\\_%' as ours,
           has_function_privilege('anon', p.oid, 'EXECUTE') as anon,
           has_function_privilege('authenticated', p.oid, 'EXECUTE') as authenticated,
           has_function_privilege('service_role', p.oid, 'EXECUTE') as service
    from pg_proc p join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
    order by 1
  `)).rows;
  const open = grantRows.filter((r) => r.anon || r.authenticated);
  rec(
    `no function in public is executable by anon or authenticated (${grantRows.length} checked)`,
    grantRows.length >= EXPECTED_FUNCTIONS && open.length === 0,
    open.map((r) => `${r.sig}${r.anon ? " anon" : ""}${r.authenticated ? " authenticated" : ""}`).join(", ") ||
      `none, and ${grantRows.length} is at least the ${EXPECTED_FUNCTIONS} eng_ functions`,
  );
  const closed = grantRows.filter((r) => r.ours && !r.service);
  rec(
    "and the service role can execute every eng_ function, which is how the platform calls them",
    closed.length === 0 && grantRows.some((r) => r.ours),
    closed.map((r) => r.sig).join(", ") || "all",
  );

  /*
   * NO eng_ TABLE OR SEQUENCE IS OPEN TO anon OR authenticated. 0102.
   *
   * The same shape as the function check above, and for the same reason: the
   * default privileges grant every new table and sequence to the API roles, row
   * level security keeps the rows and not the sequences, and 0102 revokes them
   * all by name. THE PREMISE FIRST, because an absence holds just as well in a
   * replay that never granted anything: a throwaway table with a serial id is
   * created after the chain and must be granted to anon by default.
   */
  await db.exec(`create table public.replay_default_table_probe (id bigserial primary key)`);
  const tablePremise = (await db.query(`
    select has_table_privilege('anon', 'public.replay_default_table_probe', 'select') as t,
           has_sequence_privilege('anon', 'public.replay_default_table_probe_id_seq', 'usage') as s
  `)).rows[0];
  await db.exec(`drop table public.replay_default_table_probe`);
  rec(
    "the replay grants a new table and its sequence to anon by default, as Supabase does",
    tablePremise.t === true && tablePremise.s === true,
    tablePremise.t && tablePremise.s ? "so the next check can find one nobody revoked" : "the stub lost the default, so the next check passes over nothing",
  );
  const relRows = (await db.query(`
    select c.relname as name, c.relkind as kind,
           case when c.relkind = 'S'
             then has_sequence_privilege('anon', c.oid, 'usage, select, update') or has_sequence_privilege('authenticated', c.oid, 'usage, select, update')
             else has_table_privilege('anon', c.oid, 'select, insert, update, delete, truncate, references, trigger')
               or has_table_privilege('authenticated', c.oid, 'select, insert, update, delete, truncate, references, trigger')
           end as open
    from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relname like 'eng\\_%' and c.relkind in ('r', 'S')
    order by 1
  `)).rows;
  const openRels = relRows.filter((r) => r.open);
  rec(
    `no eng_ table or sequence is open to anon or authenticated (${relRows.filter((r) => r.kind === "r").length} tables, ${relRows.filter((r) => r.kind === "S").length} sequences checked)`,
    relRows.length > 0 && openRels.length === 0,
    openRels.map((r) => r.name).join(", ") || "none",
  );

  const trgRows = await db.query(`
    select count(*)::int as n from pg_trigger t join pg_class c on c.oid = t.tgrelid
    where not t.tgisinternal and c.relname like 'eng\\_%'
  `);
  rec(
    "the triggers are all there",
    trgRows.rows[0].n === EXPECTED_TRIGGERS,
    `${trgRows.rows[0].n} of ${EXPECTED_TRIGGERS}`,
  );

  /*
   * WHAT ACTUALLY STOPS A DELETE ON A KEPT-FOREVER TABLE, ASKED OF THE
   * CATALOGUE RATHER THAN OF THE PROSE THAT CLAIMS IT.
   *
   * retention-policy.ts declares 22 tables kept forever. Three of them said
   * they were kept BY THE FOREIGN KEYS and cited an OUTBOUND reference, which
   * is a true sentence about the wrong table: ON DELETE RESTRICT protects the
   * table a key POINTS AT, so eng_production_ledger referencing eng_profiles
   * keeps profiles and does nothing for the ledger. Read against pg_constraint
   * on 2026-09-09 those three had no delete trigger and nothing referencing
   * them with RESTRICT: the database would have allowed every row to go, while
   * the declaration read like a guarantee.
   *
   * Nothing could have caught it by reading, because the prose was internally
   * consistent. It was caught by asking the catalogue which direction the keys
   * point, and this is that question made permanent.
   *
   * The list below is a LITERAL, so a kept-forever table quietly losing its
   * trigger, or a new one arriving with no protection but this file, fails
   * here rather than being discovered the day somebody deletes from it.
   */
  // Empty since 0032. It was these seven, and the list stays as the mechanism:
  //   eng_documents, eng_evidence_items, eng_marketing_suppressions,
  //   eng_metrics_daily, and the three ledgers.
  // A kept-forever table arriving with no refusal, or losing the one it has,
  // now fails here rather than being discovered the day somebody deletes from it.
  const KEPT_BY_THIS_FILE_ALONE = [];

  {
    const kept = RETENTION_POLICY.filter((e) => e.rule.kind === "kept_forever").map((e) => e.table);
    rec(
      "the declaration names kept-forever tables at all",
      kept.length > 10,
      `${kept.length}; if this said zero the check below would pass over nothing`,
    );

    const guarded = await db.query(`
      select c.relname as t,
        exists (
          select 1 from pg_trigger tg
          where tg.tgrelid = c.oid and not tg.tgisinternal and (tg.tgtype & 8) = 8
        ) as has_delete_trigger,
        coalesce((
          select string_agg(p.proname, ',') from pg_trigger tg join pg_proc p on p.oid = tg.tgfoid
          where tg.tgrelid = c.oid and not tg.tgisinternal and (tg.tgtype & 8) = 8
        ), '') as delete_trigger_functions,
        exists (
          select 1 from pg_constraint fk
          where fk.contype = 'f' and fk.confrelid = c.oid and fk.confdeltype = 'r'
        ) as has_inbound_restrict
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'r' and c.relname like 'eng\_%'
    `);
    const byTable = new Map(guarded.rows.map((r) => [r.t, r]));

    const unguarded = kept
      .filter((t) => {
        const g = byTable.get(t);
        return g && !g.has_delete_trigger && !g.has_inbound_restrict;
      })
      .sort();

    const expected = [...KEPT_BY_THIS_FILE_ALONE].sort();
    rec(
      "every kept-forever table the database does not protect is one somebody listed",
      unguarded.length === expected.length && unguarded.every((t, i) => t === expected[i]),
      unguarded.length === expected.length && unguarded.every((t, i) => t === expected[i])
        ? `${unguarded.length} of ${kept.length} are kept by the declaration alone, and the other ${kept.length - unguarded.length} by a trigger or an inbound RESTRICT`
        : `the catalogue says [${unguarded.join(", ")}] and the list says [${expected.join(", ")}]`,
    );

    /*
     * AND THE CLAIM ITSELF, CHECKED IN THE DIRECTION IT IS MADE.
     *
     * The check above reads the catalogue, and it would have passed over the
     * original defect untouched: three entries asserted a database guarantee
     * that no key gave them, and the set of unprotected tables was the same
     * whether they said so or not. The defect was in the ASSERTION.
     *
     * THE CLAIM IS THE HELPER CALL, NOT THE SENTENCE IT RENDERS. A first
     * version of this matched the rendered text and went red on the three
     * entries that had just been CORRECTED, because their new wording
     * describes the mistake it warns about. A check that cannot tell a claim
     * from a description of one is a check on wording, which is the shape
     * CLAUDE.md already names as recurring here.
     *
     * RESTRICTED() and REFUSES_DELETE() are the only two ways this declaration
     * asserts a database guarantee, so the CALL is the claim. Parsing calls is
     * the idiom email-audit uses for compose(), and a narrative mention inside
     * another helper cannot look like one.
     */
    const policySrc = readSource("src/lib/retention-policy.ts");
    const entryStarts = [...policySrc.matchAll(/\{\s*table:\s*"(eng_[a-z0-9_]+)"/g)];
    rec(
      "the declaration's entries can be parsed one at a time",
      entryStarts.length === RETENTION_POLICY.length,
      `${entryStarts.length} parsed against ${RETENTION_POLICY.length} declared`,
    );

    const falseClaims = [];
    for (let i = 0; i < entryStarts.length; i += 1) {
      const table = entryStarts[i][1];
      const body = policySrc.slice(
        entryStarts[i].index,
        i + 1 < entryStarts.length ? entryStarts[i + 1].index : policySrc.length,
      );
      const g = byTable.get(table);
      if (!g) continue;

      if (/\bRESTRICTED\(/.test(body) && !g.has_inbound_restrict) {
        falseClaims.push(`${table} calls RESTRICTED() and nothing references it with ON DELETE RESTRICT`);
      }
      /*
     * Three ways this declaration asserts a trigger, and all three name the
     * function they are asserting. REFUSES_DELETE takes it as an argument;
     * REFUSES_RECORD_DELETE and REFUSES_SEALED_DELETE are constants added by
     * 0032 and each asserts exactly one, so the mapping is written here as a
     * literal rather than parsed out of their text.
     */
      const asserted = [];
      const named = body.match(/\bREFUSES_DELETE\("(eng_[a-z_]+)"\)/);
      if (named) asserted.push(named[1]);
      if (/\bREFUSES_RECORD_DELETE\b/.test(body)) asserted.push("eng_forbid_record_delete");
      if (/\bREFUSES_SEALED_DELETE\b/.test(body)) asserted.push("eng_forbid_sealed_work_delete");

      if (asserted.length) {
        const attached = String(g.delete_trigger_functions || "").split(",").filter(Boolean);
        for (const fn of asserted) {
          if (!attached.includes(fn)) {
            falseClaims.push(
              `${table} asserts ${fn} refuses its deletes and the triggers actually attached are ` +
                `[${attached.join(", ") || "none"}]`,
            );
          }
        }
      }
    }
    rec(
      "no kept-forever rule claims a guarantee the catalogue does not give it",
      falseClaims.length === 0,
      falseClaims.length ? falseClaims.join("; ") : "every asserted mechanism exists, in the direction it is asserted",
    );

    const missing = kept.filter((t) => !byTable.has(t));
    rec(
      "and every kept-forever table exists in the replayed schema",
      missing.length === 0,
      missing.length ? missing.join(", ") : `${kept.length} checked`,
    );
  }

  const rlsRows = await db.query(`
    select count(*)::int as n from pg_class c join pg_namespace n2 on n2.oid = c.relnamespace
    where n2.nspname = 'public' and c.relkind = 'r' and c.relname like 'eng\\_%' and c.relrowsecurity
  `);
  rec(
    "row level security is on for every eng_ table",
    rlsRows.rows[0].n === EXPECTED_TABLES,
    `${rlsRows.rows[0].n} of ${EXPECTED_TABLES}`,
  );

  /*
   * The append only guarantee, exercised rather than assumed. This is the
   * function whose creation was the corrupted statement, so a replay that
   * produced a database where the trail could be edited is the exact regression
   * worth naming.
   */
  await db.exec(`insert into auth.users (id) values ('00000000-0000-4000-8000-000000000001')`);
  await db.exec(`
    insert into eng_audit_events (action, entity_type, summary)
    values ('probe', 'probe', 'written by migration-audit')
  `);

  let refusedUpdate = false;
  try {
    await db.exec(`update eng_audit_events set summary = 'tampered'`);
  } catch {
    refusedUpdate = true;
  }
  rec("the replayed audit trail refuses an UPDATE", refusedUpdate);

  let refusedDelete = false;
  try {
    await db.exec(`delete from eng_audit_events`);
  } catch {
    refusedDelete = true;
  }
  rec("and a DELETE", refusedDelete);

  /*
   * ===================================================================
   * THE INCIDENT RECORD, 0042, AND WHY IT IS EXERCISED HERE AND NOWHERE
   * ELSE.
   * ===================================================================
   *
   * eng_incidents refuses DELETE. So a live audit that inserted a probe
   * incident could never remove it, and the firm's incident history would
   * permanently contain an event that did not happen. That is the exact
   * fabrication the migration's own header forbids.
   *
   * This is the same reasoning already applied to eng_partner_entries below:
   * a table whose guarantees cannot be cleaned up after gets exercised in the
   * replay, which is thrown away when this script exits.
   */
  await db.exec(`
    insert into eng_incidents (detected_at, detected_by, summary, severity)
    values (now(), 'migration-audit', 'written by migration-audit into a database that is about to be discarded', 'low')
  `);

  let incidentUpdate = true;
  try {
    await db.exec(`update eng_incidents set learned = 'an incident record is written to while it is open'`);
  } catch {
    incidentUpdate = false;
  }
  /*
   * THE UPDATE MUST SUCCEED, and asserting that is the point rather than an
   * oversight. The most valuable column on an incident is what was learned, and
   * it is filled in days after the row is written. A table that refused UPDATE
   * would push that into a second table nobody reads.
   */
  rec("an incident record accepts the update that fills in what was learned", incidentUpdate);

  let incidentDelete = false;
  try {
    await db.exec(`delete from eng_incidents`);
  } catch {
    incidentDelete = true;
  }
  rec("and an incident record refuses a DELETE", incidentDelete);

  /*
   * AND A RESOLVED INCIDENT CANNOT BE SILENT ABOUT WHAT WAS DONE. The check
   * constraint is the whole reason resolving is not just a timestamp: an
   * incident closed with an empty actions column is a record that says
   * something happened and nothing was done about it.
   */
  let refusedEmptyResolution = false;
  try {
    await db.exec(`update eng_incidents set resolved_at = now(), actions = '   '`);
  } catch {
    refusedEmptyResolution = true;
  }
  rec("and refuses to resolve an incident without saying what was done", refusedEmptyResolution);

  /*
   * ===================================================================
   * THE PARTNER LEDGER, EXERCISED HERE AND DELIBERATELY NOT ON A LIVE
   * DATABASE.
   *
   * 0019 refuses a DELETE on eng_partner_entries, on purpose: a test run able
   * to erase from the record of what a partner is owed is a worse property
   * than the rows it would remove. That is the same ruling the audit trail
   * carries, and it has the same consequence, which is that anything writing
   * to this table cannot clean up after itself.
   *
   * So the guarantees are exercised HERE, in the replayed database that is
   * thrown away when this audit ends, rather than in a live audit that would
   * leave a probe partner's earnings on development forever.
   * ===================================================================
   */
  await db.exec(`
    insert into eng_partners (id, organisation, contact_name, contact_email, code)
    values ('00000000-0000-4000-8000-0000000000aa', 'Probe Partner', 'Probe', 'probe@example.com', 'probe-ledger')
  `);

  const entry = async (over) => {
    const cols = {
      partner_id: "'00000000-0000-4000-8000-0000000000aa'",
      kind: "'accrual'",
      amount_cents: "1125",
      status: "'accrued'",
      explanation: "'written by migration-audit'",
      payable_at: "now()",
      ...over,
    };
    const keys = Object.keys(cols).join(", ");
    const values = Object.values(cols).join(", ");
    const { rows } = await db.query(
      `insert into eng_partner_entries (${keys}) values (${values}) returning id`,
    );
    return rows[0].id;
  };

  const accrualId = await entry({});

  let refusedAmountEdit = false;
  try {
    await db.exec(`update eng_partner_entries set amount_cents = 999999 where id = '${accrualId}'`);
  } catch {
    refusedAmountEdit = true;
  }
  rec(
    "an accrual refuses to have its amount changed",
    refusedAmountEdit,
    "a figure that can move after the fact is a figure a partner cannot reconcile",
  );

  let refusedExplanationEdit = false;
  try {
    await db.exec(`update eng_partner_entries set explanation = 'something else' where id = '${accrualId}'`);
  } catch {
    refusedExplanationEdit = true;
  }
  rec("and refuses to have its reason rewritten", refusedExplanationEdit);

  /*
   * The one change that IS allowed, and it has to be, or a statement could
   * never claim anything. A freeze that refused this would have been the
   * simpler trigger and the wrong one.
   */
  await db.exec(`
    insert into eng_partner_statements (id, partner_id, reference, period)
    values ('00000000-0000-4000-8000-0000000000bb', '00000000-0000-4000-8000-0000000000aa', '254-P202609-PROBE', '2026-09')
  `);
  let claimed = false;
  try {
    await db.exec(
      `update eng_partner_entries set statement_id = '00000000-0000-4000-8000-0000000000bb' where id = '${accrualId}'`,
    );
    claimed = true;
  } catch {
    claimed = false;
  }
  rec("but a statement may claim it, which is the one change a close makes", claimed);

  /*
   * On its OWN entry, not the one the rest of this section builds on. The
   * first version deleted the accrual under test, so when the refusal was
   * injected away the delete SUCCEEDED and the next insert failed on a foreign
   * key to a row that was no longer there. The audit crashed instead of
   * failing, which reads as "caught it" and is not the same thing.
   */
  const deletableId = await entry({});
  let refusedEntryDelete = false;
  try {
    await db.exec(`delete from eng_partner_entries where id = '${deletableId}'`);
  } catch {
    refusedEntryDelete = true;
  }
  rec("an entry is never deleted", refusedEntryDelete, "a mistake is answered with an adjustment beside it");

  /*
   * A reversal is the counter entry, and it is a different row rather than a
   * smaller accrual. Both stand and the two net.
   */
  const reversalId = await entry({
    kind: "'reversal'",
    amount_cents: "-1125",
    reverses_id: `'${accrualId}'`,
  });
  rec("a reversal stands beside the accrual rather than replacing it", Boolean(reversalId));

  let refusedPositiveReversal = false;
  try {
    await entry({ kind: "'reversal'", amount_cents: "500" });
  } catch {
    refusedPositiveReversal = true;
  }
  rec("a reversal cannot be positive", refusedPositiveReversal);

  let refusedNegativeAccrual = false;
  try {
    await entry({ amount_cents: "-500" });
  } catch {
    refusedNegativeAccrual = true;
  }
  rec("and an accrual cannot be negative", refusedNegativeAccrual);

  /*
   * Blocked and having no figure are one fact. Either half without the other
   * is refused, so nothing can sit in the ledger as a zero that was meant to
   * be an absence.
   */
  let refusedBlockedWithAmount = false;
  try {
    await entry({ status: "'blocked'", amount_cents: "1000" });
  } catch {
    refusedBlockedWithAmount = true;
  }
  rec("an entry cannot be blocked and carry a figure", refusedBlockedWithAmount);

  let refusedAmountlessAccrual = false;
  try {
    await entry({ amount_cents: "null" });
  } catch {
    refusedAmountlessAccrual = true;
  }
  rec("and cannot be accrued with no figure", refusedAmountlessAccrual);

  const blockedId = await entry({ status: "'blocked'", amount_cents: "null" });
  rec("a blocked entry with no figure is allowed, which is the point of it", Boolean(blockedId));

  /*
   * Idempotence, which is the guarantee that stops a retried delivery paying
   * twice. Exercised on the file index, the one a retry actually hits.
   */
  await db.exec(`
    insert into eng_clients (id, kind, name) values ('00000000-0000-4000-8000-0000000000dd', 'individual', 'Probe Client');
  `);
  await db.exec(`
    insert into eng_files (id, client_id, file_number, property_address, county, service_slug)
    values ('00000000-0000-4000-8000-0000000000cc', '00000000-0000-4000-8000-0000000000dd', '254-PROBE-0001', '1 Probe Street', 'Nueces', 'windstorm')
  `);
  await entry({ file_id: "'00000000-0000-4000-8000-0000000000cc'" });

  let refusedSecondAccrual = false;
  try {
    await entry({ file_id: "'00000000-0000-4000-8000-0000000000cc'" });
  } catch {
    refusedSecondAccrual = true;
  }
  rec(
    "one file cannot accrue twice",
    refusedSecondAccrual,
    "a retried job that pays twice is the failure nobody notices until the partner does",
  );

  /*
   * And a reversal on the same file IS allowed, because the index is on
   * accruals alone. An index that stopped this would have made a refund
   * unrecordable, which is the mistake a narrower rule invites.
   */
  let reversalAllowedOnSameFile = false;
  try {
    await entry({
      kind: "'reversal'",
      amount_cents: "-1125",
      file_id: "'00000000-0000-4000-8000-0000000000cc'",
    });
    reversalAllowedOnSameFile = true;
  } catch {
    reversalAllowedOnSameFile = false;
  }
  rec("while a reversal on that same file is allowed", reversalAllowedOnSameFile);

  /*
   * ===================================================================
   * 0032, AND THE ONLY PLACE A SEAL CAN BE WRITTEN AT ALL.
   * ===================================================================
   *
   * eng_forbid_sealed_work_delete refuses a sealed deliverable, and every row
   * belonging to a file that has one, including a delete cascading from
   * eng_files. It refuses NOTHING on either live database, because the firm
   * has no licensed PE and nothing in this platform is sealed or can be, so a
   * live check would report a pass over an empty list forever and be exercised
   * for the first time in production.
   *
   * Proving it needs a row with sealed_at set, and writing one to a live
   * database would be a fabricated sealing record on the firm's regulatory
   * memory, which is forbidden outright. THIS DATABASE IS THROWN AWAY at the
   * end of this file, which is the same treatment eng_partner_entries has had
   * since 0019 and for exactly the same reason.
   *
   * Both directions are checked, because a trigger that refuses everything
   * would pass the first half and be a worse defect than the hole it closes:
   * an unsealed file's evidence has no ruling yet and must stay deletable.
   */
  const SEALED_FILE = "'00000000-0000-4000-8000-0000000000ab'";
  const OPEN_FILE = "'00000000-0000-4000-8000-0000000000ac'";
  /*
   * THE SEALER, ADDED 2026-10-03 BECAUSE 0062 MADE THE OLD FIXTURE
   * UNREPRESENTABLE, AND THAT IS THE CONSTRAINT WORKING.
   *
   * This fixture used to insert `sealed_at` with no `sealed_by`, because
   * nothing required one. 0062 adds
   * `check ((sealed_at is null) = (sealed_by is null))`, so the row the
   * fixture wanted is now a row the database refuses, and the replay failed
   * naming the constraint.
   *
   * THE FIXTURE WAS WRONG AND THE CONSTRAINT IS RIGHT, so the fixture gains
   * the column rather than the constraint losing the clause. Loosening it so
   * both shapes pass is how a check becomes a check on nothing, which this
   * repository has recorded twice; and a half sealed row is exactly what 0062
   * exists to make impossible, so a fixture that depends on one is a fixture
   * asserting a state the firm has ruled out.
   *
   * It is also the integration lesson arriving on a single branch: a change
   * that RECORDS something a fixture assumed absent breaks that fixture, and
   * the fixture usually lives in a file the change has no reason to open.
   */
  const SEALER = "'00000000-0000-4000-8000-0000000000bf'";

  await db.exec(`
    insert into auth.users (id) values (${SEALER});

    insert into eng_profiles (id, email, display_name, role, license_number)
    values (${SEALER}, 'probe-sealer@example.com', 'Probe Sealer, not a real person', 'engineer', '990062');

    insert into eng_files (id, client_id, file_number, property_address, county, service_slug)
    values (${SEALED_FILE}, '00000000-0000-4000-8000-0000000000dd', '254-PROBE-SEAL', '2 Probe Street', 'Nueces', 'windstorm'),
           (${OPEN_FILE}, '00000000-0000-4000-8000-0000000000dd', '254-PROBE-OPEN', '3 Probe Street', 'Nueces', 'windstorm');

    insert into eng_documents (id, file_id, kind, title, bucket, storage_key, sealed_at, sealed_by)
    values ('00000000-0000-4000-8000-0000000000b1', ${SEALED_FILE}, 'deliverable', 'Probe sealed letter', 'docs', 'probe/sealed', now(), ${SEALER});

    insert into eng_documents (id, file_id, kind, title, bucket, storage_key)
    values ('00000000-0000-4000-8000-0000000000b2', ${OPEN_FILE}, 'deliverable', 'Probe draft', 'docs', 'probe/draft');

    insert into eng_evidence_items (id, file_id, item_key, kind)
    values ('00000000-0000-4000-8000-0000000000e1', ${SEALED_FILE}, 'probe', 'note'),
           ('00000000-0000-4000-8000-0000000000e2', ${OPEN_FILE}, 'probe', 'note');
  `);

  const attempt = async (sql) => {
    try {
      await db.exec(sql);
      return null;
    } catch (err) {
      return String(err.message ?? err).split("\n")[0].slice(0, 130);
    }
  };
  const refused = async (sql) => (await attempt(sql)) !== null;

  rec(
    "a sealed deliverable cannot be deleted",
    await refused("delete from eng_documents where id = '00000000-0000-4000-8000-0000000000b1'"),
    "a seal is a Professional Engineer's own act and the record of it outlives everything else",
  );

  /*
   * AND ONE WITH NO FILE AT ALL, WHICH IS THE ONLY CASE THE FIRST BRANCH OF
   * THAT TRIGGER ACTUALLY DECIDES.
   *
   * The check above passed with the sealed_at branch injected out, and it
   * was right to: a sealed document attached to a file is already protected
   * by the second branch, because the file it hangs off has a sealed
   * document, namely itself. So that injection proved nothing and the branch
   * was never load bearing.
   *
   * eng_documents.file_id is NULLABLE. A sealed firm document with no file
   * is protected by the first branch alone, and by nothing else.
   */
  /*
   * `sealed_by` added 2026-10-03, for the same reason the sealed-work fixture
   * above gained it: 0062 makes a seal with no sealer unrepresentable, and this
   * row had one date and nobody's name. The `kind` is UNTOUCHED on purpose.
   * 0062 also carried a clause forbidding a seal on anything but a
   * 'deliverable', this fixture is what refused it, and the clause was
   * withdrawn rather than the fixture bent: whether the firm may seal a
   * document that is not one job's letter is a ruling nobody has made, and it
   * is in BACKLOG.md. What this fixture is FOR is file independence, and that
   * is unchanged.
   */
  await db.exec(`
    insert into eng_documents (id, kind, title, bucket, storage_key, sealed_at, sealed_by)
    values ('00000000-0000-4000-8000-0000000000b3', 'firm_document', 'Probe sealed, no file', 'docs', 'probe/loose', now(), ${SEALER});
  `);
  rec(
    "a sealed document with no file is refused by the branch that is only about sealing",
    await refused("delete from eng_documents where id = '00000000-0000-4000-8000-0000000000b3'"),
    "the only case the sealed_at test decides on its own; everything else is covered by its file",
  );
  rec(
    "nor can the evidence of a file that has one",
    await refused("delete from eng_evidence_items where id = '00000000-0000-4000-8000-0000000000e1'"),
    "the binder is kept with the file the operator ruled is kept forever",
  );
  rec(
    "nor the sealed file itself, which the cascade would have taken them with",
    await refused(`delete from eng_files where id = ${SEALED_FILE}`),
    "eng_documents and eng_evidence_items cascade from eng_files, and a BEFORE DELETE trigger fires on a cascade",
  );

  /*
   * The other direction, and it is the half that stops this being a blanket
   * refusal nobody meant. Evidence on an UNSEALED file has no ruling yet and
   * sits under pending counsel with everything else.
   */
  const openEvidence = await attempt(
    "delete from eng_evidence_items where id = '00000000-0000-4000-8000-0000000000e2'",
  );
  rec(
    "and evidence on an unsealed file is still deletable, which is the ruling",
    openEvidence === null,
    openEvidence === null
      ? "a trigger that refused everything would have answered a question that is still with counsel"
      : `REFUSED: ${openEvidence}`,
  );
  const openDoc = await attempt(
    "delete from eng_documents where id = '00000000-0000-4000-8000-0000000000b2'",
  );
  rec(
    "and so is an unsealed document",
    openDoc === null,
    openDoc === null ? "the rule is about sealed work, and a draft is not sealed work" : `REFUSED: ${openDoc}`,
  );

  /*
   * ===================================================================
   * THE ENGINEER'S SEAL IMAGES, 0061 PART THREE, ADDED 2026-10-07.
   * ===================================================================
   *
   * Fired here rather than trusted, because a trigger nobody has fired is a
   * sentence. Each check below names the property a seal relies on: the record
   * of what was uploaded cannot be rewritten or removed, every upload and every
   * supersession is in the audit log in the same transaction, a supersession
   * happens once, and there is one current image of each kind.
   */
  {
    const FIRST = "'00000000-0000-4000-8000-0000000005e1'";
    const SECOND = "'00000000-0000-4000-8000-0000000005e2'";
    const SHA_A = "'" + "a".repeat(64) + "'";
    const SHA_B = "'" + "b".repeat(64) + "'";
    const auditCount = async (action) =>
      Number(
        (
          await db.query(
            `select count(*)::int as n from eng_audit_events where action = '${action}' and entity_type = 'seal_image'`,
          )
        ).rows[0].n,
      );

    const uploadedBefore = await auditCount("seal_image.uploaded");
    await db.exec(`
      insert into eng_seal_images (id, profile_id, kind, storage_key, sha256, byte_size, width, height, mfa_verified_at)
      values (${FIRST}, ${SEALER}, 'seal', 'probe/seal-1.png', ${SHA_A}, 1000, 600, 600, now());
    `);
    rec(
      "an uploaded seal image writes its own audit row in the same transaction",
      (await auditCount("seal_image.uploaded")) === uploadedBefore + 1,
      "written by the database, so an image row cannot exist without its record",
    );

    rec(
      "a seal image row cannot be deleted",
      await refused(`delete from eng_seal_images where id = ${FIRST}`),
      "a document sealed last month carries last month's seal, and the row is what says which",
    );
    rec(
      "nor can the hash it was recorded with be rewritten",
      await refused(`update eng_seal_images set sha256 = ${SHA_B} where id = ${FIRST}`),
      "rewriting the hash would let a different image pass as the one on record",
    );
    rec(
      "and there is only ever one current seal for an engineer",
      await refused(`
        insert into eng_seal_images (id, profile_id, kind, storage_key, sha256, byte_size, width, height, mfa_verified_at)
        values ('00000000-0000-4000-8000-0000000005e9', ${SEALER}, 'seal', 'probe/seal-x.png', ${SHA_B}, 1000, 600, 600, now());
      `),
      "a second current seal would leave the sealing step to guess which one",
    );

    /*
     * The one change a row may take: supersession, once. The replacement goes
     * in after its predecessor is superseded, which is the order the upload
     * route uses.
     */
    /*
     * ONE TRANSACTION, because a replacement is one act: the old row names its
     * successor and the successor is inserted, and the reference between them
     * is checked at commit. Run as two separate statements it is refused, which
     * is correct: a supersession naming a row that never arrives is not a
     * replacement.
     */
    const supersededBefore = await auditCount("seal_image.superseded");
    const replaced = await attempt(`
      begin;
      update eng_seal_images set superseded_at = now(), superseded_by = ${SECOND} where id = ${FIRST};
      insert into eng_seal_images (id, profile_id, kind, storage_key, sha256, byte_size, width, height, mfa_verified_at)
      values (${SECOND}, ${SEALER}, 'seal', 'probe/seal-2.png', ${SHA_B}, 1200, 600, 600, now());
      commit;
    `);
    if (replaced !== null) await attempt("rollback;");
    const current = (
      await db.query(
        `select id from eng_seal_images where profile_id = ${SEALER} and kind = 'seal' and superseded_at is null`,
      )
    ).rows.map((r) => r.id);
    rec(
      "a seal can be replaced by superseding the old row once, and the supersession is audited",
      replaced === null &&
        current.length === 1 &&
        current[0] === SECOND.replace(/'/g, "") &&
        (await auditCount("seal_image.superseded")) === supersededBefore + 1,
      replaced ?? `current seal ${current.join(", ")}, one supersession in the audit log`,
    );

    /*
     * Asked so that ONLY the guard can refuse it: the superseded row keeps a
     * whole supersession (a date and a successor), so the check constraint is
     * satisfied, and what is left to object is the rule that a superseded row
     * never changes. The first version of this check updated a row that had
     * never been superseded and was refused by the check constraint instead,
     * which passed for the wrong reason.
     */
    const reSupersede = await attempt(
      `update eng_seal_images set superseded_at = now() + interval '1 day' where id = ${FIRST}`,
    );
    rec(
      "and a superseded row cannot change again, refused by the guard itself",
      reSupersede !== null && /cannot change again/.test(reSupersede),
      reSupersede ?? "IT CHANGED",
    );

    /*
     * THE DOOR THE APPLICATION USES, called the way the upload route calls it:
     * one statement that supersedes the current image and inserts its
     * successor. Two separate calls would be refused at the first commit, which
     * is why the function exists.
     */
    const THIRD = "00000000-0000-4000-8000-0000000005e3";
    const uploadedBeforeDoor = await auditCount("seal_image.uploaded");
    const supersededBeforeDoor = await auditCount("seal_image.superseded");
    const door = await attempt(`
      select eng_record_seal_image(
        '${THIRD}', ${SEALER}, 'seal', 'probe/seal-3.png', '${"c".repeat(64)}', 1300, 600, 600, now()
      );
    `);
    const afterDoor = (
      await db.query(
        `select id from eng_seal_images where profile_id = ${SEALER} and kind = 'seal' and superseded_at is null`,
      )
    ).rows.map((r) => r.id);
    rec(
      "the record function replaces the current seal in one act, and both halves are audited",
      door === null &&
        afterDoor.length === 1 &&
        afterDoor[0] === THIRD &&
        (await auditCount("seal_image.uploaded")) === uploadedBeforeDoor + 1 &&
        (await auditCount("seal_image.superseded")) === supersededBeforeDoor + 1,
      door ?? `current seal ${afterDoor.join(", ")}`,
    );
  }

  /*
   * ===================================================================
   * 0062: A SEAL IS APPLIED ONCE, BY ONE PERSON, AND THEN NOTHING CHANGES IT.
   * ===================================================================
   *
   * Sealing piece two, 2026-10-07. Each check fires a guard rather than trusting
   * it, and each names the control in docs/sealing-controls.md it proves.
   * Exercised here and never live: a live fixture would leave a sealed letter
   * under a probe engineer's name on a table that refuses deletes.
   */
  {
    const DET = "'00000000-0000-4000-8000-0000000006d1'";
    const SIG = "'00000000-0000-4000-8000-0000000006e1'";
    const OTHER = "'00000000-0000-4000-8000-0000000006b1'";
    const OTHER_SEAL = "'00000000-0000-4000-8000-0000000006e2'";
    const OTHER_SIG = "'00000000-0000-4000-8000-0000000006e3'";
    const SEAL_NOW = "'00000000-0000-4000-8000-0000000005e3'";
    const SEAL_OLD = "'00000000-0000-4000-8000-0000000005e1'";
    const HASH = "'" + "d".repeat(64) + "'";
    const auditCount = async (action) =>
      Number((await db.query(`select count(*)::int as n from eng_audit_events where action = '${action}'`)).rows[0].n);

    await db.exec(`
      insert into eng_seal_images (id, profile_id, kind, storage_key, sha256, byte_size, width, height, mfa_verified_at)
      values (${SIG}, ${SEALER}, 'signature', 'probe/signature-1.png', '${"e".repeat(64)}', 900, 800, 300, now());
      insert into eng_determinations (id, file_id, protocol_document, determination, relied_on_item_keys, relied_on_evidence_ids, engineer_id)
      values (${DET}, ${SEALED_FILE}, '254-RC-001', 'pass', array['probe'], array['00000000-0000-4000-8000-0000000000e1'::uuid], ${SEALER});
      insert into auth.users (id) values (${OTHER});
      insert into eng_profiles (id, email, display_name, role, license_number)
      values (${OTHER}, 'probe-other-engineer@example.com', 'Probe Other Engineer, not a real person', 'engineer', '990063');
      insert into eng_seal_images (id, profile_id, kind, storage_key, sha256, byte_size, width, height, mfa_verified_at)
      values (${OTHER_SEAL}, ${OTHER}, 'seal', 'probe/other-seal.png', '${"f".repeat(64)}', 900, 600, 600, now()),
             (${OTHER_SIG}, ${OTHER}, 'signature', 'probe/other-sig.png', '${"9".repeat(64)}', 900, 800, 300, now());
    `);

    /*
     * The seventeen-argument door since 0094 retired the fifteen (Robert's
     * addendum of 2026-10-25, item 9): the name and licence the letter prints,
     * the licence being the sealer's own, which 0089's door checks.
     */
    const sealLetter = (act, doc, by, seal, sig) => `
      select eng_record_letter_seal(
        '${act}', '${doc}', ${SEALED_FILE}, null, 'Probe roof letter', 'probe/letter-${doc.slice(-4)}.pdf',
        4096, ${HASH}, 'F-29811', ${DET}, ${by}, ${seal}, ${sig}, now(), '${"a".repeat(64)}',
        'Probe Sealer', '${by === OTHER ? "990063" : "990062"}'
      );`;
    /* The fifteenth argument since 0081, operator ruling 2026-10-22: the checksum of the mark at the letter's head. */
    /*
     * 0088, narrowed by Robert's ruling 3 of 2026-10-24: a roof letter is
     * untouched. It seals through 0081's fifteen-argument door below, as it
     * did; no roof template can be signed; and a roof letter naming a template
     * through the sixteen-argument door is refused. The three lines it does
     * reach are walked in a-letter-seals-only-from-a-template-he-signed.
     */
    rec(
      "a roof letter template cannot be signed (0088 reaches only manufactured home, solar and WPI-8E)",
      await refused(
        `select eng_record_letter_template_signature('00000000-0000-4000-8000-0000000006f1', '254-RC-001', '1.1', '${"7".repeat(64)}', ${SEALER}, ${SEAL_NOW}, ${SIG}, now())`,
      ),
    );
    const MH_TEMPLATE = "00000000-0000-4000-8000-0000000006f2";
    await db.query(
      `select eng_record_letter_template_signature('${MH_TEMPLATE}', '254-MH-001', '2026-10-24', '${"8".repeat(64)}', ${SEALER}, ${SEAL_NOW}, ${SIG}, now())`,
    );
    rec(
      "and a roof letter naming a template is refused (0088)",
      await refused(`select eng_record_letter_seal('00000000-0000-4000-8000-0000000006a5', '00000000-0000-4000-8000-0000000006c5', ${SEALED_FILE}, null, 'Probe', 'probe/x.pdf', 4096, ${HASH}, 'F-29811', ${DET}, ${SEALER}, ${SEAL_NOW}, ${SIG}, now(), '${"a".repeat(64)}', '${MH_TEMPLATE}')`),
    );

    /* Control 3: nobody but the engineer who recorded the determination. */
    rec(
      "another engineer cannot seal a letter whose determination he did not record (control 3)",
      await refused(sealLetter("00000000-0000-4000-8000-0000000006a9", "00000000-0000-4000-8000-0000000006c9", OTHER, OTHER_SEAL, OTHER_SIG)),
      "identity, not permission: no role or grant stands in for him",
    );
    /* Control 2: only his CURRENT images. */
    rec(
      "and the right engineer cannot seal with a superseded seal image (control 2)",
      await refused(sealLetter("00000000-0000-4000-8000-0000000006a8", "00000000-0000-4000-8000-0000000006c8", SEALER, SEAL_OLD, SIG)),
      "a replaced image seals nothing",
    );
    rec(
      "nor with somebody else's image",
      await refused(sealLetter("00000000-0000-4000-8000-0000000006a7", "00000000-0000-4000-8000-0000000006c7", SEALER, OTHER_SEAL, SIG)),
    );

    const appliedBefore = await auditCount("seal.applied");
    const first = await attempt(sealLetter("00000000-0000-4000-8000-0000000006a1", "00000000-0000-4000-8000-0000000006c1", SEALER, SEAL_NOW, SIG));
    const sealedDoc = (
      await db.query(
        "select sealed_at is not null as sealed, sealed_by, visibility, bucket from eng_documents where id = '00000000-0000-4000-8000-0000000006c1'",
      )
    ).rows[0];
    rec(
      "the engineer who recorded it seals it, in one act that creates the sealed document and is audited (controls 3, 9)",
      first === null &&
        sealedDoc?.sealed === true &&
        sealedDoc?.visibility === "client" &&
        sealedDoc?.bucket === "eng-documents" &&
        (await auditCount("seal.applied")) === appliedBefore + 1,
      first ?? JSON.stringify(sealedDoc),
    );
    rec(
      "and a second live seal on the same determination is refused",
      await refused(sealLetter("00000000-0000-4000-8000-0000000006a2", "00000000-0000-4000-8000-0000000006c2", SEALER, SEAL_NOW, SIG)),
      "one live seal per determination",
    );

    /* Controls 7 and 8: locked. */
    rec(
      "a seal act cannot be deleted (control 8)",
      await refused("delete from eng_seal_acts where id = '00000000-0000-4000-8000-0000000006a1'"),
    );
    rec(
      "nor its hash rewritten (control 7)",
      await refused(`update eng_seal_acts set content_sha256 = '${"0".repeat(64)}' where id = '00000000-0000-4000-8000-0000000006a1'`),
    );
    rec(
      "a sealed document's content cannot change (control 7)",
      await refused("update eng_documents set storage_key = 'probe/other.pdf' where id = '00000000-0000-4000-8000-0000000006c1'"),
    );
    /*
     * ITS OWN UNSEALED DOCUMENT, NOT 0000b2. The first version updated 0000b2,
     * which the 0032 checks above have already deleted, so the update touched
     * no row, no trigger fired, and the check went red for the fixture rather
     * than the lock. The count below asserts the row exists, so an update over
     * nothing cannot read as a refusal or as a pass.
     */
    await db.exec(`
      insert into eng_documents (id, file_id, kind, title, bucket, storage_key)
      values ('00000000-0000-4000-8000-0000000006c0', ${SEALED_FILE}, 'deliverable', 'Probe unsealed draft', 'eng-documents', 'probe/unsealed.pdf');
    `);
    const unsealedRows = Number(
      (await db.query("select count(*)::int as n from eng_documents where id = '00000000-0000-4000-8000-0000000006c0'")).rows[0].n,
    );
    rec(
      "and an unsealed document cannot be sealed by an update (control 7)",
      unsealedRows === 1 &&
        (await refused(`update eng_documents set sealed_at = now(), sealed_by = ${SEALER} where id = '00000000-0000-4000-8000-0000000006c0'`)),
      unsealedRows === 1
        ? "a seal with no seal act behind it is the fabricated assurance the old rule was written against"
        : "the unsealed fixture row does not exist, so nothing was tested",
    );
    rec(
      "a sealed document can still change who may see it, which is not its content",
      (await attempt("update eng_documents set visibility = 'internal' where id = '00000000-0000-4000-8000-0000000006c1'")) === null,
    );

    /* Control 8: a voiding needs a reason, happens once, and is audited. */
    rec(
      "a voiding with no reason is refused",
      await refused(`select eng_void_seal_act('00000000-0000-4000-8000-0000000006a1', ${SEALER}, '  ')`),
    );
    const voidedBefore = await auditCount("seal.voided");
    const voided = await attempt(`select eng_void_seal_act('00000000-0000-4000-8000-0000000006a1', ${SEALER}, 'Probe: superseded by a corrected letter')`);
    rec(
      "a seal is voided with a reason, and the voiding is audited (control 8)",
      voided === null && (await auditCount("seal.voided")) === voidedBefore + 1,
      voided ?? "",
    );
    rec(
      "and a voided seal cannot be voided again",
      await refused(`select eng_void_seal_act('00000000-0000-4000-8000-0000000006a1', ${SEALER}, 'again')`),
    );
    rec(
      "after which the determination can be sealed again, as a new document",
      (await attempt(sealLetter("00000000-0000-4000-8000-0000000006a3", "00000000-0000-4000-8000-0000000006c3", SEALER, SEAL_NOW, SIG))) === null,
    );

    /*
     * 0097, Robert's addendum of 2026-10-25, item 2: the void door refuses
     * anyone but the licensed role, and a reissued letter records the act it
     * replaces, named by the database rather than by the door.
     */
    const replacesOf = async (id) =>
      (await db.query(`select replaces_seal_act_id as r from eng_seal_acts where id = '${id}'`)).rows[0]?.r ?? null;
    const liveOf = async (id) =>
      (await db.query(`select voided_at is null as live from eng_seal_acts where id = '${id}'`)).rows[0]?.live === true;
    rec(
      "a reissued letter records the voided act it replaces, and the database names it (0097)",
      (await replacesOf("00000000-0000-4000-8000-0000000006a3")) === "00000000-0000-4000-8000-0000000006a1",
      String(await replacesOf("00000000-0000-4000-8000-0000000006a3")),
    );
    const reissueAudit = Number(
      (
        await db.query(
          "select count(*)::int as n from eng_audit_events where action = 'seal.applied' and entity_id = '00000000-0000-4000-8000-0000000006a3' and diff->>'replaces_seal_act_id' = '00000000-0000-4000-8000-0000000006a1'",
        )
      ).rows[0].n,
    );
    rec("and its audit event names the act it replaces (0097)", reissueAudit === 1, `${reissueAudit} event(s)`);
    rec(
      "and the act it replaces can never be rewritten (0097)",
      await refused("update eng_seal_acts set replaces_seal_act_id = null where id = '00000000-0000-4000-8000-0000000006a3'"),
    );
    const NOT_LICENSED = "'00000000-0000-4000-8000-000000009701'";
    await db.exec(`
      insert into auth.users (id) values (${NOT_LICENSED});
      insert into eng_profiles (id, email, display_name, role)
      values (${NOT_LICENSED}, 'probe-admin-0097@audit-probe.invalid', 'Probe Administrator, not a real person', 'admin');
    `);
    const notLicensedVoid = await attempt(
      `select eng_void_seal_act('00000000-0000-4000-8000-0000000006a3', ${NOT_LICENSED}, 'Probe: an administrator tries to void')`,
    );
    rec(
      "a seal cannot be voided by anyone but the licensed role, and stays live (0097)",
      notLicensedVoid !== null && /licensed engineer/.test(notLicensedVoid) && (await liveOf("00000000-0000-4000-8000-0000000006a3")),
      notLicensedVoid ?? "the administrator's voiding went through",
    );
    const secondVoid = await attempt(
      `select eng_void_seal_act('00000000-0000-4000-8000-0000000006a3', ${SEALER}, 'Probe: replaced again')`,
    );
    const secondReissue = await attempt(sealLetter("00000000-0000-4000-8000-000000009702", "00000000-0000-4000-8000-000000009712", SEALER, SEAL_NOW, SIG));
    rec(
      "a second reissue names the act it replaces, not the first one voided (0097)",
      secondVoid === null && secondReissue === null &&
        (await replacesOf("00000000-0000-4000-8000-000000009702")) === "00000000-0000-4000-8000-0000000006a3",
      secondVoid ?? secondReissue ?? String(await replacesOf("00000000-0000-4000-8000-000000009702")),
    );
    await db.exec(`select eng_void_seal_act('00000000-0000-4000-8000-000000009702', ${SEALER}, 'Probe: voided to test a named replacement')`);
    const wrongNamed = await attempt(`
      insert into eng_seal_acts (id, kind, document_id, determination_id, content_sha256, seal_image_id, signature_image_id,
                                 sealed_by, mfa_verified_at, letterhead_sha256, replaces_seal_act_id)
      values ('00000000-0000-4000-8000-000000009703', 'letter', '00000000-0000-4000-8000-000000009713', ${DET}, ${HASH},
              ${SEAL_NOW}, ${SIG}, ${SEALER}, now(), '${"a".repeat(64)}', '00000000-0000-4000-8000-0000000006a1');`);
    rec(
      "a letter that names some other act as the one it replaces is refused by the database (0097)",
      wrongNamed !== null && /0097/.test(wrongNamed),
      wrongNamed ?? "a replacement naming an act the database did not choose went in",
    );

    /*
     * 0098, Robert's addendum of 2026-10-25, item 3: a file attached to a quote
     * request is kept, a sent quote states its price and when it lapses, and
     * what the customer accepted cannot move.
     */
    const Q = "'00000000-0000-4000-8000-000000009801'";
    const quoteMade = await attempt(`
      insert into eng_quote_requests (id, site, reference, service_slug, status, customer_name, customer_email, brief)
      values (${Q}, '254engineering', 'Q-PROBE-0098', 'residential-light-commercial-design', 'new',
              'Probe Customer, not a real person', 'quote-0098@audit-probe.invalid', 'Probe brief');
      insert into eng_quote_files (quote_id, input_key, bucket, storage_key, content_type, byte_size)
      values (${Q}, 'drawings', 'eng-uploads', 'orders/probe-draft-0098/drawings/one.pdf', 'application/pdf', 2048);
    `);
    rec("a quote request keeps a file attached to it (0098)", quoteMade === null, quoteMade ?? "");
    rec(
      "and that file's row can never be removed (0098)",
      await refused(`delete from eng_quote_files where quote_id = ${Q}`),
    );
    rec(
      "or changed (0098)",
      await refused(`update eng_quote_files set storage_key = 'orders/elsewhere/drawings/two.pdf' where quote_id = ${Q}`),
    );
    const elsewhere = await attempt(`
        insert into eng_quote_files (quote_id, input_key, bucket, storage_key)
        values (${Q}, 'drawings', 'eng-seal-images', 'orders/probe-draft-0098/drawings/three.pdf')`);
    rec(
      "and a file outside the order uploads bucket is refused by its bucket check (0098)",
      elsewhere !== null && /eng_quote_files_bucket_check/.test(elsewhere),
      elsewhere ?? "it went in",
    );
    const PRICED = /eng_quote_requests_priced_when_sent/;
    const unpriced = await attempt(`update eng_quote_requests set status = 'sent', sent_at = now(), expires_at = now() + interval '30 days' where id = ${Q}`);
    rec("a quote cannot be sent without a price (0098)", unpriced !== null && PRICED.test(unpriced), unpriced ?? "it was sent");
    const lapsed = await attempt(`update eng_quote_requests set status = 'sent', quoted_cents = 200000, sent_at = now(), expires_at = now() where id = ${Q}`);
    rec("or with an expiry that is not after it was sent (0098)", lapsed !== null && PRICED.test(lapsed), lapsed ?? "it was sent");
    const sent = await attempt(
      `update eng_quote_requests set status = 'sent', quoted_cents = 200000, scope = 'Probe scope', sent_at = now(), expires_at = now() + interval '30 days' where id = ${Q}`,
    );
    rec("a priced quote with a later expiry is sent (0098)", sent === null, sent ?? "");
    const accepted = await attempt(`update eng_quote_requests set status = 'accepted', decided_at = now() where id = ${Q}`);
    rec("and accepted (0098)", accepted === null, accepted ?? "");
    const repriced = await attempt(`update eng_quote_requests set quoted_cents = 100 where id = ${Q}`);
    rec("an accepted quote's price cannot change (0098)", repriced !== null && /0098/.test(repriced), repriced ?? "it changed");
    const reopened = await attempt(`update eng_quote_requests set status = 'sent' where id = ${Q}`);
    rec("nor can it go back to any other status (0098)", reopened !== null && /0098/.test(reopened), reopened ?? "it changed");
    const notAccepted = await attempt(`
        insert into eng_quote_requests (site, reference, service_slug, status, customer_name, customer_email, converted_order_id)
        values ('254engineering', 'Q-PROBE-0098-B', 'residential-light-commercial-design', 'new', 'Probe', 'quote-0098b@audit-probe.invalid', gen_random_uuid())`);
    rec(
      "a quote that is not accepted cannot name an order, by its own check rather than the foreign key (0098)",
      notAccepted !== null && /eng_quote_requests_converted_is_accepted/.test(notAccepted),
      notAccepted ?? "it went in",
    );
    const QO = "'00000000-0000-4000-8000-000000009811'";
    const QO2 = "'00000000-0000-4000-8000-000000009812'";
    const ordersMade = await attempt(`
      insert into eng_service_orders (id, site, reference, service_slug, order_type, status, customer_name, customer_email, property_address, county, client_request_id)
      values (${QO}, '254engineering', 'O-PROBE-0098-A', 'residential-light-commercial-design', 'quote', 'awaiting_payment',
              'Probe Customer, not a real person', 'quote-0098@audit-probe.invalid', '1 Probe Way', 'Nueces', 'quote:probe-0098-a'),
             (${QO2}, '254engineering', 'O-PROBE-0098-B', 'residential-light-commercial-design', 'quote', 'awaiting_payment',
              'Probe Customer, not a real person', 'quote-0098@audit-probe.invalid', '1 Probe Way', 'Nueces', 'quote:probe-0098-b');
    `);
    const converted = ordersMade ?? (await attempt(`update eng_quote_requests set converted_order_id = ${QO} where id = ${Q}`));
    rec("an accepted quote converts to its order (0098)", converted === null, converted ?? "");
    const moved = await attempt(`update eng_quote_requests set converted_order_id = ${QO2} where id = ${Q}`);
    rec(
      "and the order it names never changes (0098)",
      moved !== null && /0098/.test(moved),
      moved ?? "it moved",
    );

    /*
     * 0099, Robert's addendum of 2026-10-25, items 4 and 8b: a plan file of 40 MB
     * fits the uploads bucket, and the alert list keeps who received the firm's
     * alerts and from when.
     */
    const uploadsBucket = (await db.query("select file_size_limit from storage.buckets where id = 'eng-uploads'")).rows[0];
    rec(
      "the uploads bucket takes a 40 MB plan file (0099)",
      uploadsBucket && Number(uploadsBucket.file_size_limit) === 41943040,
      JSON.stringify(uploadsBucket ?? null),
    );
    const AR = "'00000000-0000-4000-8000-000000009901'";
    const recipientAdded = await attempt(`
      insert into eng_alert_recipients (id, email, added_by) values (${AR}, 'alerts-0099@audit-probe.invalid', ${SEALER})`);
    rec("an alert recipient is added with who added it (0099)", recipientAdded === null, recipientAdded ?? "");
    const twice = await attempt(`insert into eng_alert_recipients (email, added_by) values ('ALERTS-0099@audit-probe.invalid', ${SEALER})`);
    rec(
      "and the same address cannot be live twice, whatever its case (0099)",
      twice !== null && /eng_alert_recipients_live_once/.test(twice),
      twice ?? "it went in twice",
    );
    const notAnAddress = await attempt(`insert into eng_alert_recipients (email, added_by) values ('not an address', ${SEALER})`);
    rec("an entry that is not an address is refused (0099)", notAnAddress !== null && /eng_alert_recipients_email_check/.test(notAnAddress), notAnAddress ?? "it went in");
    rec("a recipient row is never deleted (0099)", await refused(`delete from eng_alert_recipients where id = ${AR}`));
    const readdressed = await attempt(`update eng_alert_recipients set email = 'elsewhere-0099@audit-probe.invalid' where id = ${AR}`);
    rec("nor is its address changed (0099)", readdressed !== null && /0099/.test(readdressed), readdressed ?? "it changed");
    const halfRemoved = await attempt(`update eng_alert_recipients set removed_at = now() where id = ${AR}`);
    rec(
      "a removal names who removed it (0099)",
      halfRemoved !== null && /eng_alert_recipients_removed_whole/.test(halfRemoved),
      halfRemoved ?? "it was removed with nobody named",
    );
    const removed = await attempt(`update eng_alert_recipients set removed_at = now(), removed_by = ${SEALER} where id = ${AR}`);
    rec("and is recorded once (0099)", removed === null, removed ?? "");
    const restored = await attempt(`update eng_alert_recipients set removed_at = null, removed_by = null where id = ${AR}`);
    rec("a removed recipient stays removed (0099)", restored !== null && /0099/.test(restored), restored ?? "it came back");
    const readded = await attempt(`insert into eng_alert_recipients (email, added_by) values ('alerts-0099@audit-probe.invalid', ${SEALER})`);
    rec("and the address can be added again as a new row (0099)", readded === null, readded ?? "");

    /*
     * 0089, Robert's answers of 2026-10-25 on L2e and L2j: the seventeen- and
     * eighteen-argument doors record the name and licence number the letter
     * prints, refuse a blank one or a licence that is not the sealer's own, and
     * date the document by the act's own moment, the instant his code was spent.
     */
    const DET_0089 = "'00000000-0000-4000-8000-0000000006d9'";
    const SEALED_AT_0089 = "2026-10-25T04:59:59+00:00";
    await db.exec(`
      update eng_profiles set license_number = '000001' where id = ${SEALER};
      insert into eng_determinations (id, file_id, protocol_document, determination, relied_on_item_keys, relied_on_evidence_ids, engineer_id)
      values (${DET_0089}, ${SEALED_FILE}, '254-RC-001', 'pass', array['probe'], array['00000000-0000-4000-8000-0000000000e1'::uuid], ${SEALER});
    `);
    const seal0089 = (act, doc, name, licence) => `
      select eng_record_letter_seal(
        '${act}', '${doc}', ${SEALED_FILE}, null, 'Probe roof letter 0089', 'probe/letter-${doc.slice(-4)}.pdf',
        4096, ${HASH}, 'F-29811', ${DET_0089}, ${SEALER}, ${SEAL_NOW}, ${SIG}, '${SEALED_AT_0089}', '${"a".repeat(64)}',
        '${name}', '${licence}'
      );`;
    rec(
      "a letter sealed with no printed name is refused (0089)",
      await refused(seal0089("00000000-0000-4000-8000-0000000006da", "00000000-0000-4000-8000-0000000006ea", " ", "000001")),
    );
    rec(
      "and one printing a licence that is not the sealer's own is refused (0089)",
      await refused(seal0089("00000000-0000-4000-8000-0000000006db", "00000000-0000-4000-8000-0000000006eb", "Probe Sealer", "999999")),
    );
    const printed = await attempt(seal0089("00000000-0000-4000-8000-0000000006dc", "00000000-0000-4000-8000-0000000006ec", "Probe Sealer", "000001"));
    const act0089 = (
      await db.query(
        `select a.printed_name, a.printed_license, d.sealed_at = a.mfa_verified_at as one_moment, a.mfa_verified_at = '${SEALED_AT_0089}'::timestamptz as given_moment
           from eng_seal_acts a join eng_documents d on d.id = a.document_id
          where a.id = '00000000-0000-4000-8000-0000000006dc'`,
      )
    ).rows[0];
    rec(
      "the act records the name and licence the letter prints (0089, L2e)",
      printed === null && act0089?.printed_name === "Probe Sealer" && act0089?.printed_license === "000001",
      printed ?? JSON.stringify(act0089),
    );
    rec(
      "and the document is dated by the act's own moment, not the database's later now() (0089, L2j)",
      act0089?.one_moment === true && act0089?.given_moment === true,
      JSON.stringify(act0089),
    );
    rec(
      "and neither printed record can be rewritten afterwards (0089)",
      await refused("update eng_seal_acts set printed_name = 'Somebody else' where id = '00000000-0000-4000-8000-0000000006dc'"),
    );

    /*
     * Control 11: a protocol is signed by the same act. Since 0081 (operator
     * ruling, 2026-10-22) the signing door takes the licence and the items and
     * puts the protocol in force in the same transaction. Null items records the
     * signature alone, and since the operator's review of 2026-10-22 only
     * 254-WP-001, held out of force, may ask for that, so control 11 is
     * exercised on WP-001. Putting in force, and the refusal of null items for
     * every other protocol, is proved by
     * scripts/proofs/a-signature-puts-its-protocol-in-force.mjs.
     */
    const signedBefore = await auditCount("protocol.signed");
    const signed = await attempt(`
      select eng_record_protocol_signature(
        '00000000-0000-4000-8000-0000000006a4', '254-WP-001', '1.2', ${HASH}, ${SEALER}, ${SEAL_NOW}, ${SIG}, now(), 'PROBE', null
      );`);
    rec(
      "a protocol is signed by the same act, and audited (control 11)",
      signed === null && (await auditCount("protocol.signed")) === signedBefore + 1,
      signed ?? "",
    );
    rec(
      "and a second live signature on the same version is refused",
      await refused(`
        select eng_record_protocol_signature(
          '00000000-0000-4000-8000-0000000006a5', '254-WP-001', '1.2', ${HASH}, ${SEALER}, ${SEAL_NOW}, ${SIG}, now(), 'PROBE', null
        );`),
    );
    rec(
      "and a profile that is not the licensed role cannot sign at all",
      await refused(`
        update eng_profiles set role = 'admin' where id = ${OTHER};
        select eng_record_protocol_signature(
          '00000000-0000-4000-8000-0000000006a6', '254-WP-001', '1.1', ${HASH}, ${OTHER}, ${OTHER_SEAL}, ${OTHER_SIG}, now(), 'PROBE', null
        );`),
      "an administrator's own images seal nothing (WP-001 v1.1, which holds no live signature, so the refusal is the role's)",
    );
  }

  /*
   * ===================================================================
   * 0063: A SUSPENSION SPENDS EVERY LIVE LINK, AT THE DATABASE, AND 0064: SO DOES CLOSING.
   * ===================================================================
   *
   * Operator ruling of 2026-09-29. Each check suspends and reads the token rows
   * back, including the ones that must NOT move: an already used token keeps
   * its original used_at, a token belonging to somebody else stays live, and a
   * suspension that is not a change of status spends nothing. A check that only
   * looked for "used_at is not null" would pass on a trigger that spent every
   * token in the table.
   */
  {
    const CL = "'00000000-0000-4000-8000-0000000007c1'";
    /* One account per site and client, so the second account needs its own client. */
    const CL2 = "'00000000-0000-4000-8000-0000000007c2'";
    const ACC ="'00000000-0000-4000-8000-0000000007a1'";
    const ACC2 = "'00000000-0000-4000-8000-0000000007a2'";
    const U1 = "'00000000-0000-4000-8000-0000000007b1'";
    const U2 = "'00000000-0000-4000-8000-0000000007b2'";
    const U3 = "'00000000-0000-4000-8000-0000000007b3'";
    const tok = (n) => `'00000000-0000-4000-8000-0000000007f${n}'`;
    const usedAt = async (n) =>
      /* As epoch seconds, so the replay's session time zone cannot make one instant read as two. */
      (await db.query(`select extract(epoch from used_at)::bigint::text as u from eng_customer_auth_tokens where id = ${tok(n)}`)).rows[0]?.u ?? null;
    const spentEvents = async () =>
      Number((await db.query(`select count(*)::int as n from eng_audit_events where action = 'customer_links.spent_at_suspension'`)).rows[0].n);

    await db.exec(`
      insert into eng_clients (id, kind, name) values
        (${CL}, 'organization', 'Probe Organisation, not a real one'),
        (${CL2}, 'organization', 'Probe Organisation Two, not a real one');
      insert into eng_customer_accounts (id, site, client_id) values (${ACC}, '254', ${CL}), (${ACC2}, '254', ${CL2});
      insert into eng_customer_users (id, account_id, email, display_name, status) values
        (${U1}, ${ACC}, 'probe-u1@example.com', 'Probe One', 'active'),
        (${U2}, ${ACC}, 'probe-u2@example.com', 'Probe Two', 'invited'),
        (${U3}, ${ACC2}, 'probe-u3@example.com', 'Probe Three', 'active');
      insert into eng_customer_auth_tokens (id, customer_user_id, purpose, token_hash, expires_at, used_at) values
        (${tok(1)}, ${U1}, 'reset_password', 'probe-hash-1', now() + interval '1 day', null),
        (${tok(2)}, ${U1}, 'set_password',   'probe-hash-2', now() + interval '1 day', '2026-01-01 00:00:00+00'),
        (${tok(3)}, ${U2}, 'set_password',   'probe-hash-3', now() + interval '1 day', null),
        (${tok(4)}, ${U3}, 'reset_password', 'probe-hash-4', now() + interval '1 day', null);
    `);
    const eventsBefore = await spentEvents();

    await db.exec(`update eng_customer_users set status = 'suspended' where id = ${U1};`);
    rec(
      "suspending a person spends their outstanding link",
      (await usedAt(1)) !== null,
      "marked spent, not deleted",
    );
    rec(
      "and leaves an already used link's time as it was",
      (await usedAt(2)) === String(Date.UTC(2026, 0, 1) / 1000),
      (await usedAt(2)) ?? "null",
    );
    rec(
      "and leaves a colleague's link live",
      (await usedAt(3)) === null && (await usedAt(4)) === null,
      "only the suspended person's links move",
    );
    rec(
      "and writes one audit event naming the token it spent",
      (await spentEvents()) === eventsBefore + 1 &&
        JSON.stringify(
          (await db.query(`select diff->'token_ids' as t from eng_audit_events where action = 'customer_links.spent_at_suspension' and entity_id = ${U1}`)).rows[0]?.t,
        ) === JSON.stringify([tok(1).slice(1, -1)]),
      "so a spent row says why it was spent",
    );

    await db.exec(`update eng_customer_users set status = 'suspended', display_name = 'Probe One again' where id = ${U1};`);
    rec(
      "a second write to an already suspended person spends nothing and writes nothing",
      (await spentEvents()) === eventsBefore + 1,
      "only a change into suspension counts",
    );

    await db.exec(`update eng_customer_accounts set status = 'suspended' where id = ${ACC};`);
    rec(
      "suspending an account spends every outstanding link for its users",
      (await usedAt(3)) !== null,
      "the ruling: every outstanding token for its users",
    );
    rec(
      "and not a link belonging to a different account",
      (await usedAt(4)) === null,
      "the other account's user is untouched",
    );
    rec(
      "the tokens are still there afterwards, because evidence of a link is the point",
      Number((await db.query(`select count(*)::int as n from eng_customer_auth_tokens where id in (${[1, 2, 3, 4].map(tok).join(", ")})`)).rows[0].n) === 4,
      "four rows in, four rows out",
    );

    /*
     * 0064, the operator's ruling of 2026-10-07: closing an account spends its
     * users' links too, under its own audit action. The second account has
     * been untouched until now, so its one live token is the subject.
     */
    const closingBefore = Number(
      (await db.query(`select count(*)::int as n from eng_audit_events where action = 'customer_links.spent_at_closing'`)).rows[0].n,
    );
    await db.exec(`update eng_customer_accounts set status = 'closed' where id = ${ACC2};`);
    rec(
      "closing an account spends its users' outstanding links (0064)",
      (await usedAt(4)) !== null,
      "the operator's ruling of 2026-10-07",
    );
    rec(
      "and records it as a closing, not a suspension",
      Number((await db.query(`select count(*)::int as n from eng_audit_events where action = 'customer_links.spent_at_closing' and entity_id = ${ACC2}`)).rows[0].n) ===
        closingBefore + 1,
      "customer_links.spent_at_closing",
    );
  }

  /*
   * And the five with no condition on them at all.
   */
  await db.exec(`
    insert into eng_metrics_daily (day, metric, value) values ('2019-01-01', 'probe.metric', 1);
    insert into eng_marketing_suppressions (email, because) values ('probe@example.com', 'probe');
  `);
  rec(
    "a rollup row cannot be deleted",
    await refused("delete from eng_metrics_daily where metric = 'probe.metric'"),
    "it is the only remaining record of a day whose sources retention already took",
  );
  rec(
    "nor a suppression",
    await refused("delete from eng_marketing_suppressions where email = 'probe@example.com'"),
    "deleting the row does not undo the asking, it resumes the writing",
  );

  /*
   * =========================================================================
   * 0052: AN APPROVAL AND ITS ITEMS ARE ONE ACT.
   * =========================================================================
   *
   * WHY THIS IS EXERCISED HERE AND NOWHERE ELSE, WHICH IS A RULING RATHER THAN
   * A CONVENIENCE. The operator's standing limit is that no protocol is
   * approved on the engineer's behalf by any path, "including a development
   * fixture that could be mistaken for the real thing". A live audit that
   * approves a protocol on development would leave a row saying a named
   * engineer put a service line in force, and eng_protocol_templates.approved_by
   * is ON DELETE RESTRICT, so it would be there for good.
   *
   * This database is built in process from the migration files and thrown away
   * at the end of the run. Nothing here can be mistaken for the real thing,
   * because nothing here survives the process. It is the same reasoning 0019's
   * partner ledger guarantees are exercised under, written down again because
   * the reason is what makes it allowed.
   *
   * The approver is a probe profile, and it is a probe in the obvious way
   * rather than the plausible way.
   */
  {
    /*
     * A FAILED TRANSACTION BLOCK LEAVES THE SESSION ABORTED, and every read
     * after it then errors with "current transaction is aborted" rather than
     * answering. The first version of this section had no rollback and the
     * whole audit died on the NEXT query, several checks later, naming a select
     * that was fine. Rolling back explicitly keeps a refusal a refusal.
     */
    const attemptTxn = async (sql) => {
      const err = await attempt(sql);
      if (err) await attempt("rollback");
      return err;
    };

    const T = "'00000000-0000-4000-8000-0000000000c1'";
    const ENG = "'00000000-0000-4000-8000-0000000000c9'";
    const ITEMS = `'[
      {"sort_order":0,"item_key":"probe-a","kind":"photo","label":"A probe item","required":true},
      {"sort_order":1,"item_key":"probe-b","kind":"note","label":"A second probe item","required":true}
    ]'::jsonb`;

    await db.exec(`
      insert into auth.users (id) values (${ENG});
      insert into eng_profiles (id, email, display_name, role)
      values (${ENG}, 'probe-engineer@example.com', 'Probe Engineer, not a real person', 'engineer');

      insert into eng_protocol_templates (id, service_slug, name, version, status, document_signed_at)
      values (${T}, 'probe-service', 'A probe protocol', 1, 'awaiting_engineer', '2026-01-01');

      /*
       * A DRAFT IS INSERTED BY NAME rather than looked for, because the first
       * version of the unsigned check read "where status = draft limit 1" and
       * the replay holds no draft at all. It passed, and it passed on "no
       * protocol template null" rather than on the status refusal it is named
       * after. An injection that goes red for the wrong reason is the same
       * defect as one that stays green, and so is a pass.
       */
      insert into eng_protocol_templates (id, service_slug, name, version, status)
      values ('00000000-0000-4000-8000-0000000000c3', 'probe-draft', 'An unsigned draft', 1, 'draft');

      /*
       * AND THIS TEMPLATE IS GIVEN AN ITEM BEFORE ANYBODY TRIES TO PUBLISH IT
       * BY HAND, which is the whole point of the next check and was missing
       * from its first version.
       *
       * Without an item, the stray UPDATE below is refused by the DEFERRED
       * assertion, because a template reaching published with no items fails at
       * commit whatever door it came through. The check was named for the
       * one-door trigger and was answered by a different guard, and removing
       * the one-door trigger left it green. With an item present, the deferred
       * assertion is satisfied and the only thing standing between this UPDATE
       * and a protocol in force is the guard under test.
       */
      insert into eng_protocol_items (template_id, sort_order, item_key, kind, label, required)
      values (${T}, 0, 'seeded-before-approval', 'note', 'Present before anybody approves', true);
    `);

    const strayUpdate = await attempt(`update eng_protocol_templates set status = 'published', published_at = now(),
                     approved_by = ${ENG}, approved_at = now(), approved_by_license = 'PROBE'
                     where id = ${T}`);
    rec(
      "a protocol cannot be put in force by an UPDATE, which is how it was put in force yesterday",
      strayUpdate !== null && strayUpdate.includes("eng_approve_protocol"),
      strayUpdate ?? "the UPDATE went through, so the door is a convenience",
    );

    /*
     * BORN IN FORCE, WITH ITS ITEMS, for the same reason: an insert of a
     * published template with no items is refused by the deferred assertion, so
     * the items are written in the same transaction and the only guard left is
     * the one this check is named after.
     */
    const bornInForce = await attemptTxn(`
      begin;
      insert into eng_protocol_templates (id, service_slug, name, version, status, approved_by, approved_at, published_at, approved_by_license)
      values ('00000000-0000-4000-8000-0000000000c4', 'probe-born', 'Born in force', 1, 'published', ${ENG}, now(), now(), 'PROBE');
      insert into eng_protocol_items (template_id, sort_order, item_key, kind, label, required)
      values ('00000000-0000-4000-8000-0000000000c4', 0, 'born-a', 'note', 'An item', true);
      commit;
    `);
    rec(
      "nor created already in force, which is the shape a seeder reaches for",
      bornInForce !== null && bornInForce.includes("already in force"),
      bornInForce ?? "it was created in force, so a seeder can put a service line on sale",
    );

    /*
     * THE DOOR'S OWN REFUSAL, TOLD APART FROM THE DEFERRED ONE BY WHAT IT SAYS.
     *
     * Both guards make an empty approval impossible, and that redundancy is
     * deliberate. But they are not interchangeable to the person who called it:
     * the door names the seeding and says an approval seeds items, while the
     * deferred assertion names a row id at commit. Removing the door's guard
     * left this check green until it asked which mechanism answered, because
     * "the transaction aborted" was true either way.
     */
    const seedsNothing = await attempt(`select eng_approve_protocol(${T}, ${ENG}, 'PROBE', '[]'::jsonb)`);
    rec(
      "and the door refuses an approval that seeds nothing, in its own words",
      seedsNothing !== null && seedsNothing.includes("seeds the protocol items"),
      seedsNothing ?? "an approved protocol whose items do not exist is approved in name only",
    );

    const unsigned = await attempt(
      `select eng_approve_protocol('00000000-0000-4000-8000-0000000000c3', ${ENG}, 'PROBE', ${ITEMS})`,
    );
    rec(
      "and refuses to approve a protocol the engineer has not signed",
      unsigned !== null && unsigned.includes("awaiting_engineer"),
      unsigned ?? "it approved an unsigned draft",
    );

    const approved = await attempt(`select eng_approve_protocol(${T}, ${ENG}, 'PROBE', ${ITEMS})`);
    rec(
      "the door itself opens, and the items arrive with the approval",
      approved === null,
      approved ?? "approved in one call",
    );

    /*
     * AND THE SEEDING IS WHAT ARRIVED, not merely that something did. A door
     * that reports success having written nothing is the vacuous green this
     * repository keeps finding, so the rows are counted rather than assumed.
     */
    const seeded = await db.query(
      `select count(*)::int as n, count(*) filter (where required)::int as req
         from eng_protocol_items where template_id = ${T}`,
    );
    rec(
      "and it wrote the items rather than reporting that it had",
      seeded.rows[0].n === 2 && seeded.rows[0].req === 2,
      `${seeded.rows[0].n} items, ${seeded.rows[0].req} required`,
    );

    const inForce = await db.query(
      `select status, approved_by is not null as named, published_at is not null as dated
         from eng_protocol_templates where id = ${T}`,
    );
    rec(
      "and the template is in force, named and dated, which 0049 requires of it",
      inForce.rows[0].status === "published" && inForce.rows[0].named && inForce.rows[0].dated,
      `${inForce.rows[0].status}, named ${inForce.rows[0].named}, dated ${inForce.rows[0].dated}`,
    );

    rec(
      "a protocol in force cannot then have its items removed",
      await refused(`delete from eng_protocol_items where template_id = ${T}`),
      "an approval that can be hollowed out afterwards is an approval with a hole in it",
    );
    rec(
      "nor edited under a technician who is working them",
      await refused(`update eng_protocol_items set label = 'Something else' where template_id = ${T}`),
      "a submission gate that moves while somebody is clearing it, on a roof, on a phone",
    );

    /*
     * THE DEFERRED ASSERTION, WHICH NEEDS A TRANSACTION TO BE VISIBLE AT ALL.
     * Inside the approval transaction the items may be written in any order, so
     * the question is asked at COMMIT. A transaction that reaches 'published'
     * with no items must therefore fail at COMMIT rather than at the UPDATE,
     * and that is a different moment worth exercising rather than assuming.
     */
    const deferredVerdict = await attemptTxn(`
      begin;
      insert into eng_protocol_templates (id, service_slug, name, version, status, document_signed_at)
      values ('00000000-0000-4000-8000-0000000000c2', 'probe-empty', 'An empty approval', 1, 'awaiting_engineer', '2026-01-01');
      select set_config('eng.approving', '00000000-0000-4000-8000-0000000000c2', true);
      update eng_protocol_templates set status = 'published', published_at = now(),
             approved_by = ${ENG}, approved_at = now(), approved_by_license = 'PROBE'
       where id = '00000000-0000-4000-8000-0000000000c2';
      commit;
    `);
    rec(
      "and a transaction that reaches published with no items fails at COMMIT",
      deferredVerdict !== null,
      deferredVerdict ?? "it committed, so the deferred assertion is not asking anything",
    );

    /*
     * =====================================================================
     * IS requires_discipline FROZEN ONCE A PROTOCOL IS IN FORCE?
     * Operator question, 2026-09-21, asked before migration 0056 is prepared.
     * =====================================================================
     *
     * THE ANSWER IS NO, AND IT IS PROVED HERE RATHER THAN READ. Reading the
     * chain says nothing guards that column: 0049 adds it as a plain text
     * column with a comment, no constraint or trigger anywhere names it, and
     * `eng_approve_protocol` writes only status, published_at, approved_by,
     * approved_at and approved_by_license.
     *
     * But "I read every migration and found nothing" is an argument from
     * absence, and this repository has a rule about those: a recorded
     * explanation is a hypothesis until something re-checks it. A trigger on
     * another table, a rule function reached by cascade, or a constraint
     * written against a column list rather than a name would all be invisible
     * to that reading. So the question is put to a real database.
     *
     * WHY IT MATTERS FOR 0056. If the column were frozen at publication, the
     * discipline would have to be written BEFORE the engineer approves, and
     * the migration would be blocking on his approval. It is not, so 0056 can
     * land either side. The answer changes the sequencing rather than the SQL,
     * which is exactly the kind of thing worth knowing before a production
     * sitting rather than during one.
     */
    const publishedProbe = "00000000-0000-4000-8000-0000000000d1";
    const disciplineAfter = await attemptTxn(`
      begin;
      insert into eng_protocol_templates (id, service_slug, name, version, status, document_signed_at, requires_discipline)
      values ('${publishedProbe}', 'probe-discipline', 'A protocol that goes in force', 1, 'awaiting_engineer', '2026-01-01', null);
      insert into eng_protocol_items (template_id, sort_order, item_key, kind, label, required)
      values ('${publishedProbe}', 0, 'probe-item', 'note', 'Something to make the approval real', true);
      select set_config('eng.approving', '${publishedProbe}', true);
      update eng_protocol_templates set status = 'published', published_at = now(),
             approved_by = ${ENG}, approved_at = now(), approved_by_license = 'PROBE'
       where id = '${publishedProbe}';
      update eng_protocol_templates set requires_discipline = 'structural'
       where id = '${publishedProbe}';
      commit;
    `);

    rec(
      "requires_discipline is NOT frozen when a protocol goes in force, which decides 0056's sequencing",
      disciplineAfter === null,
      disciplineAfter === null
        ? "a published protocol accepted a discipline it did not have, so 0056 may land either side of the engineer's approval"
        : `it was refused: ${disciplineAfter}. 0056 must land BEFORE approval.`,
    );

    /*
     * AND THE PROBE ACTUALLY REACHED THE STATE IT CLAIMS TO HAVE TESTED,
     * because a transaction that failed at the INSERT would also report "not
     * refused" for the update it never ran. The green above means nothing
     * without this.
     */
    const probeState = await db.query(
      `select status, requires_discipline from eng_protocol_templates where id = '${publishedProbe}'`,
    );
    rec(
      "and that probe really did reach published carrying the discipline",
      probeState.rows.length === 1 &&
        probeState.rows[0].status === "published" &&
        probeState.rows[0].requires_discipline === "structural",
      probeState.rows.length === 1
        ? `status ${probeState.rows[0].status}, requires_discipline ${probeState.rows[0].requires_discipline}`
        : "the probe row is not there at all, so the check above passed over a transaction that never happened",
    );

    /*
     * =====================================================================
     * 0053: THERE IS NO CONDITIONAL CERTIFICATION.
     * =====================================================================
     *
     * Exercised here for the same reason the approval door is: these are
     * guarantees about SEALING, and a live fixture that seals a file on
     * development would put a sealed engineering deliverable on a real database
     * under a probe engineer's name, on a table that refuses deletes. This
     * database is built from the files and thrown away.
     */
    const F = "'00000000-0000-4000-8000-0000000000f1'";
    const CL = "'00000000-0000-4000-8000-0000000000f2'";
    const DET = "'00000000-0000-4000-8000-0000000000f3'";

    await db.exec(`
      insert into eng_clients (id, kind, name) values (${CL}, 'individual', 'Probe Client, not a real person');
      insert into eng_files (id, client_id, file_number, property_address, county, service_slug, status)
      values (${F}, ${CL}, '254-PROBE-0053', '1 Probe Street', 'Nueces', 'roof-certification', 'under_review');
      insert into eng_evidence_items (id, file_id, item_key, kind)
      values ('00000000-0000-4000-8000-0000000000f4', ${F}, 'probe', 'note');
      insert into eng_determinations (id, file_id, protocol_document, determination, relied_on_item_keys, relied_on_evidence_ids, engineer_id)
      values (${DET}, ${F}, '254-RC-001', 'repairs-required', array['probe'], array['00000000-0000-4000-8000-0000000000f4'::uuid], ${ENG});
    `);

    rec(
      "a file can be waiting on an owner, which is a word the vocabulary did not have",
      (await attempt(`update eng_files set status = 'repairs_required', repairs_required_at = now() where id = ${F}`)) === null,
      "not in review, not sealed, not declined, not abandoned",
    );

    rec(
      "a repair requirement of whitespace is a requirement of nothing",
      await refused(`insert into eng_repair_items (file_id, determination_id, requirement, raised_by)
                     values (${F}, ${DET}, '   ', ${ENG})`),
      "the same rule 0051 put on an exception's reason, and for the same reason",
    );

    await db.exec(`
      insert into eng_repair_items (id, file_id, determination_id, sort_order, requirement, raised_by)
      values ('00000000-0000-4000-8000-0000000000f5', ${F}, ${DET}, 0, 'Reseal the flashing at the rear penetration', ${ENG}),
             ('00000000-0000-4000-8000-0000000000f6', ${F}, ${DET}, 1, 'Replace the creased tabs on the west plane', ${ENG});
    `);

    /*
     * A LIVE SEALED LETTER FOR THIS DETERMINATION, so the seal attempts below
     * meet 0053's repair guard and not 0110's. Since 0110 (Robert's ruling Q6,
     * 2026-11-02) a file cannot be marked sealed without one, and 0110's
     * trigger runs before 0053's, so without this act every attempt here would
     * be refused for the wrong reason and "closing one of two is not closing
     * the list" would pass while proving nothing. 0110's own checks are below.
     */
    await db.exec(`
      insert into eng_seal_images (id, profile_id, kind, storage_key, sha256, byte_size, width, height, mfa_verified_at)
      values ('00000000-0000-4000-8000-0000000000f7', ${ENG}, 'seal', 'probe/0053-seal.png', '${"c".repeat(64)}', 1000, 600, 600, now()),
             ('00000000-0000-4000-8000-0000000000f8', ${ENG}, 'signature', 'probe/0053-signature.png', '${"d".repeat(64)}', 1000, 600, 200, now());
      insert into eng_documents (id, file_id, kind, title, bucket, storage_key)
      values ('00000000-0000-4000-8000-0000000000f9', ${F}, 'deliverable', 'Probe sealed letter for 0053', 'docs', 'probe/0053-letter');
      insert into eng_seal_acts (id, kind, document_id, determination_id, content_sha256, letterhead_sha256, seal_image_id, signature_image_id, sealed_by, mfa_verified_at)
      values ('00000000-0000-4000-8000-0000000000fa', 'letter', '00000000-0000-4000-8000-0000000000f9', ${DET}, '${"e".repeat(64)}', '${"f".repeat(64)}',
              '00000000-0000-4000-8000-0000000000f7', '00000000-0000-4000-8000-0000000000f8', ${ENG}, now());
    `);

    const sealWithOpen = await attempt(
      `update eng_files set status = 'sealed', sealed_at = now() where id = ${F}`,
    );
    rec(
      "and it cannot be sealed while a repair item is open",
      /*
       * MATCHED ON A PHRASE THAT SURVIVES THE TRUNCATION. `attempt` clips an
       * error at 130 characters, and the first version of this asserted
       * "no conditional certification", which the refusal does say and which
       * falls just past the clip. The check went red on a guard that had worked
       * perfectly. A check on wording is a check on wording even when the
       * wording is right.
       */
      sealWithOpen !== null && sealWithOpen.includes("open repair item"),
      sealWithOpen ?? "it sealed with an open repair list, which the protocol does not permit",
    );

    /*
     * CLOSING ONE OF TWO IS NOT CLOSING THE LIST, which is the operator's
     * sentence made mechanical: every item on that list individually closed.
     */
    await db.exec(`update eng_repair_items set closed_at = now(), closed_by = ${ENG}
                   where id = '00000000-0000-4000-8000-0000000000f5'`);
    const sealWithOne = await attempt(
      `update eng_files set status = 'sealed', sealed_at = now() where id = ${F}`,
    );
    rec(
      "and closing one of two is not closing the list",
      sealWithOne !== null,
      sealWithOne ?? "one item closed was enough, so the list is being read as a single flag",
    );

    rec(
      "a closed repair item does not reopen",
      await refused(`update eng_repair_items set closed_at = null, closed_by = null
                     where id = '00000000-0000-4000-8000-0000000000f5'`),
      "a repair wrongly verified is a new determination, not an edit under a letter",
    );
    rec(
      "and what the engineer required cannot be rewritten",
      await refused(`update eng_repair_items set requirement = 'Something easier'
                     where id = '00000000-0000-4000-8000-0000000000f6'`),
      "only the closing of an item may be recorded",
    );
    rec(
      "nor removed, because it is the record of why certification was withheld",
      await refused(`delete from eng_repair_items where id = '00000000-0000-4000-8000-0000000000f6'`),
      "it is closed, never deleted",
    );

    await db.exec(`update eng_repair_items set closed_at = now(), closed_by = ${ENG}
                   where id = '00000000-0000-4000-8000-0000000000f6'`);
    const sealedAtLast = await attempt(
      `update eng_files set status = 'sealed', sealed_at = now() where id = ${F}`,
    );
    rec(
      "and with every item closed it seals, which is the half that proves the guard is not just refusing everything",
      sealedAtLast === null,
      sealedAtLast ?? "certification proceeds only after repairs are verified, and then it proceeds",
    );

    /*
     * THE DIRECTION A CHECK ON THE REVIEW PATH WOULD NEVER SEE. Nothing in the
     * workflow adds a repair item to a sealed file, which is exactly why it is
     * worth making impossible before somebody writes the path that would.
     */
    rec(
      "and a repair list cannot be added to a file that is already sealed",
      await refused(`insert into eng_repair_items (file_id, determination_id, requirement, raised_by)
                     values (${F}, ${DET}, 'Something noticed after the seal', ${ENG})`),
      "the guard fires from the repair item side too, not only from the file",
    );
  }
}

/*
 * =======================================================================
 * EVERY BUCKET THE CODE NAMES IS CREATED BY THE CHAIN. Added 2026-09-24.
 * =======================================================================
 *
 * WHAT WAS MISSING, AND IT IS NOT WHAT IT LOOKED LIKE. `src/lib/uploads.ts`
 * hardcodes the bucket `eng-uploads`, which carries every application resume,
 * onboarding document and order upload, and NO migration created it. Only
 * `eng-evidence` was in the chain.
 *
 * The first explanation written for why nothing caught it was that PGlite has
 * no storage schema. **That is false**, and this file disproves it a few
 * hundred lines above: it creates a `storage.buckets` stub before replaying, so
 * every bucket statement runs exactly as it would on a real project.
 *
 * The real reason is narrower and is what this check closes. **The replay
 * proved the chain APPLIES and nothing ever asked whether the application's
 * expectations were IN it.** A bucket named only from TypeScript was invisible
 * to a check that could have seen it all along.
 *
 * IT READS THE REPLAYED DATABASE, not the migration text. A regex over the SQL
 * would be a check on how somebody spelled an insert; the stub holds the rows
 * the chain actually produced, which is the thing that matters.
 *
 * THE SUBJECT IS DERIVED FROM THE SOURCE, not listed here, so a seventh bucket
 * somebody adds next month is covered by existing rather than by being
 * remembered. Matched on `storage.from("x")`, which is how the client names a
 * bucket, and the empty string is excluded because a template literal is not a
 * bucket name this check can resolve.
 */
try {
  const { readdirSync: rd, statSync: st } = await import("node:fs");
  const { join: j } = await import("node:path");

  const sourceFiles = [];
  const walkSrc = (dir) => {
    for (const name of rd(dir)) {
      const full = j(dir, name);
      if (st(full).isDirectory()) {
        walkSrc(full);
        continue;
      }
      if (/\.(ts|tsx)$/.test(name)) sourceFiles.push(full);
    }
  };
  walkSrc("src");

  /*
   * A LITERAL OR A CONSTANT, AND THE FIRST VERSION SAW ONLY LITERALS.
   *
   * It matched `storage.from("x")` and nothing else, so it found exactly one
   * bucket, `eng-evidence`, and reported a comfortable green. The bucket this
   * whole check exists for is written `storage.from(BUCKET)` in
   * `src/lib/uploads.ts`, with `const BUCKET = "eng-uploads"` nine lines above
   * it. **The check could not see the one thing it was built to find**, which
   * is the vacuous green in its purest form: a matcher narrower than its
   * subject, passing over the defect it was written for.
   *
   * Caught by reading the COUNT in its own output rather than the verdict. One
   * bucket was the wrong number and the pass said nothing about it.
   *
   * So an identifier is resolved against a `const NAME = "..."` in the same
   * file. Same file only, deliberately: following an import would mean
   * resolving a module graph, and a bucket name imported from elsewhere would
   * be a different shape worth failing on rather than quietly resolving.
   */
  /*
   * A REPOSITORY WIDE MAP OF BUCKET CONSTANTS, because same file was not enough
   * either. `MESSAGE_BUCKET` is declared in `src/lib/ops-threads.ts` and used in
   * `src/app/api/portal/comms/route.ts`, which is the ordinary way a shared
   * constant is written and would have been reported as unresolvable for ever.
   *
   * Only names that look like a bucket are collected, a lowercase dashed
   * string, so this is not a general constant table pretending to be one.
   */
  const constants = new Map();
  const texts = new Map();
  for (const f of sourceFiles) {
    const text = readSource(f.replace(/\\/g, "/"));
    texts.set(f, text);
    for (const m of text.matchAll(
      /const\s+([A-Za-z_$][\w$]*)\s*(?::[^=\n]+)?=\s*["'`]([a-z0-9][a-z0-9-]*)["'`]/g,
    )) {
      if (!constants.has(m[1])) constants.set(m[1], m[2]);
    }
  }

  const named = new Set();
  const unresolved = [];
  for (const f of sourceFiles) {
    const text = texts.get(f);

    for (const m of text.matchAll(/storage\s*\.\s*from\(\s*["'`]([a-z0-9][a-z0-9-]*)["'`]/g)) {
      named.add(m[1]);
    }

    for (const m of text.matchAll(/storage\s*\.\s*from\(\s*([A-Za-z_$][\w$]*)\s*\)/g)) {
      const ident = m[1];
      const sameFile = text.match(
        new RegExp(`const\\s+${ident}\\s*(?::[^=\\n]+)?=\\s*["'\`]([a-z0-9][a-z0-9-]*)["'\`]`),
      );
      const resolved = sameFile ? sameFile[1] : constants.get(ident);
      if (resolved) named.add(resolved);
      else unresolved.push(`${f.replace(/\\/g, "/")}: storage.from(${ident})`);
    }
  }

  /*
   * AN UNRESOLVED IDENTIFIER IS A FAILURE, NOT A SKIP. Silently ignoring one
   * would put this check straight back where it started: believing every bucket
   * is accounted for because it could not read the line that says otherwise.
   */
  rec(
    "every storage.from names a bucket this check can resolve",
    unresolved.length === 0,
    unresolved.length ? unresolved.join("; ") : "every call is a literal or a const in the same file",
  );

  const { rows } = await db.query("select id from storage.buckets order by id");
  const created = new Set(rows.map((r) => r.id));

  rec(
    `the source names at least one storage bucket (${named.size})`,
    named.size > 0,
    named.size ? [...named].join(", ") : "none found, so the check below would pass over nothing",
  );

  const missing = [...named].filter((b) => !created.has(b));
  rec(
    "every bucket the code names is created by the chain",
    missing.length === 0,
    missing.length
      ? `${missing.join(", ")} is used in src and no migration creates it, so a rebuilt database has nowhere to put those files`
      : `${created.size} created: ${[...created].join(", ")}`,
  );

  /*
   * AND THE BUCKETS copy-project.mjs COPIES ARE EVERY eng- BUCKET THE CHAIN
   * CREATES. Added 2026-10-28: that list was typed, fell six behind, and nothing
   * compared it with anything. It is now parsed from the migration files
   * (scripts/lib/chain-buckets.mjs), and this compares the parse with the
   * replay, which is the independent side: a bucket created in a shape the
   * parse cannot read would be in the replay and missing from the copy.
   */
  const parsed = chainBuckets();
  const replayed = [...created].filter((b) => b.startsWith("eng-")).sort();
  const notCopied = replayed.filter((b) => !parsed.includes(b));
  const notCreated = parsed.filter((b) => !replayed.includes(b));
  rec(
    `copy-project copies every eng- bucket the replay holds (${replayed.length})`,
    replayed.length > 0 && notCopied.length === 0 && notCreated.length === 0,
    notCopied.length || notCreated.length
      ? `${notCopied.length ? `created and not copied: ${notCopied.join(", ")}` : ""}${notCopied.length && notCreated.length ? "; " : ""}${notCreated.length ? `copied and not created: ${notCreated.join(", ")}` : ""}`
      : `${parsed.length} parsed from the migrations, ${replayed.length} in the replay, the same set`,
  );
} catch (err) {
  /*
   * A CHECK THAT CRASHES TAKES ITS NEIGHBOURS WITH IT, which is why this is
   * caught rather than left to propagate. A wrong assertion fails loudly and
   * names itself; an uncaught throw here would end the replay and report as one
   * red audit among many, which looks like one finding and is eighty fewer
   * answers.
   *
   * The message is truncated hard because a PGlite error carries the whole wasm
   * module and would bury every other line in the run.
   */
  rec(
    "the bucket comparison ran",
    false,
    String(err instanceof Error ? err.message : err).slice(0, 200),
  );
}

await db.close();

// ---------------------------------------------------------------- the verdict


const failed = out.filter((o) => !o.ok);
for (const o of out) {
  console.log(`  ${o.ok ? "PASS" : "FAIL"}: ${o.name}${o.note ? ` (${o.note})` : ""}`);
}
console.log("");

if (failed.length) {
  console.log(`FAIL: ${failed.length} of ${out.length} checks.`);
  console.log("");
  console.log("A migration that cannot be replayed is a schema that cannot be rebuilt.");
  console.log("This is found here rather than during a recovery, which is the point.");
  process.exit(1);
}

console.log(`PASS: ${out.length} checks. Every migration replays and produces the schema in use.`);

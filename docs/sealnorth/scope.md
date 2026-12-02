# SealNorth: the scope, report only

Robert's ruling of 19:15 Central, 2026-11-29, recorded on issue #1 as comment 7265982865: build the
white label. SealNorth is this platform licensed to OTHER Texas engineering firms. Each firm holds its
own TBPELS firm registration, its own PEs, its own Stripe account, its own brand and domain, and its own
customers. 254 Engineering is one firm on it. Franchisees stay inside 254. His Q2 answer in the same
comment: a scoping pass first, every table, screen and single-firm assumption, report only, then the
build.

**Nothing here is built.** This document changes no product code, no migration and no copy. Every
open item in it is a question for Robert in section 9 or a phase in section 8, and `BACKLOG.md`
points here.

Written on branch `docs/sealnorth-scope` off main `7b14b0e`, window 2, 2026-11-29, Central.

## 0. How each figure here was produced

| Figure | Produced by |
| --- | --- |
| **140 migration files, 130 tables, 0 dropped, 0 renamed** | A script over `supabase/migrations/*.sql` in chain order, matching every `create table`, `alter table ... rename to` and `drop table`. Cross-checked: `grep -oiE "create table[^(]*"` over the same files returns 130 lines, and `grep -il "drop table"` returns no file |
| **RLS on 130 of 130 tables, 0 policies** | The same script reads every `enable row level security` and every `create policy`. 131 enable statements (one table is enabled twice), 0 `create policy` statements anywhere in the chain |
| **112 firm id, 7 firm id nullable, 11 platform** | A classification script that refuses to run unless its map names only tables the migrations create, and that counts what it assigns. The map is the judgement; the count is the script's |
| **138 pages, 112 API routes** | `find src/app -name page.tsx` and `-name route.ts`. Pages: 77 under `src/app/portal`, 10 under `account`, 9 under `partner`, 42 under the public, order and ads groups |
| **150 files call `supabaseAdmin()`** | `grep -rl "supabaseAdmin()" src` |
| **23 files call `firmName()`, 26 call `registrationLine()`, 78 import `business`, 12 read `verifiedEngineers`, 22 import `prices`** | `grep -rl` for each call or import |

The judgements in the classification (which tables are platform wide) are mine and are open to
Robert's ruling. The counts are the scripts'.

## 1. Every table: firm id, row level security, platform wide

### What row level security is today, which changes the question

Every table has RLS enabled and **zero policies**. That is the closed door pattern
`src/lib/supabase.ts` describes: the anon and authenticated roles can reach nothing, and the one
client is the service role, held server side, which **bypasses RLS entirely**. So today RLS isolates
nothing between two kinds of user; every boundary (staff, engineer, customer, partner) is enforced
in application code.

**For SealNorth that is the single largest risk in this document.** With one shared database and the
service role as the only client, firm A's rows are kept from firm B by every one of 150 files
remembering a `.eq("firm_id", ...)`. One forgotten filter is a cross-firm leak, and nothing would see
it.

**What RLS becomes, recommended (question 1).** Keep the closed door: still no browser client, still
no anon key in the repository. Add a second server side path: a Postgres role, `eng_firm`, with no
`BYPASSRLS`, reached by a short lived JWT the server mints per request carrying `firm_id` and the
actor. Every firm scoped table gets one policy pair:

    using (firm_id = (auth.jwt() ->> 'firm_id')::uuid)
    with check (firm_id = (auth.jwt() ->> 'firm_id')::uuid)

Firm requests go through that path. The service role is kept for the platform: the job queue
dispatcher, retention, migrations, sign-in before a firm is known, and SealNorth's own tooling, each
named in a declared inventory and audited. **The application filter stays as well**, so a missing
filter and a missing policy are two independent faults that both have to happen for a leak.

### Three rules every firm scoped table gets, beyond the column

1. **`firm_id` is immutable.** A trigger refuses any update of it, the same shape as
   `eng_forbid_mutation`.
2. **A child row's firm equals its parent's.** A file of firm A pointing at a client of firm B is the
   cross-firm reference a policy cannot see, because each row passes its own policy. Composite
   foreign keys, `(firm_id, client_id) references eng_clients (firm_id, id)`, make it impossible at the
   database. Where a reference is polymorphic (`entity_id` in the audit trail), a trigger checks it.
3. **The backfill does not UPDATE an append only table.** Most of this schema refuses UPDATE by
   trigger. `alter table ... add column firm_id uuid not null default '<254's firm id>'` fills existing
   rows without firing row triggers, and the default is dropped in the same migration. That is a
   claim about Postgres until a replay proves it on every append only table, which is the first proof
   phase 1 writes.

### The 130 tables

**Firm id: 112. Firm id, nullable: 7. Platform: 11. Total: 130.** Migration is the number of the file
that creates the table.

| Migration | Table | Firm column | RLS becomes | Note |
| --- | --- | --- | --- | --- |
| 0000 | `eng_leads` | firm id | firm reads and writes its own rows only | site column today names a brand; it becomes the firm plus host |
| 0000 | `eng_orders` | firm id | firm reads and writes its own rows only |  |
| 0000 | `eng_applications` | firm id | firm reads and writes its own rows only |  |
| 0000 | `eng_onboardings` | firm id | firm reads and writes its own rows only |  |
| 0000 | `eng_onboarding_items` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_profiles` | firm id | firm reads and writes its own rows only | one firm per sign-in (question 5); the PE's license is checked against THAT firm's register |
| 0001 | `eng_auth_tokens` | platform | no firm policy; platform role only | a person's set-password token, read before any firm context exists |
| 0001 | `eng_audit_events` | firm id, nullable | firm reads its own rows; null rows platform role only | append only; firm events carry the firm, SealNorth staff and platform events carry null |
| 0001 | `eng_clients` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_contacts` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_files` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_file_events` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_protocol_templates` | firm id | firm reads and writes its own rows only | each firm's own PE's protocols; 254's are Aman's and never another firm's (question 7) |
| 0001 | `eng_protocol_items` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_assignments` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_evidence_items` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_tech_pay_ledger` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_credentials` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_certifications` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_documents` | firm id | firm reads and writes its own rows only | firm_id is the firm whose registration the sealed row names |
| 0001 | `eng_time_log` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_production_ledger` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_responsible_charge_log` | firm id | firm reads and writes its own rows only | the firm's regulatory record; never readable by another firm |
| 0001 | `eng_tasks` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_threads` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_thread_participants` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_messages` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_notifications` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_notification_prefs` | firm id | firm reads and writes its own rows only |  |
| 0001 | `eng_fee_schedule` | firm id | firm reads and writes its own rows only | each firm's own price book |
| 0003 | `eng_protocol_questions` | firm id | firm reads and writes its own rows only |  |
| 0003 | `eng_certification_attempts` | firm id | firm reads and writes its own rows only |  |
| 0004 | `eng_review_sessions` | firm id | firm reads and writes its own rows only |  |
| 0006 | `eng_service_orders` | firm id | firm reads and writes its own rows only | site column today names a brand; it becomes the firm plus host |
| 0006 | `eng_order_inputs` | firm id | firm reads and writes its own rows only |  |
| 0006 | `eng_order_events` | firm id | firm reads and writes its own rows only |  |
| 0006 | `eng_order_payments` | firm id | firm reads and writes its own rows only |  |
| 0006 | `eng_quote_requests` | firm id | firm reads and writes its own rows only |  |
| 0006 | `eng_customer_access` | firm id | firm reads and writes its own rows only |  |
| 0009 | `eng_customer_accounts` | firm id | firm reads and writes its own rows only | a customer of two firms is two accounts |
| 0009 | `eng_customer_users` | firm id | firm reads and writes its own rows only |  |
| 0009 | `eng_customer_auth_tokens` | firm id | firm reads and writes its own rows only |  |
| 0009 | `eng_account_properties` | firm id | firm reads and writes its own rows only |  |
| 0009 | `eng_account_api_keys` | firm id | firm reads and writes its own rows only | a key resolves its firm; a key never reaches another firm's rows |
| 0009 | `eng_order_batches` | firm id | firm reads and writes its own rows only |  |
| 0009 | `eng_statements` | firm id | firm reads and writes its own rows only |  |
| 0009 | `eng_statement_lines` | firm id | firm reads and writes its own rows only |  |
| 0010 | `eng_account_api_requests` | firm id | firm reads and writes its own rows only |  |
| 0011 | `eng_jobs` | firm id, nullable | firm reads its own rows; null rows platform role only | a job touching firm data carries the firm so its handler runs in that firm's context |
| 0012 | `eng_cron_runs` | platform | no firm policy; platform role only | machine telemetry |
| 0012 | `eng_error_types` | platform | no firm policy; platform role only | machine telemetry, fingerprints shared across firms |
| 0012 | `eng_error_events` | firm id, nullable | firm reads its own rows; null rows platform role only | which firm a fault reached, after scrubbing |
| 0012 | `eng_metrics_daily` | firm id, nullable | firm reads its own rows; null rows platform role only | per firm and platform totals |
| 0013 | `eng_partners` | firm id | firm reads and writes its own rows only |  |
| 0013 | `eng_partner_users` | firm id | firm reads and writes its own rows only |  |
| 0013 | `eng_partner_tokens` | firm id | firm reads and writes its own rows only |  |
| 0013 | `eng_partner_terms` | firm id | firm reads and writes its own rows only |  |
| 0013 | `eng_partner_agreements` | firm id | firm reads and writes its own rows only | primary key becomes (firm_id, version) |
| 0013 | `eng_partner_acceptances` | firm id | firm reads and writes its own rows only |  |
| 0013 | `eng_partner_statements` | firm id | firm reads and writes its own rows only |  |
| 0014 | `eng_partner_touches` | firm id | firm reads and writes its own rows only |  |
| 0016 | `eng_file_inputs` | firm id | firm reads and writes its own rows only |  |
| 0018 | `eng_roles` | platform | no firm policy; platform role only | the role vocabulary, one for the platform (question 9) |
| 0018 | `eng_role_grants` | platform | no firm policy; platform role only | the grants of that vocabulary (question 9) |
| 0019 | `eng_partner_entries` | firm id | firm reads and writes its own rows only |  |
| 0020 | `eng_partner_assets` | firm id | firm reads and writes its own rows only |  |
| 0020 | `eng_partner_asset_versions` | firm id | firm reads and writes its own rows only |  |
| 0020 | `eng_partner_submissions` | firm id | firm reads and writes its own rows only |  |
| 0023 | `eng_alert_state` | firm id, nullable | firm reads its own rows; null rows platform role only | a firm's queue alert and the platform's |
| 0024 | `eng_mfa_enrolments` | platform | no firm policy; platform role only | a person's second factor; no firm admin may read a secret |
| 0024 | `eng_mfa_recovery_codes` | platform | no firm policy; platform role only | same |
| 0026 | `eng_marketing_suppressions` | firm id | firm reads and writes its own rows only | primary key becomes (firm_id, email): unsubscribing from one firm is not from another |
| 0031 | `eng_retention_runs` | platform | no firm policy; platform role only | the retention job's own record |
| 0036 | `eng_deletion_requests` | firm id | firm reads and writes its own rows only |  |
| 0042 | `eng_incidents` | firm id, nullable | firm reads its own rows; null rows platform role only | a platform security incident names no single firm |
| 0045 | `eng_account_trade_prices` | firm id | firm reads and writes its own rows only |  |
| 0050 | `eng_design_inquiries` | firm id | firm reads and writes its own rows only |  |
| 0051 | `eng_checklist_exceptions` | firm id | firm reads and writes its own rows only |  |
| 0051 | `eng_determinations` | firm id | firm reads and writes its own rows only |  |
| 0053 | `eng_repair_items` | firm id | firm reads and writes its own rows only |  |
| 0054 | `eng_windstorm_inquiries` | firm id | firm reads and writes its own rows only |  |
| 0061 | `eng_seal_images` | firm id | firm reads and writes its own rows only | bound to profile AND firm; read only by that firm's sealing step |
| 0062 | `eng_seal_acts` | firm id | firm reads and writes its own rows only | the door function asserts act, document, determination, image and sealer share one firm |
| 0071 | `eng_sign_in_attempts` | platform | no firm policy; platform role only | the sign-in limiter, keyed before a firm is known |
| 0074 | `eng_partner_billing` | firm id | firm reads and writes its own rows only |  |
| 0074 | `eng_partner_billing_events` | firm id | firm reads and writes its own rows only |  |
| 0075 | `eng_payment_events` | firm id | firm reads and writes its own rows only | the firm is resolved from the Stripe connected account on the event |
| 0079 | `eng_prospects` | firm id | firm reads and writes its own rows only |  |
| 0079 | `eng_contact_log` | firm id | firm reads and writes its own rows only |  |
| 0079 | `eng_refund_requests` | firm id | firm reads and writes its own rows only |  |
| 0079 | `eng_refund_decisions` | firm id | firm reads and writes its own rows only |  |
| 0079 | `eng_refund_approval_limits` | firm id | firm reads and writes its own rows only |  |
| 0082 | `eng_scope_addenda` | firm id | firm reads and writes its own rows only |  |
| 0084 | `eng_training_records` | firm id | firm reads and writes its own rows only |  |
| 0084 | `eng_training_decisions` | firm id | firm reads and writes its own rows only |  |
| 0085 | `eng_letter_facts` | firm id | firm reads and writes its own rows only |  |
| 0085 | `eng_job_triage` | firm id | firm reads and writes its own rows only |  |
| 0085 | `eng_job_capture_additions` | firm id | firm reads and writes its own rows only |  |
| 0086 | `eng_training_confirmations` | firm id | firm reads and writes its own rows only |  |
| 0090 | `eng_insurance_policies` | firm id | firm reads and writes its own rows only |  |
| 0090 | `eng_insurance_alerts` | firm id | firm reads and writes its own rows only |  |
| 0098 | `eng_quote_files` | firm id | firm reads and writes its own rows only |  |
| 0099 | `eng_alert_recipients` | firm id, nullable | firm reads its own rows; null rows platform role only | a firm's list and SealNorth's own list |
| 0100 | `eng_site_order_requests` | firm id | firm reads and writes its own rows only | site becomes the firm's host |
| 0106 | `eng_academy_course_approvals` | firm id | firm reads and writes its own rows only |  |
| 0106 | `eng_academy_attempts` | firm id | firm reads and writes its own rows only |  |
| 0112 | `eng_prospect_contacts` | firm id | firm reads and writes its own rows only |  |
| 0112 | `eng_prospect_sources` | firm id | firm reads and writes its own rows only |  |
| 0113 | `eng_roofer_applications` | firm id | firm reads and writes its own rows only |  |
| 0114 | `eng_crm_import_runs` | firm id | firm reads and writes its own rows only |  |
| 0114 | `eng_crm_import_rows` | firm id | firm reads and writes its own rows only |  |
| 0115 | `eng_crm_saved_views` | firm id | firm reads and writes its own rows only |  |
| 0115 | `eng_prospect_threads` | firm id | firm reads and writes its own rows only |  |
| 0116 | `eng_crm_territories` | firm id | firm reads and writes its own rows only | a territory belongs to one firm; two firms may cover the same county |
| 0116 | `eng_crm_territory_counties` | firm id | firm reads and writes its own rows only |  |
| 0116 | `eng_crm_territory_reps` | firm id | firm reads and writes its own rows only |  |
| 0118 | `eng_crm_email_sends` | firm id | firm reads and writes its own rows only |  |
| 0118 | `eng_crm_email_replies` | firm id | firm reads and writes its own rows only |  |
| 0119 | `eng_crm_attributions` | firm id | firm reads and writes its own rows only |  |
| 0122 | `eng_account_credit_holds` | firm id | firm reads and writes its own rows only |  |
| 0124 | `eng_push_subscriptions` | platform | no firm policy; platform role only | a person's device; reached through the profile, never a firm query |
| 0125 | `eng_device_sessions` | platform | no firm policy; platform role only | a kept sign-in on a phone; same |
| 0126 | `eng_franchisees` | firm id | firm reads and writes its own rows only | a franchisee sits inside exactly one firm (section 6) |
| 0126 | `eng_franchisee_territories` | firm id | firm reads and writes its own rows only |  |
| 0126 | `eng_franchisee_members` | firm id | firm reads and writes its own rows only |  |
| 0128 | `eng_franchisee_certificates` | firm id | firm reads and writes its own rows only |  |
| 0132 | `eng_file_contacts` | firm id | firm reads and writes its own rows only |  |
| 0133 | `eng_letter_links` | firm id | firm reads and writes its own rows only |  |
| 0134 | `eng_no_access_visits` | firm id | firm reads and writes its own rows only |  |
| 0137 | `eng_ad_conversions` | firm id | firm reads and writes its own rows only |  |

"Firm reads and writes its own rows only" means the policy above, applied to whatever that table
already allows: an append only table stays append only, and its policy permits insert and select.

### The tables SealNorth itself adds, which nothing has yet

| Table | Holds |
| --- | --- |
| `sn_firms` | The firm: legal name, slug, status (`applied`, `verifying`, `onboarding`, `live`, `suspended`, `ended`), the switch the firm owner throws |
| `sn_firm_registrations` | Each TBPELS firm registration: number, registrant, assumed names, expiry, who verified it against the board's public lookup, when, and the evidence file's sha256. Append only; a new reading is a new row |
| `sn_firm_engineers` | Each PE the firm puts in responsible charge: license number, discipline, expiry, the board roster reading that shows this firm as an employer, and the profile it binds to |
| `sn_firm_insurance` | The firm's professional liability policy, the same fields as `VerifiedInsurance` |
| `sn_firm_domains` | Each host the firm serves on, and the DNS verification state |
| `sn_firm_stripe` | The connected account id, its verified business name, and the live charge and refund that proved it (the `stripe` condition, per firm) |
| `sn_firm_email` | The firm's sending domain and its verification state with the email provider |
| `sn_subscriptions`, `sn_subscription_events` | SealNorth's own billing of the firm (section 4) |
| `sn_staff`, `sn_support_grants` | SealNorth's people, and each time-limited read grant a firm owner gives one of them (section 4) |
| `sn_firm_applications` | A firm's sign-up before it is a firm (section 4) |

The `sn_` prefix is recommended for the same reason `eng_` exists: the tables are SealNorth's, not
any one firm's.

## 2. Every single-firm assumption in src, with its file and what it becomes

### The registers and the gate

| Assumption | File | What it becomes |
| --- | --- | --- |
| `firmName()` reads `issuedTo` off the one active registration | `src/lib/launch.ts:1361` | `firmName(firm)`, reading that firm's row in `sn_firm_registrations`. 23 files call it |
| `registrationLine()`, the footer line pairing registrant and number | `src/lib/launch.ts:1416` | `registrationLine(firm)`. 26 files call it. The pairing rule stands per firm: a number only beside the name that firm's registration holds |
| `registrationStatement()`, `tbpelsFirmNumber()`, `activeFirmRegistration()`, `activeEngineer()` | `src/lib/launch.ts:1115`, `:983`, `:821`, `:1053` | Each takes a firm and reads that firm's rows |
| The credentials register: `verifiedFirmRegistrations`, `verifiedEngineers`, `registeredNameAttestation`, `legalEntityMatchesRegistrant`, `secretaryOfStateAmendment`, `VerifiedInsurance` | `src/config/credentials.ts:276`, `:176`, `:356`, `:457`, `:546`, `:597` | Rows in the `sn_firm_*` tables, written only by a SealNorth verification act with evidence. **This moves the gate's opening conditions from configuration into the database**, which section 1 of `CLAUDE.md` refuses except for ruling 11. Question 2 |
| The PE register lists Aman with `employersOnRoster` naming two employers | `src/config/credentials.ts:246` | Evidence that one PE on two firms is a real case, not a hypothetical. Question 5 |
| `LAUNCH_MODE`, one variable for the whole deployment | `src/lib/launch.ts`, from line 59 | A platform switch (SealNorth may serve at all) plus a per firm switch on `sn_firms` |
| `launchMode()`, `isPrelaunch()`, `isTrading()`, `launchBlockers()` | `src/lib/launch.ts:942`, `:961`, `:966`, `:800` | `firmGate(firm)`: the same eleven conditions, nine read from that firm's rows, and `recovery` and `self-service-signup` read once for the platform |
| `sealingIsAvailable()`, `sealingIsAvailableFor()` | `src/lib/launch.ts:687`, `:714` | Per firm. The second conjunct lesson in `CLAUDE.md` section 7 applies twice over: a firm being able to seal never licenses another firm's copy |
| `offeredServiceLines`, `deskLines`, `launchSwitchRecord`, `selfServiceSignUp` | `src/config/launch-conditions.ts:67`, `:96`, `:131`, `:188` | Per firm lines and switch; `selfServiceSignUp` stays a platform condition |
| `src/config/launch-readiness.ts`, `/portal/launch` | as named | The firm's own readiness screen shows its own conditions; SealNorth staff see every firm's list, read only |

### Stripe

| Assumption | File | What it becomes |
| --- | --- | --- |
| One `STRIPE_SECRET_KEY` for every charge | `src/lib/payments-stripe.ts`, `src/lib/stripe-account.ts:106` | The platform key plus the firm's connected account id on every call (question 3) |
| `accountVerdict()`, one account proven by a charge and refund | `src/lib/stripe-account.ts:79` | A verdict per firm, recorded in `sn_firm_stripe` |
| `stripeConsole`, the dated declaration of one account's public business name and descriptor | `src/config/stripe-console.ts:34` | One reading per firm. The comparison it carries generalises: each firm's legal business name in Stripe equals that firm's registrant |
| The webhook adapter and its event list | `src/config/stripe-webhook.ts` | One Connect endpoint; every event carries `account`, which resolves the firm before anything is written. An event naming no known firm is refused and logged, never attached to 254 |
| Partner billing on Craftline's own account | `src/config/partner-billing.ts`, `src/lib/partner-billing.ts` | Unchanged, and the precedent for section 4: a separate account billing a separate relationship |

### Protocols

| Assumption | File | What it becomes |
| --- | --- | --- |
| Protocols are transcriptions in code, compared word for word against Aman's documents | `src/content/protocols/` (18 files), `scripts/protocol-registry-audit.mjs` | 254's stay exactly as they are. Another firm's protocol cannot be a file in this repository, so it is text in `eng_protocol_templates` that the firm's own PE reads, hashes and signs from his MFA session, which is the 2026-10-06 mechanism with the code transcription replaced by stored text |
| `lineIsSellable()`, `SELLABLE_TEMPLATE_STATUSES` | `src/lib/line-gate.ts:212`, `:159` | Per firm. Robert's 2026-11-15 override (unsigned protocols sell) was a ruling about Aman and 254; question 7 asks whether it extends to any other firm. Recommended: it does not, and another firm's line opens only on its own PE's signature |
| `OWN_PROTOCOL_REQUIRED`, `SCOPE_ADDENDUM_REQUIRED` | `src/config/own-protocol.ts:37`, `src/config/engineer-pay.ts:161` | 254's rulings; per firm tables for any other firm |
| `signProtocol()`, `putHeldProtocolInForce()` | `src/lib/protocol-sign.ts:86`, `:164` | Take a firm; refuse a signer whose license is not on that firm's register |

### Prices and pay

| Assumption | File | What it becomes |
| --- | --- | --- |
| `servicePrices`, the price book, and `priceFor()` | `src/config/prices.ts:164`, `:261` | 254's price book. Another firm's prices are rows in `eng_fee_schedule`, which exists since 0001 and carries no firm today |
| `data/catalog.ts`, every deliverable and its order type | as named | A platform catalogue of deliverable shapes; each firm chooses which it offers and at what price |
| Trade floors, turnaround, firm holidays | `src/config/trade-floors.ts`, `src/config/turnaround.ts`, `src/config/firm-holidays.ts` | Per firm settings |
| PE pay tiers, retainer, design share | `src/config/engineer-pay.ts:52`, `:182`, `:71` | 254's agreement with Aman. Another firm's PE pay is that firm's own business; SealNorth stores it only if the firm uses the pay screens |
| Franchise fees | `src/config/franchise-fees.ts:72` | 254's, unchanged (section 6) |
| The section 6c pinned literals in `CLAUDE.md` | the audits named there | 254's rulings. Each pinned audit runs against 254 as firm one; a second firm gets its own fixture, never 254's literals |

### Email identity, domains, brand

| Assumption | File | What it becomes |
| --- | --- | --- |
| `FROM_DISPLAY_NAME = "254 Engineering"`, `REPLY_TO` on the business domain, `footerEmail()` | `src/config/email-identity.ts:53`, `:54`, `:90` | Per firm sender name and domain, verified with the email provider before the firm's first send. The voice blocklist stays shared, because it is a rule about regulated words and not about 254 |
| `business.name`, `business.domain`, the legal name | `src/config/business.ts:14` onward; 78 files import `business` | 254's brand. Every rendered sentence that names a firm reads the request's firm |
| `contact`, `founder`, `e164Phone()`, the postal address | `src/config/contact.ts:95`, `:190`, `:248` | Per firm. The phone condition is per firm |
| Sister ordering for Sealed Engineering and StampMyPlans | `src/config/sister-ordering.ts:36` | 254's own brands, and they stay 254's. They are not SealNorth firms |
| The proxy matches path prefixes only | `src/proxy.ts`, matcher at line 390 | Resolves the host to a firm first. An unknown host serves nothing |
| The JSON-LD Organization | `src/lib/schema.tsx` | Per firm host |
| The letterhead brand, mark and frame | `src/lib/letter-seal.ts:118`, `:123`; `LETTERHEAD_MARK` at line 26 | Per firm mark, checksummed the same way |
| One `OPS_SESSION_SECRET`; the cookie carries user and role | `src/lib/ops-session.ts` | The cookie also carries the firm and is valid only on that firm's host, so a session minted on firm A's host is refused on firm B's |
| `db-guard`'s `PRODUCTION_REF` | `src/lib/db-guard.ts`, `scripts/lib/db-target.mjs` | Moves with question 1 |

### The field app

| Assumption | File | What it becomes |
| --- | --- | --- |
| One store app, `com.craftlinebrands.field`, named "254 Field" | `mobile/capacitor.config.json`, `codemagic.yaml:27` | Question 8. Recommended: no change while R11 and R12 are open; another firm's technicians use the web field app, which already starts offline (T2, `1783d0d`) |
| The field manifest and service worker | `src/app/field-app.webmanifest`, `src/app/field-sw.js` | Served per firm host, with the firm's name |

### The roles

| Assumption | File | What it becomes |
| --- | --- | --- |
| `Actor` carries id and role; `ROLES`, `LICENSED_ROLE` | `src/lib/ops-authz.ts:93`, `:56`, `:182` | `Actor` carries the firm. SealNorth staff are a separate principal, not a role inside any firm (section 4) |
| `DEFAULT_ROLES` and the 0018 seed | `src/lib/ops-authz.ts`, migration 0018 | One platform vocabulary, assigned inside each firm (question 9) |

## 3. Sealing: one firm's PE seals only that firm's letters

### What holds today, read from the code

`sealLetter` in `src/lib/letter-seal.ts` refuses unless, in order: the gate allows sealing; the actor
holds the licensed action `documents.seal`; `sealerFor` (line 1194) finds the determination was
recorded by this same actor, the actor's license number is on `verifiedEngineers`, the license is
current today, and the firm has an active registration; the protocol has a letter; the draft hashes to
the one he read; a fresh TOTP code verifies (`verifyFreshCode`); his seal and signature images are
read for this act only. The act is then recorded by `eng_record_letter_seal` (0062), which refuses a
printed license that is not his own.

### What it must hold across firms

1. **One firm in every comparison.** `sealerFor(actor, det)` gains: `det.firm_id = actor.firm_id`, the
   license is on **that firm's** `sn_firm_engineers` rows, and the registration printed is **that
   firm's**. A PE on two firms' registers seals firm A's letter only from his firm A sign-in.
2. **The database door asserts it too.** `eng_record_letter_seal` reads the firm of the
   determination, the file, the seal image, the signature image and the sealer's profile, and raises
   unless all five are one firm. An application bug cannot cross a firm line because the door does
   not take the application's word for it.
3. **The images never leave their firm.** Storage keys gain the firm as their first segment, and
   `readImageForSealing` reads only under the actor's own firm and profile.
4. **SealNorth staff never seal and never stand in.** No SealNorth principal holds `documents.seal`,
   none can sign in as a firm user, and none can reset a firm PE's password or second factor. A lost
   factor is reset by the firm's own owner, the PE is told at his own address, and the reset is
   audited. The proof for this phase tries every one of those paths as a SealNorth staff member and
   as another firm's PE, and each must be refused at the database, not only in the screen.
5. **The firm owner's power over his own PE is the firm's governance, and it is the same today.** An
   administrator who resets a PE's password and factor and then signs in as him could seal. That is
   true inside 254 now and is a firm's internal control; SealNorth's job is that no path crosses
   firms, and that every reset is visible to the PE. Recorded as risk 5 rather than solved here.

Every control is mapped to 22 TAC 137.33 and 137.35 per firm before code is written, as the
2026-10-06 ruling already requires for 254.

## 4. Firm sign-up, SealNorth's billing, and the SealNorth staff role

### Sign-up (question 13)

1. The firm's owner applies: legal name, TBPELS firm number, the PE or PEs to put in responsible
   charge, domain, contact. That is an `sn_firm_applications` row and nothing else. No firm user
   exists yet.
2. SealNorth verifies against the board's public lookup: the firm registration is active and issued
   to that legal name; each PE's license is active, in the right discipline, and lists this firm as an
   employer. The reading is recorded with its date, its reader, and the evidence file's sha256, the
   same shape as `verifiedFirmRegistrations` today.
3. Only then is the firm created and its owner invited. The owner invites the PE, who enrolls his
   second factor and uploads his own seal and signature images from his own session.
4. The firm connects its own Stripe account, verifies its sending domain and its host, records its
   insurance, and has its PE sign its protocols. Its readiness screen shows each unmet condition in
   its own words.
5. The firm owner throws the firm's switch. SealNorth cannot throw it for him, and he cannot throw it
   while a condition is unmet.

**An unregistered party never gets a firm.** No active TBPELS firm registration, no firm. That is the
September rejection in `docs/partner-program-decision.md` section 2, which stands.

### SealNorth's subscription billing (questions 3 and 4)

SealNorth bills the firm on **SealNorth's own Stripe account**, a monthly subscription, recorded in
`sn_subscriptions` and `sn_subscription_events`, entirely separate from the firm's customer money,
which never passes through SealNorth. The shape follows partner billing (0074), which already bills a
separate relationship on a separate account.

**Recommended: a flat fee per firm, optionally per seat, never a percentage of engineering fees.**
Section 3.1 of the partner decision left open whether a share of an engineering fee may go to an
unlicensed party. SealNorth is not a licensed firm, so a percentage would be the same question, and a
flat software fee does not raise it. Until counsel says otherwise, no Stripe application fee is taken
on a firm's charge.

A firm whose subscription lapses goes read only after a stated grace period: its customers can still
open their sealed letters and the letter verification page still answers, because a sealed document
that stops resolving is a harm to somebody who relied on it.

### The SealNorth staff role

A separate principal, like the customer and partner principals: its own cookie, its own secret, its
own route group (`/sealnorth`), MFA required with no override, and no profile in any firm.

| May | May never |
| --- | --- |
| Review and verify applications; record registration, license and insurance readings | Seal, sign a protocol, approve a training, or hold any licensed action |
| See each firm's status and blockers, read only | Sign in as a firm user, or open a firm's records without a grant |
| Suspend a firm (closing direction), with a reason, audited | Open a firm's gate, throw its switch, or edit its prices |
| Read a firm's records under a support grant the firm owner gives, limited in time, audited row by row | Reset a firm PE's password or second factor |
| Run the platform: jobs, retention, migrations, incidents | Read another firm's customers to sell to them |

## 5. One shared database with a firm id, or one Supabase project per firm

| | Shared database, firm id and RLS | One project per firm |
| --- | --- | --- |
| Isolation | Policies plus application filters plus composite keys. Strong when built as section 1 says; one defect class away from a leak if it is not | Physical. A defect in one firm's code path cannot reach another firm's data |
| Migrations | One chain, one ledger, one sitting per migration, as today | Every migration applied to every firm's project. With 140 migrations and the ledger discipline in `CLAUDE.md` 6b, N firms is N sittings per migration and N fingerprints |
| Cost | One project | A project per firm, each billed and each with its own backups and recovery (the `recovery` condition, per firm) |
| Deployments | One Vercel project serving every firm host | Either one deployment choosing its database per host (the guard in `db-guard.ts` becomes N refs) or one deployment per firm |
| The registers | Rows, so question 2 must be ruled | Could stay typed files per firm deployment, closer to today's rule, but SealNorth staff would still be the ones typing another firm's register |
| SealNorth's own view across firms | One query | A fan out over N projects |
| A firm leaving | An export of its rows and objects | Hand over the project |
| Fit with today | Today's production project is shared with unrelated apps, and the cutover onto 254's own project is parked to 2027-03-31 (R7) | Each firm starts on its own clean project |

**Recommendation: one shared SealNorth database with a firm id, on its own Supabase project, not on
the project shared with unrelated apps.** 254 moves onto it as firm one, which is the parked cutover
(R7) done once for both purposes. The migration discipline is this repository's strongest habit, and
multiplying it by every firm is the cost that does not scale. A dedicated project per firm can be
offered later as a premium tier on the same code once tenancy exists. Question 1.

## 6. Franchisee territories inside a firm

Today 0116 divides Texas into sales territories and 0126 lets a franchisee hold territories and
people, inside one implied firm. Under SealNorth:

- `eng_crm_territories` carries the firm. A territory belongs to one firm. **Two firms may each have a
  territory over the same county**, because they are competing firms and neither's map binds the
  other.
- A franchisee belongs to exactly one firm, and its territories and members are that firm's. The
  existing rule stands inside the firm: a territory is held by one franchisee at a time, a person
  belongs to one franchisee at a time.
- **Franchisees stay inside 254**, as Robert ruled. A franchisee is not a registered engineering firm
  and never becomes a SealNorth firm; the engineering is 254's, sealed by 254's PE, under F-29811.
- The franchise statements, royalty billing (Fq2) and FDD receipt date (Fq3) that window 1 is building
  are 254's. When phase 1 lands they carry 254's firm id like every other table. Offering franchise
  features to another firm is not in this scope (question 12).
- Exclusivity is a promise between 254 and its franchisee. No SealNorth screen may show one firm's
  territory map to another.

## 7. Risks

| # | Risk | What answers it |
| --- | --- | --- |
| 1 | **A cross-firm read or write through the service role**, because RLS holds no policies today and 150 files reach the database | The non bypass role path, policies on 119 tables, application filters kept, and a proof that a second fixture firm reaches none of the first firm's rows through any of the 112 routes |
| 2 | A child row pointing at another firm's parent | Composite foreign keys and triggers (section 1) |
| 3 | The backfill fires an append only trigger, or worse, is written as an UPDATE that a trigger refuses halfway | The fast default, proved on a replay of every append only table before any live database sees it |
| 4 | **The gate opens from the database**, which `CLAUDE.md` section 1 refuses in general | Question 2: verification acts that are append only, dated, attributed, expiring, closing immediately, with the audit trail ruling 11 relies on |
| 5 | A firm administrator can reset his own PE's credentials and seal as him | Firm governance, as today; every reset notifies the PE and is audited; SealNorth cannot do it at all |
| 6 | **SealNorth is read as offering engineering.** Its name contains "Seal", and Texas regulates "engineer", "engineering" and "sealed" | SealNorth's copy says it licenses software to registered firms and never that it seals or engineers; counsel reads the name before the domain is bought (question 10) |
| 7 | A percentage fee reads as fee splitting with an unlicensed party | A flat subscription (question 4) |
| 8 | 254's own platform regresses during the tenancy change, on a site that takes payment | Phase 1 changes nothing visible; every board audit runs against 254 as firm one; a second fixture firm is added to the harness rather than replacing anything |
| 9 | Every audit and fixture assumes one firm | The harness gains a firm dimension in phase 1, before any feature uses one: a check that passes for firm one and was never run for firm two is the vacuous green `CLAUDE.md` 6 records |
| 10 | Another firm's records outlive its subscription, and many of these tables refuse delete by design | Question 15: on exit the firm receives a full export, its sealed documents stay resolvable for a stated period, and nothing kept forever is deleted without a ruling |
| 11 | Email from a firm's domain lands in spam, or sends before the domain is verified | Sending is refused until the domain verifies; the domain is a firm condition |
| 12 | Window collision: window 1 adds franchise tables while phase 1 adds a firm id to every table | Phase 1 starts only from a main that carries window 1's franchise migrations, and any table added after phase 1 must carry the firm id, which phase 1's own check enforces |
| 13 | The sibling brands (Sealed Engineering, StampMyPlans) are mistaken for SealNorth firms | They are 254's brands under 254's registration; `sister-ordering.ts` stays as it is |

## 8. The phased plan

Sizes are **estimates, not measurements**, in working weeks at the pace of the last month's
full-lane bundles, and each assumes Robert's rulings in section 9 have arrived.

| Phase | What | Finish line | Size | Parallel? |
| --- | --- | --- | --- | --- |
| **0. Rulings and counsel** | Section 9's questions; counsel on the name and the fee shape, alongside the FR1 letter | Every question answered on issue #1 | Robert's time | Runs beside everything; no code |
| **1. Tenancy foundation** | `sn_firms`; 254 as firm one; the firm id on 119 tables with immutability and composite keys; the non bypass role and policies; the firm in the session and the actor; a second fixture firm in the harness | Every firm scoped table carries a firm id, not null where section 1 says so; a proof that the fixture firm reaches none of 254's rows through any route; a board on this tree passes alone with its prediction met; 254 renders byte for byte as before | 4 to 6 weeks, about 6 to 10 migrations, every one staged and applied in a sitting | **Alone.** It touches every table and 150 files. No other window builds product code on a branch that phase 1 would conflict with |
| **2. Registers and gate per firm** | The `sn_firm_*` tables; `firmName(firm)` and the other derivers; `firmGate(firm)`; 254's typed register retired into rows if question 2 is ruled yes, with the existing proofs carried over | `compliance-audit` and `launch-audit` pass in both modes for both firms; the fixture firm's copy names only its own registrant | 3 to 4 weeks | After 1. Serial with 3 |
| **3. Sealing per firm** | Section 3's five controls; the door function's firm assertion; per firm images and letterhead; the 137.33 and 137.35 map per firm | A proof that every cross-firm and SealNorth staff seal path is refused at the database; a fixture firm's PE seals a fixture letter end to end on development | 2 to 3 weeks | After 2 |
| **4a. Hosts, email, brand** | The proxy resolves host to firm; per firm sender domain, brand, letterhead mark, manifest | A fixture firm's host serves its own name everywhere a screenshot at 390 and 1280 shows, and 254's host is unchanged | 2 weeks | After 1; **parallel with 4b and 5** in its own worktree, because it touches the proxy and identity files only |
| **4b. Stripe Connect and price books** | Connected accounts, the Connect webhook, per firm price book and catalogue choice | A fixture firm's test mode charge and refund land on its own connected account and nowhere else | 2 to 3 weeks | After 2; parallel with 4a and 5, touching payment files only |
| **5. SealNorth staff, sign-up, subscription** | The `/sealnorth` principal; applications and verification; `sn_subscriptions` on SealNorth's account; support grants | A fixture firm goes from application to live with every step recorded and no SealNorth path able to seal, open a gate or read without a grant | 3 weeks | After 2; parallel with 4a and 4b, new files under its own route group |
| **6. Field app for other firms** | The web field app per firm host; the native question decided | A fixture firm's technician runs a job offline on the web app | 1 to 2 weeks (web); native depends on question 8 | After 4a; parallel with 5 |
| **7. The first other firm** | A real registered firm, verified, live | Its first real order sealed by its own PE, paid into its own Stripe account, under its own registration line | Depends on the firm | Last |

**Total, phases 1 to 6: roughly 17 to 23 weeks of build, estimated.** Phase 1 is the long pole and
the one that cannot be shared between windows.

## 9. Questions for Robert

Numbered, each with a recommendation, so the answer can be "1 yes, 2 yes".

**ANSWERED. Robert, in window 2, about 20:30 Central, 2026-11-29: "1 to 16 yes, as recommended."**
Every question below is ruled as its recommendation reads. Two of those answers set figures that are
still his: the SealNorth fee in question 4, and the period in question 15, where seven years is the
figure still to be ruled. Question 2 is now his ruling that a SealNorth firm's opening conditions
are rows written by a verification act, and it widens ruling 11's exception in `CLAUDE.md` section
1. The text of `CLAUDE.md` is updated in phase 2, when the rows exist, not before. Question 16 holds
phase 1 until window 1's franchise migrations are on main.

1. **Database.** One shared SealNorth Supabase project with a firm id and RLS policies, separate from
   the project shared with unrelated apps, with 254 moving onto it as firm one (the parked R7
   cutover, done once). *Recommended: yes.*
2. **Registers become rows.** A firm's registration, PE licenses, insurance, Stripe account and phone
   are rows written only by a SealNorth verification act with evidence, append only, expiring,
   closing at once. This departs from `CLAUDE.md` section 1 ("conditions read from configuration")
   and widens ruling 11's single exception, so it is asked, not built. 254's typed register moves into
   the same rows so the fact keeps one home. *Recommended: yes, both halves.*
3. **Stripe.** Stripe Connect Standard: each firm's own account, direct charges, no SealNorth
   application fee; SealNorth's subscription on SealNorth's own account. *Recommended: yes.*
4. **SealNorth's price.** A flat monthly fee per firm, optionally per seat, never a percentage of
   engineering fees until counsel rules on fee splitting. *Recommended: yes; the figure is yours.*
5. **One firm per sign-in.** In the first version a person working for two firms holds one sign-in per
   firm, each on its own email. Aman's roster already names two employers, so this is real.
   *Recommended: yes; a shared identity across firms can come later.*
6. **SealNorth staff.** No seal, no licensed action, no signing in as a firm user, no password or
   factor reset for any firm's PE; read access only under a firm owner's time-limited grant, audited.
   *Recommended: yes.*
7. **Protocols.** Each firm's PE writes or adopts his own protocols and signs them in the portal.
   254's protocol texts are Aman's and are not offered to other firms, and your 2026-11-15 override
   (unsigned protocols sell) applies to 254 only. *Recommended: yes to all three.*
8. **Field app.** Other firms' technicians use the web field app first; the native app stays
   "254 Field" until R11 and R12 land, and a SealNorth native app is decided in phase 6.
   *Recommended: yes.*
9. **Roles.** One platform role vocabulary that each firm assigns; firms do not define new roles in the
   first version. *Recommended: yes.*
10. **The name.** "SealNorth" contains "Seal", and "sealed" is a regulated term. Counsel reads the name
    with the FR1 letter before sealnorth.com is bought, and SealNorth's own copy never says it seals
    or engineers. *Recommended: yes.*
11. **Public sites.** In the first version a firm gets ordering, portal, account and letter pages on its
    own domain, not a marketing site, and 254's content (county pages, service pages, posts) is never
    offered to another firm, because section 2's duplicate copy rule forbids it. *Recommended: yes.*
12. **Franchising for other firms.** Not in this scope; the franchise tables carry a firm id and only
    254 uses them. *Recommended: yes.*
13. **Sign-up.** Applications only; SealNorth verifies the firm registration and every PE against the
    board's public lookup, with evidence, before any firm user exists. No self-service activation.
    *Recommended: yes.*
14. **Who verifies.** You, as SealNorth's first staff member, until a second person is named, with each
    verification recorded under your name. *Recommended: yes.*
15. **A firm leaving.** It receives a full export; its sealed letters stay resolvable on the
    verification page for a stated period (seven years is the figure to rule, not a figure I read
    anywhere); nothing kept forever is deleted without your ruling. *Recommended: yes, with the period
    yours.*
16. **Order of work.** Phase 1 starts only after window 1's franchise migrations are on main, and runs
    alone. *Recommended: yes.*

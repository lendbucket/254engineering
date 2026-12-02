/**
 * EVERY CALLER OF supabaseAdmin(), AND WHICH PATH IT TAKES WHEN A SECOND FIRM
 * EXISTS. SealNorth phase 1 prep.
 *
 * Robert's answer to window 2's question 2, 2026-11-30 00:23 Central (issue #1,
 * 7270610305): a declared inventory of the supabaseAdmin() callers, each marked
 * firm path or platform path with its reason, and a check that fails on an
 * unmarked caller. Declaration and check only: nothing under src changes.
 *
 * Today every caller holds the service role, which bypasses row level
 * security, so a query that forgets a firm filter reads every firm. Phase 1
 * gives the application a second client, supabaseForFirm, that signs as the
 * eng_firm role with the firm in its claims, so the database refuses another
 * firm's rows whatever the query says. This file decides, per file, which
 * client the build moves it to.
 *
 * THE RULE THE MARKS FOLLOW. A file is on the FIRM path unless its work cannot
 * be done inside one firm. The platform path is held to seven reasons, the
 * `category` of each platform entry:
 *
 *   definition  the client itself, src/lib/supabase.ts
 *   sign-in     a credential is presented before any firm is known, so the read
 *               that resolves the person, and through the person the firm,
 *               cannot be a firm's read (Robert's answer 5: one sign-in is one
 *               person in one firm)
 *   dispatcher  claims queued jobs across firms; each handler then runs in its
 *               job's firm, which is why eng_jobs carries one
 *   retention   the retention job, on the tables section 6c rules it may prune
 *   telemetry   machine telemetry: platform tables and null-firm rows
 *   health      a reachability probe that reads no row
 *   roles       the role vocabulary, one for the platform (scope question 9)
 *
 * A platform entry lists in `crosses` every firm table its file names, and the
 * check compares that list with the file: a firm table added to a platform file
 * is red until somebody declares it here on purpose. The `definition` and
 * `retention` categories may cross no firm table at all.
 *
 * `otherPath` names the functions in a file that take the other path, where one
 * file holds both. The check asserts each named function exists. It cannot
 * say which tables each function names, so `crosses` stays a whole-file list.
 *
 * A SHARED DOOR. A key or a link token is looked up by its hash before its
 * firm is known, so the lookup is a sign-in read even inside a firm file
 * (verifyApiKey, letterForLink). A webhook is different: each firm will hold
 * its own Stripe account and its own reply address, so which secret verified
 * the event, or which address the reply reached, names the firm before any
 * table is read. Robert's answer 3 of 2026-11-30 (issue #1, 7279814076).
 *
 * `via` names a function a firm file hands its client to, where the file
 * itself names no table; the check asserts the hand-off is in the file.
 *
 * `perFirmSweep` marks a firm path file that a cron route imports: the sweep is
 * run once per firm on that firm's client rather than once across every firm,
 * on Robert's answer 1 of 2026-11-30 (issue #1, 7279814076). The check derives the cron imports from src/app/api/cron and fails both ways.
 */

export const PATHS = ["firm", "platform"];

export const CATEGORIES = {
  definition: "the client itself",
  "sign-in": "a credential is presented before any firm is known",
  dispatcher: "claims queued jobs across firms; each handler runs in its job's firm",
  retention: "the retention job, on the tables it is ruled to prune",
  telemetry: "machine telemetry: platform tables and null-firm rows only",
  health: "a reachability probe that reads no row",
  roles: "the role vocabulary, one for the platform (scope question 9)",
};

/** Categories whose files may name no firm table. */
export const NO_FIRM_TABLE = ["definition", "retention"];

const firm = (why, extra = {}) => ({ path: "firm", why, ...extra });
const platform = (category, why, crosses = [], extra = {}) => ({ path: "platform", category, why, crosses, ...extra });
const sweep = (why, extra = {}) => firm(`${why}; a scheduled sweep, run once per firm`, { perFirmSweep: true, ...extra });

export const CALLERS = {
  // ------------------------------------------------------------ the platform path
  "src/lib/supabase.ts": platform("definition", "defines supabaseAdmin(); supabaseForFirm is drafted beside it"),
  "src/lib/ops-auth.ts": platform(
    "sign-in",
    "staff sign-in, set-password tokens and the session epoch: the profile is found by email or token before its firm is known",
    ["eng_profiles"],
    { otherPath: ["createAccount", "engineerHoldingLicence"] },
  ),
  "src/app/api/portal/session/route.ts": platform("sign-in", "the staff sign-in route; reads the profile and its epoch to mint the session that will carry the firm", ["eng_profiles"]),
  "src/app/api/portal/mfa/route.ts": platform("sign-in", "the second factor, asked before the session is whole", ["eng_profiles"]),
  "src/lib/ops-mfa.ts": platform("sign-in", "enrolments and recovery codes, platform tables (no firm admin reads a secret)"),
  "src/lib/ops-rate-limit.ts": platform("sign-in", "the sign-in limiter, keyed before a firm is known"),
  "src/lib/device-token.ts": platform("sign-in", "a kept sign-in on a phone, resolved to its profile before the firm is known", ["eng_profiles"]),
  "src/lib/customer-auth.ts": platform(
    "sign-in",
    "customer tokens, passwords and the customer principal: the token or email is presented before the customer's firm is known",
    ["eng_customer_auth_tokens", "eng_customer_users", "eng_customer_accounts"],
  ),
  "src/lib/partner-auth.ts": platform(
    "sign-in",
    "partner tokens, passwords and the partner principal, presented before the partner's firm is known",
    ["eng_partner_tokens", "eng_partner_users", "eng_partners"],
  ),
  "src/lib/ops-jobs.ts": platform("dispatcher", "claims and queues jobs; eng_jobs carries the firm each handler runs in"),
  "src/lib/ops-retention.ts": platform("retention", "the retention job and its own record"),
  "src/lib/ops-observability.ts": platform(
    "telemetry",
    "fault capture, cron runs and dependency states; its dependency probe counts eng_profiles with a head read and fetches no row",
    ["eng_profiles"],
    { otherPath: ["recentErrors"] },
  ),
  "src/lib/queue-watch.ts": platform("telemetry", "watches the shared job queue's depth"),
  "src/lib/retention-watch.ts": platform("telemetry", "watches whether retention can still run"),
  "src/app/api/portal/health/route.ts": platform("health", "the portal health probe: a head read of eng_profiles, no row returned", ["eng_profiles"]),

  // ------------------------------------------------------------ the firm path: sweeps
  "src/lib/unpaid-reminder.ts": sweep("reminds the firm's customers of unpaid orders"),
  "src/lib/unpaid-followup.ts": sweep("follows up the firm's unpaid orders"),
  "src/lib/scope-revalidate.ts": sweep("re-checks the firm's scope addenda against its seal acts"),
  "src/lib/price-emails.ts": sweep("sends the firm's price emails for its orders and leads"),
  "src/lib/payments-watch.ts": sweep("watches the firm's payments written and not released"),
  "src/lib/overdue-watch.ts": sweep("watches the firm's overdue files"),
  "src/lib/ops-metrics.ts": sweep("rolls up the firm's daily metrics; the platform's own figures (cron runs, error types) are read beside it"),
  "src/lib/offer-lapse.ts": sweep("lapses the firm's unanswered technician offers"),
  "src/lib/ad-conversions.ts": sweep("reports the firm's ad conversions from its orders and leads"),

  // ------------------------------------------------------------ the firm path: customer and partner doors
  "src/app/account/orders/page.tsx": firm("a signed-in customer's own orders"),
  "src/app/account/orders/[reference]/page.tsx": firm("a signed-in customer's one order"),
  "src/app/api/account/statements/route.ts": firm("a signed-in customer account's statements"),
  "src/app/api/v1/orders/route.ts": firm("the account API: a key names one account, which names its firm"),
  "src/app/letter/[id]/route.ts": firm("a copy contact's sealed letter, reached by a link token bound to one order"),
  "src/lib/account-api-keys.ts": firm("an account's API keys and its request log; a presented key is looked up before its firm is known", { otherPath: ["verifyApiKey"] }),
  "src/lib/account-scope.ts": firm("which orders a customer account may see"),
  "src/lib/letter-links.ts": firm("the copy contact's letter links; a presented link token is looked up before its firm is known", { otherPath: ["letterForLink"] }),
  "src/lib/order-uploads.ts": firm("a customer's uploads to their order, in the firm's storage"),
  "src/lib/status-uploads.ts": firm("uploads through the order status page, written to the order's file inputs"),
  "src/lib/no-access.ts": firm("a no-access visit recorded against the firm's order"),
  "src/lib/review-request.ts": firm("asks the firm's customer for a review after a determination"),
  "src/lib/ops-partner-portal.ts": firm("the partner portal's earnings, statements and agreements"),
  "src/lib/partner-billing.ts": firm("a partner's billing and its events"),
  "src/lib/partner-branding.ts": firm("a partner's branding and logo"),

  // ------------------------------------------------------------ the firm path: public doors
  "src/lib/intake.ts": firm("the site's forms: leads, inquiries, applications, arriving at the firm's own site"),
  "src/lib/sister-intake.ts": firm("leads posted by the sister brands, which are the same firm's assumed names"),
  "src/lib/sister-order-door.ts": firm("orders requested by the sister brands' sites, the same firm"),
  "src/app/api/inbound/resend/route.ts": firm("a reply to a sales email, matched to the firm's prospect; the reply address it reached names the firm"),
  "src/lib/payment-events.ts": firm("payment events applied to the firm's orders; the firm's own webhook secret, which verified the event, names the firm"),
  "src/lib/marketing-suppression.ts": firm("the firm's marketing suppression list"),

  // ------------------------------------------------------------ the firm path: queued work
  "src/lib/job-handlers.ts": firm("the job handlers, each run in its job's firm; a null-firm job is the platform's and keeps the platform client"),
  "src/lib/ops-audit.ts": firm("the audit writer: a firm action writes the firm's row; an event with no firm (sign-in, platform) writes a null-firm row through the platform client"),
  "src/lib/ops-notify.ts": firm("a person's notifications and preferences within their firm"),
  "src/lib/ops-push.ts": firm("offer alerts to the firm's technicians; the push subscriptions themselves are a platform table read beside it"),
  "src/lib/system-work.ts": firm("tasks the platform raises for the firm"),
  "src/lib/alert-addresses.ts": firm("who receives a firm's alerts; a platform alert reads SealNorth's own list (null firm) through the platform client"),
  "src/lib/alert-recipients.ts": firm("the firm's alert recipient list"),

  // ------------------------------------------------------------ the firm path: staff screens and their libraries
  "src/app/api/portal/accounts/route.ts": firm("staff: the firm's customer accounts"),
  "src/app/api/portal/comms/route.ts": firm("staff: message attachments in the firm's storage"),
  "src/app/api/portal/desk/route.ts": firm("staff: the desk's orders, files and assignments"),
  "src/app/api/portal/field/route.ts": firm("staff: field uploads in the firm's storage"),
  "src/app/api/portal/lead-attachment/route.ts": firm("staff: a lead's attachment"),
  "src/app/api/portal/people/route.ts": firm("staff: the firm's people; the role names are the platform vocabulary, read beside it"),
  "src/app/portal/(app)/accounts/[id]/pricing/page.tsx": firm("staff: an account's pricing"),
  "src/app/portal/(app)/certification/page.tsx": firm("staff: the firm's certifications against its protocols"),
  "src/app/portal/(app)/clients/page.tsx": firm("staff: the firm's clients and leads"),
  "src/app/portal/(app)/partners/[id]/page.tsx": firm("staff: one partner's submissions"),
  "src/app/portal/(app)/tasks/page.tsx": firm("staff: the firm's tasks and their owners"),
  "src/lib/academy-record.ts": firm("the firm's academy attempts and approvals"),
  "src/lib/account-creation.ts": firm("creates a customer account and its user in the firm"),
  "src/lib/admin-data.ts": firm("the firm's applications"),
  "src/lib/admin-onboarding.ts": firm("the firm's onboardings"),
  "src/lib/audit-trail-list.ts": firm("the firm's audit trail screen; null-firm rows are not the firm's to read"),
  "src/lib/certification-record.ts": firm("the firm's training and certification record"),
  "src/lib/crm-accounts.ts": firm("CRM: the firm's prospects as accounts"),
  "src/lib/crm-attribution.ts": firm("CRM: the firm's attributions"),
  "src/lib/crm-email.ts": firm("CRM: the firm's sales email sends and replies"),
  "src/lib/crm-imports.ts": firm("CRM: the firm's prospect imports"),
  "src/lib/crm-pipeline.ts": firm("CRM: the firm's pipeline; role grants are the platform vocabulary, read beside it"),
  "src/lib/crm-prospects.ts": firm("CRM: the firm's prospects"),
  "src/lib/crm-queue.ts": firm("CRM: the firm's call queue"),
  "src/lib/crm-reports.ts": firm("CRM: the firm's sales reports"),
  "src/lib/crm-territories.ts": firm("CRM: the firm's territories and reps; role grants are read beside it"),
  "src/lib/deletion-requests.ts": firm("deletion requests the firm received"),
  "src/lib/dispatch-hold.ts": firm("holds on the firm's dispatch"),
  "src/lib/figure-surfaces.ts": firm("the firm's figure surfaces; its one call hands the client to the franchise territory reader", { via: ["territoryFactsForMany"] }),
  "src/lib/file-contacts.ts": firm("a file's contacts"),
  "src/lib/file-related.ts": firm("what is related to a file"),
  "src/lib/franchise-statement.ts": firm("a franchisee's statement (window 1's tables, deferred in phase 1)"),
  "src/lib/franchisee-onboarding.ts": firm("a franchisee's onboarding (window 1's tables, deferred)"),
  "src/lib/franchisees.ts": firm("the firm's franchisees (window 1's tables, deferred)"),
  "src/lib/franchisor-report.ts": firm("the franchisor's report (window 1's tables, deferred)"),
  "src/lib/own-franchise.ts": firm("a signed-in franchisee's own franchise (window 1's tables, deferred)"),
  "src/lib/letter-delivery.ts": firm("delivers the firm's sealed letters"),
  "src/lib/letter-facts.ts": firm("a letter's facts from the file"),
  "src/lib/letter-seal.ts": firm("seals the firm's letter from the engineer's own session"),
  "src/lib/letter-template-sign.ts": firm("the engineer signs a letter template"),
  "src/lib/line-addendum.ts": firm("a line's signed scope addendum"),
  "src/lib/line-gate.ts": firm("whether the firm's line is sellable"),
  "src/lib/onboarding-decisions.ts": firm("decisions on the firm's onboardings"),
  "src/lib/onboarding-scope.ts": firm("whose onboarding a person may see"),
  "src/lib/onboarding-uploads.ts": firm("onboarding documents in the firm's storage"),
  "src/lib/onboarding.ts": firm("the firm's onboardings and their items"),
  "src/lib/ops-account.ts": firm("an account and its properties"),
  "src/lib/ops-accounts-admin.ts": firm("the firm's accounts screen"),
  "src/lib/ops-announce.ts": firm("announcements to the firm's people"),
  "src/lib/ops-bill-list.ts": firm("the firm's bill list"),
  "src/lib/ops-bulk.ts": firm("bulk orders and credit holds"),
  "src/lib/ops-contact-log.ts": firm("the firm's call log"),
  "src/lib/ops-credential-submissions.ts": firm("the firm's people's credentials"),
  "src/lib/ops-crm.ts": firm("the firm's clients, files and intake"),
  "src/lib/ops-customer.ts": firm("one customer's orders and payments"),
  "src/lib/ops-dashboard.ts": firm("the firm's dashboards"),
  "src/lib/ops-docs.ts": firm("the firm's documents"),
  "src/lib/ops-engineer.ts": firm("the engineer's review of the firm's files"),
  "src/lib/ops-field.ts": firm("field work, protocols and visits"),
  "src/lib/ops-file-details.ts": firm("a file's details and inputs"),
  "src/lib/ops-file-inputs.ts": firm("a file's and an order's inputs"),
  "src/lib/ops-inbox.ts": firm("the firm's inbox"),
  "src/lib/ops-inquiries.ts": firm("the firm's design inquiries and quotes"),
  "src/lib/ops-insurance.ts": firm("the firm's insurance policies and alerts"),
  "src/lib/ops-intake.ts": firm("the firm's order intake"),
  "src/lib/ops-job-billing.ts": firm("billing the firm's jobs"),
  "src/lib/ops-job-intake.ts": firm("telephone job intake"),
  "src/lib/ops-onboarding.ts": firm("the firm's applications to onboarding"),
  "src/lib/ops-order-lookup.ts": firm("finds one of the firm's orders"),
  "src/lib/ops-partner-assets.ts": firm("the firm's partner asset library"),
  "src/lib/ops-partner-comp.ts": firm("the firm's partner compensation"),
  "src/lib/ops-partners-admin.ts": firm("the firm's partners screen"),
  "src/lib/ops-partners.ts": firm("partner references and touches on the firm's orders"),
  "src/lib/ops-payments.ts": firm("the firm's payments and refunds"),
  "src/lib/ops-prospects.ts": firm("the firm's prospects"),
  "src/lib/ops-proving-charge.ts": firm("the proving charge on the firm's Stripe account"),
  "src/lib/ops-quotes.ts": firm("the firm's quotes"),
  "src/lib/ops-reconcile.ts": firm("reconciles the firm's orders and payments"),
  "src/lib/ops-refund-requests.ts": firm("the firm's refund requests"),
  "src/lib/ops-reports.ts": firm("the firm's reports"),
  "src/lib/ops-roles.ts": firm(
    "the firm's people and their roles; editing the vocabulary itself is SealNorth's alone (Robert's answer 5 of 2026-11-30)",
    { otherPath: ["setGrants", "createRole", "deleteRole"] },
  ),
  "src/lib/ops-roofer-applications.ts": firm("roofer applications to the firm"),
  "src/lib/ops-search.ts": firm("the firm's global search"),
  "src/lib/ops-statements.ts": firm("the firm's statements"),
  "src/lib/ops-tasks.ts": firm("the firm's tasks"),
  "src/lib/ops-threads.ts": firm("the firm's message threads"),
  "src/lib/ops-windstorm-inquiries.ts": firm("the firm's windstorm inquiries"),
  "src/lib/order-for-file.ts": firm("a file's order"),
  "src/lib/order-travel.ts": firm("an order's travel"),
  "src/lib/own-document-seal.ts": firm("the engineer seals his own document"),
  "src/lib/people-roster.ts": firm("the firm's roster"),
  "src/lib/protocol-sign.ts": firm("the engineer signs the firm's protocol"),
  "src/lib/scope-addendum.ts": firm("the engineer signs a scope addendum"),
  "src/lib/seal-store.ts": firm("the engineer's seal image, in the firm's storage"),
  "src/lib/staff-desk.ts": firm("the staff desk's counts"),
  "src/lib/tech-coverage.ts": firm("the firm's technician coverage"),
  "src/lib/trade-pricing.ts": firm("an account's trade prices"),
  "src/lib/uploads.ts": firm("uploads to the firm's storage"),
};

/**
 * Pinned as literals (CLAUDE.md section 6c): the expectation is never read from
 * what it checks. A new caller moves the total and one path together.
 */
export const PINNED = {
  callers: 150,
  firm: 135,
  platform: 15,
  perFirmSweep: 9,
};

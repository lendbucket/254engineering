/**
 * The design tokens, and whether anything has escaped them.
 *
 *   npx tsx scripts/token-audit.mjs
 *
 * WHAT THIS IS FOR
 * ----------------
 * A design system stops being a system the first time somebody types a hex code
 * into a component. It does not fail loudly; it fails by accumulating, and six
 * months later there are four navies and nobody can say which is right.
 *
 * So there are three checks, and the first one is the one that matters most:
 *
 *   1. The token file agrees with the standards DOCUMENT, value for value. The
 *      document is parsed, not trusted. If somebody edits one and not the other,
 *      the build fails naming the token, which is the only way two files that
 *      must agree actually stay agreeing.
 *
 *   2. No portal component contains a raw colour, a raw radius, or a raw font
 *      size. The tokens are the only way to get one.
 *
 *   3. The nine colours that exist under two names, once in the site's Tailwind
 *      theme and once under the standards name, hold the same value. That
 *      duplication is deliberate and explained in src/styles/portal.css; this is
 *      what stops it becoming a drift.
 *
 * Pure. No server, no database, no network, so it runs in phase zero.
 */

import { readdirSync, statSync, existsSync, readFileSync } from "node:fs";
import { readSource } from "./lib/read-source.mjs";
import { measurableSurfaces, sourceDirsOf } from "./lib/surfaces.mjs";
import { join } from "node:path";

const out = [];
const rec = (name, ok, note = "") => out.push({ name, ok, note });

const STANDARDS = "docs/PORTAL_DESIGN_STANDARDS.md";
const TOKENS = "src/styles/portal.css";

// =========================================================================
// 1. THE TOKEN FILE AGREES WITH THE STANDARDS DOCUMENT
// =========================================================================

rec("the standards document is in the repository", existsSync(STANDARDS));
rec("and the token file exists", existsSync(TOKENS));

/**
 * Read with the line endings normalised, and that is not a detail.
 *
 * This audit passed on the branch and failed the moment the branch merged,
 * because git re-checked the standards document out with CRLF and the fence
 * pattern below wanted a bare newline straight after the css fence. Nothing
 * about the document had changed.
 *
 * The same audit would have failed for anyone cloning this repository fresh on
 * Windows, which is a portability defect rather than a formatting one: a check
 * that depends on how git happened to write a file is a check that reports on
 * the checkout instead of on the content.
 */
const readNormalised = (path) => readSource(path).split("\r\n").join("\n");

const standardsText = readNormalised(STANDARDS);
const tokenText = readNormalised(TOKENS);

/**
 * The document's own CSS block, parsed.
 *
 * Deliberately reading the fenced ```css block rather than a list somebody
 * transcribed. The point of this check is that the DOCUMENT is the authority,
 * so the document is what gets read.
 */
const cssBlock = standardsText.match(/```css\n([\s\S]*?)```/);
rec("the standards document carries a css token block", Boolean(cssBlock));

const documented = new Map();
if (cssBlock) {
  for (const line of cssBlock[1].split("\n")) {
    const m = line.match(/^\s*(--[a-z0-9-]+)\s*:\s*(#[0-9A-Fa-f]{3,8})\s*;/);
    if (m) documented.set(m[1], m[2].toLowerCase());
  }
}
/*
 * The exact set, not a count.
 *
 * A count passes when somebody deletes one token and adds another, which is
 * precisely the change worth catching. These twenty five names ARE the palette.
 *
 * --select left on 2026-10-08, operator ruling of the overnight: a selected
 * row is marked by a navy left bar only, and V10's grey selected-row fill was
 * removed from DESIGN_V10.md. Nothing painted with it.
 *
 * --faint, --select and --link joined on 2026-10-08, when the operator ruled
 * that every colour take Design V10's exact value: V10 names all three and the
 * portal had none of them.
 *
 * The three --on-navy values were added 2026-09-05 and were not a new decision
 * either: DESIGN_SPEC.md section 2 has defined the on navy scale with measured
 * ratios since v5, and globals.css has carried it for the public site all
 * along. The PORTAL file simply never had it, so every surface rendering on
 * navy improvised, and contrast-audit found 33 violations from two colour pairs
 * the first day it was pointed at the portal.
 *
 * --gold-wash was the twentieth, added 2026-09-05. It was not a new decision:
 * DESIGN_SPEC.md section 2 already names accent-tint #FDF6E7 and records
 * --gold-deep on it at 4.90:1. Four screens were already writing
 * background: var(--gold-wash) against a token nothing declared, so the fill
 * silently fell back to transparent and read as almost right on a pale page.
 * Declaring it is what made this check fire, which is the check working.
 */
const EXPECTED_COLOUR_TOKENS = [
  "--navy", "--navy-hover", "--ink-navy",
  "--gold", "--gold-bright", "--gold-deep", "--gold-wash",
  "--on-navy", "--on-navy-muted", "--on-navy-dim",
  "--warn-bg", "--warn-border", "--warn-ink",
  "--ink", "--secondary", "--faint", "--muted",
  "--border", "--border-strong", "--row-rule", "--row-hover", "--link", "--canvas",
  "--green", "--red",
];

const missingFromDoc = EXPECTED_COLOUR_TOKENS.filter((t) => !documented.has(t));
const extraInDoc = [...documented.keys()].filter((t) => !EXPECTED_COLOUR_TOKENS.includes(t));
rec(
  "the document defines exactly the twenty five colours of the palette",
  missingFromDoc.length === 0 && extraInDoc.length === 0,
  [...missingFromDoc.map((t) => `missing ${t}`), ...extraInDoc.map((t) => `extra ${t}`)].join(", ") ||
    `${documented.size} tokens`,
);

const implemented = new Map();
// Digits allowed since 2026-10-08, with the site twin parser below: a colour
// token named --x-2 was invisible to "no colour token the document does not
// define", which is the check that keeps the palette from growing unruled.
for (const line of tokenText.split("\n")) {
  const m = line.match(/^\s*(--[a-z0-9-]+)\s*:\s*(#[0-9A-Fa-f]{3,8})\s*;/);
  if (m) implemented.set(m[1], m[2].toLowerCase());
}

for (const [name, value] of documented) {
  const mine = implemented.get(name);
  rec(
    `${name} is implemented`,
    mine !== undefined,
    mine === undefined ? "the document defines it and the token file does not" : "",
  );
  if (mine !== undefined) {
    rec(`${name} matches the document`, mine === value, mine === value ? value : `${mine} vs ${value}`);
  }
}

/*
 * The reverse direction. A token in the file that the document does not define
 * is not automatically wrong, because the file adds green-bg, green-border and
 * the whole type and shape scale, which the document states in prose rather
 * than in the css block. What IS wrong is a COLOUR the document does not know
 * about, because that is a palette expanding without a decision.
 */
const undocumentedColours = [...implemented.keys()].filter(
  (k) => !documented.has(k) && !["--green-bg", "--green-border"].includes(k),
);
rec(
  "no colour token exists that the document does not define",
  undocumentedColours.length === 0,
  undocumentedColours.join(", ") ||
    "green-bg and green-border are the two exceptions, stated in the document's prose",
);

// =========================================================================
// 2. NOTHING ESCAPED THE TOKENS
// =========================================================================

/** Every portal component, which is what this system governs. */
function walk(dir, acc = []) {
  if (!existsSync(dir)) return acc;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (/\.(tsx|css)$/.test(entry)) acc.push(full.split("\\").join("/"));
  }
  return acc;
}

/*
 * The customer surfaces are governed too.
 *
 * The account screens are Phase 8 Section 1 and postdate the design entirely;
 * the order flow and the tracking page predate it. All three are surfaces of
 * the same product a customer meets, and leaving them on the old styling would
 * mean the design stops at the staff door, which is not where a brand stops.
 */
/**
 * DERIVED FROM THE SURFACE INVENTORY, AS OF 2026-09-07.
 *
 * This was five hand written directories, and it omitted the partner portal
 * entirely: src/app/partner and src/components/partner were held to no part of
 * the design system, so a partner screen could use any colour, any type size
 * and any spacing value and this audit would have reported the design intact.
 * Nobody decided that. The list was written before the partner portal existed
 * and nothing asked it to grow.
 *
 * scripts/lib/surfaces.mjs is what knows the surfaces now. The site is excluded
 * because the public pages are the brand's own visual system rather than the
 * portal design system, which is the distinction this audit was built around.
 */
const PORTAL_DIRS = sourceDirsOf(measurableSurfaces());
const allPortalFiles = PORTAL_DIRS.flatMap((d) => walk(d)).filter((f) => f !== TOKENS);

/**
 * The files that have been ported to the design system, and are therefore held
 * to it.
 *
 * WHY THIS LIST EXISTS INSTEAD OF CHECKING EVERYTHING
 * ---------------------------------------------------
 * The portal shipped across eight phases before this design existed. Holding
 * every file to the system on day one would mean an audit that is red until the
 * last screen is ported, and an audit that is expected to be red is an audit
 * nobody reads. It would also make the suite red for the whole workstream,
 * which is worse than useless.
 *
 * So the list starts empty and grows as screens are ported. What makes it
 * honest rather than a way to hide work:
 *
 *   The token agreement checks above run against the DOCUMENT and are not
 *   scoped by this list. They are true from the first commit.
 *
 *   The list may only grow. UNPORTED below is derived, so a file cannot be
 *   quietly removed from the list to make a check pass; removing it puts it
 *   back in the unported count, which is reported on every run.
 *
 *   The report prints the remaining count, so progress is visible and so is
 *   stalling.
 */
/*
 * The two staff levels' screens and the components they share, 2026-10-20.
 * One list, read by both PORTED and STAFF_V10, because the screens were built
 * to both on the same day and two copies of the list would be two copies that
 * drift. A function rather than a constant so it can sit above both.
 */
function STAFF_LEVEL_SCREENS() {
  return [
    /* The sales list's imports, Robert's CRM R2 of 2026-11-02, built to the staff standard from the start. */
    "src/app/portal/(app)/crm/imports/page.tsx",
    "src/app/portal/(app)/crm/imports/ImportsClient.tsx",
    /* The call queue, Robert's CRM R3 of 2026-11-02, built to the staff standard from the start. */
    "src/app/portal/(app)/crm/queue/page.tsx",
    "src/app/portal/(app)/crm/queue/QueueClient.tsx",
    /* The sequence emails and replies, Robert's CRM R7 of 2026-11-02, built to the staff standard from the start. */
    "src/app/portal/(app)/crm/emails/page.tsx",
    "src/app/portal/(app)/crm/emails/EmailsClient.tsx",
    /* The stage board, the list and the company page, Robert's CRM R4 of 2026-11-02, built to the staff standard from the start. */
    "src/app/portal/(app)/crm/page.tsx",
    "src/app/portal/(app)/crm/list/page.tsx",
    "src/app/portal/(app)/crm/[id]/page.tsx",
    "src/app/portal/(app)/crm/PipelineClient.tsx",
    "src/app/portal/(app)/crm/pipeline-shared.tsx",
    /* The sales territories, Robert's CRM R5 of 2026-11-02, built to the staff standard from the start. */
    "src/app/portal/(app)/crm/territories/page.tsx",
    "src/app/portal/(app)/crm/territories/TerritoriesClient.tsx",
    /* The account manager view, Robert's CRM R6 of 2026-11-02, built to the staff standard from the start. */
    "src/app/portal/(app)/crm/accounts/page.tsx",
    /* The manager's sales reports, Robert's CRM R8 of 2026-11-02, built to the staff standard from the start. */
    "src/app/portal/(app)/crm/reports/page.tsx",
    "src/app/portal/(app)/prospects/page.tsx",
    "src/app/portal/(app)/prospects/ProspectsClient.tsx",
    "src/app/portal/(app)/prospects/[id]/page.tsx",
    "src/app/portal/(app)/prospects/[id]/ProspectClient.tsx",
    "src/app/portal/(app)/inbox/page.tsx",
    "src/app/portal/(app)/refunds/page.tsx",
    "src/app/portal/(app)/refunds/RefundClient.tsx",
    "src/app/portal/(app)/order-lookup/page.tsx",
    "src/app/portal/(app)/order-lookup/[id]/page.tsx",
    "src/app/portal/(app)/credentials/page.tsx",
    /* The insurance register, Robert's addendum of 2026-10-25, built to the staff standard from the start. */
    "src/app/portal/(app)/insurance/page.tsx",
    "src/app/portal/(app)/insurance/InsuranceClient.tsx",
    /* The training academy, Robert's ruling P3 of 2026-11-01, built to the staff standard from the start. */
    "src/app/portal/(app)/training/page.tsx",
    "src/app/portal/(app)/training/ApproveCourseButton.tsx",
    /* Quote requests, addendum item 3 of 2026-10-25, built to the staff standard from the start. */
    "src/app/portal/(app)/quotes/page.tsx",
    "src/app/portal/(app)/quotes/QuotesClient.tsx",
    /* Payment links and invoices, W2 of 2026-10-27, built to the staff standard from the start. */
    "src/app/portal/(app)/payment-links/page.tsx",
    "src/app/portal/(app)/payment-links/PaymentLinksClient.tsx",
    /* The written procedures for each role, W4 of 2026-10-26, built to the staff standard from the start. */
    "src/app/portal/(app)/procedures/page.tsx",
    "src/app/portal/(app)/settings/page.tsx",
    "src/app/portal/(app)/clients/[id]/page.tsx",
    "src/app/portal/(app)/files/DeskFileClient.tsx",
    "src/components/portal/CallList.tsx",
    "src/components/portal/ContactLog.tsx",
    "src/components/portal/ContactLogForm.tsx",
    "src/components/portal/ListControls.tsx",
    "src/components/portal/staff-kit.tsx",
    "src/components/portal/LiveCounts.tsx",
  ];
}

const PORTED = [
  // Brought in 2026-09-07 with the surface inventory. The partner surface had
  // never been held to the design system at all, and seven portal screens built
  // since the list was last touched had quietly fallen outside it.
  // Brought in 2026-09-09 with Phase 12 Sections 2 and 3. New screens join the
  // list on the day they are built: a screen written today has no excuse for
  // being outside the design system, and the list may only grow.
  "src/app/portal/(app)/reports/page.tsx",
  /* The record search, 2026-10-10, on the day it was built. */
  "src/app/portal/(app)/search/page.tsx",
  /* The two staff levels' screens, 2026-10-20, on the day they were built. */
  ...STAFF_LEVEL_SCREENS(),
  "src/app/portal/(app)/suppressions/page.tsx",
  "src/app/portal/(app)/suppressions/SuppressionsClient.tsx",
  "src/app/portal/(app)/applications/page.tsx",
  "src/app/portal/(app)/partners/disputes/LookupForm.tsx",
  "src/app/portal/(app)/partners/disputes/page.tsx",
  "src/app/portal/(app)/partners/NewPartner.tsx",
  "src/app/portal/(app)/partners/page.tsx",
  "src/app/portal/(app)/partners/[id]/page.tsx",
  "src/app/portal/(app)/partners/[id]/PartnerActions.tsx",
  "src/components/portal/design/Composer.tsx",
  "src/components/portal/design/Sheet.tsx",
  "src/components/portal/ScrollMemory.tsx",
  "src/app/partner/(app)/agreement/AcceptForm.tsx",
  "src/app/partner/(app)/agreement/page.tsx",
  "src/app/partner/(app)/layout.tsx",
  "src/app/partner/(app)/materials/CopyBlock.tsx",
  "src/app/partner/(app)/materials/page.tsx",
  "src/app/partner/(app)/materials/SubmitForm.tsx",
  "src/app/partner/(app)/page.tsx",
  "src/app/partner/(app)/LogoUpload.tsx",
  "src/app/partner/(app)/referrals/page.tsx",
  "src/app/partner/(app)/statements/page.tsx",
  "src/app/partner/(app)/statements/[reference]/page.tsx",
  "src/app/partner/(public)/login/page.tsx",
  "src/app/partner/(public)/login/PartnerLoginForm.tsx",
  "src/app/partner/(public)/set-password/page.tsx",
  "src/app/partner/(public)/set-password/PartnerSetPasswordForm.tsx",
  "src/app/partner/layout.tsx",
  "src/components/partner/PartnerChrome.tsx",
  // Every portal and customer surface. The list existed so the audit could be
  // real while the port was partial; it now names everything.
  "src/app/(order)/order/[reference]/page.tsx",
  /* The upload for a requested document on the status page, addendum item 4. */
  "src/app/(order)/order/[reference]/RequestedDocumentUpload.tsx",
  /* The customer's quote, addendum item 3 of 2026-10-25, on the day it was built. */
  "src/app/(order)/order/quote/[reference]/page.tsx",
  "src/app/(order)/order/quote/[reference]/AcceptQuote.tsx",
  "src/app/(order)/order/start/[slug]/page.tsx",
  "src/app/(order)/order/referred/[code]/page.tsx",
  "src/app/account/SignOutButton.tsx",
  /* Auth M2's "Sign out everywhere" on the account screen, 2026-11-02, on the day it was built. */
  "src/app/account/SignOutEverywhereButton.tsx",
  "src/app/account/layout.tsx",
  /*
   * The forgot password pair, 2026-09-29, added the same day the screen was
   * built. The customer V10 declaration named them and this list did not, and
   * the check caught it for the SECOND time in one session, on files that were
   * hours old. That is the useful shape: a new screen is exactly the thing most
   * likely to be missing from an inventory, because nobody has had a reason to
   * think about it yet.
   */
  "src/app/account/forgot-password/ForgotPasswordForm.tsx",
  "src/app/account/forgot-password/page.tsx",
  "src/app/account/login/AccountLoginForm.tsx",
  "src/app/account/login/page.tsx",
  "src/app/account/order/BulkOrderClient.tsx",
  "src/app/account/order/page.tsx",
  "src/app/account/orders/[reference]/page.tsx",
  /*
   * The orders list, built 2026-10-02. It was added to CUSTOMER_V10 and not to
   * this list, so the audit DECLARED it a customer V10 screen and then never
   * read it: neither the type scale nor the no-colour rule touched a file both
   * were supposed to govern. "Every file declared as customer V10 is one this
   * audit reads" is the check that caught it, which is the whole reason that
   * check exists.
   */
  "src/app/account/orders/page.tsx",
  "src/app/account/page.tsx",
  /* The roofing partner's "Finish your profile" on the account home (Robert's rework of 2026-11-06), on both lists. */
  "src/app/account/PartnerProfile.tsx",
  /*
   * The sign up pair joined on 2026-09-29, when stage 1 restyled them. They had
   * never been on this list, so nothing had ever held them to a scale, and the
   * customer V10 declaration named them while this one did not. The new check
   * "every file declared as customer V10 is one this audit reads" went red and
   * named both, which is that check earning its keep on its first run.
   */
  "src/app/account/sign-up/SignUpForm.tsx",
  "src/app/account/sign-up/page.tsx",
  "src/app/account/set-password/SetPasswordForm.tsx",
  "src/app/account/set-password/page.tsx",
  "src/app/account/settings/SettingsClient.tsx",
  "src/app/account/settings/page.tsx",
  "src/app/account/statements/PayStatementButton.tsx",
  "src/app/account/statements/page.tsx",
  "src/app/portal/(app)/accounts/AccountsClient.tsx",
  "src/app/portal/(app)/accounts/page.tsx",
  "src/app/portal/(app)/audit/page.tsx",
  "src/app/portal/(app)/billing/page.tsx",
  "src/app/portal/(app)/certification/CertificationClient.tsx",
  "src/app/portal/(app)/certification/page.tsx",
  "src/app/portal/(app)/certification/SubmitCredentialForm.tsx",
  "src/app/portal/(app)/techs/VerificationQueue.tsx",
  "src/app/portal/(app)/charge-log/ChargeLogClient.tsx",
  "src/app/portal/(app)/charge-log/page.tsx",
  "src/app/portal/(app)/clients/ClientsClient.tsx",
  "src/app/portal/(app)/clients/page.tsx",
  "src/app/portal/(app)/documents/binder/[fileId]/page.tsx",
  "src/app/portal/(app)/documents/page.tsx",
  "src/app/portal/(app)/files/DispatchPanel.tsx",
  "src/app/portal/(app)/files/FileClient.tsx",
  /*
   * FileSelection, added 2026-10-03. Its three siblings were on this list and it
   * was not, so the audit had never read it: the same omission as the customer
   * orders list, found the same way, by a file being declared V10 and the
   * "declared but not read" check naming it. Two instances in two days of a new
   * component joining every list except the one that decides whether anything
   * looks at it.
   */
  "src/app/portal/(app)/files/FileSelection.tsx",
  "src/app/portal/(app)/files/page.tsx",
  /* The Killeen call of 2026-11-14: the resend on the file and the coverage note on New job. */
  "src/app/portal/(app)/files/ResendPaymentLink.tsx",
  /* Recording a payment made outside the platform (0138). */
  "src/app/portal/(app)/files/RecordOutsidePayment.tsx",
  /* The trip fee (0134): the office's button on the file and the technician's on the job. */
  "src/app/portal/(app)/files/SendTripFee.tsx",
  "src/app/portal/(app)/files/SetTravel.tsx",
  "src/app/portal/(app)/files/RequestTravel.tsx",
  "src/app/portal/(app)/jobs/[id]/NoAccess.tsx",
  // Phase 10 Section 1, the telephone call path.
  "src/app/portal/(app)/roles/page.tsx",
  "src/app/portal/(app)/roles/RolesClient.tsx",
  "src/app/portal/(app)/intake/page.tsx",
  "src/app/portal/(app)/intake/IntakeClient.tsx",
  "src/app/portal/(app)/intake/CoverageNote.tsx",
  "src/app/portal/(app)/intake/script/page.tsx",
  "src/app/portal/(app)/intake/script/PrintButton.tsx",
  "src/app/portal/(app)/jobs/JobsClient.tsx",
  // Offer alerts on the technician's phone, Robert's T9 of 2026-11-07.
  "src/app/portal/(app)/jobs/OfferAlerts.tsx",
  "src/app/portal/(app)/jobs/[id]/CaptureClient.tsx",
  "src/app/portal/(app)/jobs/[id]/page.tsx",
  // The engineer's request and the technician's reply, Robert's T5 of 2026-11-07.
  "src/app/portal/(app)/jobs/[id]/RevisionAnswer.tsx",
  // The offline job screen, Robert's T2 of 2026-11-07.
  "src/app/portal/(app)/jobs/offline/page.tsx",
  "src/app/portal/(app)/jobs/offline/OfflineDay.tsx",
  // The visit clock on the job, Robert's T6 of 2026-11-07, and Apple Maps beside Directions (his answer 5).
  "src/app/portal/(app)/jobs/[id]/VisitClock.tsx",
  "src/app/portal/(app)/jobs/[id]/AppleMapsLink.tsx",
  "src/app/portal/(app)/jobs/page.tsx",
  "src/app/portal/(app)/layout.tsx",
  "src/app/portal/(app)/messages/MessagesClient.tsx",
  "src/app/portal/(app)/messages/page.tsx",
  "src/app/portal/(app)/not-found.tsx",
  "src/app/portal/(app)/onboarding/OnboardingClient.tsx",
  "src/app/portal/(app)/onboarding/page.tsx",
  "src/app/portal/(app)/orders/OrdersClient.tsx",
  "src/app/portal/(app)/orders/page.tsx",
  "src/app/portal/(app)/page.tsx",
  "src/app/portal/(app)/pay/page.tsx",
  "src/app/portal/(app)/people/PeopleClient.tsx",
  "src/app/portal/(app)/people/page.tsx",
  "src/app/portal/(app)/profile/PasswordForm.tsx",
  "src/app/portal/(app)/profile/PreferencesForm.tsx",
  /* Auth M2's "Sign out everywhere" on the profile screen, 2026-11-02, on the day it was built. */
  "src/app/portal/(app)/profile/SignOutEverywhere.tsx",
  "src/app/portal/(app)/profile/page.tsx",
  /* The engineer's seal and signature, 2026-10-07. Staff scale, like the
   * profile screen it hangs off. Missed on the first board, named by none of
   * the four audits that read PORTED because a file off this list is never
   * read: docs/new-surface-checklist.md row 8. */
  "src/app/portal/(app)/profile/seal/SealImageForm.tsx",
  "src/app/portal/(app)/profile/seal/page.tsx",
  "src/app/portal/(app)/protocols/ProtocolsClient.tsx",
  "src/app/portal/(app)/protocols/page.tsx",
  /* Added 2026-10-07 by the integration board: built that day and never read. Row 8. */
  "src/app/portal/(app)/protocols/SignProtocolPanel.tsx",
  "src/app/portal/(app)/review/LetterSealPanel.tsx",
  /* The engineer's own specification, 2026-10-26 (item C), held to the staff rules from its first commit. */
  "src/app/portal/(app)/review/OwnDocumentSealPanel.tsx",
  "src/app/portal/(app)/review/PrereviewPanel.tsx",
  "src/app/portal/(app)/pricebook/page.tsx",
  "src/app/portal/(app)/launch/page.tsx",
  /* WF-024 steps 3 and 4, Robert 2026-10-29: the proving charge and the launch announcement panels. */
  "src/app/portal/(app)/launch/LaunchActions.tsx",
  "src/app/portal/(app)/queue/QueueClient.tsx",
  "src/app/portal/(app)/queue/page.tsx",
  "src/app/portal/(app)/review/ReviewClient.tsx",
  "src/app/portal/(app)/review/page.tsx",
  "src/app/portal/(app)/status/StatusClient.tsx",
  "src/app/portal/(app)/status/page.tsx",
  "src/app/portal/(app)/tasks/TasksClient.tsx",
  "src/app/portal/(app)/tasks/page.tsx",
  "src/app/portal/(app)/techs/TechsClient.tsx",
  "src/app/portal/(app)/techs/page.tsx",
  "src/app/portal/(app)/techs/[id]/page.tsx",
  "src/app/portal/(app)/techs/[id]/RecordCredentialForm.tsx",
  "src/app/portal/(app)/techs/[id]/CoverageForm.tsx",
  "src/app/portal/(app)/techs/[id]/RecordTrainingForm.tsx",
  "src/app/portal/(app)/review/TrainingDecisionPanel.tsx",
  /* WF-017 step 6, Robert 2026-10-29: the engineer withdraws or restores a certification on review. */
  "src/app/portal/(app)/review/CertificationStandingPanel.tsx",
  "src/components/portal/CredentialTables.tsx",
  /*
   * /portal/waiting, added 2026-10-03, and it is the FOURTH screen in three days
   * found declared somewhere and absent from this list: the customer orders
   * list, FileSelection, and now this.
   *
   * It has form. CLAUDE.md records this exact route shipping on 2026-09-19 and
   * being reported as broken by four audits, because it is top level and
   * inherited no roleFor entry from a parent. The fix that day closed the
   * instance, and `surface-audit` gained a check that derives the answer from
   * the guard in the page. This is the same screen missing a different
   * declaration, which is the argument for asking what ELSE a new surface is
   * absent from rather than only fixing the list that went red.
   *
   * docs/new-surface-checklist.md gained a row for this pair today, because
   * PORTED and the V10 lists sound like one thing and are two: the first decides
   * what the audit READS and the second what it is held to.
   */
  "src/app/portal/(app)/waiting/page.tsx",
  "src/app/portal/(public)/login/LoginForm.tsx",
  /*
   * Read from 2026-10-08, when the engineer's screens went to V10: the two-step
   * setup and challenge, and the protocol document and RC-001's page. Five of
   * the eighteen files this audit had never read.
   */
  "src/app/portal/(public)/mfa/page.tsx",
  "src/app/portal/(public)/mfa/MfaChallengeForm.tsx",
  "src/app/portal/(public)/mfa/enrol/page.tsx",
  "src/app/portal/(public)/mfa/enrol/EnrolForm.tsx",
  "src/app/portal/(app)/protocols/protocol-document.tsx",
  "src/app/portal/(app)/protocols/rc-001/page.tsx",
  "src/app/portal/(public)/login/page.tsx",
  "src/app/portal/(public)/set-password/SetPasswordForm.tsx",
  "src/app/portal/(public)/set-password/page.tsx",
  "src/app/portal/layout.tsx",
  "src/components/order/OrderFlow.tsx",
  "src/components/portal/CoverageMap.tsx",
  "src/components/portal/Dashboard.tsx",
  "src/components/portal/Mispointed.tsx",
  "src/components/portal/PortalChrome.tsx",
  "src/components/portal/design/Primitives.tsx",
  "src/components/portal/design/Record.tsx",
  "src/components/portal/design/RestrictedMode.tsx",
  "src/components/portal/design/Table.tsx",
  "src/components/portal/surfaces.tsx",
  /* Read from the admin-accounts batch of 2026-10-09, which declared them V10. */
  "src/app/portal/(app)/accounts/OpenAccountClient.tsx",
  "src/app/portal/(app)/deletion-requests/page.tsx",
  "src/app/portal/(app)/deletion-requests/DeletionRequestsClient.tsx",
  /*
   * THE LAST OF THE NEVER READ, 2026-10-29 (BACKLOG, "SEVENTEEN PORTAL FILES
   * TOKEN-AUDIT HAS NEVER READ"). Nine of the seventeen named on 2026-10-07 were
   * still off this list, and sixteen files built since had joined them, 25 in
   * all. From here the class check below fails on any portal file this list
   * and the counted exemptions do not name, so the twenty-sixth is a red board
   * rather than a sweep somebody remembers to run.
   */
  "src/app/(order)/layout.tsx",
  "src/app/portal/(app)/accounts/[id]/pricing/page.tsx",
  "src/app/portal/(app)/accounts/[id]/pricing/TradePricingClient.tsx",
  "src/app/portal/(app)/billing/UncreditedReviews.tsx",
  "src/app/portal/(app)/error.tsx",
  "src/app/portal/(app)/files/dispatch/BulkDispatchClient.tsx",
  "src/app/portal/(app)/files/dispatch/page.tsx",
  "src/app/portal/(app)/inquiries/InquiriesClient.tsx",
  "src/app/portal/(app)/inquiries/page.tsx",
  "src/app/portal/(app)/jobs/layout.tsx",
  "src/app/portal/(app)/orders/AttachAccountClient.tsx",
  /* Orders waiting for travel, Robert's answer 12 of 2026-11-16: held to the portal rules from its first line. */
  "src/app/portal/(app)/orders/TravelHoldsClient.tsx",
  "src/app/portal/(app)/pricebook/AddendumDraftForm.tsx",
  "src/app/portal/(app)/protocols/SignAddendumPanel.tsx",
  "src/app/portal/(app)/protocols/SignTemplatePanel.tsx",
  "src/app/portal/(app)/review/VoidSealPanel.tsx",
  "src/app/portal/(app)/settings/AlertRecipientsClient.tsx",
  "src/app/portal/(app)/techs/[id]/AttachConfirmationForm.tsx",
  "src/app/portal/(app)/windstorm-inquiries/page.tsx",
  "src/app/portal/(app)/windstorm-inquiries/WindstormInquiriesClient.tsx",
  /* The roofer partner applications (Robert, 2026-11-05), read here and held to the staff V10 rules below. */
  "src/app/portal/(app)/roofer-applications/page.tsx",
  "src/app/portal/(app)/roofer-applications/RooferApplicationDetail.tsx",
  "src/app/portal/(app)/roofer-applications/RooferDecision.tsx",
  /* The franchisee record (Robert's X1, 2026-11-10), read here and held to the staff V10 rules below. */
  "src/app/portal/(app)/franchisees/page.tsx",
  "src/app/portal/(app)/franchisees/FranchiseesClient.tsx",
  /* A franchisee's onboarding controls (Robert's X4, 2026-11-10), read here and held to the staff V10 rules below. */
  "src/app/portal/(app)/franchisees/OnboardingClient.tsx",
  /* A franchisee's billing controls (0141, Robert's add-on of 2026-11-29, item 2), read here and held to the staff V10 rules below. */
  "src/app/portal/(app)/franchisees/BillingClient.tsx",
  /* A franchisee owner's own franchise (Robert's X2, 2026-11-10), read here and held to the staff V10 rules below. */
  "src/app/portal/(app)/franchise/page.tsx",
  "src/components/portal/FieldAppWorker.tsx",
  /* The day pack kept on the phone for offline start, Robert's T2 of 2026-11-07. Renders nothing. */
  "src/components/portal/DayPackSync.tsx",
  "src/components/portal/FileThreadButton.tsx",
  "src/components/portal/LetterFactsPanels.tsx",
  "src/components/portal/PhoneLink.tsx",
  "src/components/portal/SignOutControl.tsx",
  "src/components/portal/Unreachable.tsx",
  /* The sign-in redesign of 2026-11-08: the one layout and the form's parts, shared by all three sign-in screens. */
  "src/components/portal/SignInFrame.tsx",
  "src/components/portal/SignInFields.tsx",
  "src/components/portal/ForgotPasswordNotice.tsx",
  "src/app/portal/(public)/forgot-password/page.tsx",
  "src/app/partner/(public)/forgot-password/page.tsx",
  /* /start, the Google Ads landing page (Robert's add-on of 2026-11-15), held to the customer rules below. */
  "src/app/(ads)/layout.tsx",
  "src/app/(ads)/start/page.tsx",
  "src/components/start/Finder.tsx",
  "src/components/start/GoogleAdsCallSwap.tsx",
  "src/components/start/StartFaq.tsx",
];

/**
 * PORTAL FILES THIS AUDIT DELIBERATELY DOES NOT READ, each with its reason.
 * Counted and printed on every run, and the class check below asserts the
 * count, so the list cannot grow quietly into the way the check is avoided.
 * Empty on 2026-10-29: every portal file is read.
 */
const NOT_READ = {};
const NOT_READ_COUNT = 0;

/**
 * The one file the COLOUR rule does not govern, and why.
 *
 * CoverageMap draws a choropleth: five greys from "nobody covers this county"
 * to "four or more technicians". That is a DATA ramp, not interface chrome, and
 * the standards palette does not define one. Forcing five steps onto four navy
 * tokens would make two of them indistinguishable, which in a map is not a
 * style problem but a legibility one: telling the steps apart is the entire
 * job of the thing.
 *
 * Exempted from the colour rule only. It still gets every other one: no
 * gradient, no shadow, no off scale type, no CSS uppercase.
 */
const COLOUR_EXEMPT = ["src/components/portal/CoverageMap.tsx"];

const portalFiles = allPortalFiles.filter((f) => PORTED.includes(f));
const unported = allPortalFiles.filter((f) => !PORTED.includes(f));

rec("there are portal components to check", allPortalFiles.length > 0, `${allPortalFiles.length} files total`);

/*
 * AND THE DERIVED DIRECTORY LIST STILL COVERS EVERY SURFACE IT SHOULD.
 *
 * The list above is derived, which removes the memory problem and introduces a
 * quieter one: a surface whose dirs are misdeclared contributes no files and
 * this audit goes on passing over a smaller set. So each surface is asked for
 * its own files by name.
 */
for (const surface of measurableSurfaces()) {
  const mine = allPortalFiles.filter((f) =>
    (surface.sourceDirs ?? []).some((d) => f.startsWith(d)),
  );
  rec(
    `the ${surface.key} surface contributes files to the design check`,
    mine.length > 0,
    `${mine.length} file(s)`,
  );
}
rec(
  "every file named as ported actually exists",
  PORTED.every((f) => allPortalFiles.includes(f)),
  PORTED.filter((f) => !allPortalFiles.includes(f)).join(", ") || "none stale",
);
/*
 * THE CLASS CHECK. Every .tsx the surfaces declare is either read (PORTED) or
 * named in NOT_READ with a reason. A new portal file nobody listed is red here,
 * naming it, which is docs/new-surface-checklist.md row 8 made mechanical.
 */
const unlisted = allPortalFiles.filter((f) => f.endsWith(".tsx") && !PORTED.includes(f) && !(f in NOT_READ));
rec(
  "every portal .tsx is read by this audit or named as not read, with a reason",
  unlisted.length === 0,
  unlisted.length ? `${unlisted.length} unlisted: ${unlisted.slice(0, 6).join(", ")}` : `${allPortalFiles.filter((f) => f.endsWith(".tsx")).length} files, ${Object.keys(NOT_READ).length} not read`,
);
rec(
  `and the not-read list holds exactly ${NOT_READ_COUNT}, each with a reason and each a real file`,
  Object.keys(NOT_READ).length === NOT_READ_COUNT &&
    Object.entries(NOT_READ).every(([f, why]) => allPortalFiles.includes(f) && String(why).length > 20),
  `${Object.keys(NOT_READ).length} named`,
);
console.log(
  `  NOTE: ${PORTED.length} of ${allPortalFiles.length} portal files are ported to the design system. ` +
    `${unported.length} still on the old styling.`,
);

/** Source with comments removed, so prose about a colour is not read as one. */
function codeOnly(path) {
  return readSource(path)
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "")
    .split("\n")
    .filter((line) => !/^\s*\/\//.test(line))
    .join("\n");
}

/*
 * The size scale a component may name directly, as bare numbers inside a
 * Tailwind arbitrary value. Anything else has to come from a token.
 *
 * This list is the standards file's scale and nothing else. It is short on
 * purpose: a component wanting 14.5px is a component inventing a step.
 */
const ALLOWED_FONT_PX = new Set([11, 12, 12.5, 13.5, 15, 16, 17, 24, 30]);

/**
 * THE CUSTOMER SCALE. Operator ruling, 2026-09-29, and it is a SECOND scale
 * rather than a widening of the first.
 *
 * 12, 13, 14, 15, 16, 17, 20, 26, 32. Recorded in
 * docs/PORTAL_DESIGN_STANDARDS.md with the reasoning, including why 16 is in it
 * (below 16px Safari zooms the viewport on focus, and this platform does not
 * lock zoom because locking it is an accessibility failure).
 *
 * WHY A SECOND SCALE AND NOT A LONGER ONE. Merging the two would mean every
 * staff screen silently gained 20, 26 and 32, and every customer screen gained
 * 11, 12.5, 13.5, 24 and 30. That is not one system, it is the absence of one:
 * fourteen steps is a scale in name only. The two surfaces have different
 * readers and never show each other's screens.
 *
 * WHICH SCALE A FILE IS HELD TO IS DECLARED BELOW, and the declaration may only
 * grow, exactly as PORTED does and for the reason given there.
 */
/*
 * 24 AND 28 JOINED ON 2026-10-03, FROM THE DOCUMENT RATHER THAN FROM A SCREEN
 * THAT WANTED THEM.
 *
 * DESIGN_V10.md's type table reads "Page title | 24 to 28 / 600, letter spacing
 * -0.4". The customer screens ported first happened to settle on 26, so the set
 * carried 26 and neither end of the range the document actually states. Stage 2
 * put a page title at 24 and this check went red on it.
 *
 * It is the document's own range, so adding them is reading the spec rather than
 * widening the scale for a file. The distinction matters: every other step here
 * was taken from that table too, and a step added because one screen asked for
 * it is how a scale stops being one.
 */
const CUSTOMER_FONT_PX = new Set([12, 13, 14, 15, 16, 17, 20, 24, 26, 28, 32]);

/**
 * The customer surface files restyled to V10 and therefore held to the customer
 * scale. Everything else on PORTED stays on the staff scale.
 *
 * IT GROWS AS STAGE 1 RESTYLES SCREENS, and the remainder is reported on every
 * run so stalling is visible. A customer screen NOT on this list is not
 * unchecked: it is checked against the staff scale, which is what it still is.
 *
 * THE TWO LISTS ARE DISJOINT AND THAT IS ASSERTED. Without it, a staff screen
 * wanting 20px could be declared a customer file, and the second scale would
 * become a way to widen the first one file at a time.
 */
const CUSTOMER_V10 = [
  /* /start (2026-11-15): a page a customer reads, so the customer rules. */
  "src/app/(ads)/start/page.tsx",
  "src/components/start/Finder.tsx",
  "src/components/start/StartFaq.tsx",
  "src/app/account/login/page.tsx",
  "src/app/account/sign-up/page.tsx",
  "src/app/account/sign-up/SignUpForm.tsx",
  "src/app/account/page.tsx",
  "src/app/account/PartnerProfile.tsx",
  "src/app/account/SignOutButton.tsx",
  "src/app/account/SignOutEverywhereButton.tsx",
  "src/components/order/OrderFlow.tsx",
  /* The order surface's own layout, read from 2026-10-29: every page under it is on this list, so it is held to the same scale. */
  "src/app/(order)/layout.tsx",
  "src/app/(order)/order/[reference]/page.tsx",
  "src/app/(order)/order/[reference]/RequestedDocumentUpload.tsx",
  "src/app/(order)/order/quote/[reference]/page.tsx",
  "src/app/(order)/order/quote/[reference]/AcceptQuote.tsx",
  "src/app/(order)/order/start/[slug]/page.tsx",
  "src/app/(order)/order/referred/[code]/page.tsx",
  /* The credential screens, restyled 2026-09-29. Every account door's link and
   * both reset paths land on set-password, so leaving it in the old card style
   * would have put a visual seam at the end of every one of them. */
  "src/app/account/forgot-password/page.tsx",
  "src/app/account/forgot-password/ForgotPasswordForm.tsx",
  "src/app/account/set-password/page.tsx",
  "src/app/account/set-password/SetPasswordForm.tsx",
  /*
   * THE FOUR SIGNED IN SHELLS, 2026-09-29. Header, headings and footer on V10.
   *
   * The note that used to sit here said their INTERIORS were not on this list
   * and that each screen read as a V10 shell around an older middle. That was
   * true and is no longer: the interiors went on V10 on 2026-10-02 and are
   * listed below.
   */
  "src/app/account/settings/page.tsx",
  "src/app/account/statements/page.tsx",
  "src/app/account/orders/[reference]/page.tsx",
  "src/app/account/order/page.tsx",
  /*
   * THE INTERIORS, 2026-10-02, stage 1 item 4.
   *
   * Tinted panels removed, section headings given the 2px ink rule, colour as
   * status removed, and the type scale brought onto the customer steps: every
   * 13.5px became 14 and every 12.5px became 13, rounded UP because that is the
   * legible direction and both were off the scale the operator ruled.
   *
   * ADDING A FILE HERE IS WHAT SUBJECTS IT TO THE CUSTOMER SCALE AND THE COLOUR
   * RULE BELOW, so this list is what makes a restyle enforced rather than merely
   * done. A screen restyled and not listed can drift back on the next edit with
   * nothing saying so.
   */
  "src/app/account/settings/SettingsClient.tsx",
  "src/app/account/order/BulkOrderClient.tsx",
  "src/app/account/login/AccountLoginForm.tsx",
  "src/app/account/statements/PayStatementButton.tsx",
  "src/app/account/orders/page.tsx",
  /*
   * The account surface's own layout, 2026-11-20 (master undone list N9, from
   * BACKLOG's "customer screens still judged on the staff type scale"): the
   * last of that entry's thirteen files. Every page under it is on this list,
   * so it is held to the same scale, as the order surface's layout is above.
   */
  "src/app/account/layout.tsx",
];
/**
 * THE STAFF SCREENS PORTED TO V10, stage 2 onward.
 *
 * WHY A SECOND LIST RATHER THAN ADDING THEM TO CUSTOMER_V10. The two lists are
 * asserted disjoint and that assertion is load bearing: CUSTOMER_V10 also
 * selects the customer TYPE SCALE, and a staff screen joining it would widen
 * that scale one file at a time, which is the exact thing the note above it
 * warns against. These files stay on the staff type steps.
 *
 * WHAT THIS LIST DOES BIND IS THE TWO RULES V10 NEWLY IMPOSES ON EVERY SURFACE:
 * no red, green or amber, and no monospace. DESIGN_V10.md states both as rules
 * about the interface rather than about the customer, and a screen restyled and
 * not listed can drift back on the next edit with nothing saying so. That is the
 * sentence written above CUSTOMER_V10 and it is just as true here.
 *
 * STAGE 2, 2026-10-03: the engineer's review queue and evidence package, his
 * decision panel, the responsible charge log and the certification check, and
 * the operator's file screens. 35 uses of --red, --green, --warn and --danger
 * were removed between them, and every one was a state whose sentence already
 * said what the colour was saying a second time.
 */
const STAFF_V10 = [
  /* The record search, 2026-10-10, held to the staff rules from its first commit. */
  "src/app/portal/(app)/search/page.tsx",
  /* The roofer partner applications, 2026-11-05, held to the staff rules from their first commit (section 2d). */
  "src/app/portal/(app)/roofer-applications/page.tsx",
  "src/app/portal/(app)/roofer-applications/RooferApplicationDetail.tsx",
  "src/app/portal/(app)/roofer-applications/RooferDecision.tsx",
  /* The franchisee record, Robert's X1 of 2026-11-10, held to the staff rules from its first commit (section 2d). */
  "src/app/portal/(app)/franchisees/page.tsx",
  "src/app/portal/(app)/franchisees/FranchiseesClient.tsx",
  /* A franchisee's onboarding controls, Robert's X4 of 2026-11-10, held to the staff rules from their first commit (section 2d). */
  "src/app/portal/(app)/franchisees/OnboardingClient.tsx",
  /* A franchisee's billing controls, 0141 (Robert's add-on of 2026-11-29, item 2), held to the staff rules from their first commit (section 2d). */
  "src/app/portal/(app)/franchisees/BillingClient.tsx",
  /* A franchisee owner's own franchise, Robert's X2 of 2026-11-10, held to the staff rules from its first commit (section 2d). */
  "src/app/portal/(app)/franchise/page.tsx",
  /* The two staff levels' screens, 2026-10-20, held to the staff rules from their first commit. */
  ...STAFF_LEVEL_SCREENS(),
  "src/app/portal/(app)/review/page.tsx",
  "src/app/portal/(app)/review/ReviewClient.tsx",
  "src/app/portal/(app)/review/LetterSealPanel.tsx",
  "src/app/portal/(app)/review/OwnDocumentSealPanel.tsx",
  "src/app/portal/(app)/review/PrereviewPanel.tsx",
  "src/app/portal/(app)/certification/page.tsx",
  "src/app/portal/(app)/certification/CertificationClient.tsx",
  /* fix/certification-unblock, 2026-10-09: the technician's submission form and the operator's verification queue. */
  "src/app/portal/(app)/certification/SubmitCredentialForm.tsx",
  "src/app/portal/(app)/techs/VerificationQueue.tsx",
  "src/app/portal/(app)/files/page.tsx",
  "src/app/portal/(app)/files/FileClient.tsx",
  "src/app/portal/(app)/files/FileSelection.tsx",
  "src/app/portal/(app)/files/DispatchPanel.tsx",
  /* The Killeen call of 2026-11-14: held to V10 with the screens they sit on. */
  "src/app/portal/(app)/files/ResendPaymentLink.tsx",
  /* Recording a payment made outside the platform (0138), held to V10 with the file screen. */
  "src/app/portal/(app)/files/RecordOutsidePayment.tsx",
  /* The trip fee (0134), held to V10 with the screens they sit on. */
  "src/app/portal/(app)/files/SendTripFee.tsx",
  "src/app/portal/(app)/files/SetTravel.tsx",
  "src/app/portal/(app)/files/RequestTravel.tsx",
  "src/app/portal/(app)/jobs/[id]/NoAccess.tsx",
  "src/app/portal/(app)/intake/CoverageNote.tsx",
  /* The printable call script (C7), 2026-11-14, held to the staff rules from its first commit. */
  "src/app/portal/(app)/intake/script/page.tsx",
  "src/app/portal/(app)/intake/script/PrintButton.tsx",
  /*
   * STAGE 3, 2026-10-03: the technician's screens. His offers list, the job he
   * is standing on, the capture screen itself, and the files waiting on an
   * owner.
   *
   * THE CAPTURE SCREEN IS THE ONE SURFACE WHERE LOSING COLOUR IS A GAIN rather
   * than a neutral trade, and it is worth saying why. It is read on a phone, on
   * a roof, in direct sun. A tinted pill at 13px is the first thing to become
   * unreadable there and a 14px bold line of text is the last.
   *
   * Every chip removed from these screens already carried its own words, and all
   * but one was drawn tone="warn" whatever it said: a file's status, a county's
   * windstorm designation and whether a package could be submitted were all
   * amber. A tone applied to everything carries nothing.
   */
  "src/app/portal/(app)/jobs/page.tsx",
  "src/app/portal/(app)/jobs/JobsClient.tsx",
  "src/app/portal/(app)/jobs/OfferAlerts.tsx",
  "src/app/portal/(app)/jobs/[id]/page.tsx",
  "src/app/portal/(app)/jobs/[id]/CaptureClient.tsx",
  "src/app/portal/(app)/jobs/[id]/RevisionAnswer.tsx",
  "src/app/portal/(app)/jobs/offline/page.tsx",
  "src/app/portal/(app)/jobs/offline/OfflineDay.tsx",
  "src/app/portal/(app)/jobs/[id]/VisitClock.tsx",
  "src/app/portal/(app)/jobs/[id]/AppleMapsLink.tsx",
  /*
   * The technician batch of 2026-10-08: the dashboard every role lands on and
   * the messages screen every role shares, restyled to V10 and held to its
   * scale and colour rules from here.
   */
  "src/app/portal/(app)/page.tsx",
  "src/components/portal/Dashboard.tsx",
  "src/app/portal/(app)/messages/page.tsx",
  "src/app/portal/(app)/messages/MessagesClient.tsx",
  /*
   * The admin-ops batch of 2026-10-09: the operations screens an
   * administrator works from, restyled to V10 and held to its rules from here.
   */
  "src/app/portal/(app)/techs/page.tsx",
  "src/app/portal/(app)/techs/TechsClient.tsx",
  "src/app/portal/(app)/queue/page.tsx",
  "src/app/portal/(app)/queue/QueueClient.tsx",
  "src/app/portal/(app)/intake/page.tsx",
  "src/app/portal/(app)/intake/IntakeClient.tsx",
  "src/app/portal/(app)/people/page.tsx",
  "src/app/portal/(app)/people/PeopleClient.tsx",
  "src/app/portal/(app)/onboarding/page.tsx",
  "src/app/portal/(app)/onboarding/OnboardingClient.tsx",
  "src/app/portal/(app)/roles/page.tsx",
  "src/app/portal/(app)/roles/RolesClient.tsx",
  "src/app/portal/(app)/status/page.tsx",
  "src/app/portal/(app)/status/StatusClient.tsx",
  "src/app/portal/(app)/charge-log/page.tsx",
  "src/app/portal/(app)/charge-log/ChargeLogClient.tsx",
  /* The admin-accounts batch of 2026-10-09: accounts, billing, clients, a
   * partner's record, reports, suppressions and deletion requests. */
  "src/app/portal/(app)/accounts/page.tsx",
  "src/app/portal/(app)/accounts/AccountsClient.tsx",
  "src/app/portal/(app)/accounts/OpenAccountClient.tsx",
  "src/app/portal/(app)/billing/page.tsx",
  "src/app/portal/(app)/clients/page.tsx",
  "src/app/portal/(app)/clients/ClientsClient.tsx",
  "src/app/portal/(app)/partners/[id]/page.tsx",
  "src/app/portal/(app)/partners/[id]/PartnerActions.tsx",
  "src/app/portal/(app)/reports/page.tsx",
  "src/app/portal/(app)/suppressions/page.tsx",
  "src/app/portal/(app)/suppressions/SuppressionsClient.tsx",
  "src/app/portal/(app)/deletion-requests/page.tsx",
  "src/app/portal/(app)/deletion-requests/DeletionRequestsClient.tsx",
  /* The partner batch of 2026-10-09: materials and the two sign in screens. */
  "src/app/partner/(app)/materials/page.tsx",
  "src/app/partner/(app)/materials/CopyBlock.tsx",
  "src/app/partner/(app)/materials/SubmitForm.tsx",
  "src/app/partner/(public)/login/page.tsx",
  "src/app/partner/(public)/set-password/page.tsx",
  /* The coverage map, on V10's scale since the map ruling of 2026-10-09. Its
   * county fills stay under COLOUR_EXEMPT: a map's colours are data. */
  "src/components/portal/CoverageMap.tsx",
  /* A partner's statement, measured for the first time on 2026-10-09 once the
   * audit seed gave it a statement to show. */
  "src/app/partner/(app)/statements/[reference]/page.tsx",
  "src/app/portal/(app)/waiting/page.tsx",
  /*
   * The credentials screen, operator ruling of 2026-10-07, built to V10 from
   * the start, and the tables it shares with the technician's own view.
   */
  "src/app/portal/(app)/techs/[id]/page.tsx",
  "src/app/portal/(app)/techs/[id]/RecordCredentialForm.tsx",
  "src/app/portal/(app)/techs/[id]/CoverageForm.tsx",
  "src/app/portal/(app)/techs/[id]/RecordTrainingForm.tsx",
  "src/app/portal/(app)/review/TrainingDecisionPanel.tsx",
  /* WF-017 step 6, Robert 2026-10-29: the engineer withdraws or restores a certification on review. */
  "src/app/portal/(app)/review/CertificationStandingPanel.tsx",
  "src/components/portal/CredentialTables.tsx",
  /*
   * Tasks, 2026-10-08, the first of the technician's screens in the restyle
   * the operator ordered that day: rows under one rule, square controls, no
   * red error text, no boxed form.
   */
  "src/app/portal/(app)/tasks/page.tsx",
  "src/app/portal/(app)/tasks/TasksClient.tsx",
  /*
   * THE SHELL AND THE SHARED BUILDING BLOCKS, restyled to V10 on 2026-10-08
   * under the operator's ruling 1 of 2026-10-07: Panel, PageHead, the states,
   * the chip and the record list in surfaces.tsx; the status words, the system
   * notice, the figure and Panel again in Primitives.tsx. Held to V10's scale
   * and V10's colour rule from here.
   */
  "src/components/portal/surfaces.tsx",
  "src/components/portal/design/Primitives.tsx",
  "src/components/portal/design/Table.tsx",
  "src/components/portal/design/Record.tsx",
  "src/components/portal/design/Sheet.tsx",
  /* The shell itself: the navy top bar with its gold rule, the white rail. */
  "src/app/portal/(app)/layout.tsx",
  "src/components/portal/PortalChrome.tsx",
  /*
   * THE ENGINEER'S SCREENS, 2026-10-08: profile, seal upload, protocols and
   * signing, the two-step setup and challenge. The review screen and its
   * panels were already here.
   */
  "src/app/portal/(app)/profile/page.tsx",
  "src/app/portal/(app)/profile/PasswordForm.tsx",
  "src/app/portal/(app)/profile/PreferencesForm.tsx",
  "src/app/portal/(app)/profile/seal/page.tsx",
  "src/app/portal/(app)/profile/seal/SealImageForm.tsx",
  "src/app/portal/(app)/protocols/page.tsx",
  "src/app/portal/(app)/protocols/ProtocolsClient.tsx",
  "src/app/portal/(app)/protocols/SignProtocolPanel.tsx",
  "src/app/portal/(app)/protocols/protocol-document.tsx",
  "src/app/portal/(app)/protocols/rc-001/page.tsx",
  "src/app/portal/(public)/mfa/page.tsx",
  "src/app/portal/(public)/mfa/MfaChallengeForm.tsx",
  "src/app/portal/(public)/mfa/enrol/page.tsx",
  "src/app/portal/(public)/mfa/enrol/EnrolForm.tsx",
  /* Sign in and set password, which the two-step pages hand back to. */
  "src/app/portal/(public)/login/page.tsx",
  "src/app/portal/(public)/login/LoginForm.tsx",
  "src/app/portal/(public)/set-password/page.tsx",
  "src/app/portal/(public)/set-password/SetPasswordForm.tsx",
  /* And the shared sign-in layout and parts of 2026-11-08, which all three sign-in screens draw. */
  "src/components/portal/SignInFrame.tsx",
  "src/components/portal/SignInFields.tsx",
  "src/components/portal/ForgotPasswordNotice.tsx",
  "src/app/portal/(public)/forgot-password/page.tsx",
  "src/app/partner/(public)/forgot-password/page.tsx",
];

/** Every file held to V10's interface rules, whichever surface it serves. */
const V10 = [...CUSTOMER_V10, ...STAFF_V10];

const ALLOWED_RADIUS_PX = new Set([2, 3, 4, 8, 12, 16, 18]);

/*
 * ===========================================================================
 * NO RED, GREEN OR AMBER ON A CUSTOMER SURFACE, AND NOTHING CHECKED IT.
 * ===========================================================================
 *
 * Operator ruling, 2026-10-02: "no red text anywhere, including errors.
 * DESIGN_V10.md says no red, green or amber in the UI, and urgency is carried by
 * weight and words."
 *
 * TWO DOCUMENTS ALREADY SAID SO AND FOURTEEN PLACES DISOBEYED THEM.
 * DESIGN_V10.md line 29: "No status colors. No red, green or amber anywhere in
 * the UI... Brand navy and gold are the only colors." PORTAL_DESIGN_STANDARDS.md
 * line 61 says the same in its own words.
 *
 * The rule was written twice, in reviewed files, and had NO CHECK. So fourteen
 * uses of `--red`, `--green` and the `--warn-*` family sat on customer screens
 * through every board, and the code's own comments argued FOR them, citing
 * contrast ratios. Contrast answers whether a colour is legible, not whether it
 * is permitted, and a session reading those comments took them as the authority
 * over both documents. This repository's lesson is usually that a declaration
 * nothing reads stops being true; here the declaration was right and the code
 * was wrong, and the missing piece was the same: nothing compared them.
 *
 * GOLD IS NOT IN THIS LIST, and this paragraph used to say gold was allowed as
 * text, with the message below calling it "permitted and excluded". NO RULING
 * EVER SAID SO: on 2026-10-08 the operator asked for any document claiming one
 * to be quoted, and this comment and that message were the only ones. His
 * ruling that day: V10 allows gold only on the header rule, the active nav
 * marker and the current step, and never as text. That is its own check below,
 * on EVERY signed in file rather than only the V10 list, because gold text was
 * on screens of every stage.
 *
 * NAMED TOKENS RATHER THAN A HEX SWEEP, because a screen writes `var(--red)` and
 * a hex scan would not see it. The raw hex scan above still runs alongside.
 */
const FORBIDDEN_COLOUR = [
  { token: "--red", why: "red is not a colour this design has, including for errors" },
  { token: "--green", why: "green is not a colour this design has, including for success" },
  { token: "--green-bg", why: "a green tint is a tinted box and a status colour at once" },
  { token: "--warn-bg", why: "an amber tint is a tinted box and a status colour at once" },
  { token: "--warn-ink", why: "amber text is a status colour" },
  { token: "--warn-border", why: "an amber border is a status colour" },
];

const forbiddenColour = [];
const forbiddenFont = [];

const rawColour = [];
const rawFont = [];
const rawRadius = [];

for (const file of portalFiles) {
  const code = codeOnly(file);

  if (!COLOUR_EXEMPT.includes(file)) {
    for (const m of code.matchAll(/#[0-9a-fA-F]{3,8}\b/g)) {
      rawColour.push(`${file}: ${m[0]}`);
    }
    for (const m of code.matchAll(/\b(?:rgb|rgba|hsl|hsla|oklch)\(/g)) {
      rawColour.push(`${file}: ${m[0]}`);
    }
  }
  /*
   * The forbidden palette, on customer files only. The portal still carries
   * status dots on the screens V10 has not reached yet, which the operator
   * recorded on 2026-09-30 as work to come in stages 2 to 4 rather than as a
   * defect per screen, so failing them here would be failing him for a decision
   * he has already made.
   */
  if (V10.includes(file)) {
    for (const { token, why } of FORBIDDEN_COLOUR) {
      if (code.includes(`var(${token})`)) {
        forbiddenColour.push(`${file}: ${token}, and ${why}`);
      }
    }
    /*
     * NO MONOSPACE, and it is the colour rule's twin in every respect including
     * how it was found. DESIGN_V10.md's type section reads "Inter, weights 400,
     * 500, 600, 700. No monospace anywhere, including file numbers, times and
     * money." Twelve uses survived on files already declared V10, on exactly the
     * three things that sentence names, and nothing compared the document to the
     * code. The rule was right, the code was wrong, and the missing piece was a
     * check, which is the same account the colour note above gives.
     *
     * THE SCOPE IS THE DECLARED LIST, NOT THE SOURCE TREE. Fifty-four further
     * uses sit on staff and partner screens V10 has not reached. Those are the
     * old standard rather than violations of the new one, exactly as the colour
     * rule above is scoped, and they come in with stages 2 to 4.
     */
    for (const m of code.matchAll(/\bfont-mono\b/g)) {
      forbiddenFont.push(`${file}: ${m[0]}, and V10 names no monospace face`);
    }
  }

  /*
   * THE FILE DECIDES WHICH SCALE, and the scale it is judged against is named
   * in the finding. A red saying only "off the scale" leaves the reader asking
   * which of two, which is how a correct size gets "fixed" into a wrong one.
   */
  /*
   * V10 rather than CUSTOMER_V10 since stage 2. The second set is the V10 SCALE
   * rather than the customer one: the customer screens were simply the first
   * ported to it. The finding still names which scale it judged against, because
   * a red saying only "off the scale" leaves a reader asking which of two.
   */
  const onV10 = V10.includes(file);
  const scale = onV10 ? CUSTOMER_FONT_PX : ALLOWED_FONT_PX;
  for (const m of code.matchAll(/text-\[([0-9.]+)px\]/g)) {
    if (!scale.has(Number(m[1]))) {
      rawFont.push(`${file}: ${m[0]} (${onV10 ? "V10" : "staff"} scale)`);
    }
  }
  for (const m of code.matchAll(/rounded-\[([0-9.]+)px\]/g)) {
    if (!ALLOWED_RADIUS_PX.has(Number(m[1]))) rawRadius.push(`${file}: ${m[0]}`);
  }
}

rec(
  "no portal component contains a raw colour",
  rawColour.length === 0,
  rawColour.slice(0, 6).join("  |  ") || "none",
);

rec(
  "no V10 screen uses red, green or amber",
  forbiddenColour.length === 0,
  forbiddenColour.length === 0
    ? `${V10.length} V10 file(s), ${CUSTOMER_V10.length} customer and ${STAFF_V10.length} staff, checked against ${FORBIDDEN_COLOUR.length} forbidden token(s). Gold is checked separately, as never text`
    : forbiddenColour.slice(0, 6).join("  |  "),
);

/*
 * GOLD IS NEVER TEXT, ON ANY SIGNED IN SURFACE. Operator ruling, 2026-10-08.
 * A text utility or a color declaration naming a gold token, or the site's
 * brass twins, is refused in every portal, partner and account file, ported or
 * not. Gold as a border, a rule or a marker is not text and is not this check's
 * business.
 */
const GOLD_TEXT = /text-\[var\(--gold[a-z-]*\)\]|text-brass[a-z-]*|\bcolor:\s*var\(--gold[a-z-]*\)/g;
const goldText = [];
for (const file of allPortalFiles) {
  for (const m of codeOnly(file).matchAll(GOLD_TEXT)) goldText.push(`${file}: ${m[0]}`);
}
rec(
  "no signed in surface sets text in gold",
  allPortalFiles.length >= 100 && goldText.length === 0,
  goldText.length ? goldText.slice(0, 6).join("  |  ") : `${allPortalFiles.length} file(s) read, none sets gold text`,
);

/*
 * A BORDER WIDTH GIVEN THROUGH A VARIABLE CARRIES ITS TYPE. Found 2026-10-08.
 * `border-l-[var(--active-bar-width)]` compiles to border-left-COLOR, because
 * Tailwind cannot see that a variable holds a length, so the active nav bar in
 * the staff rail and both phone tab bars had no width and their gold marker
 * never rendered, for as long as they existed. Putting the `length:` type hint
 * first inside the brackets is the form that sets the width. Refused in its
 * bare form on every signed in file, for any variable whose name says it is a
 * width or a size.
 *
 * AND NEVER WRITE A WHOLE CLASS IN A COMMENT TO ILLUSTRATE IT. Tailwind v4 scans
 * every file in the project, comments and scripts included, and generates CSS
 * for any string shaped like a class. The first version of this comment spelled
 * the corrected class with "..." for the variable, Tailwind emitted
 * `border-left-width: var(...)`, the development server could not parse its own
 * stylesheet, and contrast-audit's server answered 500 and never came up.
 */
const BARE_WIDTH = /(?:border|outline|divide)(?:-[trblxyse])?-\[var\(--[a-z0-9-]*(?:width|size|thick)[a-z0-9-]*\)\]/g;
const bareWidth = [];
for (const file of allPortalFiles) {
  for (const m of codeOnly(file).matchAll(BARE_WIDTH)) bareWidth.push(`${file}: ${m[0]}`);
}
rec(
  "no border width is given through a variable without its length hint",
  bareWidth.length === 0,
  bareWidth.length ? `${bareWidth.slice(0, 6).join("  |  ")} (put the length: type hint first inside the brackets)` : `${allPortalFiles.length} file(s) read`,
);

/*
 * NO MONOSPACE, NO SPACED OUT TEXT, NO NON-STANDARD HYPHEN, on any signed in,
 * partner, account or order file, and in the token file. Operator rulings of
 * 2026-10-08. Read from code, comments stripped.
 *
 * Letter-spacing is refused when POSITIVE: V10's type table gives page titles
 * -0.4 tracking, so a negative value is the design, and a positive one is the
 * spaced out eyebrow it does not draw. The hyphens are U+2010 and U+2011, which
 * render wider than a hyphen and read as spacing; a code that must not break
 * is .v10-code (white-space: nowrap) instead.
 */
{
  const MONO = /\bfont-mono\b|font-family:\s*[^;"]*mono/;
  const TRACK = /\btracking-(?:wide|wider|widest)\b|\btracking-\[\s*0*\.?[0-9]*[1-9][0-9.]*(?:em|px|rem)\]|letter-spacing:\s*0*\.?[0-9]*[1-9]/;
  const HYPHEN = /[‐‑]/;
  const subjects = [...allPortalFiles, TOKENS];
  const hits = { mono: [], track: [], hyphen: [] };
  for (const file of subjects) {
    const lines = codeOnly(file).split("\n");
    lines.forEach((line, i) => {
      if (MONO.test(line)) hits.mono.push(`${file}:${i + 1}`);
      if (TRACK.test(line)) hits.track.push(`${file}:${i + 1}`);
      if (HYPHEN.test(line)) hits.hyphen.push(`${file}:${i + 1}`);
    });
  }
  rec("no signed in, partner, account or order file sets a monospace face", subjects.length >= 100 && hits.mono.length === 0, hits.mono.slice(0, 6).join("  |  ") || `${subjects.length} file(s) read`);
  rec("and none spaces text out with positive letter-spacing", hits.track.length === 0, hits.track.slice(0, 6).join("  |  ") || `${subjects.length} file(s) read`);
  rec("and none carries a non-standard hyphen (U+2010, U+2011)", hits.hyphen.length === 0, hits.hyphen.slice(0, 6).join("  |  ") || `${subjects.length} file(s) read`);
}

/*
 * AND THE CHECK ABOVE MUST BE LOOKING AT SOMETHING. A customer list that emptied,
 * or a forbidden list that emptied, would make it pass for ever over nothing,
 * which is the vacuous green this repository keeps meeting. Both floors are
 * asserted rather than assumed.
 */
rec(
  "and that check has a subject",
  CUSTOMER_V10.length >= 10 && STAFF_V10.length >= 5 && FORBIDDEN_COLOUR.length >= 6,
  `${CUSTOMER_V10.length} customer file(s), ${STAFF_V10.length} staff file(s), ${FORBIDDEN_COLOUR.length} forbidden token(s). Below any floor the check passes over nothing, and the staff floor is here so a stage 2 that quietly emptied would not read as a stage 2 that passed`,
);

rec(
  "no V10 screen sets a monospace face",
  forbiddenFont.length === 0,
  forbiddenFont.length === 0
    ? `${V10.length} V10 file(s). V10 names one family and no monospace, and a reference, a time and a total are the three things it names as still not earning one`
    : forbiddenFont.slice(0, 6).join("  |  "),
);
/*
 * ===========================================================================
 * THE TWO SCALES, AND WHAT STOPS THE SECOND ONE EATING THE FIRST.
 * ===========================================================================
 */

/*
 * A CUSTOMER FILE MUST BE A FILE THIS AUDIT ACTUALLY SWEEPS. A name here that
 * is not on PORTED is a declaration over nothing: the file is never read, the
 * customer scale is never applied to it, and the list grows while the coverage
 * does not. Same shape as a probe that names a route which does not exist.
 */
const customerNotPorted = V10.filter((f) => !PORTED.includes(f));
rec(
  "every file declared as V10 is one this audit reads",
  customerNotPorted.length === 0,
  customerNotPorted.join(", ") || `${V10.length} V10 file(s), all on PORTED`,
);

/*
 * AND THE CUSTOMER SET IS NOT EMPTY. An empty list makes every customer scale
 * check below a green over nothing, which reads exactly like a scale being
 * enforced. This is the vacuity guard, and it is the check that would fire if
 * somebody emptied the list to make a red go away.
 */
rec(
  "and the customer scale has files to enforce against",
  CUSTOMER_V10.length > 0,
  `${CUSTOMER_V10.length} file(s) on the customer scale, ${PORTED.length - CUSTOMER_V10.length} still on the staff scale`,
);

/*
 * THE TWO SCALES DIFFER, which is the whole reason there are two. If somebody
 * edited them to the same values, every check here would pass forever and the
 * split would be decoration. Asserted on the SETS rather than on their lengths,
 * because two scales of nine steps each can still be identical.
 */
const sameSteps =
  CUSTOMER_FONT_PX.size === ALLOWED_FONT_PX.size &&
  [...CUSTOMER_FONT_PX].every((n) => ALLOWED_FONT_PX.has(n));
rec(
  "the customer scale is genuinely a different scale from the staff one",
  !sameSteps,
  `customer only: ${[...CUSTOMER_FONT_PX].filter((n) => !ALLOWED_FONT_PX.has(n)).join(", ")}  |  staff only: ${[...ALLOWED_FONT_PX].filter((n) => !CUSTOMER_FONT_PX.has(n)).join(", ")}`,
);

/*
 * AND A STAFF FILE MAY NOT REACH FOR A CUSTOMER STEP.
 *
 * This is the check that makes the split honest rather than a widening. Without
 * it, a staff screen wanting 20px has an obvious move available: add itself to
 * CUSTOMER_V10. The steps that exist only on the customer scale are therefore
 * forbidden in staff files by name, and the finding says which step and which
 * file rather than leaving somebody to work it out.
 *
 * It is the same assertion the main font check already makes, stated
 * separately so that its RED says something different: "this file is on the
 * wrong scale" rather than "this size is on no scale".
 */
const customerOnly = [...CUSTOMER_FONT_PX].filter((n) => !ALLOWED_FONT_PX.has(n));
const staffReachingOver = [];
for (const file of portalFiles) {
  /*
   * A FILE ON EITHER V10 LIST IS HELD TO THE V10 SCALE, and stage 2 is what
   * forced that to be said out loud.
   *
   * The staff steps are 11, 12, 12.5, 13.5, 15, 16, 17, 24, 30. V10's body text
   * is 14 to 15 and its label is 12 to 13, so 13 and 14 exist on the V10 scale
   * and on no staff one. Porting the engineer's screens moved 108 steps from
   * 13.5 to 14 and this check went red on every one of them, correctly: they
   * were staff files reaching for a step that was not theirs.
   *
   * The answer is not to send them back to 13.5, which is off V10 entirely and
   * is the thing the port exists to remove. It is that STAFF_V10 means "ported",
   * and a ported screen is on the ported scale.
   *
   * WHAT STILL STOPS THIS BEING A WIDENING, which is what the note below is
   * about. The move is no longer free: joining STAFF_V10 also subjects a file to
   * the no colour and no monospace rules, which a screen that has not actually
   * been ported will fail. A staff screen wanting 20px cannot buy it by adding a
   * line to a list; it has to be restyled first.
   */
  if (V10.includes(file)) continue;
  const code = codeOnly(file);
  for (const m of code.matchAll(/text-\[([0-9.]+)px\]/g)) {
    if (customerOnly.includes(Number(m[1]))) staffReachingOver.push(`${file}: ${m[0]}`);
  }
}
rec(
  "no staff file uses a step that exists only on the customer scale",
  staffReachingOver.length === 0,
  staffReachingOver.slice(0, 6).join("  |  ") ||
    `${customerOnly.join(", ")} are customer only and appear in no staff file`,
);

rec(
  "no portal component names a font size outside the scale",
  rawFont.length === 0,
  rawFont.slice(0, 6).join("  |  ") || "none",
);
rec(
  "no portal component names a radius outside the scale",
  rawRadius.length === 0,
  rawRadius.slice(0, 6).join("  |  ") || "none",
);

// =========================================================================
// 3. THE TWINS AGREE
// =========================================================================
//
// Nine colours exist under two names: once in the site's Tailwind theme and
// once under the standards name. Merging them would mean renaming the palette
// across the public site, which this workstream is not allowed to do, so the
// duplication is asserted instead of tidied.

const globals = readNormalised("src/app/globals.css");
const siteTokens = new Map();
for (const line of globals.split("\n")) {
  // Digits allowed since 2026-10-08: --color-line-2 is V10's own name, and a
  // pattern of letters only read it as missing while it was declared.
  const m = line.match(/^\s*(--color-[a-z0-9-]+)\s*:\s*(#[0-9A-Fa-f]{3,8})\s*;/);
  if (m) siteTokens.set(m[1], m[2].toLowerCase());
}

const TWINS = [
  ["--navy", "--color-slate"],
  ["--navy-hover", "--color-slate-deep"],
  ["--ink-navy", "--color-slate-abyss"],
  ["--secondary", "--color-slate-muted"],
  /*
   * RE-PAIRED BY ROLE ON 2026-10-08, not removed. --canvas and --row-rule took
   * V10's phone ground and line-2. Their old twins, limestone and
   * limestone-sunk, are the public site's grounds, and sunk as a ground under
   * V10's line-2 value puts the site's gold text at 4.48. So each portal token
   * is now asserted equal to the site token carrying the same V10 role, and the
   * site's grounds are left for the site restyle. --link gained a twin it
   * should always have had.
   */
  ["--canvas", "--color-phone-ground"],
  ["--row-rule", "--color-line-2"],
  ["--link", "--color-link"],
  ["--border", "--color-limestone-line"],
  ["--border-strong", "--color-limestone-edge"],
  ["--gold", "--color-brass"],
  ["--gold-bright", "--color-brass-light"],
  /*
   * --gold-deep and --color-brass-ink WERE twins until 2026-10-08, both the
   * on-light text gold. The operator ruled that day that gold is never text in
   * the portal and that --gold-deep takes V10's logo value, #CA8A03, so the two
   * no longer share a role: brass-ink is still the public site's text gold,
   * which the site restyle decides. --gold-deep is held to V10's value by the
   * check below instead, which is the stronger assertion of the two.
   */
  ["--ink", "--color-ink"],
];

for (const [standard, site] of TWINS) {
  const a = implemented.get(standard);
  const b = siteTokens.get(site);
  rec(
    `${standard} and ${site} are the same colour`,
    a !== undefined && b !== undefined && a === b,
    a === b ? a : `${standard}=${a ?? "missing"} ${site}=${b ?? "missing"}`,
  );
}

// =========================================================================
// 3b. THE PALETTE IS V10'S, VALUE FOR VALUE
// =========================================================================
//
// Operator ruling, 2026-10-08: "align every V10 colour to the exact token
// values in docs/design-v10/DESIGN_V10.md". The check above compares the token
// file with the standards document, which is the portal's own account; this one
// reads V10's token table itself, so a value drifting from the approved design
// is red even when the two portal accounts agree with each other.
//
// Each V10 token names the portal token(s) carrying its role. `page` is the
// white ground, written as a literal on .portal-surface rather than a token.
// EVERY V10 VALUE IS CARRIED. Gold-deep was the one exception, kept as the
// on-light text gold for AA, until the operator ruled on 2026-10-08 that gold is
// never text: it carries V10's #CA8A03, logo only, and the exception went with
// the last gold text. There is no exception mechanism now, so adding one is an
// edit to this check rather than an entry in a list.

{
  const v10 = new Map();
  for (const line of readNormalised("docs/design-v10/DESIGN_V10.md").split("\n")) {
    const m = line.match(/^\|\s*([a-z0-9-]+)\s*\|\s*(#[0-9A-Fa-f]{6})\s*\|/);
    if (m) v10.set(m[1], m[2].toLowerCase());
  }
  const ROLE = {
    navy: ["--navy"],
    gold: ["--gold"],
    ink: ["--ink"],
    sub: ["--secondary"],
    faint: ["--faint"],
    mute: ["--muted"],
    line: ["--border", "--border-strong"],
    "line-2": ["--row-rule"],
    "phone-ground": ["--canvas"],
    link: ["--link"],
    "gold-deep": ["--gold-deep"],
  };
  rec(
    "V10's token table was read, and every token in it has a home",
    /* Exactly twelve since the select fill was removed, 2026-10-08: a floor would pass a table that lost a row. */
    v10.size === 12 && [...v10.keys()].every((k) => k in ROLE || k === "page"),
    `${v10.size} tokens: ${[...v10.keys()].filter((k) => !(k in ROLE) && k !== "page").join(", ") || "all placed"}`,
  );
  for (const [name, tokens] of Object.entries(ROLE)) {
    for (const token of tokens) {
      const want = v10.get(name);
      const have = implemented.get(token);
      rec(
        `${token} is V10's ${name}`,
        want !== undefined && have === want,
        `${token}=${have ?? "missing"} V10 ${name}=${want ?? "missing"}`,
      );
    }
  }
  /*
   * A SELECTED ROW IS A NAVY BAR, NEVER A FILL. Operator ruling, 2026-10-08,
   * overnight. V10 named a grey selected-row fill, the ruling removed it, and
   * this asserts both halves so neither can come back alone: V10's table names
   * no select token, and the portal declares no --select. --row-hover keeps its
   * value as press and hover feedback, pinned here because V10 no longer gives
   * it a role to be compared against.
   */
  rec(
    "V10 names no selected-row fill, and the portal declares none",
    !v10.has("select") && !implemented.has("--select"),
    `V10 select=${v10.get("select") ?? "absent"}, portal --select=${implemented.get("--select") ?? "absent"}`,
  );
  rec(
    "--row-hover stays press and hover feedback at #f3f4f6",
    implemented.get("--row-hover") === "#f3f4f6",
    `--row-hover=${implemented.get("--row-hover") ?? "missing"}`,
  );
  const surface = tokenText.match(/\.portal-surface\s*\{[^}]*background:\s*(#[0-9a-fA-F]{6})/);
  rec(
    "the desktop ground is V10's page",
    surface !== null && surface[1].toLowerCase() === v10.get("page"),
    `.portal-surface ${surface ? surface[1] : "has no literal background"} V10 page ${v10.get("page")}`,
  );
}

// =========================================================================
// 4. THE RULES THE STANDARDS FILE STATES AS PROHIBITIONS
// =========================================================================

{
  const portalCss = tokenText;

  /*
   * No shadows on cards. Only two shadows exist in the system and both are
   * named for the overlay they belong to.
   */
  const shadowTokens = [...portalCss.matchAll(/--shadow-([a-z-]+)\s*:/g)].map((m) => m[1]);
  rec(
    "the only shadows in the system are the two overlay shadows",
    shadowTokens.length === 2 && shadowTokens.includes("menu") && shadowTokens.includes("modal"),
    shadowTokens.join(", "),
  );

  /*
   * A shadow is allowed only through one of the two overlay TOKENS.
   *
   * The first version banned every shadow-[...] outright, which caught the
   * dropdown, the notification panel and the command palette: three overlays
   * the standards file explicitly permits, written as three different hand
   * rolled rgba values. Banning them was wrong and allowing arbitrary ones
   * would be worse, so the rule is that the value must be a token. That also
   * collapses the three near identical values into the two the document names.
   */
  const rawShadows = [];
  for (const f of portalFiles) {
    for (const m of codeOnly(f).matchAll(/(?:drop-)?shadow-\[([^\]]+)\]/g)) {
      if (!/^var\(--shadow-(menu|modal)\)$/.test(m[1])) rawShadows.push(`${f}: ${m[0]}`);
    }
  }
  rec(
    "every shadow comes from one of the two overlay tokens",
    rawShadows.length === 0,
    rawShadows.slice(0, 4).join("  |  ") || "menu and modal only, and no card carries one",
  );

  /*
   * No gradients. The standards file says never, and a gradient is how a flat
   * institutional palette starts looking like a consumer app.
   */
  const gradients = portalFiles.filter((f) => /gradient|linear-gradient/.test(codeOnly(f)));
  rec("no portal component uses a gradient", gradients.length === 0, gradients.slice(0, 4).join(", ") || "none");

  /*
   * text-transform is not how sentence case is enforced. A CSS transform makes
   * the DOM disagree with the screen, which breaks screen readers and copy and
   * paste, and lets voice-audit read one thing while a person sees another.
   * The one legitimate use is the column header class in the token file.
   */
  const transforms = portalFiles.filter((f) => /\buppercase\b|\bcapitalize\b/.test(codeOnly(f)));
  rec(
    "sentence case is written, not CSS transformed",
    transforms.length === 0,
    transforms.slice(0, 6).join(", ") ||
      "the only uppercase treatments are .portal-kicker and .portal-column-header",
  );

  /*
   * THIS PINNED THE OLD STANDARDS FILE'S 12px PHONE CARD UNTIL 2026-10-08.
   * It read "the mobile shape overrides live in the token file", and asserted
   * --radius-card: 12px inside the max-width media query. Design V10
   * (operator rulings of 2026-10-07) forbids rounded panels and makes buttons
   * 2px at every width, so the phone override is gone and this asserts the V10
   * rule instead: no radius token rounds more than 2px, at any width, and no
   * media query rounds anything. The rendered result is v10-layout-audit's.
   */
  {
    const radiusTokens = [...portalCss.matchAll(/--radius-[a-z-]+:\s*(\d+(?:\.\d+)?)px/g)];
    const tooRound = radiusTokens.filter((m) => Number(m[1]) > 2).map((m) => m[0]);
    rec(
      "no radius token rounds more than 2px, at any width (Design V10)",
      radiusTokens.length > 0 && tooRound.length === 0,
      tooRound.join(", ") || `${radiusTokens.length} radius tokens, none above 2px`,
    );
    const phoneBlock = portalCss.match(/@media \(max-width: 767px\)\s*\{[\s\S]*?\n\}/)?.[0] ?? "";
    rec(
      "and the phone does not round anything a desktop does not",
      !/--radius-/.test(phoneBlock),
      /--radius-/.test(phoneBlock) ? "a radius override sits inside the phone media query" : "",
    );
  }

  /*
   * REPLACED 2026-10-08, operator ruling: this asserted tabular numerals on the
   * whole portal surface. In Inter that feature widens the hyphen (5.98px to
   * 8.44px at 13px) and spaced out "F-29811" and every email address. The
   * surfaces are proportional now and tables keep tabular figures; both halves
   * are asserted, so the global setting cannot come back.
   */
  const surfaceRule = portalCss.match(/\.portal-surface \{[^}]*\}/)?.[0] ?? "";
  rec(
    "figures are proportional on the portal surface, so a hyphen is not widened",
    /font-variant-numeric: normal/.test(surfaceRule) && !/tabular-nums/.test(surfaceRule),
    surfaceRule ? "" : "no .portal-surface rule found",
  );
  rec(
    "and on the account and order surfaces, while table cells keep tabular figures",
    /\.v10-phone-ground,\s*\.v10-phone-ground-centred,\s*\.v10-proportional \{\s*font-variant-numeric: normal;/.test(portalCss) &&
      /:where\(td, th\)[^{]*\{\s*font-variant-numeric: tabular-nums;/.test(portalCss),
  );

  /*
   * The faces are files in the repository since Robert's ruling of 2026-10-25
   * (next/font/local; board 40173467851's server never started on a Google
   * font fetch). The italic check names the new shape, and each declared file
   * must exist, so a path that resolves to nothing is a red rather than a
   * build that falls back to a synthesised oblique.
   */
  const layout = readSource("src/app/layout.tsx");
  const italicPath = layout.match(/\{ path: "(\.\.\/fonts\/[^"]+\.woff2)", weight: "400 700", style: "italic" \}/)?.[1] ?? null;
  rec(
    "the italic face is loaded for the portal's italic text",
    italicPath !== null && existsSync(join("src/app", italicPath)),
    italicPath ? `a synthesised oblique on small text is the mush this system exists to avoid (${italicPath})` : "no italic file declared in the layout's localFont src",
  );
  /*
   * THE ABSENT DATA CHIP IS UPRIGHT. Robert's answer 2 of 7099393468,
   * 2026-11-23: it was italic, so every screen showing one loaded the 51,636
   * byte italic face, which was all of /partner's excess over its budget. It
   * keeps the secondary colour, which contrast-audit already measures.
   */
  {
    const primitives = readSource("src/components/portal/design/Primitives.tsx");
    const chip = primitives.match(/export function AbsentChip[\s\S]*?className="([^"]*)"/)?.[1] ?? null;
    rec(
      "the absent data chip is upright and in the secondary text colour",
      chip !== null && !/\bitalic\b/.test(chip) && chip.includes("text-[var(--secondary)]"),
      chip === null ? "AbsentChip's className was not found" : `className is "${chip}"`,
    );
  }
  /*
   * THE LOCKUP IS SERVED AT TWICE ITS DRAWN HEIGHT. Robert's answer 3 of
   * 7099393468, 2026-11-23. The tiers are the declaration in wordmark-sizes.ts;
   * every file it names must exist at exactly that size, read off the PNG's
   * own header, because a missing file would render a broken image on every
   * screen and a wrong one would be soft or heavy with nothing else noticing.
   */
  {
    const sizes = readSource("src/components/brand/wordmark-sizes.ts");
    const tiers = (sizes.match(/WORDMARK_TIERS = \[([^\]]*)\]/)?.[1] ?? "")
      .split(",").map((s) => Number(s.trim())).filter((n) => Number.isInteger(n) && n > 0);
    const wrong = [];
    for (const base of ["logo", "logo-dark"]) {
      for (const tier of tiers) {
        const h = tier * 2;
        const w = Math.round((h * 2262) / 1147);
        const file = join("public", "brand", `${base}-h${h}.png`);
        if (!existsSync(file)) { wrong.push(`${file} is missing`); continue; }
        const head = readFileSync(file);
        const fw = head.readUInt32BE(16);
        const fh = head.readUInt32BE(20);
        if (fw !== w || fh !== h) wrong.push(`${file} is ${fw} x ${fh}, not ${w} x ${h}`);
      }
    }
    rec(
      `the lockup is served at twice each drawn height (${tiers.length} tiers, ${tiers.length * 2} files)`,
      tiers.length > 0 && wrong.length === 0,
      tiers.length === 0 ? "no tiers read from wordmark-sizes.ts" : wrong.join("; ") + (wrong.length ? ". Run npx tsx scripts/wordmark-sizes.mjs" : ""),
    );
    const wordmark = readSource("src/components/brand/Wordmark.tsx");
    rec(
      "and the Wordmark serves the resized copy, not the delivered original",
      wordmark.includes("wordmarkSrc(height, onDark)") && !/"\/brand\/logo(-dark)?\.png"/.test(wordmark),
      "Wordmark.tsx must take its src from wordmarkSrc",
    );
  }
  const declared = [...layout.matchAll(/\{ path: "(\.\.\/fonts\/[^"]+\.woff2)"/g)].map((m) => m[1]);
  rec(
    "the upright and italic files are both declared and both on disk",
    declared.length === 2 && declared.every((p) => existsSync(join("src/app", p))),
    declared.join(", ") || "none declared",
  );
  const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
      const p = join(dir, name).replace(/\\/g, "/");
      return statSync(p).isDirectory() ? walk(p) : /\.(tsx?|css)$/.test(name) ? [p] : [];
    });
  const sourceFiles = walk("src");
  const googleFont = sourceFiles.filter((f) => /from "next\/font\/google"/.test(readSource(f)));
  rec(
    "no source file loads a font from Google's servers",
    googleFont.length === 0 && /from "next\/font\/local"/.test(layout),
    googleFont.length ? googleFont.join(", ") : "the layout loads next/font/local",
  );
}

/*
 * EVERY var(--name) A PORTAL FILE USES IS DEFINED. 2026-10-29: three portal
 * files coloured their error lines with var(--bad), a token no stylesheet has
 * ever defined, so the alert rendered in the inherited ink rather than red and
 * every check above passed, because none of them asked whether a name exists.
 *
 * The defined set is derived, not typed: the stylesheets the root layout
 * imports, followed through their relative @imports, plus any custom property
 * a portal file sets inline. A use with a fallback, var(--x, y), is counted
 * apart and accepted only when its fallback is itself a defined token, and the
 * count is printed so the allowance cannot grow unseen.
 */
{
  const layoutSrc = readSource("src/app/layout.tsx");
  const sheets = [];
  const queue = [...layoutSrc.matchAll(/import "\.\/([^"]+\.css)"/g)].map((m) => join("src/app", m[1]).replace(/\\/g, "/"));
  while (queue.length) {
    const sheet = queue.shift();
    if (sheets.includes(sheet) || !existsSync(sheet)) continue;
    sheets.push(sheet);
    const dir = sheet.split("/").slice(0, -1).join("/");
    for (const m of readSource(sheet).matchAll(/@import "(\.{1,2}\/[^"]+\.css)"/g)) {
      const parts = `${dir}/${m[1]}`.split("/");
      const resolved = [];
      for (const part of parts) {
        if (part === "..") resolved.pop();
        else if (part !== ".") resolved.push(part);
      }
      queue.push(resolved.join("/"));
    }
  }
  const defined = new Set();
  for (const sheet of sheets) for (const m of readSource(sheet).matchAll(/(--[A-Za-z0-9_-]+)\s*:/g)) defined.add(m[1]);
  for (const f of portalFiles) for (const m of codeOnly(f).matchAll(/["'](--[A-Za-z0-9_-]+)["']\s*:/g)) defined.add(m[1]);

  /* Comments blanked but their newlines kept, so a finding names the real source line. */
  const keepLines = (text) => text.replace(/[^\n]/g, " ");
  const codeKeepingLines = (path) =>
    readSource(path)
      .replace(/\{\/\*[\s\S]*?\*\/\}/g, keepLines)
      .replace(/\/\*[\s\S]*?\*\//g, keepLines)
      .split("\n")
      .map((line) => (/^\s*\/\//.test(line) ? "" : line))
      .join("\n");
  const undefinedUses = [];
  let withFallback = 0;
  for (const f of portalFiles) {
    codeKeepingLines(f)
      .split("\n")
      .forEach((line, i) => {
        for (const m of line.matchAll(/var\((--[A-Za-z0-9_-]+)\s*(?:,\s*([^)]*))?\)/g)) {
          if (defined.has(m[1])) continue;
          const fallback = m[2]?.trim();
          const fallbackToken = fallback && /^var\((--[A-Za-z0-9_-]+)/.exec(fallback)?.[1];
          if (fallbackToken && defined.has(fallbackToken)) {
            withFallback += 1;
            continue;
          }
          undefinedUses.push(`${f}:${i + 1} ${m[1]}`);
        }
      });
  }
  rec(
    "the stylesheets the portal loads define custom properties",
    sheets.length >= 2 && defined.size > 50,
    `${sheets.length} stylesheet(s), ${defined.size} names defined: ${sheets.join(", ")}`,
  );
  rec(
    "every var(--name) a portal file uses is defined",
    undefinedUses.length === 0,
    undefinedUses.length
      ? `${undefinedUses.length} undefined: ${undefinedUses.slice(0, 8).join("  |  ")}`
      : `${portalFiles.length} files read; ${withFallback} use(s) of an undefined name with a defined fallback token`,
  );
}

// =========================================================================

const failed = out.filter((o) => !o.ok);
for (const o of out) console.log(`  ${o.ok ? "PASS" : "FAIL"}: ${o.name}${o.note ? ` (${o.note})` : ""}`);
console.log("");

if (failed.length) {
  console.log(`FAIL: ${failed.length} of ${out.length} checks.`);
  console.log("");
  console.log("A design system stops being a system the first time something escapes it.");
  process.exit(1);
}

console.log(`PASS: ${out.length} checks. The document and the code say the same thing.`);

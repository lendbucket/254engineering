/**
 * A FRANCHISEE IS INVOICED WHAT ITS STATEMENT SAYS (0141). Robert's add-on of
 * 2026-11-29, items 2 and 3: "each franchisee gets one Stripe invoice a month:
 * royalty 7%, brand fund 2%, and the $400 technology fee. Every line matches
 * the statement to the cent. The capacity fee line stays 'Not decided' until
 * FR1 ... Build and prove it in Stripe test mode only. No live invoice goes to
 * anyone without my word." And: "A franchisee with no Stripe customer, no
 * billing email or no statement total is a plain sentence on the screen,
 * never a zero."
 *
 *   A  the invoice math, against literal cents: a statement month of
 *      $1,234.57 is invoiced $86.42 royalty, $24.69 brand fund and $400.00
 *      technology fee, $511.11, each line the statement's own cents; a month
 *      before the fee is two lines; an unknown month and a month owing
 *      nothing are refused in a sentence; the half-up rounding edge.
 *   B  the refusals in plain words, never a zero: an unended month, a second
 *      invoice, no billing email, no Stripe customer, no statement line.
 *   C  test mode only: no key, a live key, a restricted live key, and 254's
 *      own key are refused before a client exists; a test key is taken; the
 *      configuration holds no live approval and names the franchisor.
 *   D  what Stripe is sent and what is read back: send_invoice, never
 *      auto-advanced, pending items excluded, the capacity fee said as Not
 *      decided, every item the line's cents; paid, open and failed read off
 *      Stripe's own test-mode invoice shape; collection says what was
 *      actually collected.
 *   E  the code: the key is asked before new Stripe(; the order path and the
 *      franchise lane import nothing from each other; the writer refuses,
 *      audits, asks Stripe, compares to the cent, then records, in that
 *      order; nothing in src asks Stripe to send; the report and the screen
 *      read collection from the invoices.
 *   F  the database, replayed to 0141: one invoice a month; lines that do not
 *      add up refused; the month, the amounts and the invoice written once;
 *      only the standing moves; never deleted; a failed invoice is open; a
 *      Stripe customer needs its billing email and is written once.
 *   G  the invoices table as a staff list (Robert's answer 8, 2026-11-30):
 *      search, the standing and mode filters, four sorts each way, defaults
 *      for anything outside the vocabulary, and the page and the CSV both
 *      reading the one list function.
 */
import { readdirSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { readSource } from "../lib/read-source.mjs";

const rules = await import("../../src/lib/franchise-invoice-rules.ts");
const statement = await import("../../src/lib/franchise-statement-rules.ts");
const billing = await import("../../src/config/franchise-billing.ts");
const { SUPABASE_REPLAY_STUBS } = await import("../lib/replay-stubs.mjs");

let wrong = 0;
const check = (name, ok, note = "") => {
  if (!ok) wrong += 1;
  console.log(`  ${ok ? "PASS" : "FAIL"}: ${name}${note ? ` (${note})` : ""}`);
};

/* ------------------------------------------------------------- A, the invoice math */
/* Operating since 2026-09-01, so the technology fee is due from 2026-09. A month of $1,234.57. */
const rows = statement.statementRows([{ month: "2026-10", orders: 3, revenueCents: 123_457 }], "2026-09-01", "2026-11");
const oct = rows.find((r) => r.month === "2026-10");
const lines = rules.invoiceLinesFor(oct);
const cents = (key) => (lines.ok ? lines.lines.find((l) => l.key === key)?.amountCents : undefined);
check("A: the royalty line is $86.42, 7% of $1,234.57 rounded half up", cents("royalty") === 8_642, String(cents("royalty")));
check("A: the brand fund line is $24.69, 2% of it", cents("brand_fund") === 2_469, String(cents("brand_fund")));
check("A: the technology fee line is $400.00", cents("technology_fee") === 40_000, String(cents("technology_fee")));
check("A: the invoice totals $511.11", lines.ok && lines.totalCents === 51_111, lines.ok ? String(lines.totalCents) : lines.why);
check(
  "A: and every line is the statement's own cents",
  lines.ok && cents("royalty") === oct.royaltyCents && cents("brand_fund") === oct.brandFundCents && cents("technology_fee") === oct.technologyFeeCents && lines.totalCents === oct.totalCents,
);
check("A: exactly three lines, no capacity fee line", lines.ok && lines.lines.length === 3 && !lines.lines.some((l) => /capacity/i.test(l.description)));
const early = statement.statementRows([{ month: "2026-08", orders: 1, revenueCents: 10_000 }], "2026-09-01", "2026-11").find((r) => r.month === "2026-08");
const earlyLines = rules.invoiceLinesFor(early);
check("A: a month before the technology fee is due is two lines, $7.00 and $2.00", earlyLines.ok && earlyLines.lines.length === 2 && earlyLines.totalCents === 900, JSON.stringify(earlyLines));
/* Half up: 50 cents of revenue at 7% is 3.5 cents, which rounds to 4; at 2% it is 1 cent exactly. */
const half = rules.invoiceLinesFor({ month: "2026-10", orders: 1, revenueCents: 50, royaltyCents: statement.rateOf(50, 700), brandFundCents: statement.rateOf(50, 200), technologyFeeCents: null, totalCents: statement.rateOf(50, 700) + statement.rateOf(50, 200) });
check("A: the half cent rounds up, 4 and 1", half.ok && half.lines[0].amountCents === 4 && half.lines[1].amountCents === 1, JSON.stringify(half));
const unknown = rules.invoiceLinesFor({ month: "2026-10", orders: 2, revenueCents: null, royaltyCents: null, brandFundCents: null, technologyFeeCents: 40_000, totalCents: null });
check("A: a month whose revenue is not known is refused in a sentence", !unknown.ok && /revenue is not known/.test(unknown.why) && !/\$0\.00/.test(unknown.why), unknown.ok ? "taken" : unknown.why);
const nothing = rules.invoiceLinesFor({ month: "2026-10", orders: 0, revenueCents: 0, royaltyCents: 0, brandFundCents: 0, technologyFeeCents: null, totalCents: 0 });
check("A: a month owing nothing is refused, not invoiced at $0.00", !nothing.ok && /Nothing is owed for 2026-10/.test(nothing.why));
const drifted = rules.invoiceLinesFor({ ...oct, totalCents: oct.totalCents + 1 });
check("A: lines that disagree with the statement's total are refused", !drifted.ok && /disagree/.test(drifted.why));

/* ------------------------------------------------------------- G, the invoices table as a staff list */
/*
 * Robert's answer 8 of 2026-11-30 (7279814076): the invoices table sorts,
 * filters, searches and pages before the branch merges (section 2d). Five
 * invoices, each column distinct, so removing any one clause moves a result.
 * The month label is a literal map, so the search on "October 2026" is tested
 * against what the page prints, not against the rules' own formatter.
 */
const inv = (month, number, livemode, totalCents, amountPaidCents, standing) => ({ month, number, stripeInvoiceRef: `in_Test${month.replace("-", "")}`, livemode, totalCents, amountPaidCents, standing });
const SET = [
  inv("2026-07", "A1B2-0001", false, 90_000, 90_000, "paid"),
  inv("2026-08", "A1B2-0002", false, 40_900, 0, "open"),
  inv("2026-09", null, false, 51_111, 0, "failed"),
  inv("2026-10", "A1B2-0004", true, 45_000, 45_000, "paid"),
  inv("2026-11", "A1B2-0005", false, 40_900, 20_000, "open"),
];
const LABEL = { "2026-07": "July 2026", "2026-08": "August 2026", "2026-09": "September 2026", "2026-10": "October 2026", "2026-11": "November 2026" };
const label = (m) => LABEL[m];
const months = (q) => rules.invoiceList(SET, rules.invoiceQueryOf(q), label).map((i) => i.month).join(",");
check("G: the default is every invoice, newest month first", months({}) === "2026-11,2026-10,2026-09,2026-08,2026-07", months({}));
check("G: month ascending when asked", months({ dir: "asc" }) === "2026-07,2026-08,2026-09,2026-10,2026-11", months({ dir: "asc" }));
check("G: the search finds an invoice number", months({ q: "a1b2-0002" }) === "2026-08", months({ q: "a1b2-0002" }));
check("G: the search finds a month as the page prints it", months({ q: "october 2026" }) === "2026-10", months({ q: "october 2026" }));
check("G: the search finds the Stripe reference of an invoice with no number", months({ q: "in_Test202609" }) === "2026-09", months({ q: "in_Test202609" }));
check("G: the standing filter keeps only that standing", months({ standing: "open" }) === "2026-11,2026-08", months({ standing: "open" }));
check("G: the mode filter keeps only live", months({ mode: "live" }) === "2026-10", months({ mode: "live" }));
check("G: and only test", months({ mode: "test" }) === "2026-11,2026-09,2026-08,2026-07", months({ mode: "test" }));
check("G: sort by total ascending, a tie newest month first", months({ sort: "total" }) === "2026-11,2026-08,2026-10,2026-09,2026-07", months({ sort: "total" }));
check("G: sort by paid descending", months({ sort: "paid", dir: "desc" }) === "2026-07,2026-10,2026-11,2026-09,2026-08", months({ sort: "paid", dir: "desc" }));
check("G: sort by standing reads the label, Failed before Open before Paid", months({ sort: "standing" }) === "2026-09,2026-11,2026-08,2026-10,2026-07", months({ sort: "standing" }));
check("G: filters and search together", months({ standing: "paid", q: "a1b2" }) === "2026-10,2026-07", months({ standing: "paid", q: "a1b2" }));
const odd = rules.invoiceQueryOf({ standing: "lost", mode: "both", sort: "margin", dir: "sideways" });
check("G: a value outside each vocabulary falls back to the default", odd.standing === "all" && odd.mode === "all" && odd.sort === "month" && odd.dir === "desc", JSON.stringify(odd));
check("G: a narrowing query says so, and the default does not", rules.invoiceQueryNarrows(rules.invoiceQueryOf({ mode: "test" })) && !rules.invoiceQueryNarrows(rules.invoiceQueryOf({ sort: "total" })));
check("G: the page's month label is October 2026 for 2026-10", rules.invoiceMonthLabel("2026-10") === "October 2026", rules.invoiceMonthLabel("2026-10"));

const pageSrc = readSource("src/app/portal/(app)/franchisees/page.tsx");
check("G: the page lists the invoices through invoiceList with the page's month label", /invoiceList\(billing\.billing\.invoices, invoiceQuery, invoiceMonthLabel\)/.test(pageSrc));
check(
  "G: its controls keep the franchisee open, and Clear does too",
  /keep=\{\{ id: f\.id \}\}/.test(pageSrc) && /clearHref=\{`\/portal\/franchisees\?id=\$\{f\.id\}`\}/.test(pageSrc),
);
check("G: it pages the list", /rows=\{invoicesShown\}/.test(pageSrc) && /<Pager page=\{invoicePage\}/.test(pageSrc));
const routeSrc = readSource("src/app/api/portal/franchisees/route.ts");
check(
  "G: the CSV is the same list: invoiceList on the request's query, its rows from that list",
  /invoiceList\(b\.invoices, iq, invoiceMonthLabel\)/.test(routeSrc) && /rows: listed\.map\(/.test(routeSrc) && !/rows: b\.invoices\.map\(/.test(routeSrc),
);

/* ------------------------------------------------------------- B, plain sentences */
const facts = {
  legalName: "Proof Franchise LLC",
  status: "operating",
  billingEmail: "accounts@example.com",
  stripeCustomerRef: "cus_TestProof1",
  month: "2026-10",
  currentMonth: "2026-11",
  row: oct,
  existing: null,
};
check("B: an ended month with everything recorded may be invoiced", rules.invoiceRefusal(facts) === null, rules.invoiceRefusal(facts) ?? "null");
check("B: the month in progress is refused", /2026-11 is not over yet/.test(rules.invoiceRefusal({ ...facts, month: "2026-11" }) ?? ""));
check("B: a second invoice for a month is refused, naming the first", /already has an invoice for 2026-10 \(in_TestFirst\)/.test(rules.invoiceRefusal({ ...facts, existing: { stripeInvoiceRef: "in_TestFirst" } }) ?? ""));
const noEmail = rules.invoiceRefusal({ ...facts, billingEmail: null, stripeCustomerRef: null }) ?? "";
check("B: no billing email is a sentence", /No billing email is recorded for Proof Franchise LLC/.test(noEmail), noEmail);
const noCustomer = rules.invoiceRefusal({ ...facts, stripeCustomerRef: null }) ?? "";
check("B: no Stripe customer is a sentence", /Proof Franchise LLC has no Stripe customer yet/.test(noCustomer), noCustomer);
check("B: no statement line is a sentence", /has no line for 2026-10/.test(rules.invoiceRefusal({ ...facts, row: undefined }) ?? ""));
check("B: a garbled month is refused", /Name the month/.test(rules.invoiceRefusal({ ...facts, month: "2026-13" }) ?? ""));
const all = [noEmail, noCustomer, ...rules.billingSentences({ legalName: "Proof Franchise LLC", billingEmail: null, stripeCustomerRef: null })];
check("B: none of those sentences is a zero", all.every((s) => s.length > 20 && !/\$0|0\.00|\b0 cents/.test(s)));
check("B: a franchisee with both recorded has nothing missing", rules.billingSentences(facts).length === 0);
check("B: a billing email is lower cased and checked", rules.billingEmailOf("  Accounts@Example.COM ") === "accounts@example.com" && rules.billingEmailOf("not an email") === null);

/* ------------------------------------------------------------------ C, test mode */
check("C: no key is refused", /is not set/.test(rules.franchiseKeyRefusal(undefined, undefined) ?? ""));
check("C: a live secret key is refused while no live approval is recorded", /not a test key/.test(rules.franchiseKeyRefusal("sk_live_proof", undefined) ?? ""));
check("C: so is a restricted live key", /not a test key/.test(rules.franchiseKeyRefusal("rk_live_proof", undefined) ?? ""));
check("C: so is a key of no known kind", /not a test key/.test(rules.franchiseKeyRefusal("pk_test_proof", undefined) ?? ""));
check("C: 254's own key is refused, even a test one", /254 Engineering LLC's account/.test(rules.franchiseKeyRefusal("sk_test_same", "sk_test_same") ?? ""));
check("C: a test key for the franchisor is taken", rules.franchiseKeyRefusal("sk_test_franchisor", "sk_test_firm") === null);
check("C: and a restricted test key", rules.franchiseKeyRefusal("rk_test_franchisor", undefined) === null);
check("C: a test key's invoices fall due in the test value, 30 days", rules.daysUntilDueFor("sk_test_franchisor") === 30);
check("C: no live approval is recorded (Robert, item 2: no live invoice without his word)", billing.FRANCHISE_BILLING.liveApproval === null);
check("C: when a live invoice falls due is not ruled", billing.FRANCHISE_BILLING.liveDaysUntilDue === null);
check("C: Stripe is never asked to send one", billing.FRANCHISE_BILLING.sendsEmail === false);
check("C: the account is the franchisor's own, by its own variable", billing.FRANCHISE_BILLING.accountHolder === "Craftline Brands Franchising LLC" && billing.FRANCHISE_BILLING.secretKeyVariable === "FRANCHISE_STRIPE_SECRET_KEY");

/* ------------------------------------------------------- D, Stripe, out and back */
const create = rules.invoiceCreateParams({ customerRef: "cus_TestProof1", franchiseeId: "f-1", month: "2026-10", daysUntilDue: 30 });
check("D: the invoice is sent for payment, not charged", create.collection_method === "send_invoice" && create.days_until_due === 30);
check("D: never auto-advanced, and stray pending items are excluded", create.auto_advance === false && create.pending_invoice_items_behavior === "exclude");
check("D: the capacity fee is said as Not decided, waiting on FR1", /Engineering capacity fee: Not decided/.test(create.description) && /FR1/.test(create.description));
check("D: it carries the franchise kind, the franchisee and the month", create.metadata.kind === "franchise_billing" && create.metadata.franchisee_id === "f-1" && create.metadata.month === "2026-10");
const items = lines.ok ? lines.lines.map((line) => rules.invoiceItemParams({ customerRef: "cus_TestProof1", invoiceRef: "in_TestProof1", franchiseeId: "f-1", month: "2026-10", line })) : [];
check("D: each item is its line's cents, on that invoice", items.length === 3 && items.map((i) => i.amount).join(",") === "8642,2469,40000" && items.every((i) => i.invoice === "in_TestProof1"));
check("D: one idempotency key per franchisee, month and part", rules.invoiceIdempotencyKey("f-1", "2026-10", "royalty") === "franchise-invoice:f-1:2026-10:royalty");
/* Stripe's own test-mode invoice shape, the fields this platform reads. */
const stripeInvoice = (over) => ({ id: "in_TestProof1", object: "invoice", livemode: false, status: "open", total: 51_111, amount_paid: 0, attempted: false, number: "PROOF-0001", hosted_invoice_url: "https://invoice.stripe.com/i/test", ...over });
const open = rules.invoiceReadOf(stripeInvoice({}));
check("D: an open test invoice reads open, test mode, its total", open.status === "open" && open.livemode === false && open.totalCents === 51_111 && rules.invoiceStanding(open.status, open.paymentFailed) === "open");
const paid = rules.invoiceReadOf(stripeInvoice({ status: "paid", amount_paid: 51_111, attempted: true }));
check("D: a paid one reads paid, with what was paid", rules.invoiceStanding(paid.status, paid.paymentFailed) === "paid" && paid.amountPaidCents === 51_111);
const failed = rules.invoiceReadOf(stripeInvoice({ attempted: true }));
check("D: an open one whose payment was tried reads failed", rules.invoiceStanding(failed.status, failed.paymentFailed) === "failed");
check("D: a status Stripe does not use reads as unknown, not as open", rules.invoiceReadOf(stripeInvoice({ status: "deleted" })).status === null);
const recorded = [
  { month: "2026-10", totalCents: 51_111, amountPaidCents: 51_111, standing: "paid" },
  { month: "2026-10", totalCents: 40_900, amountPaidCents: 0, standing: "open" },
  { month: "2026-10", totalCents: 40_000, amountPaidCents: 0, standing: "failed" },
  { month: "2026-10", totalCents: 99_999, amountPaidCents: 0, standing: "void" },
  { month: "2026-09", totalCents: 40_000, amountPaidCents: 40_000, standing: "paid" },
];
const c = rules.collectionFor(recorded, "2026-10");
check("D: collection counts paid, open and failed, and leaves a void out", c.invoiced === 3 && c.paid === 1 && c.open === 1 && c.failed === 1, JSON.stringify(c));
check("D: and collects only what was paid, $511.11 of $1,320.11", c.collectedCents === 51_111 && c.invoicedCents === 132_011);
check("D: its line says what was actually collected", rules.collectionLine(c, "October 2026") === "$511.11 collected of $1,320.11 invoiced for October 2026, across 3 invoices: 1 paid, 1 open, 1 failed.", rules.collectionLine(c, "October 2026"));
check("D: a month with no invoice says so, not $0.00", rules.collectionLine(rules.collectionFor(recorded, "2026-08"), "August 2026") === "No invoice has been issued for August 2026, so nothing has been collected for it.");

/* ------------------------------------------------------------------ E, the code */
const strip = (s) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
const adapter = strip(readSource("src/lib/franchise-stripe.ts"));
const asked = adapter.indexOf("franchiseKeyRefusal(key, process.env.STRIPE_SECRET_KEY)");
check("E: the key is asked before a Stripe client exists", asked > 0 && asked < adapter.indexOf("new Stripe("), String(asked));
check("E: the client is built from the franchisor's variable alone", /process\.env\[FRANCHISE_BILLING\.secretKeyVariable\]/.test(adapter) && (adapter.match(/process\.env\.STRIPE_SECRET_KEY/g) ?? []).length === 1 && (adapter.match(/new Stripe\(/g) ?? []).length === 1);
check("E: and never cached, so a changed key is the key asked about", !/let client|client = new Stripe/.test(adapter));
check("E: the order path imports nothing from the franchise lane", !/franchise-/.test(readSource("src/lib/payments-stripe.ts")));
check("E: and the franchise lane imports nothing from the order path", !/payments-stripe|from "\.\/payments"/.test(adapter));
const writer = strip(readSource("src/lib/franchise-invoices.ts"));
const issue = writer.slice(writer.indexOf("export async function issueMonthlyInvoice"), writer.indexOf("export async function readInvoiceStanding"));
const order = ["invoiceRefusal(", "writeAuditOrRefuse(", "stripe.issueInvoice(", "made.totalCents !== lines.totalCents", 'from("eng_franchise_invoices").insert('].map((s) => issue.indexOf(s));
check("E: the writer refuses, audits, asks Stripe, compares to the cent, then records", order.every((i, n) => i > 0 && (n === 0 || i > order[n - 1])), order.join(" < "));
check("E: and records the lines it computed, not Stripe's arithmetic", /royalty_cents: lines\.lines\.find\(\(l\) => l\.key === "royalty"\)!\.amountCents/.test(issue));
const src = readdirSync("src", { recursive: true }).filter((f) => /\.(ts|tsx)$/.test(String(f)));
const senders = src.filter((f) => /sendInvoice|invoices\.send/.test(strip(readSource(join("src", String(f))))));
check("E: nothing in src asks Stripe to send an invoice", senders.length === 0, senders.join(", ") || `${src.length} files read`);
const report = strip(readSource("src/lib/franchisor-report.ts"));
check("E: the franchisor report reads collection from the franchise invoices", /invoicesForMany\(franchiseeIds\)/.test(report) && /collectionFor\(/.test(report) && !/eng_order_payments/.test(report));
const page = readSource("src/app/portal/(app)/franchisees/page.tsx");
check("E: the screen says what was collected and each franchisee's invoice", /collectionLine\(report\.report\.collectedLastMonth/.test(page) && /"Not invoiced"/.test(page) && /billing\.billing\.missing\.map/.test(page));
const route = readSource("src/app/api/portal/franchisees/route.ts");
check("E: the route's four billing acts call the writers", ["recordBillingEmail(", "createStripeCustomer(", "issueMonthlyInvoice(", "readInvoiceStanding("].every((s) => route.includes(s)));

/* -------------------------------------------------------------- F, the database */
const DIR = "supabase/migrations";
const files = readdirSync(DIR).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort();
const at = files.indexOf("0141_a_franchisee_is_invoiced_what_its_statement_says.sql");
check("F: 0141 is in the chain", at >= 0);
const db = new PGlite();
await db.exec(SUPABASE_REPLAY_STUBS);
for (const f of files.slice(0, at)) await db.exec(readSource(join(DIR, f)));
const P = "00000000-0000-4000-8000-0000000000c1";
await db.exec(`insert into auth.users (id) values ('${P}');
  insert into eng_profiles (id, email, display_name, role, status) values ('${P}', 'invoice-proof@audit-probe.invalid', 'Proof Admin', 'admin', 'active')`);
const one = async (sql) => (await db.query(sql)).rows[0];
const BEFORE = (await one(`insert into eng_franchisees (legal_name) values ('Proof Before 0141 LLC') returning id`)).id;
await db.exec(readSource(join(DIR, files[at])));
const refused = (sql) => db.exec(sql).then(() => "").catch((e) => String(e.message));
const before = await one(`select billing_email, stripe_customer_ref from eng_franchisees where id = '${BEFORE}'`);
check("F: a franchisee recorded before 0141 has neither, and is untouched", before.billing_email === null && before.stripe_customer_ref === null);
const F = (await one(`insert into eng_franchisees (legal_name) values ('Proof Invoice LLC') returning id`)).id;
check("F: a Stripe customer with no billing email is refused", (await refused(`update eng_franchisees set stripe_customer_ref = 'cus_TestA', stripe_customer_livemode = false where id = '${F}'`)).includes("eng_franchisees_stripe_customer_whole"));
check("F: an upper cased billing email is refused", (await refused(`update eng_franchisees set billing_email = 'Accounts@Example.com' where id = '${F}'`)).includes("eng_franchisees_billing_email_shape"));
check("F: the email and then its customer are taken", (await refused(`update eng_franchisees set billing_email = 'accounts@example.com' where id = '${F}'`)) === "" && (await refused(`update eng_franchisees set stripe_customer_ref = 'cus_TestA', stripe_customer_livemode = false where id = '${F}'`)) === "");
check("F: the customer is written once", (await refused(`update eng_franchisees set stripe_customer_ref = 'cus_TestB' where id = '${F}'`)).includes("recorded once"));
const ins = (month, ref, r, b, t, total, extra = "") =>
  `insert into eng_franchise_invoices (franchisee_id, month, stripe_invoice_ref, livemode, royalty_cents, brand_fund_cents, technology_fee_cents, total_cents, stripe_status, issued_by${extra ? ", " + extra.split("=")[0] : ""})
   values ('${F}', '${month}', '${ref}', false, ${r}, ${b}, ${t}, ${total}, 'open', '${P}'${extra ? ", " + extra.split("=")[1] : ""})`;
check("F: the invoice the rules computed is taken", (await refused(ins("2026-10", "in_TestOct", 8_642, 2_469, 40_000, 51_111))) === "");
check("F: a second invoice for the same month is refused", (await refused(ins("2026-10", "in_TestOct2", 8_642, 2_469, 40_000, 51_111))).includes("eng_franchise_invoices_one_a_month"));
check("F: lines that do not add up are refused", (await refused(ins("2026-09", "in_TestSep", 8_642, 2_469, 40_000, 51_112))).includes("eng_franchise_invoices_lines_add_up"));
check("F: a month owing nothing is refused", (await refused(ins("2026-08", "in_TestAug", 0, 0, "null", 0))).includes("total_cents"));
check("F: a month that is not a month is refused", (await refused(ins("2026-13", "in_TestBad", 1, 1, "null", 2))).includes("month"));
const OCT = (await one(`select id from eng_franchise_invoices where stripe_invoice_ref = 'in_TestOct'`)).id;
check("F: its total is written once", (await refused(`update eng_franchise_invoices set royalty_cents = 8643, total_cents = 51112 where id = '${OCT}'`)).includes("written once"));
/*
 * One column at a time, and the message read, because the guard is a BEFORE
 * trigger and fires ahead of the lines-add-up check: a guard missing that
 * column lets the row reach the check, which answers with its own name
 * instead. Moving two guarded columns together proves nothing about either
 * (the first version moved royalty with the total, then royalty with the brand
 * fund, and an injection taking royalty out of the guard stayed green both
 * times behind the other column).
 */
for (const [column, value] of [["royalty_cents", 8_643], ["brand_fund_cents", 2_470], ["technology_fee_cents", 39_999]]) {
  const said = await refused(`update eng_franchise_invoices set ${column} = ${value} where id = '${OCT}'`);
  check(`F: ${column} alone is refused by the guard, not by the add-up check`, said.includes("written once"), said.slice(0, 90));
}
check("F: its mode is written once", (await refused(`update eng_franchise_invoices set livemode = true where id = '${OCT}'`)).includes("written once"));
check("F: so is its month", (await refused(`update eng_franchise_invoices set month = '2026-09' where id = '${OCT}'`)).includes("written once"));
check("F: so is its Stripe invoice", (await refused(`update eng_franchise_invoices set stripe_invoice_ref = 'in_TestOther' where id = '${OCT}'`)).includes("written once"));
check("F: a failed payment on an open invoice is taken", (await refused(`update eng_franchise_invoices set payment_failed = true where id = '${OCT}'`)) === "");
check("F: a paid invoice cannot also be failed", (await refused(`update eng_franchise_invoices set stripe_status = 'paid', amount_paid_cents = 51111 where id = '${OCT}'`)).includes("eng_franchise_invoices_failed_is_open"));
check("F: its standing moves to paid with what was paid", (await refused(`update eng_franchise_invoices set stripe_status = 'paid', payment_failed = false, amount_paid_cents = 51111, status_read_at = now() where id = '${OCT}'`)) === "");
check("F: paid cannot exceed the total", (await refused(`update eng_franchise_invoices set amount_paid_cents = 51112 where id = '${OCT}'`)).includes("eng_franchise_invoices_paid_within"));
check("F: an invoice is never deleted", (await refused(`delete from eng_franchise_invoices where id = '${OCT}'`)).includes("never deleted"));
check("F: and the table is closed to anon and authenticated", (await one(`select has_table_privilege('anon', 'eng_franchise_invoices', 'select') as a, has_table_privilege('authenticated', 'eng_franchise_invoices', 'select') as b`)).a === false);
check("F: with row level security on", (await one(`select relrowsecurity as on from pg_class where relname = 'eng_franchise_invoices'`)).on === true);

console.log(wrong === 0 ? "PASS: a franchisee is invoiced what its statement says." : `FAIL: ${wrong} check(s).`);
process.exit(wrong === 0 ? 0 : 1);

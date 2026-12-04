import { FRANCHISE_BILLING, FRANCHISE_BILLING_KIND } from "@/config/franchise-billing";
import { feeSentence } from "@/config/franchise-fees";
import { CAPACITY_FEE_LINE, type StatementRow } from "./franchise-statement-rules";
import { formatInFirmZone } from "./firm-calendar";
import { firmName } from "./launch";

/**
 * THE MONTHLY FRANCHISE INVOICE, THE PURE HALF. Robert's add-on of
 * 2026-11-29, item 2: "From the existing statements, each franchisee gets one
 * Stripe invoice a month: royalty 7%, brand fund 2%, and the $400 technology
 * fee. Every line matches the statement to the cent. The capacity fee line
 * stays 'Not decided' until FR1."
 *
 * THE INVOICE IS THE STATEMENT ROW, NOT A SECOND COMPUTATION. invoiceLinesFor
 * takes the row franchise-statement-rules.ts computed and copies its cents;
 * nothing here multiplies a rate, so the invoice and the statement cannot
 * disagree by a rounding. The proof injects a line one cent off and watches it
 * go red.
 *
 * WHAT IS REFUSED, EACH IN A SENTENCE, NEVER AS A ZERO (item 3): a month not
 * yet over, a month already invoiced, no billing email, no Stripe customer, a
 * month the statement has no line for, a month whose revenue is not known, and
 * a month on which nothing is owed.
 *
 * The writes are in franchise-invoices.ts and the Stripe calls in
 * franchise-stripe.ts. Test mode only: src/config/franchise-billing.ts.
 */

export type InvoiceLineKey = "royalty" | "brand_fund" | "technology_fee";
export type InvoiceLine = { key: InvoiceLineKey; description: string; amountCents: number };

const dollars = (cents: number) => (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });

/** The capacity fee, said on every invoice as the statement says it, and never a line with an amount. */
export const INVOICE_CAPACITY_NOTE = `Engineering capacity fee: ${CAPACITY_FEE_LINE}`;

/**
 * The invoice lines for one statement month, copied from the statement row.
 * Royalty and brand fund are always lines, because the statement always has
 * them; the technology fee is a line only in a month the statement says it is
 * due.
 */
export function invoiceLinesFor(row: StatementRow): { ok: true; lines: InvoiceLine[]; totalCents: number } | { ok: false; why: string } {
  if (row.revenueCents === null || row.royaltyCents === null || row.brandFundCents === null || row.totalCents === null) {
    return {
      ok: false,
      why: `The statement for ${row.month} has no total: an earning order in the territory carries no total, so the revenue is not known. Nothing is invoiced until it is.`,
    };
  }
  const lines: InvoiceLine[] = [
    { key: "royalty", description: `Royalty, ${feeSentence("royalty")}, on ${dollars(row.revenueCents)} for ${row.month}`, amountCents: row.royaltyCents },
    { key: "brand_fund", description: `Brand fund, ${feeSentence("brandFund")}, on ${dollars(row.revenueCents)} for ${row.month}`, amountCents: row.brandFundCents },
  ];
  if (row.technologyFeeCents !== null) {
    lines.push({ key: "technology_fee", description: `Technology fee for ${row.month}`, amountCents: row.technologyFeeCents });
  }
  const totalCents = lines.reduce((sum, l) => sum + l.amountCents, 0);
  if (totalCents !== row.totalCents) {
    return { ok: false, why: `The lines for ${row.month} add to ${dollars(totalCents)} and the statement says ${dollars(row.totalCents)}. Nothing is invoiced while they disagree.` };
  }
  if (totalCents <= 0) return { ok: false, why: `Nothing is owed for ${row.month}, so no invoice is made.` };
  return { ok: true, lines, totalCents };
}

export type InvoiceFacts = {
  legalName: string;
  status: string;
  billingEmail: string | null;
  stripeCustomerRef: string | null;
  /** The month asked for, YYYY-MM. */
  month: string;
  /** The current firm month, YYYY-MM. */
  currentMonth: string;
  /** The statement row for that month, if the statement has one. */
  row: StatementRow | undefined;
  /** The invoice already on record for that month, if any. */
  existing: { stripeInvoiceRef: string } | null;
};

/** Null when the month may be invoiced; otherwise the sentence that says why not. */
export function invoiceRefusal(f: InvoiceFacts): string | null {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(f.month)) return "Name the month to invoice, as a year and month.";
  if (f.month >= f.currentMonth) return `${f.month} is not over yet. A month is invoiced once it has ended, so its revenue is final.`;
  if (f.existing) return `${f.legalName} already has an invoice for ${f.month} (${f.existing.stripeInvoiceRef}). Each franchisee gets one a month.`;
  const missing = billingSentences(f);
  if (missing.length) return missing.join(" ");
  if (!f.row) return `The statement for ${f.legalName} has no line for ${f.month}: no order in its territory and no technology fee due, so nothing is owed.`;
  const lines = invoiceLinesFor(f.row);
  return lines.ok ? null : lines.why;
}

/** What a franchisee's record lacks before it can be invoiced, as plain sentences. Empty when nothing is missing. */
export function billingSentences(f: Pick<InvoiceFacts, "legalName" | "billingEmail" | "stripeCustomerRef">): string[] {
  const said: string[] = [];
  if (!f.billingEmail) said.push(`No billing email is recorded for ${f.legalName}. Record one before it can be invoiced.`);
  if (!f.stripeCustomerRef) {
    said.push(
      f.billingEmail
        ? `${f.legalName} has no Stripe customer yet. Create it from the billing email before it can be invoiced.`
        : `${f.legalName} has no Stripe customer yet, and one is made only from a billing email.`,
    );
  }
  return said;
}

/** A billing email as it may be recorded, or null when it is not one. */
export function billingEmailOf(input: string): string | null {
  const v = input.trim().toLowerCase();
  if (v.length > 254) return null;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? v : null;
}

/* ----------------------------------------------------------------- the key */

/**
 * Null when a Stripe client may be built from this key; otherwise why not.
 * Asked before a client exists, so a refused key sends nothing to Stripe.
 *
 *   - no key: nothing can be made.
 *   - the same key as 254's own (STRIPE_SECRET_KEY): that is 254 Engineering
 *     LLC's account, and royalties are owed to the franchisor.
 *   - a live key while liveApproval is null: "No live invoice goes to anyone
 *     without my word."
 */
export function franchiseKeyRefusal(key: string | undefined, firmKey: string | undefined, liveApproval: unknown = FRANCHISE_BILLING.liveApproval): string | null {
  if (!key) return `${FRANCHISE_BILLING.secretKeyVariable} is not set, so no franchise invoice can be made. Nothing was sent to Stripe.`;
  if (firmKey && key === firmKey) {
    return `${FRANCHISE_BILLING.secretKeyVariable} is the same key as STRIPE_SECRET_KEY, which is ${firmName()}'s account. Franchise invoices come from ${FRANCHISE_BILLING.accountHolder}'s own account. Nothing was sent to Stripe.`;
  }
  const test = key.startsWith("sk_test_") || key.startsWith("rk_test_");
  if (test) return null;
  if (liveApproval === null) {
    return `${FRANCHISE_BILLING.secretKeyVariable} is not a test key, and no live franchise invoice goes to anyone without Robert's word (src/config/franchise-billing.ts). Nothing was sent to Stripe.`;
  }
  if (FRANCHISE_BILLING.liveDaysUntilDue === null) {
    return "When a live franchise invoice falls due is not ruled (src/config/franchise-billing.ts, liveDaysUntilDue). Nothing was sent to Stripe.";
  }
  return null;
}

/** Days until an invoice falls due, for a key that franchiseKeyRefusal allowed. */
export function daysUntilDueFor(key: string): number {
  const test = key.startsWith("sk_test_") || key.startsWith("rk_test_");
  if (test) return FRANCHISE_BILLING.testDaysUntilDue;
  if (FRANCHISE_BILLING.liveDaysUntilDue === null) throw new Error("liveDaysUntilDue is not ruled.");
  return FRANCHISE_BILLING.liveDaysUntilDue;
}

/* ------------------------------------------------------- what Stripe is sent */

/** One idempotency key per franchisee, month and part, so a retried request makes nothing twice. */
export const invoiceIdempotencyKey = (franchiseeId: string, month: string, part: string) => `franchise-invoice:${franchiseeId}:${month}:${part}`;

export const franchiseMetadata = (franchiseeId: string, month: string | null) => ({
  kind: FRANCHISE_BILLING_KIND,
  franchisee_id: franchiseeId,
  ...(month ? { month } : {}),
});

export function invoiceCreateParams(input: { customerRef: string; franchiseeId: string; month: string; daysUntilDue: number }) {
  return {
    customer: input.customerRef,
    currency: FRANCHISE_BILLING.currency,
    collection_method: "send_invoice" as const,
    days_until_due: input.daysUntilDue,
    auto_advance: false,
    pending_invoice_items_behavior: "exclude" as const,
    description: `Royalty and fees for ${input.month}. ${INVOICE_CAPACITY_NOTE}`,
    metadata: franchiseMetadata(input.franchiseeId, input.month),
  };
}

export function invoiceItemParams(input: { customerRef: string; invoiceRef: string; franchiseeId: string; month: string; line: InvoiceLine }) {
  return {
    customer: input.customerRef,
    invoice: input.invoiceRef,
    currency: FRANCHISE_BILLING.currency,
    amount: input.line.amountCents,
    description: input.line.description,
    metadata: { ...franchiseMetadata(input.franchiseeId, input.month), line: input.line.key },
  };
}

/* ----------------------------------------------------------- what came back */

export const STRIPE_INVOICE_STATUSES = ["draft", "open", "paid", "uncollectible", "void"] as const;
export type StripeInvoiceStatus = (typeof STRIPE_INVOICE_STATUSES)[number];

/** How an invoice stands, in the words item 2 asks for: paid, open, or failed (open, with a payment tried and refused). */
export type InvoiceStanding = "paid" | "open" | "failed" | "void" | "uncollectible" | "draft";
export const STANDING_LABEL: Record<InvoiceStanding, string> = {
  paid: "Paid",
  open: "Open",
  failed: "Failed",
  void: "Void",
  uncollectible: "Uncollectible",
  draft: "Draft",
};

export function invoiceStanding(status: StripeInvoiceStatus, paymentFailed: boolean): InvoiceStanding {
  if (status === "open" && paymentFailed) return "failed";
  return status;
}

/** The parts of a Stripe invoice this platform records, read from Stripe's own shape. Null fields when Stripe did not say. */
export function invoiceReadOf(invoice: Record<string, unknown>): {
  ref: string;
  status: StripeInvoiceStatus | null;
  totalCents: number | null;
  amountPaidCents: number | null;
  paymentFailed: boolean;
  livemode: boolean | null;
  number: string | null;
  hostedUrl: string | null;
} {
  const s = String(invoice.status ?? "");
  const num = (v: unknown) => (typeof v === "number" && Number.isInteger(v) ? v : null);
  return {
    ref: String(invoice.id ?? ""),
    status: (STRIPE_INVOICE_STATUSES as readonly string[]).includes(s) ? (s as StripeInvoiceStatus) : null,
    totalCents: num(invoice.total),
    amountPaidCents: num(invoice.amount_paid),
    /* Stripe marks an invoice attempted once a payment was tried; still open after that, the try failed. */
    paymentFailed: invoice.attempted === true && s === "open",
    livemode: typeof invoice.livemode === "boolean" ? invoice.livemode : null,
    number: typeof invoice.number === "string" ? invoice.number : null,
    hostedUrl: typeof invoice.hosted_invoice_url === "string" ? invoice.hosted_invoice_url : null,
  };
}

/* ------------------------------------------------------------- collection */

export type InvoiceOnRecord = { month: string; totalCents: number; amountPaidCents: number; standing: InvoiceStanding };

export type Collection = { month: string; invoiced: number; invoicedCents: number; collectedCents: number; paid: number; open: number; failed: number };

/** What was invoiced and actually collected for one month, read off the invoices on record. */
export function collectionFor(invoices: readonly InvoiceOnRecord[], month: string): Collection {
  const of = invoices.filter((i) => i.month === month && i.standing !== "void" && i.standing !== "draft");
  return {
    month,
    invoiced: of.length,
    invoicedCents: of.reduce((s, i) => s + i.totalCents, 0),
    collectedCents: of.reduce((s, i) => s + i.amountPaidCents, 0),
    paid: of.filter((i) => i.standing === "paid").length,
    open: of.filter((i) => i.standing === "open").length,
    failed: of.filter((i) => i.standing === "failed").length,
  };
}

/** The franchisor report's collection line: what was actually collected, said in words, and said plainly when nothing was invoiced. */
export function collectionLine(c: Collection, monthLabel: string): string {
  if (c.invoiced === 0) return `No invoice has been issued for ${monthLabel}, so nothing has been collected for it.`;
  const parts = [`${c.paid} paid`, `${c.open} open`, `${c.failed} failed`].join(", ");
  return `${dollars(c.collectedCents)} collected of ${dollars(c.invoicedCents)} invoiced for ${monthLabel}, across ${c.invoiced} ${c.invoiced === 1 ? "invoice" : "invoices"}: ${parts}.`;
}

/*
 * THE INVOICES TABLE AS A STAFF LIST. Robert, 2026-11-30, answer 8 to
 * 7275847616: section 2d asks every staff list to sort, filter, search and
 * page, and this one is built to it before the branch merges rather than
 * reported as an exception. The rules are pure so the proof can hand them a
 * set and read what comes back; the page and the CSV both call them, so the
 * file a person downloads is the list they were looking at.
 */
export const INVOICE_SORTS = ["month", "total", "paid", "standing"] as const;
export type InvoiceSort = (typeof INVOICE_SORTS)[number];
export const INVOICE_SORT_LABEL: Record<InvoiceSort, string> = { month: "Month", total: "Total", paid: "Paid", standing: "Standing" };
export const INVOICE_MODES = ["all", "test", "live"] as const;
export type InvoiceMode = (typeof INVOICE_MODES)[number];
export type InvoiceQuery = { q: string; standing: InvoiceStanding | "all"; mode: InvoiceMode; sort: InvoiceSort; dir: "asc" | "desc" };
export type ListedInvoice = {
  month: string;
  number: string | null;
  stripeInvoiceRef: string;
  livemode: boolean;
  totalCents: number;
  amountPaidCents: number;
  standing: InvoiceStanding;
};

const STANDINGS = Object.keys(STANDING_LABEL) as InvoiceStanding[];

/** "October 2026" for 2026-10, as the page prints a month; the search matches it, on the page and in the CSV alike. */
export const invoiceMonthLabel = (month: string) => formatInFirmZone(`${month}-15T12:00:00Z`, { month: "long", year: "numeric" }) ?? month;

/** Read the list's query from the address, each value checked against its vocabulary; anything else is the default. */
export function invoiceQueryOf(params: Record<string, string | null | undefined>): InvoiceQuery {
  const standing = STANDINGS.includes(params.standing as InvoiceStanding) ? (params.standing as InvoiceStanding) : "all";
  const mode = (INVOICE_MODES as readonly string[]).includes(String(params.mode)) ? (params.mode as InvoiceMode) : "all";
  const sort = (INVOICE_SORTS as readonly string[]).includes(String(params.sort)) ? (params.sort as InvoiceSort) : "month";
  const dir = params.dir === "asc" ? "asc" : params.dir === "desc" ? "desc" : sort === "month" ? "desc" : "asc";
  return { q: (params.q ?? "").trim().slice(0, 100), standing, mode, sort, dir };
}

/** True when the query narrows the set at all, so a CSV of it can say so. */
export const invoiceQueryNarrows = (q: InvoiceQuery) => q.q !== "" || q.standing !== "all" || q.mode !== "all";

/**
 * Filter, search and sort a franchisee's invoices. The search matches the
 * month as stored (2026-10) and as read ("October 2026", from the caller's
 * monthLabel), the invoice number and the Stripe invoice reference, ignoring
 * case. Ties fall back to the month, newest first, so the order is total.
 */
export function invoiceList<T extends ListedInvoice>(invoices: readonly T[], query: InvoiceQuery, monthLabel: (month: string) => string): T[] {
  const q = query.q.toLowerCase();
  const kept = invoices.filter(
    (i) =>
      (query.standing === "all" || i.standing === query.standing) &&
      (query.mode === "all" || (query.mode === "live") === i.livemode) &&
      (!q || [i.month, monthLabel(i.month), i.number ?? "", i.stripeInvoiceRef].some((s) => s.toLowerCase().includes(q))),
  );
  const key = (i: T): number | string =>
    query.sort === "total" ? i.totalCents : query.sort === "paid" ? i.amountPaidCents : query.sort === "standing" ? STANDING_LABEL[i.standing] : i.month;
  const sign = query.dir === "asc" ? 1 : -1;
  return [...kept].sort((a, b) => {
    const ka = key(a);
    const kb = key(b);
    if (ka < kb) return -sign;
    if (ka > kb) return sign;
    return a.month < b.month ? 1 : a.month > b.month ? -1 : 0;
  });
}

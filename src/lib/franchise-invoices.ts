import "server-only";
import { supabaseAdmin } from "./supabase";
import { DB_NOW } from "./db-now";
import { can, type Actor } from "./ops-authz";
import { writeAuditOrRefuse } from "./ops-audit";
import { readEveryIn } from "./bounded-read";
import { todayInFirmCalendar } from "./firm-calendar";
import { statementFor } from "./franchise-statement";
import { franchiseStripe, type FranchiseStripe } from "./franchise-stripe";
import {
  billingEmailOf,
  billingSentences,
  invoiceLinesFor,
  invoiceRefusal,
  invoiceStanding,
  type InvoiceOnRecord,
  type InvoiceStanding,
  type StripeInvoiceStatus,
} from "./franchise-invoice-rules";

/**
 * THE MONTHLY FRANCHISE INVOICE, THE WRITES (0141). Robert's add-on of
 * 2026-11-29, items 2 and 3. franchise.manage, which only admin holds, like
 * the rest of the franchisee record. The rules are franchise-invoice-rules.ts;
 * the Stripe calls are franchise-stripe.ts, on the franchisor's own account,
 * test mode only.
 *
 * Every act is audited first, and an act whose audit row cannot be written
 * does nothing. An invoice is asked of Stripe only after every refusal in the
 * rules has been asked, and recorded here only when what Stripe made agrees
 * with the statement to the cent.
 */

const refuse = (error: string) => ({ ok: false as const, error });
const NOT_ALLOWED = "Only an administrator keeps the franchisee record.";
const keeper = (actor: Actor | null): Actor | null => (actor && can(actor, "franchise.manage") ? actor : null);

export type FranchiseInvoice = {
  id: string;
  month: string;
  stripeInvoiceRef: string;
  number: string | null;
  hostedUrl: string | null;
  livemode: boolean;
  royaltyCents: number;
  brandFundCents: number;
  technologyFeeCents: number | null;
  totalCents: number;
  amountPaidCents: number;
  standing: InvoiceStanding;
  issuedAt: string;
  statusReadAt: string;
};

export type FranchiseBilling = {
  billingEmail: string | null;
  stripeCustomerRef: string | null;
  stripeCustomerLivemode: boolean | null;
  /** What is missing before it can be invoiced, as plain sentences (item 3). Empty when nothing is. */
  missing: string[];
  invoices: FranchiseInvoice[];
};

const INVOICE_COLUMNS =
  "id, franchisee_id, month, stripe_invoice_ref, stripe_invoice_number, hosted_invoice_url, livemode, royalty_cents, brand_fund_cents, technology_fee_cents, total_cents, amount_paid_cents, stripe_status, payment_failed, issued_at, status_read_at";

type InvoiceRow = Record<string, unknown>;

function invoiceOf(r: InvoiceRow): FranchiseInvoice {
  return {
    id: String(r.id),
    month: String(r.month),
    stripeInvoiceRef: String(r.stripe_invoice_ref),
    number: r.stripe_invoice_number ? String(r.stripe_invoice_number) : null,
    hostedUrl: r.hosted_invoice_url ? String(r.hosted_invoice_url) : null,
    livemode: r.livemode === true,
    royaltyCents: Number(r.royalty_cents),
    brandFundCents: Number(r.brand_fund_cents),
    technologyFeeCents: r.technology_fee_cents === null ? null : Number(r.technology_fee_cents),
    totalCents: Number(r.total_cents),
    amountPaidCents: Number(r.amount_paid_cents),
    standing: invoiceStanding(String(r.stripe_status) as StripeInvoiceStatus, r.payment_failed === true),
    issuedAt: String(r.issued_at),
    statusReadAt: String(r.status_read_at),
  };
}

/** A franchisee's billing: who it is billed as, what is missing, and every invoice on record, newest month first. */
export async function billingFor(actor: Actor | null, franchiseeId: string): Promise<{ ok: true; billing: FranchiseBilling } | { ok: false; error: string }> {
  if (!keeper(actor)) return refuse(NOT_ALLOWED);
  const db = supabaseAdmin();
  if (!db) return refuse("The database is not configured, so the billing could not be read.");
  const f = await db.from("eng_franchisees").select("legal_name, billing_email, stripe_customer_ref, stripe_customer_livemode").eq("id", franchiseeId).maybeSingle();
  if (f.error) return refuse(`The franchisee's billing could not be read: ${f.error.message}`);
  if (!f.data) return refuse("That franchisee is not on record.");
  const inv = await db.from("eng_franchise_invoices").select(INVOICE_COLUMNS).eq("franchisee_id", franchiseeId).order("month", { ascending: false }).limit(240);
  if (inv.error) return refuse(`The franchisee's invoices could not be read: ${inv.error.message}`);
  const billingEmail = f.data.billing_email ? String(f.data.billing_email) : null;
  const stripeCustomerRef = f.data.stripe_customer_ref ? String(f.data.stripe_customer_ref) : null;
  return {
    ok: true,
    billing: {
      billingEmail,
      stripeCustomerRef,
      stripeCustomerLivemode: typeof f.data.stripe_customer_livemode === "boolean" ? f.data.stripe_customer_livemode : null,
      missing: billingSentences({ legalName: String(f.data.legal_name), billingEmail, stripeCustomerRef }),
      invoices: (inv.data ?? []).map(invoiceOf),
    },
  };
}

/** Every invoice on record for these franchisees, for the franchisor report. Read whole, never capped. */
export async function invoicesForMany(franchiseeIds: readonly string[]): Promise<{ ok: true; byFranchisee: Map<string, InvoiceOnRecord[]> } | { ok: false; error: string }> {
  const db = supabaseAdmin();
  if (!db) return refuse("The database is not configured, so the invoices could not be read.");
  const read = await readEveryIn<InvoiceRow>(franchiseeIds, (chunk, from, to) =>
    db.from("eng_franchise_invoices").select(INVOICE_COLUMNS).in("franchisee_id", [...chunk]).order("id", { ascending: true }).range(from, to),
  );
  if (!read.ok) return refuse(`The franchise invoices could not be read: ${read.error}`);
  const byFranchisee = new Map<string, InvoiceOnRecord[]>(franchiseeIds.map((id) => [id, []]));
  for (const r of read.rows) {
    const i = invoiceOf(r);
    byFranchisee.get(String(r.franchisee_id))?.push({ month: i.month, totalCents: i.totalCents, amountPaidCents: i.amountPaidCents, standing: i.standing });
  }
  return { ok: true, byFranchisee };
}

/** Record where a franchisee is billed. Refused once its Stripe customer exists, because the customer was made from this email. */
export async function recordBillingEmail(actor: Actor | null, input: { id: string; email: string }): Promise<{ ok: true; said: string } | { ok: false; error: string }> {
  const a = keeper(actor);
  if (!a) return refuse(NOT_ALLOWED);
  const email = billingEmailOf(input.email);
  if (!email) return refuse("Give the billing email as an email address, such as accounts@example.com.");
  const db = supabaseAdmin();
  if (!db) return refuse("The database is not configured, so nothing was recorded.");
  const { data: row, error } = await db.from("eng_franchisees").select("legal_name, status, billing_email, stripe_customer_ref").eq("id", input.id).maybeSingle();
  if (error) return refuse(`The franchisee could not be read: ${error.message}`);
  if (!row) return refuse("That franchisee is not on record.");
  if (row.status === "ended") return refuse("This franchisee has ended, so nothing more is recorded for it.");
  if (row.stripe_customer_ref) {
    return refuse(`${String(row.legal_name)} already has its Stripe customer, made from ${String(row.billing_email)}. A different billing email is changed by an administrator in a sitting.`);
  }
  const recorded = await writeAuditOrRefuse({
    actor: a,
    action: "franchisee.billing_email_recorded",
    entityType: "franchisee",
    entityId: input.id,
    summary: `${String(row.legal_name)}: billing email recorded as ${email}.`,
    diff: { billing_email: email },
  });
  if (!recorded.ok) return recorded;
  const { data, error: writeError } = await db
    .from("eng_franchisees")
    .update({ billing_email: email, updated_at: DB_NOW })
    .eq("id", input.id)
    .is("stripe_customer_ref", null)
    .select("id");
  if (writeError) return refuse(`The billing email could not be recorded: ${writeError.message}`);
  if (!data?.length) return refuse("Somebody made its Stripe customer a moment ago. Reload and look again.");
  return { ok: true, said: `Billing email recorded as ${email}. Next, create its Stripe customer.` };
}

/** Make the franchisee a customer on the franchisor's Stripe account, from its billing email. */
export async function createStripeCustomer(
  actor: Actor | null,
  input: { id: string },
  stripe: FranchiseStripe = franchiseStripe(),
): Promise<{ ok: true; said: string } | { ok: false; error: string }> {
  const a = keeper(actor);
  if (!a) return refuse(NOT_ALLOWED);
  const db = supabaseAdmin();
  if (!db) return refuse("The database is not configured, so nothing was made.");
  const { data: row, error } = await db.from("eng_franchisees").select("legal_name, status, billing_email, stripe_customer_ref").eq("id", input.id).maybeSingle();
  if (error) return refuse(`The franchisee could not be read: ${error.message}`);
  if (!row) return refuse("That franchisee is not on record.");
  if (row.status === "ended") return refuse("This franchisee has ended, so nothing more is made for it.");
  if (row.stripe_customer_ref) return refuse(`${String(row.legal_name)} already has its Stripe customer, ${String(row.stripe_customer_ref)}.`);
  if (!row.billing_email) return refuse(`No billing email is recorded for ${String(row.legal_name)}. Record one first; the Stripe customer is made from it.`);
  const recorded = await writeAuditOrRefuse({
    actor: a,
    action: "franchisee.stripe_customer_requested",
    entityType: "franchisee",
    entityId: input.id,
    summary: `${String(row.legal_name)}: Stripe customer asked for on the franchisor's account, from ${String(row.billing_email)}.`,
  });
  if (!recorded.ok) return recorded;
  let made: { ref: string; livemode: boolean };
  try {
    made = await stripe.createCustomer({ franchiseeId: input.id, legalName: String(row.legal_name), email: String(row.billing_email) });
  } catch (err) {
    return refuse(`Stripe did not make the customer, so nothing was recorded: ${err instanceof Error ? err.message : "no answer"}`);
  }
  const { data, error: writeError } = await db
    .from("eng_franchisees")
    .update({ stripe_customer_ref: made.ref, stripe_customer_livemode: made.livemode, updated_at: DB_NOW })
    .eq("id", input.id)
    .is("stripe_customer_ref", null)
    .select("id");
  if (writeError) return refuse(`Stripe made ${made.ref}, and it could not be recorded here: ${writeError.message}`);
  if (!data?.length) return refuse(`Stripe made ${made.ref}, and somebody recorded a customer a moment ago. Reload and look again.`);
  return { ok: true, said: `Stripe customer ${made.ref} made${made.livemode ? "" : " in test mode"}. The franchisee can now be invoiced.` };
}

/**
 * Invoice one ended month, from its statement row. Each franchisee gets one a
 * month: the rules refuse a second, and 0141's unique key refuses it again.
 */
export async function issueMonthlyInvoice(
  actor: Actor | null,
  input: { id: string; month: string },
  stripe: FranchiseStripe = franchiseStripe(),
): Promise<{ ok: true; said: string } | { ok: false; error: string }> {
  const a = keeper(actor);
  if (!a) return refuse(NOT_ALLOWED);
  const db = supabaseAdmin();
  if (!db) return refuse("The database is not configured, so nothing was invoiced.");
  const month = input.month.trim();
  const { data: row, error } = await db.from("eng_franchisees").select("legal_name, status, billing_email, stripe_customer_ref, stripe_customer_livemode").eq("id", input.id).maybeSingle();
  if (error) return refuse(`The franchisee could not be read: ${error.message}`);
  if (!row) return refuse("That franchisee is not on record.");
  const existing = await db.from("eng_franchise_invoices").select("stripe_invoice_ref").eq("franchisee_id", input.id).eq("month", month).maybeSingle();
  if (existing.error) return refuse(`Whether ${month} is already invoiced could not be read: ${existing.error.message}`);
  const statement = await statementFor(a, input.id);
  if (!statement.ok) return refuse(statement.error);
  const legalName = String(row.legal_name);
  const refused = invoiceRefusal({
    legalName,
    status: String(row.status),
    billingEmail: row.billing_email ? String(row.billing_email) : null,
    stripeCustomerRef: row.stripe_customer_ref ? String(row.stripe_customer_ref) : null,
    month,
    currentMonth: todayInFirmCalendar().slice(0, 7),
    row: statement.statement.rows.find((r) => r.month === month),
    existing: existing.data ? { stripeInvoiceRef: String(existing.data.stripe_invoice_ref) } : null,
  });
  if (refused) return refuse(refused);
  const statementRow = statement.statement.rows.find((r) => r.month === month)!;
  const lines = invoiceLinesFor(statementRow);
  if (!lines.ok) return refuse(lines.why);

  const recorded = await writeAuditOrRefuse({
    actor: a,
    action: "franchisee.invoice_requested",
    entityType: "franchisee",
    entityId: input.id,
    summary: `${legalName}: invoice for ${month} asked for on the franchisor's account, ${lines.lines.length} lines totalling ${lines.totalCents} cents, from its statement.`,
    diff: { month, lines: lines.lines.map((l) => ({ key: l.key, cents: l.amountCents })), total_cents: lines.totalCents },
  });
  if (!recorded.ok) return recorded;

  let made: Awaited<ReturnType<FranchiseStripe["issueInvoice"]>>;
  try {
    made = await stripe.issueInvoice({ franchiseeId: input.id, month, customerRef: String(row.stripe_customer_ref), lines: lines.lines });
  } catch (err) {
    return refuse(`Stripe did not make the invoice, so nothing was recorded: ${err instanceof Error ? err.message : "no answer"}`);
  }
  if (made.totalCents !== lines.totalCents || made.status === null || made.livemode === null || !made.ref.startsWith("in_")) {
    return refuse(
      `Stripe made ${made.ref || "an invoice"} totalling ${made.totalCents ?? "an unknown amount"} cents against the statement's ${lines.totalCents}, so it was not recorded here. Void it in Stripe.`,
    );
  }
  const technology = lines.lines.find((l) => l.key === "technology_fee");
  const { error: writeError } = await db.from("eng_franchise_invoices").insert({
    franchisee_id: input.id,
    month,
    stripe_invoice_ref: made.ref,
    stripe_invoice_number: made.number,
    hosted_invoice_url: made.hostedUrl,
    livemode: made.livemode,
    royalty_cents: lines.lines.find((l) => l.key === "royalty")!.amountCents,
    brand_fund_cents: lines.lines.find((l) => l.key === "brand_fund")!.amountCents,
    technology_fee_cents: technology ? technology.amountCents : null,
    total_cents: lines.totalCents,
    stripe_status: made.status,
    payment_failed: made.paymentFailed,
    amount_paid_cents: made.amountPaidCents ?? 0,
    issued_by: a.id,
  });
  if (writeError) return refuse(`Stripe made ${made.ref}, and it could not be recorded here: ${writeError.message}`);
  return { ok: true, said: `Invoice ${made.number ?? made.ref} made for ${month}${made.livemode ? "" : " in test mode"}, ${lines.lines.length} lines, matching the statement to the cent. Stripe was not asked to send it.` };
}

/** Read how an invoice stands in Stripe now, and record its standing. Only the standing moves (0141's guard). */
export async function readInvoiceStanding(
  actor: Actor | null,
  input: { invoiceId: string },
  stripe: FranchiseStripe = franchiseStripe(),
): Promise<{ ok: true; said: string } | { ok: false; error: string }> {
  const a = keeper(actor);
  if (!a) return refuse(NOT_ALLOWED);
  const db = supabaseAdmin();
  if (!db) return refuse("The database is not configured, so nothing was read.");
  const { data: row, error } = await db.from("eng_franchise_invoices").select("id, stripe_invoice_ref, total_cents, month").eq("id", input.invoiceId).maybeSingle();
  if (error) return refuse(`The invoice could not be read: ${error.message}`);
  if (!row) return refuse("That invoice is not on record.");
  let read: Awaited<ReturnType<FranchiseStripe["readInvoice"]>>;
  try {
    read = await stripe.readInvoice(String(row.stripe_invoice_ref));
  } catch (err) {
    return refuse(`Stripe could not be asked about ${String(row.stripe_invoice_ref)}, so nothing changed: ${err instanceof Error ? err.message : "no answer"}`);
  }
  if (read.status === null || read.amountPaidCents === null) return refuse(`Stripe's answer about ${String(row.stripe_invoice_ref)} did not say how it stands, so nothing changed.`);
  const recorded = await writeAuditOrRefuse({
    actor: a,
    action: "franchisee.invoice_standing_read",
    entityType: "franchise_invoice",
    entityId: input.invoiceId,
    summary: `${String(row.month)} invoice ${String(row.stripe_invoice_ref)} read from Stripe: ${read.status}, ${read.amountPaidCents} of ${String(row.total_cents)} cents paid${read.paymentFailed ? ", a payment failed" : ""}.`,
    diff: { stripe_status: read.status, amount_paid_cents: read.amountPaidCents, payment_failed: read.paymentFailed },
  });
  if (!recorded.ok) return recorded;
  const { error: writeError } = await db
    .from("eng_franchise_invoices")
    .update({ stripe_status: read.status, payment_failed: read.paymentFailed, amount_paid_cents: read.amountPaidCents, status_read_at: DB_NOW })
    .eq("id", input.invoiceId);
  if (writeError) return refuse(`How ${String(row.stripe_invoice_ref)} stands could not be recorded: ${writeError.message}`);
  return { ok: true, said: `${String(row.month)} reads ${invoiceStanding(read.status, read.paymentFailed)} in Stripe.` };
}

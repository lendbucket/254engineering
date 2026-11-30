import { NextResponse, type NextRequest } from "next/server";
import { csv, csvHeaders } from "@/lib/csv";
import { auditExportOrRefuse } from "@/lib/export-audit";
import { formatInFirmZone } from "@/lib/firm-calendar";
import { FRANCHISEE_STATUSES, FRANCHISEE_STATUS_LABEL, type FranchiseeStatus } from "@/lib/franchisee-rules";
import {
  createFranchisee,
  listFranchisees,
  saveOffice,
  setFranchiseeMember,
  setFranchiseeStatus,
  setFranchiseeTerritory,
  type FranchiseeListQuery,
} from "@/lib/franchisees";
import { recordAgreement, recordFddReceipt } from "@/lib/franchisee-onboarding";
import { statementFor } from "@/lib/franchise-statement";
import { billingFor, createStripeCustomer, issueMonthlyInvoice, readInvoiceStanding, recordBillingEmail } from "@/lib/franchise-invoices";
import { STANDING_LABEL, invoiceList, invoiceMonthLabel, invoiceQueryNarrows, invoiceQueryOf } from "@/lib/franchise-invoice-rules";
import { CAPACITY_FEE_LINE } from "@/lib/franchise-statement-rules";
import { FRANCHISE_FEES_RULED_ON, FRANCHISE_FEE_READINGS_ON } from "@/config/franchise-fees";
import { mayExport } from "@/lib/list-exports";
import { currentActor } from "@/lib/ops-auth";
import { can } from "@/lib/ops-authz";
import { withSaveOutcome } from "@/lib/save-outcome";

export const dynamic = "force-dynamic";

/**
 * THE FRANCHISEE RECORD (0126). Robert's overnight orders of 2026-11-10,
 * platform item X1. franchise.manage, which only admin holds. Staff and admin
 * only: nothing here is public and nothing offers a franchise (FR13). Every act
 * is audited first inside the library; this route reads the request and
 * answers.
 *
 *   GET  ?format=csv   the list as CSV, its audit row written before the file
 *   POST create        a franchisee by legal name, onboarding
 *        office        its office address and phone, whole or cleared
 *        status        onboarding, operating, or ended with a reason
 *        territory     give it a sales territory, or take one off it
 *        member        give it a technician or rep, or take one off it
 *        billing-email where it is billed (0141)
 *        stripe-customer  make it a customer on the franchisor's Stripe account
 *        invoice       invoice one ended month from its statement, test mode only
 *        invoice-standing read how an invoice stands in Stripe now
 */

const bad = (error: string, status = 400) => NextResponse.json({ ok: false, error }, { status });
const str = (v: unknown) => (typeof v === "string" ? v : "");
const NOT_ALLOWED = "Only an administrator keeps the franchisee record.";

function queryFrom(params: URLSearchParams): FranchiseeListQuery {
  const status = params.get("status");
  const sort = params.get("sort");
  return {
    status: (FRANCHISEE_STATUSES as readonly string[]).includes(String(status)) ? (status as FranchiseeStatus) : "all",
    q: params.get("q") ?? undefined,
    sort: sort === "newest" || sort === "oldest" ? sort : "name",
  };
}

export async function GET(request: NextRequest) {
  const actor = await currentActor();
  if (!actor) return bad("Not signed in.", 401);
  if (!can(actor, "franchise.manage")) return bad(NOT_ALLOWED, 403);
  const params = request.nextUrl.searchParams;
  if (params.get("format") !== "csv") return bad("Ask for format=csv.");
  if (!mayExport(actor, "franchise.manage")) return bad("Your role cannot export the franchisee record.", 403);

  /* One franchisee's royalty and fee statement (platform item X3), on the same admin gate as the list. */
  const statementId = params.get("statement");
  if (statementId) {
    const read = await statementFor(actor, statementId);
    if (!read.ok) return bad(`${read.error} No file was made.`, 500);
    const s = read.statement;
    const refusedStatement = await auditExportOrRefuse(actor, "export.franchise_statement", `Exported the statement of ${s.legalName}, ${s.rows.length} months, as CSV`, statementId);
    if (refusedStatement) return bad(refusedStatement, 503);
    const cents = (v: number | null) => (v === null ? "" : (v / 100).toFixed(2));
    const statementBody = csv({
      preamble: [
        ["Royalty and fee statement", s.legalName],
        ["Operating since", s.operatingSince ?? "Not yet operating"],
        ["Technology fee from", s.technologyFeeFrom ?? "Not yet due"],
        ["Engineering capacity fee", CAPACITY_FEE_LINE],
        ["Fees", `Robert Reyna's ruling of ${FRANCHISE_FEES_RULED_ON}, with his readings of ${FRANCHISE_FEE_READINGS_ON}`],
      ],
      headers: ["Month", "Orders", "Territory revenue", "Royalty", "Brand fund", "Technology fee", "Total"],
      rows: s.rows.map((r) => [r.month, r.orders, cents(r.revenueCents), cents(r.royaltyCents), cents(r.brandFundCents), cents(r.technologyFeeCents), cents(r.totalCents)]),
    });
    return new NextResponse(statementBody, { headers: csvHeaders("franchise-statement.csv") });
  }

  /* One franchisee's invoices (0141), on the same admin gate, the audit row written before the file. */
  const invoicesId = params.get("invoices");
  if (invoicesId) {
    const read = await billingFor(actor, invoicesId);
    if (!read.ok) return bad(`${read.error} No file was made.`, 500);
    const b = read.billing;
    /* The list the page showed: the same search, filters and order (section 2d, Robert's answer 8 of 2026-11-30), every page of it. */
    const iq = invoiceQueryOf(Object.fromEntries(params.entries()));
    const listed = invoiceList(b.invoices, iq, invoiceMonthLabel);
    const refusedInvoices = await auditExportOrRefuse(actor, "export.franchise_invoices", `Exported ${listed.length} of ${b.invoices.length} franchise invoices as CSV`, invoicesId);
    if (refusedInvoices) return bad(refusedInvoices, 503);
    const money = (v: number | null) => (v === null ? "" : (v / 100).toFixed(2));
    const invoicesBody = csv({
      preamble: [
        ["Franchise invoices", `${listed.length} of ${b.invoices.length} on record`],
        ["Narrowed by", invoiceQueryNarrows(iq) ? [iq.q ? `search "${iq.q}"` : "", iq.standing !== "all" ? `standing ${STANDING_LABEL[iq.standing]}` : "", iq.mode !== "all" ? `mode ${iq.mode}` : ""].filter(Boolean).join(", ") : "Nothing: every invoice on record"],
        ["Billing email", b.billingEmail ?? "Not recorded"],
        ["Stripe customer", b.stripeCustomerRef ?? "Not made"],
        ["Engineering capacity fee", CAPACITY_FEE_LINE],
      ],
      headers: ["Month", "Invoice", "Mode", "Royalty", "Brand fund", "Technology fee", "Total", "Paid", "Standing", "Read from Stripe"],
      rows: listed.map((i) => [
        i.month,
        i.number ?? i.stripeInvoiceRef,
        i.livemode ? "Live" : "Test",
        money(i.royaltyCents),
        money(i.brandFundCents),
        i.technologyFeeCents === null ? "Not yet due" : money(i.technologyFeeCents),
        money(i.totalCents),
        money(i.amountPaidCents),
        STANDING_LABEL[i.standing],
        formatInFirmZone(i.statusReadAt) ?? i.statusReadAt,
      ]),
    });
    return new NextResponse(invoicesBody, { headers: csvHeaders("franchise-invoices.csv") });
  }

  const list = await listFranchisees(actor, queryFrom(params));
  if (!list.ok) return bad(`${list.error} No file was made.`, 500);

  const refused = await auditExportOrRefuse(actor, "export.franchisees", `Exported ${list.rows.length} franchisees as CSV`);
  if (refused) return bad(refused, 503);
  const body = csv({
    preamble: [["Franchisees", `${list.rows.length} matching`]],
    headers: ["Legal name", "Status", "Added", "Office street", "City", "Postal code", "Office phone", "Territories", "People", "Ended", "Why it ended"],
    rows: list.rows.map((r) => [
      r.legalName,
      FRANCHISEE_STATUS_LABEL[r.status],
      formatInFirmZone(r.createdAt) ?? r.createdAt,
      r.office.street ?? "",
      r.office.city ?? "",
      r.office.postalCode ?? "",
      r.office.phone ?? "",
      r.territories.map((t) => t.name).join("; "),
      r.members,
      r.endedAt ? (formatInFirmZone(r.endedAt) ?? r.endedAt) : "",
      r.endedReason ?? "",
    ]),
  });
  return new NextResponse(body, { headers: csvHeaders("franchisees.csv") });
}

async function handlePOST(request: NextRequest) {
  const actor = await currentActor();
  if (!actor) return bad("Not signed in.", 401);
  if (!can(actor, "franchise.manage")) return bad(NOT_ALLOWED, 403);

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return bad("The request could not be read.");
  }
  const action = str(body.action);

  if (action === "create") {
    const result = await createFranchisee(actor, { legalName: str(body.legalName) });
    return result.ok ? NextResponse.json({ ...result, said: "Added, onboarding. Now give it its office, territories and people." }) : bad(result.error, 422);
  }
  if (action === "office") {
    const result = await saveOffice(actor, {
      id: str(body.id),
      street: str(body.street),
      city: str(body.city),
      postalCode: str(body.postalCode),
      phone: str(body.phone),
    });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  if (action === "status") {
    const result = await setFranchiseeStatus(actor, { id: str(body.id), to: str(body.to), reason: str(body.reason) || null });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  if (action === "territory") {
    const result = await setFranchiseeTerritory(actor, { id: str(body.id), territoryId: str(body.territoryId), holds: body.holds === true });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  if (action === "fdd") {
    const result = await recordFddReceipt(actor, { id: str(body.id), receivedOn: str(body.receivedOn), version: str(body.version) });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  if (action === "agreement") {
    const result = await recordAgreement(actor, { id: str(body.id), signedOn: str(body.signedOn) });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  /* Franchise billing (0141; Robert's add-on of 2026-11-29, items 2 and 3): the franchisor's own Stripe account, test mode only. */
  if (action === "billing-email") {
    const result = await recordBillingEmail(actor, { id: str(body.id), email: str(body.email) });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  if (action === "stripe-customer") {
    const result = await createStripeCustomer(actor, { id: str(body.id) });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  if (action === "invoice") {
    const result = await issueMonthlyInvoice(actor, { id: str(body.id), month: str(body.month) });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  if (action === "invoice-standing") {
    const result = await readInvoiceStanding(actor, { invoiceId: str(body.invoiceId) });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  if (action === "member") {
    const result = await setFranchiseeMember(actor, { id: str(body.id), profileId: str(body.profileId), belongs: body.belongs === true });
    return result.ok ? NextResponse.json(result) : bad(result.error, 422);
  }
  return bad("That is not something the franchisee record does.");
}

export const POST = withSaveOutcome(handlePOST);

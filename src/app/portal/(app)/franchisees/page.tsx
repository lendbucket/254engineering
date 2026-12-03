import Link from "next/link";
import { notFound } from "next/navigation";
import { DataTable, type Column } from "@/components/portal/design";
import { ListControls, Pager, listHref } from "@/components/portal/ListControls";
import { PhoneLink } from "@/components/portal/PhoneLink";
import { Chip, EmptyState, PageHead, Panel } from "@/components/portal/surfaces";
import { RetryButton } from "@/components/portal/Unreachable";
import { formatInFirmZone, todayInFirmCalendar } from "@/lib/firm-calendar";
import { FRANCHISEE_STATUSES, FRANCHISEE_STATUS_LABEL, type FranchiseeStatus } from "@/lib/franchisee-rules";
import { franchiseeDetail, listFranchisees, type FranchiseeRow } from "@/lib/franchisees";
import { mayExport } from "@/lib/list-exports";
import { currentActor } from "@/lib/ops-auth";
import { can } from "@/lib/ops-authz";
import { LIST_NOT_LOADED } from "@/lib/outcome-copy";
import { MemberControls, NewFranchiseeForm, OfficeForm, StatusForm, TerritoryControls } from "./FranchiseesClient";
import { AgreementForm, CertificateForm, FddReceiptForm, WithdrawCertificate } from "./OnboardingClient";
import { onboardingFor, type FranchiseeCertificate } from "@/lib/franchisee-onboarding";
import { CERTIFICATE_KINDS, CERTIFICATE_KIND_LABEL, earliestAgreementDay } from "@/lib/franchisee-onboarding-rules";
import { fddIssueSentence } from "@/config/franchise-fdd";
import { statementFor } from "@/lib/franchise-statement";
import { CAPACITY_FEE_LINE, type StatementRow } from "@/lib/franchise-statement-rules";
import { moneyOr } from "@/lib/ops-money";
import { franchisorReport } from "@/lib/franchisor-report";
import { ITEM_19_LINE } from "@/lib/franchisor-report-rules";
import { billingFor, type FranchiseInvoice } from "@/lib/franchise-invoices";
import {
  INVOICE_SORTS,
  INVOICE_SORT_LABEL,
  STANDING_LABEL,
  collectionLine,
  invoiceList,
  invoiceMonthLabel,
  invoiceQueryNarrows,
  invoiceQueryOf,
  type InvoiceStanding,
} from "@/lib/franchise-invoice-rules";
import { FRANCHISE_BILLING } from "@/config/franchise-billing";
import { firmName } from "@/lib/launch";
import { BillingEmailForm, InvoiceMonthForm, ReadStandingButton, StripeCustomerButton } from "./BillingClient";

const STANDING_TONE: Record<InvoiceStanding, "good" | "warn" | "neutral"> = {
  paid: "good",
  open: "warn",
  failed: "warn",
  void: "neutral",
  uncollectible: "warn",
  draft: "neutral",
};

const statementMonth = (month: string) => formatInFirmZone(`${month}-15T12:00:00Z`, { month: "long", year: "numeric" }) ?? month;
const STATEMENT_COLUMNS: Column<StatementRow & { id: string }>[] = [
  { key: "month", header: "Month", cell: (r) => statementMonth(r.month) },
  { key: "orders", header: "Orders", numeric: true, cell: (r) => String(r.orders) },
  { key: "revenue", header: "Territory revenue", numeric: true, cell: (r) => moneyOr(r.revenueCents, "Not known") },
  { key: "royalty", header: "Royalty", numeric: true, cell: (r) => moneyOr(r.royaltyCents, "Not known") },
  { key: "brand", header: "Brand fund", numeric: true, cell: (r) => moneyOr(r.brandFundCents, "Not known") },
  { key: "tech", header: "Technology fee", numeric: true, cell: (r) => (r.technologyFeeCents === null ? "Not yet due" : moneyOr(r.technologyFeeCents)) },
  { key: "total", header: "Total", numeric: true, cell: (r) => moneyOr(r.totalCents, "Not known: an order this month carries no total") },
];

export const dynamic = "force-dynamic";

/**
 * THE FRANCHISEE RECORD (0126). Robert's overnight orders of 2026-11-10,
 * platform item X1: a franchisee holds sales territories and its own people,
 * and has its own office NAP.
 *
 * franchise.manage, which only admin holds. STAFF AND ADMIN ONLY: there is no
 * public page, nothing here offers a franchise, and FR13 stands. Built to
 * section 2d from the start: the list sorts, filters, searches and pages, it is
 * a table at a desk and cards on a phone, every phone number dials, and it
 * exports CSV with the audit row written first. A franchisee is entered by an
 * administrator rather than arriving from outside, so there is no live count.
 */
const PAGE_SIZE = 50;

const STATUS_TONE: Record<FranchiseeStatus, "warn" | "good" | "neutral"> = {
  onboarding: "warn",
  operating: "good",
  ended: "neutral",
};

const when = (value: string) => formatInFirmZone(value, { month: "short", day: "numeric", year: "numeric" }) ?? value;

const officeLine = (r: FranchiseeRow) => (r.office.street ? `${r.office.street}, ${r.office.city} ${r.office.postalCode}` : "No office recorded yet");

export default async function FranchiseesPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const actor = await currentActor();
  if (!can(actor, "franchise.manage")) notFound();
  const params = await searchParams;
  if (params.id) return <FranchiseeView id={params.id} params={params} />;

  const status = (FRANCHISEE_STATUSES as readonly string[]).includes(String(params.status)) ? (params.status as FranchiseeStatus) : "all";
  const sort = params.sort === "newest" || params.sort === "oldest" ? params.sort : "name";
  const page = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);

  const read = await listFranchisees(actor, { status, q: params.q, sort });
  const rows = read.ok ? read.rows : [];
  const shown = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const base = { q: params.q, status, sort };
  /* Franchisor reporting (platform item X6), over every franchisee the list holds: one pass, see franchisor-report.ts. */
  const report = await franchisorReport(actor, rows.map((r) => r.id));
  const health = (r: FranchiseeRow) => (report.ok ? report.report.byFranchisee.get(r.id) : undefined);

  const columns: Column<FranchiseeRow>[] = [
    { key: "name", header: "Franchisee", cell: (r) => <span className="font-semibold text-[var(--navy)]">{r.legalName}</span> },
    { key: "status", header: "Status", cell: (r) => <Chip label={FRANCHISEE_STATUS_LABEL[r.status]} tone={STATUS_TONE[r.status]} /> },
    {
      key: "territories",
      header: "Territories",
      cell: (r) => (r.territories.length ? r.territories.map((t) => t.name).join(", ") : "None yet"),
    },
    { key: "people", header: "People", cell: (r) => String(r.members) },
    { key: "onboarding", header: "Onboarding", cell: (r) => (health(r) ? `${health(r)!.stepsMet} of ${health(r)!.stepsTotal} steps` : "Not read") },
    {
      key: "certificates",
      header: "Expiring soon",
      desktopOnly: true,
      cell: (r) => (health(r) ? (health(r)!.certificatesExpiringSoon ? `${health(r)!.certificatesExpiringSoon} within 45 days` : "None") : "Not read"),
    },
    { key: "revenue", header: "Revenue this month", numeric: true, cell: (r) => (health(r) ? moneyOr(health(r)!.revenueThisMonthCents, "Not known") : "Not read") },
    { key: "due", header: "Due this month", numeric: true, cell: (r) => (health(r) ? moneyOr(health(r)!.dueThisMonthCents, "Not known") : "Not read") },
    {
      key: "invoice",
      header: "Last month's invoice",
      cell: (r) => {
        const h = health(r);
        if (!h) return "Not read";
        const i = h.lastMonthInvoice;
        return i ? <Chip label={`${STANDING_LABEL[i.standing]}, ${moneyOr(i.amountPaidCents)} of ${moneyOr(i.totalCents)}`} tone={STANDING_TONE[i.standing]} /> : "Not invoiced";
      },
    },
    { key: "office", header: "Office", desktopOnly: true, cell: officeLine },
    { key: "phone", header: "Phone", cell: (r) => (r.office.phone ? <PhoneLink phone={r.office.phone} /> : "None yet") },
    { key: "added", header: "Added", desktopOnly: true, cell: (r) => when(r.createdAt) },
  ];

  return (
    <>
      <PageHead
        eyebrow="Franchise"
        title="Franchisees"
        lede="The firm's own record of each franchisee it has an agreement with: its office, the sales territories it holds, and its people. Staff and administrators only; nothing here is public."
      />
      <Panel
        title="Franchisor reporting"
        className="mb-6"
        description="Across every franchisee listed below: territory revenue (paid orders in their counties, net of refunds) and what their statements say is due this month."
      >
        {!report.ok ? (
          <p role="alert" className="text-[14px] font-semibold text-[var(--ink)]">{report.error}</p>
        ) : (
          <dl className="grid gap-3 text-[14px] sm:grid-cols-2">
            <div>
              <dt className="text-[var(--secondary)]">Revenue, {statementMonth(report.report.thisMonth)} to date</dt>
              <dd className="font-semibold text-[var(--ink)]">{moneyOr(report.report.revenueThisMonthCents, "Not known: an order this month carries no total")}</dd>
            </div>
            <div>
              <dt className="text-[var(--secondary)]">Revenue, {statementMonth(report.report.lastMonth)}</dt>
              <dd className="font-semibold text-[var(--ink)]">{moneyOr(report.report.revenueLastMonthCents, "Not known: an order that month carries no total")}</dd>
            </div>
            <div>
              <dt className="text-[var(--secondary)]">Due this month, by the statements</dt>
              <dd className="font-semibold text-[var(--ink)]">{moneyOr(report.report.dueThisMonthCents, "Not known: an order this month carries no total")}</dd>
            </div>
            <div>
              <dt className="text-[var(--secondary)]">Collected, {statementMonth(report.report.lastMonth)}</dt>
              <dd className="text-[var(--ink)]">{collectionLine(report.report.collectedLastMonth, statementMonth(report.report.lastMonth))}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-[var(--secondary)]">Item 19 data set</dt>
              <dd className="text-[var(--ink)]">{ITEM_19_LINE}</dd>
            </div>
          </dl>
        )}
      </Panel>
      <Panel title="Add a franchisee" className="mb-6">
        <NewFranchiseeForm />
      </Panel>
      <ListControls
        action="/portal/franchisees"
        search={params.q ?? ""}
        searchLabel="Search name, office, phone or territory"
        filters={[
          {
            name: "status",
            label: "Show",
            value: status,
            options: [
              { value: "all", label: "Everything" },
              { value: "onboarding", label: "Onboarding" },
              { value: "operating", label: "Operating" },
              { value: "ended", label: "Ended" },
            ],
          },
        ]}
        sorts={[
          { value: "name", label: "Name" },
          { value: "newest", label: "Newest first" },
          { value: "oldest", label: "Oldest first" },
        ]}
        sort={sort}
        direction="asc"
        csvHref={mayExport(actor, "franchise.manage") ? listHref("/api/portal/franchisees", base, { format: "csv" }) : undefined}
      />

      {!read.ok ? (
        <div role="alert" data-list-not-loaded className="py-6">
          <p className="text-[15px] font-semibold text-[var(--ink)]">{LIST_NOT_LOADED}</p>
          <p className="mt-1 text-[14px] text-[var(--secondary)]">{read.error}</p>
          <div className="mt-4 flex">
            <RetryButton />
          </div>
        </div>
      ) : (
        <>
          <p className="mb-4 text-[14px] text-[var(--secondary)]">
            {rows.length} {rows.length === 1 ? "franchisee" : "franchisees"}
            {status === "all" ? "" : `, ${FRANCHISEE_STATUS_LABEL[status].toLowerCase()}`}
            {params.q ? ", matching the search" : ""}.
          </p>
          <DataTable
            caption="Franchisees"
            columns={columns}
            rows={shown}
            total={rows.length}
            onRowHref={(r) => `/portal/franchisees?id=${r.id}`}
            empty={
              <EmptyState
                title={params.q ? "Nothing matches that search" : "No franchisee is on record"}
                body={
                  params.q
                    ? "Change the search, or show everything."
                    : "Add one above by its legal name once its agreement is signed. It starts as onboarding; then give it its office, territories and people."
                }
              />
            }
          />
          {rows.length > PAGE_SIZE ? (
            <Pager page={page} pageSize={PAGE_SIZE} total={rows.length} hrefFor={(p) => listHref("/portal/franchisees", base, { page: String(p) })} />
          ) : null}
        </>
      )}
    </>
  );
}

/* A franchisee's invoices page at two years a page: one invoice a month. */
const INVOICE_PAGE_SIZE = 24;

async function FranchiseeView({ id, params }: { id: string; params: Record<string, string | undefined> }) {
  const actor = await currentActor();
  const read = await franchiseeDetail(actor, id);
  if (!read.ok) {
    return (
      <>
        <PageHead eyebrow="Franchise" title="Franchisee" lede="This franchisee could not be shown." />
        <div role="alert" className="py-6">
          <p className="text-[15px] font-semibold text-[var(--ink)]">{read.error}</p>
          <p className="mt-3">
            <Link href="/portal/franchisees" className="text-[14px] font-semibold text-[var(--navy)] underline">Back to every franchisee</Link>
          </p>
        </div>
      </>
    );
  }
  const { franchisee: f, people, territoryOptions, personOptions } = read.detail;
  const ended = f.status === "ended";
  const onboarding = await onboardingFor(actor, f.id);
  const statement = await statementFor(actor, f.id);
  const billing = await billingFor(actor, f.id);
  /* The months a franchise invoice may be asked for: ended months the statement has a line for and nothing is on record for yet. */
  const currentMonth = todayInFirmCalendar().slice(0, 7);
  const invoicedMonths = new Set(billing.ok ? billing.billing.invoices.map((i) => i.month) : []);
  const invoiceableMonths = statement.ok
    ? statement.statement.rows.filter((r) => r.month < currentMonth && !invoicedMonths.has(r.month)).map((r) => ({ value: r.month, label: statementMonth(r.month) }))
    : [];
  /* The invoices as a staff list (section 2d; Robert's answer 8 of 2026-11-30): searched, filtered, sorted and paged by the rules the CSV uses too. */
  const invoiceQuery = invoiceQueryOf(params);
  const listedInvoices = billing.ok ? invoiceList(billing.billing.invoices, invoiceQuery, invoiceMonthLabel) : [];
  const invoicePage = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const invoicesShown = listedInvoices.slice((invoicePage - 1) * INVOICE_PAGE_SIZE, invoicePage * INVOICE_PAGE_SIZE);
  const invoiceBase = { id: f.id, q: invoiceQuery.q || undefined, standing: invoiceQuery.standing, mode: invoiceQuery.mode, sort: invoiceQuery.sort, dir: invoiceQuery.dir };
  const invoiceColumns: Column<FranchiseInvoice>[] = [
    { key: "month", header: "Month", cell: (i) => statementMonth(i.month) },
    { key: "number", header: "Invoice", cell: (i) => (i.hostedUrl ? <a href={i.hostedUrl} className="font-semibold text-[var(--navy)] underline">{i.number ?? i.stripeInvoiceRef}</a> : (i.number ?? i.stripeInvoiceRef)) },
    { key: "mode", header: "Mode", desktopOnly: true, cell: (i) => (i.livemode ? "Live" : "Test") },
    { key: "royalty", header: "Royalty", numeric: true, cell: (i) => moneyOr(i.royaltyCents) },
    { key: "brand", header: "Brand fund", numeric: true, cell: (i) => moneyOr(i.brandFundCents) },
    { key: "tech", header: "Technology fee", numeric: true, cell: (i) => (i.technologyFeeCents === null ? "Not yet due" : moneyOr(i.technologyFeeCents)) },
    { key: "total", header: "Total", numeric: true, cell: (i) => moneyOr(i.totalCents) },
    { key: "paid", header: "Paid", numeric: true, cell: (i) => moneyOr(i.amountPaidCents) },
    { key: "standing", header: "Standing", cell: (i) => <Chip label={STANDING_LABEL[i.standing]} tone={STANDING_TONE[i.standing]} /> },
    { key: "read", header: "Read", desktopOnly: true, cell: (i) => when(i.statusReadAt) },
    { key: "refresh", header: "Stripe", cell: (i) => <ReadStandingButton invoiceId={i.id} /> },
  ];
  const certificateColumns: Column<FranchiseeCertificate>[] = [
    { key: "kind", header: "Covers", cell: (c) => CERTIFICATE_KIND_LABEL[c.kind] ?? c.kind },
    { key: "carrier", header: "Carrier", cell: (c) => `${c.carrier}, ${c.policyNumber}` },
    { key: "dates", header: "In force", cell: (c) => `${c.effectiveOn} to ${c.expiresOn}` },
    {
      key: "state",
      header: "State",
      cell: (c) => (c.withdrawnAt ? `Withdrawn: ${c.withdrawnReason ?? ""}` : <Chip label="On file" tone="good" />),
    },
    {
      key: "open",
      header: "PDF",
      cell: (c) => (
        <span className="flex flex-wrap items-center gap-2">
          <a href={`/api/portal/franchisees/certificates?certificate=${c.id}`} className="text-[14px] font-semibold text-[var(--navy)] underline">Open</a>
          {c.withdrawnAt || ended ? null : <WithdrawCertificate id={c.id} />}
        </span>
      ),
    },
  ];
  return (
    <>
      <PageHead
        eyebrow="Franchisee"
        title={f.legalName}
        lede={`${FRANCHISEE_STATUS_LABEL[f.status]}. Added ${when(f.createdAt)}.${f.endedReason ? ` Ended because ${f.endedReason}.` : ""}`}
      />
      <p className="mb-4">
        <Link href="/portal/franchisees" className="text-[14px] font-semibold text-[var(--navy)] underline print:hidden">Back to every franchisee</Link>
      </p>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <div className="flex flex-col gap-4">
          <Panel
            title="Onboarding"
            description="Every step is met before it can start operating: the agreement signed, no sooner than 14 full days after it received the FDD, its certificates on file, its owner through the academy, and its technicians certified by the engineer."
          >
            {!onboarding.ok ? (
              <p role="alert" className="text-[14px] font-semibold text-[var(--ink)]">{onboarding.error}</p>
            ) : (
              <>
                <ul className="mb-4 flex flex-col gap-2">
                  {onboarding.onboarding.steps.map((s) => (
                    <li key={s.key} className="flex flex-wrap items-center gap-2 text-[14px] text-[var(--ink)]">
                      <Chip label={s.met ? "Met" : "Not yet"} tone={s.met ? "good" : "warn"} />
                      <span className="font-semibold">{s.label}.</span>
                      <span className="text-[var(--secondary)]">{s.says}</span>
                    </li>
                  ))}
                </ul>
                {/* The FDD (0140; Robert's add-on of 2026-11-29, item 1): the issue date as configuration holds it, this franchisee's receipt, and the agreement form only once a receipt is on record. */}
                <p className="mb-2 text-[14px] text-[var(--ink)]">
                  <span className="font-semibold">FDD.</span>{" "}
                  {onboarding.onboarding.fddReceivedOn
                    ? `Received ${onboarding.onboarding.fddReceivedOn}, version ${onboarding.onboarding.fddVersion ?? "not named"}.`
                    : "No FDD receipt is recorded for this franchisee."}{" "}
                  <span className="text-[var(--secondary)]">{fddIssueSentence()}</span>
                </p>
                {onboarding.onboarding.fddReceivedOn || ended ? null : <FddReceiptForm id={f.id} />}
                {onboarding.onboarding.agreementSignedOn || !onboarding.onboarding.fddReceivedOn || ended ? null : (
                  <AgreementForm id={f.id} earliest={earliestAgreementDay(onboarding.onboarding.fddReceivedOn)} />
                )}
                <h3 className="mb-2 mt-4 text-[15px] font-semibold text-[var(--navy)]">Certificates of insurance</h3>
                <DataTable
                  caption="Certificates of insurance"
                  columns={certificateColumns}
                  rows={onboarding.onboarding.certificates}
                  total={onboarding.onboarding.certificates.length}
                  empty={<EmptyState title="No certificate is recorded yet" body="Record each certificate below with its PDF, as the carrier issued it." />}
                />
                {ended ? null : (
                  <div className="mt-4">
                    <CertificateForm id={f.id} kinds={CERTIFICATE_KINDS.map((k) => ({ value: k, label: CERTIFICATE_KIND_LABEL[k] }))} />
                  </div>
                )}
              </>
            )}
          </Panel>
          <Panel
            title="Royalty and fee statement"
            description="By calendar month: territory revenue (paid orders in its counties, net of refunds), 7% royalty and 2% brand fund on it, each rounded once a month to the nearest cent, and the $400 technology fee from the first full calendar month after it starts operating. Not an invoice: nothing here is charged or sent."
          >
            {!statement.ok ? (
              <p role="alert" className="text-[14px] font-semibold text-[var(--ink)]">{statement.error}</p>
            ) : (
              <>
                <p className="mb-3 text-[14px] text-[var(--secondary)]">
                  {statement.statement.operatingSince
                    ? `Operating since ${statement.statement.operatingSince}; the technology fee is due from ${statementMonth(statement.statement.technologyFeeFrom ?? "")}.`
                    : "Not yet operating, so no technology fee is due."}{" "}
                  {CAPACITY_FEE_LINE}
                </p>
                <DataTable
                  caption="Royalty and fee statement by month"
                  columns={STATEMENT_COLUMNS}
                  rows={statement.statement.rows.map((r) => ({ ...r, id: r.month }))}
                  total={statement.statement.rows.length}
                  empty={<EmptyState title="Nothing is due yet" body="Months appear here once an order in its counties is paid, or once its technology fee is due." />}
                />
                {mayExport(actor, "franchise.manage") ? (
                  <p className="mt-3">
                    <a href={`/api/portal/franchisees?format=csv&statement=${f.id}`} className="text-[14px] font-semibold text-[var(--navy)] underline">Download the statement as CSV</a>
                  </p>
                ) : null}
              </>
            )}
          </Panel>
          <Panel
            title="Invoices"
            description={`One invoice a month from its statement, on ${FRANCHISE_BILLING.accountHolder}'s own Stripe account, never ${firmName()}'s: royalty, brand fund and the technology fee when due, each to the cent of the statement. Test mode only; no live invoice goes to anyone without Robert's word, and Stripe is never asked to send one.`}
          >
            {!billing.ok ? (
              <p role="alert" className="text-[14px] font-semibold text-[var(--ink)]">{billing.error}</p>
            ) : (
              <>
                <p className="mb-2 text-[14px] text-[var(--ink)]">
                  <span className="font-semibold">Billed as.</span>{" "}
                  {billing.billing.billingEmail ?? "No billing email is recorded."}{" "}
                  {billing.billing.stripeCustomerRef
                    ? `Stripe customer ${billing.billing.stripeCustomerRef}${billing.billing.stripeCustomerLivemode ? ", live" : ", test mode"}.`
                    : null}
                </p>
                {billing.billing.missing.length ? (
                  <ul className="mb-3 flex flex-col gap-1">
                    {billing.billing.missing.map((s) => (
                      <li key={s} className="text-[14px] text-[var(--ink)]">{s}</li>
                    ))}
                  </ul>
                ) : null}
                {ended ? null : !billing.billing.billingEmail ? (
                  <BillingEmailForm id={f.id} />
                ) : !billing.billing.stripeCustomerRef ? (
                  <StripeCustomerButton id={f.id} />
                ) : invoiceableMonths.length ? (
                  <InvoiceMonthForm id={f.id} months={invoiceableMonths} />
                ) : (
                  <p className="text-[14px] text-[var(--secondary)]">Every ended month on its statement is invoiced. The next month can be invoiced once it ends.</p>
                )}
                <div className="mt-4">
                  {billing.billing.invoices.length ? (
                    <ListControls
                      action="/portal/franchisees"
                      keep={{ id: f.id }}
                      clearHref={`/portal/franchisees?id=${f.id}`}
                      search={invoiceQuery.q}
                      searchLabel="Search month, invoice number or Stripe reference"
                      filters={[
                        {
                          name: "standing",
                          label: "Standing",
                          value: invoiceQuery.standing,
                          options: [{ value: "all", label: "Every standing" }, ...(Object.keys(STANDING_LABEL) as InvoiceStanding[]).map((s) => ({ value: s, label: STANDING_LABEL[s] }))],
                        },
                        {
                          name: "mode",
                          label: "Mode",
                          value: invoiceQuery.mode,
                          options: [
                            { value: "all", label: "Test and live" },
                            { value: "test", label: "Test" },
                            { value: "live", label: "Live" },
                          ],
                        },
                      ]}
                      sorts={INVOICE_SORTS.map((s) => ({ value: s, label: INVOICE_SORT_LABEL[s] }))}
                      sort={invoiceQuery.sort}
                      direction={invoiceQuery.dir}
                      csvHref={
                        mayExport(actor, "franchise.manage")
                          ? listHref("/api/portal/franchisees", { invoices: f.id, q: invoiceQuery.q || undefined, standing: invoiceQuery.standing, mode: invoiceQuery.mode, sort: invoiceQuery.sort, dir: invoiceQuery.dir }, { format: "csv" })
                          : undefined
                      }
                    />
                  ) : null}
                  {billing.billing.invoices.length ? (
                    <p className="mb-3 text-[14px] text-[var(--secondary)]">
                      {listedInvoices.length} of {billing.billing.invoices.length} {billing.billing.invoices.length === 1 ? "invoice" : "invoices"}
                      {invoiceQueryNarrows(invoiceQuery) ? ", narrowed by the search and filters above" : ""}.
                    </p>
                  ) : null}
                  <DataTable
                    caption="Invoices by month"
                    columns={invoiceColumns}
                    rows={invoicesShown}
                    total={listedInvoices.length}
                    empty={
                      billing.billing.invoices.length ? (
                        <EmptyState title="No invoice matches" body="Change the search or the filters, or choose Clear to show every invoice." />
                      ) : (
                        <EmptyState title="No invoice has been made yet" body="Once its billing email and Stripe customer are recorded, invoice an ended month from its statement above." />
                      )
                    }
                  />
                  {listedInvoices.length > INVOICE_PAGE_SIZE ? (
                    <Pager page={invoicePage} pageSize={INVOICE_PAGE_SIZE} total={listedInvoices.length} hrefFor={(p) => listHref("/portal/franchisees", invoiceBase, { page: String(p) })} />
                  ) : null}
                </div>
              </>
            )}
          </Panel>
          <Panel title="Territories it holds" description="Sales territories from the territories screen. A territory is held by one franchisee at a time.">
            <TerritoryControls id={f.id} held={f.territories} options={territoryOptions} ended={ended} />
          </Panel>
          <Panel title="Its people" description="Technicians, reps and owners, by their portal accounts. A person belongs to one franchisee at a time.">
            <MemberControls id={f.id} people={people} options={personOptions} ended={ended} />
          </Panel>
        </div>
        <div className="flex flex-col gap-4">
          <Panel title="Office" description="Its own name, address and phone, kept whole or not at all.">
            {f.office.phone ? (
              <p className="mb-3 text-[14px]">
                Dial <PhoneLink phone={f.office.phone} />
              </p>
            ) : null}
            <OfficeForm id={f.id} office={f.office} />
          </Panel>
          <Panel title="Status" description="Onboarding, operating, or ended with a reason. An ended record is kept as it is.">
            <StatusForm id={f.id} status={f.status} />
          </Panel>
        </div>
      </div>
    </>
  );
}

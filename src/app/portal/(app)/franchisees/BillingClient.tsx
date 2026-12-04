"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Done, Problem, fieldClass, ghostClass, labelClass, postJson, primaryClass } from "@/components/portal/staff-kit";

/**
 * A FRANCHISEE'S BILLING CONTROLS (0141). Robert's add-on of 2026-11-29,
 * items 2 and 3. Each posts to /api/portal/franchisees, which asks
 * franchise.manage, which only admin holds. The invoices are on the
 * franchisor's own Stripe account, test mode only, and Stripe is never asked
 * to send one.
 */

function useAct() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const act = async (body: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    setDone(null);
    const result = await postJson("/api/portal/franchisees", body);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setDone(String(result.said ?? "Done."));
    router.refresh();
  };
  return { busy, error, done, act };
}

export function BillingEmailForm({ id }: { id: string }) {
  const [email, setEmail] = useState("");
  const { busy, error, done, act } = useAct();
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div className="min-w-0">
        <label htmlFor={`billing-email-${id}`} className={labelClass}>Billing email</label>
        <input id={`billing-email-${id}`} type="email" value={email} maxLength={254} onChange={(e) => setEmail(e.target.value)} className={`${fieldClass} mt-1.5`} />
      </div>
      <button type="button" disabled={busy} className={primaryClass} onClick={() => act({ action: "billing-email", id, email })}>
        {busy ? "Recording" : "Record the billing email"}
      </button>
      <div className="w-full">
        <Problem message={error} />
        <Done message={done} />
      </div>
    </div>
  );
}

export function StripeCustomerButton({ id }: { id: string }) {
  const { busy, error, done, act } = useAct();
  return (
    <div className="flex flex-wrap items-end gap-2">
      <button type="button" disabled={busy} className={primaryClass} onClick={() => act({ action: "stripe-customer", id })}>
        {busy ? "Making it" : "Create its Stripe customer"}
      </button>
      <div className="w-full">
        <Problem message={error} />
        <Done message={done} />
      </div>
    </div>
  );
}

export function InvoiceMonthForm({ id, months }: { id: string; months: { value: string; label: string }[] }) {
  const [month, setMonth] = useState(months[0]?.value ?? "");
  const { busy, error, done, act } = useAct();
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div>
        <label htmlFor={`invoice-month-${id}`} className={labelClass}>Month to invoice</label>
        <select id={`invoice-month-${id}`} value={month} onChange={(e) => setMonth(e.target.value)} className={`${fieldClass} mt-1.5`}>
          {months.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>
      <button type="button" disabled={busy || !month} className={primaryClass} onClick={() => act({ action: "invoice", id, month })}>
        {busy ? "Invoicing" : "Make the invoice in Stripe, test mode"}
      </button>
      <div className="w-full">
        <Problem message={error} />
        <Done message={done} />
      </div>
    </div>
  );
}

export function ReadStandingButton({ invoiceId }: { invoiceId: string }) {
  const { busy, error, done, act } = useAct();
  return (
    <span className="flex flex-col gap-1">
      <button type="button" disabled={busy} className={ghostClass} onClick={() => act({ action: "invoice-standing", invoiceId })}>
        {busy ? "Reading" : "Read from Stripe"}
      </button>
      <Problem message={error} />
      <Done message={done} />
    </span>
  );
}

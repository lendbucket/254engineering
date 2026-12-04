import "server-only";
import Stripe from "stripe";
import { FRANCHISE_BILLING } from "@/config/franchise-billing";
import {
  daysUntilDueFor,
  franchiseKeyRefusal,
  franchiseMetadata,
  invoiceCreateParams,
  invoiceIdempotencyKey,
  invoiceItemParams,
  invoiceReadOf,
  type InvoiceLine,
} from "./franchise-invoice-rules";

/**
 * THE FRANCHISOR'S STRIPE ACCOUNT, AND NOTHING ELSE. Robert's add-on of
 * 2026-11-29, item 2, on the account window 1 recommended and he approved
 * (src/config/franchise-billing.ts): Craftline Brands Franchising LLC's own
 * account, read from FRANCHISE_STRIPE_SECRET_KEY.
 *
 * It shares no client, no key and no code path with payments-stripe.ts, which
 * is 254 Engineering LLC's account for customer orders. The order path imports
 * nothing from here, and this imports nothing from it.
 *
 * THE CHOKEPOINT is client(): franchiseKeyRefusal is asked before a client
 * exists, so a live key (while liveApproval is null), 254's own key, or no key
 * at all sends nothing to Stripe. Built fresh on each call, never cached, so a
 * key changed between two calls is the key asked about.
 */

export type FranchiseStripe = {
  createCustomer(input: { franchiseeId: string; legalName: string; email: string }): Promise<{ ref: string; livemode: boolean }>;
  issueInvoice(input: {
    franchiseeId: string;
    month: string;
    customerRef: string;
    lines: readonly InvoiceLine[];
  }): Promise<ReturnType<typeof invoiceReadOf>>;
  readInvoice(ref: string): Promise<ReturnType<typeof invoiceReadOf>>;
};

function client(): { stripe: Stripe; key: string } {
  const key = process.env[FRANCHISE_BILLING.secretKeyVariable];
  const refused = franchiseKeyRefusal(key, process.env.STRIPE_SECRET_KEY);
  if (refused) throw new Error(refused);
  return { stripe: new Stripe(key as string, { appInfo: { name: "254 franchise billing" } }), key: key as string };
}

export function franchiseStripe(): FranchiseStripe {
  return {
    async createCustomer({ franchiseeId, legalName, email }) {
      const { stripe } = client();
      const customer = await stripe.customers.create(
        { name: legalName, email, metadata: franchiseMetadata(franchiseeId, null) },
        { idempotencyKey: `franchise-customer:${franchiseeId}:${email}` },
      );
      return { ref: customer.id, livemode: customer.livemode };
    },

    /*
     * Create, add each line, finalize. Each step carries its own idempotency
     * key, so a retry after a failure part way picks up the same objects. It is
     * never sent: FRANCHISE_BILLING.sendsEmail is false, and nothing here asks
     * Stripe to send.
     */
    async issueInvoice({ franchiseeId, month, customerRef, lines }) {
      const { stripe, key } = client();
      const invoice = await stripe.invoices.create(
        invoiceCreateParams({ customerRef, franchiseeId, month, daysUntilDue: daysUntilDueFor(key) }),
        { idempotencyKey: invoiceIdempotencyKey(franchiseeId, month, "invoice") },
      );
      for (const line of lines) {
        await stripe.invoiceItems.create(invoiceItemParams({ customerRef, invoiceRef: invoice.id as string, franchiseeId, month, line }), {
          idempotencyKey: invoiceIdempotencyKey(franchiseeId, month, line.key),
        });
      }
      const finalized = await stripe.invoices.finalizeInvoice(invoice.id as string, { auto_advance: false }, {
        idempotencyKey: invoiceIdempotencyKey(franchiseeId, month, "finalize"),
      });
      return invoiceReadOf(finalized as unknown as Record<string, unknown>);
    },

    async readInvoice(ref) {
      const { stripe } = client();
      const invoice = await stripe.invoices.retrieve(ref);
      return invoiceReadOf(invoice as unknown as Record<string, unknown>);
    },
  };
}

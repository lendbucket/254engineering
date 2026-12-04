/**
 * FRANCHISE BILLING: WHO INVOICES A FRANCHISEE, AND WHETHER ANY INVOICE MAY BE
 * LIVE. Robert's add-on of 2026-11-29, item 2: "From the existing statements,
 * each franchisee gets one Stripe invoice a month ... Build and prove it in
 * Stripe test mode only. No live invoice goes to anyone without my word."
 *
 * THE ACCOUNT. The franchisor is Craftline Brands Franchising LLC
 * (docs/franchise/fdd-inputs-for-counsel.md), and royalties are owed to the
 * franchisor, not to 254 Engineering LLC, whose Stripe account takes customer
 * orders (src/config/stripe-console.ts). Window 1 recommended the franchisor's
 * own Stripe account, with its own key variable kept apart from 254's, the way
 * partners keep their own (docs/partner-program-decision.md); Robert answered
 * "yes to all recs" at 00:23 Central 2026-11-30 (issue #1, 7270610305). So the
 * franchise invoices read FRANCHISE_STRIPE_SECRET_KEY and never
 * STRIPE_SECRET_KEY, and nothing here can reach 254's account.
 *
 * TEST MODE ONLY. `liveApproval` is null, so src/lib/franchise-stripe.ts
 * refuses every key that is not a test key before a client exists. It becomes
 * an object only beside Robert's word, who and when, and the proof
 * scripts/proofs/a-franchisee-is-invoiced-what-its-statement-says.mjs asserts
 * it is null today as a literal.
 *
 * WHAT IS NOT RULED, AND HOLDS ITS ACTION BACK RATHER THAN DEFAULTING:
 *
 *   liveDaysUntilDue   null: when a royalty invoice falls due is a term of the
 *                      franchise agreement, which counsel drafts. A live
 *                      invoice cannot be made without it, and none may be.
 *   testDaysUntilDue   30, a TEST MODE value only, because Stripe will not
 *                      finalize an invoice sent for payment without a due
 *                      date. It is never read for a live key.
 *   sending            off: an invoice is created and finalized in Stripe, so
 *                      it has a number and a payment page, and Stripe is never
 *                      asked to email it. Whether Stripe or the firm sends it
 *                      is Robert's to decide with the live word.
 */
export const FRANCHISE_BILLING = {
  accountHolder: "Craftline Brands Franchising LLC",
  secretKeyVariable: "FRANCHISE_STRIPE_SECRET_KEY",
  currency: "usd",
  ruledBy: "Robert Reyna",
  ruledOn: "2026-11-30",
  liveApproval: null as null | { by: string; on: string; words: string },
  liveDaysUntilDue: null as number | null,
  testDaysUntilDue: 30,
  sendsEmail: false,
} as const;

/** The metadata value every franchise billing object carries in Stripe. */
export const FRANCHISE_BILLING_KIND = "franchise_billing";

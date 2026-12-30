/**
 * ===========================================================================
 * THE 254 ENGINEERING PARTNER PROGRAM: ONE PROGRAM, ONE PAGE PER READER.
 * Robert's add-ons of 2026-12-28 (issue #1, 8160182249 is the plan) and his
 * overnight add-on of 2026-12-29 (the look, and what the pages may say).
 * ===========================================================================
 *
 * The hub is /partners. Roofers keep /roofing-partners, the live page, which
 * is restyled in place rather than copied (overnight item 7); the other
 * readers get their own page here. Each page is written for its reader, not
 * reworded from a sibling: CLAUDE.md section 2's find and replace test applies
 * inside this file as much as across the three brands.
 *
 * WHAT EVERY PAGE SAYS, AND WHY IT IS TRUE TODAY
 *   - One firm and one place to order and track the work: an approved account
 *     orders, uploads and tracks through the account surface (/account).
 *   - A person to call: the firm's phone when one is configured, and the
 *     contact page when it is not.
 *   - A person reviews every application: partner approval is a staff action
 *     in the portal, never automatic.
 *   - 254 pays nobody for a referral (overnight item 4), in so many words, on
 *     every page: NO_PAYMENT_SENTENCE and the plain board.
 *
 * WHAT NO PAGE SAYS, by Robert's rules and 22 TAC 137.63
 *   - No fee, commission, cap, calculator, earnings, credit or gift, and no
 *     hint of one (overnight item 4).
 *   - No turnaround, price or result Robert has not approved (item 4).
 *   - No mark, badge or logo for a partner to sell with (ruling 2, 2026-11-05).
 *   - That a licence is checked against a public register: that is B4 and is
 *     not built.
 *   - No sentence that states sealing is happening: these pages name the
 *     letters and send the reader to each service page, which says what it may.
 *
 * THE APPLICATION. Until the application for every partner type merges (it
 * waits on migration 0142, overnight item 8), a page other than the roofers'
 * sends its reader to a call or the contact page. `apply` is the one place
 * that changes.
 */

import type { SurfacePhoto } from "./photos";
import { partnerPhotos } from "./photos";

export type HeroLine = { text: string; big?: boolean };
export type Step = { title: string; body: string };
export type Question = { q: string; a: string };

export type PartnerAudience = {
  slug: string;
  /** Where the page lives. */
  path: string;
  /** Short label for the hub's cards, the partner row and the breadcrumb. */
  label: string;
  title: string;
  description: string;
  eyebrow: string;
  /** The headline as it is stacked; read together they are the h1. */
  hero: HeroLine[];
  say: string;
  /** Who this page is for, in one sentence, on the hub. */
  forWhom: string;
  /** The call this reader gets, and what the firm does about it. */
  callTitle: string;
  callLead: string;
  call: string;
  take: { title: string; body: string; link: { href: string; label: string } }[];
  gets: { title: string; body: string };
  /** What the firm looks for before it approves a partner of this kind. */
  looksFor: string[];
  questionsTitle: string;
  questions: Question[];
  closeTitle: string;
  /** Where a reader goes to start, when it is not the telephone. */
  apply: { href: string; label: string };
  photo: SurfacePhoto;
};

/** Said on every partner page, in these words. */
export const NO_PAYMENT_SENTENCE =
  "The firm pays nothing to anybody for sending it work: no fee, no commission, no credit and no gift. A partner sells under its own name and is given no badge, logo or mark of the firm's to use.";

/** Said on every partner page, beside the sentence above. */
export const NO_OTHER_PROGRAM_SENTENCE =
  "Nothing about a job sent to the firm counts toward any payment, tier or reward in a program another business runs.";

/** The plain board, the same three cells on every page. */
export const PLAIN_TITLE = "254 pays nobody for a referral";
export const PLAIN_LEAD = "A partnership is one firm to send the work to, not a way to be paid for sending it.";
export const PLAIN_CELLS = [
  {
    n: "None",
    title: "No referral fee",
    body: "No fee, no commission, no credit and no gift, for any job, in or outside a sale.",
  },
  {
    n: "None",
    title: "No mark to sell with",
    body: "A partner works under its own name. The firm gives no badge, logo or mark of its own to use.",
  },
  {
    n: "Every",
    title: "Application read by a person",
    body: "A person at the firm approves or declines every partner. Nothing about that decision is left to software.",
  },
];

/** The breaker panel for the readers' pages and the hub. */
export const PARTNER_STEPS_ONCE: Step[] = [
  {
    title: "Apply",
    body: "Three short screens: how to reach you, your business and your work. Back keeps every answer.",
  },
  {
    title: "A person reviews it",
    body: "Every application is read by a person at the firm, who may call you or the people you name.",
  },
  {
    title: "Your account opens",
    body: "An approved partner signs in to one account for every property it sends.",
  },
];

export const PARTNER_STEPS_EVERY: Step[] = [
  {
    title: "Send the property",
    body: "The address, the letter the work needs, and who to call for access.",
  },
  {
    title: "See where it stands",
    body: "Each job shows its status and its documents in the account, and a person answers when you call.",
  },
  {
    title: "The letter is in the account",
    body: "When it is done, the document is in the account, ready to send to your client.",
  },
];

export const PARTNER_HUB = {
  path: "/partners",
  title: "Partner Program for Texas Businesses | 254 Engineering",
  description:
    "Roofers, realtors, property managers, builders and investors: one Texas engineering firm to order and track the work, and a person to call. See who it is for.",
  eyebrow: "Partner program",
  hero: [
    { text: "One engineering" },
    { text: "firm", big: true },
    { text: "for the businesses" },
    { text: "that send it work" },
  ] as HeroLine[],
  say: "For Texas businesses whose customers keep needing an engineer: roofing companies, realtors and brokerages, property managers, builders and investors.",
  whoTitle: "Find the page written for you",
  whoLead: "Each page is written for the person who reads it, with the letters that reader most often needs.",
  howTitle: "How the partner program works",
  howLead: "The first three steps happen once. After that, every job runs four through six.",
  questions: [
    {
      q: "Does the firm pay partners for referrals?",
      a: "No. The firm pays nobody for sending it work: no fee, no commission, no credit and no gift.",
    },
    {
      q: "Who can become a partner?",
      a: "A Texas business whose customers keep needing an engineer. Roofing companies, realtors and brokerages, property managers, builders and investors each have a page above.",
    },
    {
      q: "Who reviews an application?",
      a: "A person at the firm, every time. There is no quota and no limit by county.",
    },
    {
      q: "Can I give my customers the firm's logo or badge?",
      a: "No. A partner works under its own name, and the firm gives no badge, logo or mark of its own to use.",
    },
  ] as Question[],
  closeTitle: "Send the work to one firm",
};

/* Each audience opens the partner application with its kind already chosen (B3, 2026-12-28). */
const applyAs = (kind: string) => ({ href: `/partners/apply?type=${kind}`, label: "Apply" });

export const PARTNER_AUDIENCES: PartnerAudience[] = [
  {
    slug: "realtors",
    path: "/partners/realtors",
    label: "Realtors and brokerages",
    title: "Engineering Partner for Texas Realtors | 254 Engineering",
    description:
      "Texas realtors and brokerages: roof, foundation and windstorm letters for the closing, one account to order and track them, and a person to call. Learn more.",
    eyebrow: "Realtors and brokerages",
    hero: [{ text: "Roof, foundation" }, { text: "and windstorm" }, { text: "letters", big: true }, { text: "for the closing" }],
    say: "One account to order and track each letter, and a person at the firm to call when a deal turns on one.",
    forWhom:
      "Realtors and brokerages whose buyers and sellers run into a roof, foundation or windstorm question during a contract.",
    callTitle: "What helps a closing",
    callLead: "Three letters come up again and again in a Texas sale. Each one is ordered and tracked from the same account.",
    call: "The buyer's insurer wants a roof certification letter before it will write the policy.",
    take: [
      {
        title: "Roof certification letter",
        body: "For the insurer or the lender who asks about the roof: what the roof is and the condition the engineer observed.",
        link: { href: "/services/roof-inspections", label: "Roof certification letters" },
      },
      {
        title: "Foundation certification",
        body: "For the inspection report that says to have the foundation evaluated: what the engineer observed, in a letter both sides of the deal can read.",
        link: { href: "/services/foundation-inspections", label: "Foundation certification" },
      },
      {
        title: "Windstorm certification",
        body: "For a coastal property that needs one: the inspection and the WPI-8 paperwork the state windstorm program runs on.",
        link: { href: "/services/windstorm-wpi-8", label: "Windstorm certification (WPI-8)" },
      },
    ],
    gets: {
      title: "One account, one person",
      body: "Every letter ordered from a partner account sits in one list with its status and its documents, and a person at the firm answers the phone.",
    },
    looksFor: [
      "An active Texas real estate license, for the agent or the brokerage applying.",
      "The cities and counties you work in.",
      "The kind of work your clients most often need from an engineer.",
    ],
    questionsTitle: "Questions realtors ask",
    questions: [
      {
        q: "Does the firm pay realtors for referrals?",
        a: "No. The firm pays nobody for sending it work, in or outside a sale: no fee, no commission, no credit and no gift.",
      },
      {
        q: "Does my client need a partner account?",
        a: "No. Anyone can place an order on the order page. A partner account is for a realtor or a brokerage that sends the firm work again and again and wants it in one list.",
      },
      {
        q: "Which letter does my deal need?",
        a: "Call before anybody pays. Whether a question needs an engineer at all, and which letter answers it, is something a person at the firm will tell you on the phone.",
      },
      {
        q: "Who reviews my application?",
        a: "A person at the firm, every time. There is no quota and no limit by county.",
      },
    ],
    closeTitle: "Send the next closing question to one firm",
    apply: applyAs("realtor"),
    photo: partnerPhotos.realtors,
  },
  {
    slug: "property-managers",
    path: "/partners/property-managers",
    label: "Property managers",
    title: "Engineering Partner for Property Managers | 254 Engineering",
    description:
      "Texas property managers: one engineering firm for the roof, foundation and structural questions across every property you manage, in one list. See how it works.",
    eyebrow: "Property managers",
    hero: [{ text: "One engineering" }, { text: "firm for" }, { text: "every", big: true }, { text: "property you manage" }],
    say: "Roof, foundation and structural questions across a portfolio, in one account, with one person at the firm who knows it.",
    forWhom: "Property managers and owners' representatives with roof, foundation and structural questions across a portfolio.",
    callTitle: "The questions a portfolio brings",
    callLead: "A crack at one address, a roof after a storm at another, a repair an owner wants checked at a third.",
    call: "A tenant reports a crack running up a wall, and the owner wants to know whether it matters.",
    take: [
      {
        title: "Foundation and walls",
        body: "What the engineer observed of the foundation and the cracks a tenant reported, in a letter an owner can act on.",
        link: { href: "/services/foundation-inspections", label: "Foundation inspections" },
      },
      {
        title: "Roofs after a storm",
        body: "What the roof is and the condition observed, for an owner, an insurer or the property's own file.",
        link: { href: "/services/roof-inspections", label: "Roof inspections and letters" },
      },
      {
        title: "Repair specifications",
        body: "Where a repair is needed, a specification of the repair an owner can take to a contractor for a price.",
        link: { href: "/services/repair-specifications", label: "Repair specifications" },
      },
    ],
    gets: {
      title: "Every address in one account",
      body: "Each property keeps its own jobs and documents in one account, so the record follows the building rather than the person who sent it.",
    },
    looksFor: [
      "The company that manages the properties, and who at it would send work.",
      "The cities and counties the portfolio sits in.",
      "The kind of work the properties most often need from an engineer.",
    ],
    questionsTitle: "Questions property managers ask",
    questions: [
      {
        q: "Does the firm pay property managers for referrals?",
        a: "No. The firm pays nobody for sending it work: no fee, no commission, no credit and no gift.",
      },
      {
        q: "Can one account hold every property we manage?",
        a: "Yes. Each job in a partner account carries its own address, status and documents, however many properties there are.",
      },
      {
        q: "Who do we call with a question about a property?",
        a: "The firm's phone, where a person at the firm answers.",
      },
    ],
    closeTitle: "One firm for the whole portfolio",
    apply: applyAs("property_manager"),
    photo: partnerPhotos["property-managers"],
  },
  {
    slug: "builders-and-investors",
    path: "/partners/builders-and-investors",
    label: "Builders and investors",
    title: "Partner Program for Builders and Investors | 254 Engineering",
    description:
      "Texas builders and real estate investors: foundation, structural, windstorm and design work from one engineering firm, tracked job by job. See who it is for.",
    eyebrow: "Builders and investors",
    hero: [{ text: "Engineering for" }, { text: "the houses you" }, { text: "build,", big: true }, { text: "buy and renovate" }],
    say: "Foundation, structural, windstorm and design work from one firm, with every job tracked on its own in one account.",
    forWhom: "Builders, renovators and real estate investors who need foundation, structural, windstorm and design work across many properties.",
    callTitle: "Work to settle before the walls close",
    callLead: "A foundation to read before the offer, a beam to size before the city inspects, a coastal house to inspect while it is open.",
    call: "The walls are open on the renovation, and the city wants a letter on the beam before they close.",
    take: [
      {
        title: "Foundation before the offer",
        body: "What the engineer observed of the foundation on the day, which is a firmer footing for an offer or a budget than a guess.",
        link: { href: "/services/foundation-inspections", label: "Foundation inspections" },
      },
      {
        title: "Structural letters and design",
        body: "A letter for a permit, a beam or header sized, or a plan set drawn, settled with a person at the firm before the job is sent.",
        link: { href: "/services/structural-letters", label: "Structural letters" },
      },
      {
        title: "Windstorm while it is open",
        body: "On the coast, the windstorm certificate depends on inspections made while the work is open. The windstorm pages set out the order.",
        link: { href: "/services/windstorm-wpi-8", label: "Windstorm certification (WPI-8)" },
      },
    ],
    gets: {
      title: "Each property on its own",
      body: "Every job sits in one account with its address, status and documents, whether it is one house or a street of them.",
    },
    looksFor: [
      "The company that builds or buys, and who at it would send work.",
      "The cities and counties you build or buy in.",
      "The kind of work your projects most often need from an engineer.",
    ],
    questionsTitle: "Questions builders and investors ask",
    questions: [
      {
        q: "Does the firm pay investors for referrals?",
        a: "No. The firm pays nobody for sending it work: no fee, no commission, no credit and no gift.",
      },
      {
        q: "Which document will the city or the lender want?",
        a: "Settle it with a person at the firm before the job is sent. A call before anybody pays saves sending for the wrong letter.",
      },
      {
        q: "Can work on properties we own go through the account?",
        a: "Yes. A partner account holds the jobs it sends, whoever owns the property.",
      },
    ],
    closeTitle: "One firm for every house on the list",
    apply: applyAs("builder"),
    photo: partnerPhotos["builders-and-investors"],
  },
];

/** The roofers' card on the hub. Their page is /roofing-partners, restyled in place. */
export const ROOFERS_CARD = {
  slug: "roofers",
  path: "/roofing-partners",
  label: "Roofing companies",
  forWhom:
    "Roofing companies that need roof certification letters, windstorm paperwork and repair specifications for the roofs they build.",
  photo: partnerPhotos.roofers,
};

/** The partner pages' own row of links, realtors first (overnight item, "realtors before the rest"). */
export const PARTNER_LINKS = [
  { href: PARTNER_HUB.path, label: "Partner program" },
  ...PARTNER_AUDIENCES.map((a) => ({ href: a.path, label: a.label })),
  { href: ROOFERS_CARD.path, label: "Roofing partners" },
];

export const partnerAudienceBySlug = (slug: string): PartnerAudience | undefined =>
  PARTNER_AUDIENCES.find((a) => a.slug === slug);

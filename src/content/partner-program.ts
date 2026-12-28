/**
 * ===========================================================================
 * THE 254 ENGINEERING PARTNER PROGRAM: ONE PROGRAM, ONE PAGE PER READER.
 * Robert's add-ons of 2026-12-28 (issue #1, 8160182249 is the plan).
 * ===========================================================================
 *
 * The hub is /partners. Roofers keep /roofing-partners, which is where the
 * program began and where its application lives; the other readers get their
 * own page here. Each page is written for its reader, not reworded from a
 * sibling: CLAUDE.md section 2's find and replace test applies inside this
 * file as much as across the three brands.
 *
 * WHAT EVERY PAGE SAYS, AND WHY IT IS TRUE TODAY
 *   - One firm and one place to order and track the work: an approved account
 *     orders, uploads and tracks through the account surface (/account).
 *   - Straight answers from a named person: founder in contact.ts.
 *   - Material a partner can use with its own customers: the guides under
 *     /insights and /windstorm, which are public already.
 *
 * WHAT NO PAGE SAYS, by Robert's rule and 22 TAC 137.63
 *   - No fee, commission, credit, gift or anything else of value for sending
 *     work, and no hint of one. NO_PAYMENT_SENTENCE says so on every page.
 *   - No turnaround, price or result the portal has not already published.
 *   - No mark, badge or logo for a partner to sell with (ruling 2, 2026-11-05).
 *   - That an attorney reviewed anything, or that a franchise is available.
 *   - That a licence is checked against a public register: that is B4 and is
 *     not built, so no page claims it yet.
 *
 * THE APPLICATION. Until the application takes every partner type (B3, which
 * waits on migration 0142 and Robert's word for it), a page other than the
 * roofers' sends its reader to a conversation with the firm rather than to a
 * form built for roofers. `apply` is the one place that changes.
 */

import type { SurfacePhoto } from "./photos";
import { partnerPhotos } from "./photos";

export type PartnerAudience = {
  slug: string;
  /** Where the page lives. Roofers keep their original address. */
  path: string;
  /** Short label for the hub's cards and the breadcrumb. */
  label: string;
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  lede: string;
  /** Who this page is for, in one sentence, on the hub. */
  forWhom: string;
  /** The services this reader most often needs, linked to their pages. */
  services: { label: string; href: string }[];
  /** What working with the firm looks like for this reader. Four items. */
  offer: { tag: string; title: string; body: string }[];
  /** What the firm looks for before it approves a partner of this kind. */
  looksFor: string[];
  /** Where a reader goes to start. */
  apply: { href: string; label: string; newTab?: boolean };
  photo?: SurfacePhoto;
};

/** Said on every partner page, in these words. */
export const NO_PAYMENT_SENTENCE =
  "The firm pays nothing to anybody for sending it work: no fee, no commission, no credit and no gift. A partner sells under its own name and is given no badge, logo or mark of the firm's to use.";

/** Said on every partner page, beside the sentence above. */
export const NO_OTHER_PROGRAM_SENTENCE =
  "Nothing about a job sent to the firm counts toward any payment, tier or reward in a program another business runs.";

export const PARTNER_HUB = {
  path: "/partners",
  title: "Partner Program for Texas Businesses | 254 Engineering",
  description:
    "Roofers, realtors, property managers, builders and investors: one Texas engineering firm to order and track the work, and a person to call. See who it is for.",
  eyebrow: "Partner program",
  h1: "One engineering firm for the businesses that send it work",
  lede: "The partner program is for Texas businesses whose customers keep needing an engineer: roofing companies first, then realtors and brokerages, property managers, lenders, builders and investors. A person at the firm approves every partner.",
};

/* Each audience opens the partner application with its kind already chosen (B3, 2026-12-28). */
const applyAs = (kind: string) => ({ href: `/partners/apply?type=${kind}`, label: "Apply for a partner account" });

export const PARTNER_AUDIENCES: PartnerAudience[] = [
  {
    slug: "roofers",
    path: "/roofing-partners",
    label: "Roofing companies",
    title: "Become a 254 Roofing Partner in Texas | 254 Engineering",
    description: "",
    eyebrow: "Roofing partners",
    h1: "Engineering for Texas roofers, from one account",
    lede: "",
    forWhom:
      "Roofing companies that need roof certification letters, windstorm paperwork and repair specifications for the roofs they build.",
    services: [],
    offer: [],
    looksFor: [],
    apply: { href: "/roofing-partners/apply", label: "Create your partner account" },
  },
  {
    slug: "realtors",
    path: "/partners/realtors",
    label: "Realtors and brokerages",
    title: "Engineering Partner for Texas Realtors | 254 Engineering",
    description:
      "Texas realtors and brokerages: send a buyer's or seller's engineering question to one firm, track it in one place, and call a person who answers it. Learn more.",
    eyebrow: "Realtors and brokerages",
    h1: "When a deal turns on a foundation, a roof or a windstorm certificate",
    lede: "A home inspector's report says to have the foundation evaluated. An insurer wants a roof certification. A coastal listing has no windstorm certificate on file. A partner account gives a realtor or a brokerage one firm to send each of those questions to, and one place to see where each one stands.",
    forWhom:
      "Realtors and brokerages whose buyers and sellers run into a foundation, roof or windstorm question during a contract.",
    services: [
      { label: "Foundation inspections", href: "/services/foundation-inspections" },
      { label: "Roof inspections and certification letters", href: "/services/roof-inspections" },
      { label: "Windstorm (WPI-8)", href: "/services/windstorm-wpi-8" },
      { label: "Structural letters", href: "/services/structural-letters" },
    ],
    offer: [
      {
        tag: "One firm",
        title: "A firm a buyer and a seller can both read",
        body: "The report or letter comes from a registered Texas engineering firm and says what was observed, in words a buyer, a seller and a lender can each follow.",
      },
      {
        tag: "One place",
        title: "Every property in one list",
        body: "Each job sent through a partner account sits in one list with its status and its documents, so nobody on the deal has to ask where it stands.",
      },
      {
        tag: "A person",
        title: "Questions answered before the order",
        body: "Whether a question needs an engineer at all, and which document answers it, is something to ask a person at the firm before anybody pays for anything.",
      },
      {
        tag: "For your clients",
        title: "Guides you can send a client",
        body: "The firm's guides on foundations, roof certifications and windstorm certificates in a closing are public and written for the person reading them, so a realtor can send one rather than explain it from memory.",
      },
    ],
    looksFor: [
      "An active Texas real estate license, for the agent or the brokerage applying.",
      "The cities and counties you work in.",
      "The kind of work your clients most often need from an engineer.",
    ],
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
    h1: "One engineering firm across every property you manage",
    lede: "A crack in a wall at one address, a roof after a storm at another, a repair scope an owner wants checked at a third. A partner account puts each of those with one firm and keeps every property's documents in the same place, for as long as you manage it.",
    forWhom:
      "Property managers and owners' representatives with roof, foundation and structural questions across a portfolio.",
    services: [
      { label: "Roof inspections and certification letters", href: "/services/roof-inspections" },
      { label: "Foundation inspections", href: "/services/foundation-inspections" },
      { label: "Repair specifications", href: "/services/repair-specifications" },
      { label: "Structural letters", href: "/services/structural-letters" },
    ],
    offer: [
      {
        tag: "Portfolio",
        title: "Every address in one account",
        body: "Jobs for every property you manage sit in one account, each with its own address, status and documents, so the record follows the building rather than the person who ordered it.",
      },
      {
        tag: "Owners",
        title: "A document an owner can act on",
        body: "What comes back says what was observed and, where a repair specification was ordered, what the repair is, in a form an owner can take to a contractor.",
      },
      {
        tag: "A person",
        title: "One contact for the whole portfolio",
        body: "The same person at the firm knows your account, which is quicker than starting again with a stranger at every address.",
      },
      {
        tag: "For your team",
        title: "Guides for the people on site",
        body: "The firm's public guides on roofs, foundations and repair specifications explain when an engineer is the right call, which helps a maintenance team decide before money is spent.",
      },
    ],
    looksFor: [
      "The company that manages the properties, and who at it would send work.",
      "The cities and counties the portfolio sits in.",
      "The kind of work the properties most often need from an engineer.",
    ],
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
    h1: "Engineering for the houses you build, buy and renovate",
    lede: "A builder needs a foundation certified, a coastal house inspected while it is still open, or a structural change designed. An investor needs to know what a foundation is doing before the offer goes in. A partner account gives both one firm for that work and one list for every job.",
    forWhom:
      "Builders, renovators and real estate investors who need foundation, structural, windstorm and design work across many properties.",
    services: [
      { label: "Foundation inspections", href: "/services/foundation-inspections" },
      { label: "Manufactured home foundation certifications", href: "/services/manufactured-home-foundation-certifications" },
      { label: "Windstorm (WPI-8)", href: "/services/windstorm-wpi-8" },
      { label: "Residential and light commercial design", href: "/services/residential-light-commercial-design" },
    ],
    offer: [
      {
        tag: "Every job",
        title: "Each property tracked on its own",
        body: "Every job sits in one account with its address, status and documents, whether it is one house or a street of them.",
      },
      {
        tag: "Before you buy",
        title: "An engineer's read before the offer",
        body: "A foundation or structural evaluation says what was observed on the day, which is a firmer footing for an offer or a renovation budget than a guess.",
      },
      {
        tag: "A person",
        title: "Scope settled before work starts",
        body: "Which document a lender, an insurer or a city will want is something to settle with a person at the firm before a job is ordered.",
      },
      {
        tag: "On the coast",
        title: "Windstorm work in its order",
        body: "On the Texas coast, a building's windstorm certificate depends on inspections made while the work is open. The firm's windstorm guides set out that sequence step by step.",
      },
    ],
    looksFor: [
      "The company that builds or buys, and who at it would send work.",
      "The cities and counties you build or buy in.",
      "The kind of work your projects most often need from an engineer.",
    ],
    apply: applyAs("builder"),
    photo: partnerPhotos["builders-and-investors"],
  },
];

export const partnerAudienceBySlug = (slug: string): PartnerAudience | undefined =>
  PARTNER_AUDIENCES.find((a) => a.slug === slug && a.slug !== "roofers");

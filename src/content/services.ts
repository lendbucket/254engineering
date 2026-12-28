/**
 * The service lines, and every word of copy that describes them.
 *
 * WHY THE COPY IS DESCRIPTIVE AND NOT PROMISSORY
 * ----------------------------------------------
 * Read the `what`, `deliverable`, and `faqs` fields and notice what is missing:
 * there is no sentence in this file that says the firm is currently performing
 * any of it. That is deliberate and it is a compliance constraint, not a style
 * choice. The firm's registration with the Texas Board of Professional Engineers
 * and Land Surveyors is pending, and until it is active the site may not
 * represent that engineering services are being offered or performed.
 *
 * So the copy describes the service, the standard, and the deliverable. The
 * firm's present-tense relationship to it lives in one component,
 * ServiceOfferBlock, which reads src/lib/launch.ts and renders either a waitlist
 * or an order path. When the registration lands, one environment variable moves
 * every page and not a line of this file needs revisiting.
 *
 * `turnaround` is qualitative everywhere, for the same reason a firm does not
 * print a number it has not yet measured across a statewide technician network.
 */

import { CATALOG, SCOPE_PENDING, receivesFrom } from "@data/catalog";
import { money } from "@/config/prices";
import { HARRIS_DESIGNATION } from "./windstorm-harris";

export type Faq = { q: string; a: string };

/*
 * TITLES AND DESCRIPTIONS THAT CARRY THE CATALOG'S PRICE. Robert, 2026-11-01,
 * round 3 item e: every service page title leads with the search phrase and the
 * catalog price, ending "| 254 Engineering"; descriptions state the price, the
 * catalog's turnaround wording, and that a licensed Texas PE seals it. The price
 * and the turnaround are read from data/catalog.ts here, never typed, so a
 * title cannot disagree with what the order page charges.
 * scripts/proofs/a-service-title-price-is-the-catalog-price.mjs is the
 * preflight rule he asked for.
 *
 * The solar title and description follow the same rule since Robert's answer
 * 3 of 2026-11-01, which amends his 2026-10-31 solar ruling for the title and
 * meta description only; that page's scope text and wind uplift wording stay
 * frozen, and its proof's fingerprint still covers every other worded field.
 */

/** The lowest price the catalog states for a line, or null for a quoted line. */
export function lowestCatalogCents(serviceSlug: string): number | null {
  const prices = CATALOG.filter((e) => e.serviceSlug === serviceSlug && e.priceCents != null).map((e) => e.priceCents as number);
  return prices.length > 0 ? Math.min(...prices) : null;
}

/**
 * "<lead>, from $709 | 254 Engineering", or "<lead> | 254 Engineering" for a
 * quoted line. "From", because every priced line adds a coastal difference in
 * first tier counties and the WPI-8 line has two tiers.
 */
export function pricedTitle(lead: string, serviceSlug: string): string {
  const cents = lowestCatalogCents(serviceSlug);
  return cents == null ? `${lead} | 254 Engineering` : `${lead}, from ${money(cents)} | 254 Engineering`;
}

/**
 * "<lead> from $795, sealed by a licensed Texas PE. <rest>", for the lines
 * whose catalog turnaround is too long for a description. Robert's answer 2 of
 * 2026-11-01: the description states the price and the seal, and the turnaround
 * stays on the page. "From", for the same reason as the title.
 */
export function fromPriceDescription(lead: string, serviceSlug: string, rest: string): string {
  const cents = lowestCatalogCents(serviceSlug);
  if (cents == null) throw new Error(`fromPriceDescription: ${serviceSlug} has no catalog price`);
  return `${lead} from ${money(cents)}, sealed by a licensed Texas PE. ${rest}`;
}

/**
 * "<lead> for $709, sealed by a licensed Texas PE. <catalog turnaround> <cta>",
 * for a line with exactly one catalog deliverable, whose turnaround sentence is
 * short enough to fit. The seal is stated as a property of the deliverable, not
 * as an act happening now, which is the reading CLAUDE.md section 1 allows while
 * sealingIsAvailableFor() is false.
 */
export function sealedDescription(lead: string, serviceSlug: string, cta: string): string {
  const entries = CATALOG.filter((e) => e.serviceSlug === serviceSlug && e.priceCents != null);
  if (entries.length !== 1) throw new Error(`sealedDescription: ${serviceSlug} has ${entries.length} priced deliverables, not one`);
  return `${lead} for ${money(entries[0].priceCents as number)}, sealed by a licensed Texas PE. ${entries[0].turnaround} ${cta}`;
}

export type Service = {
  slug: string;
  /**
   * The day this page's wording last changed, shown as "Updated" when present.
   * Robert's GEO ruling of 2026-10-31, item 6, for the solar page. It is the
   * block's git history as a Chicago day, never a guess: a proof derives it
   * again from `git log -L` and refuses a typed date that disagrees, and a
   * commit that changes only this line does not count as a change.
   */
  dateModified?: string;
  /** Full name. Card titles, nav, schema. */
  name: string;
  /** Shorter form for breadcrumbs and tight lists. */
  shortName: string;
  h1: string;
  /** 50 to 60 characters including the brand suffix, keyword front loaded. */
  title: string;
  /** 140 to 160 characters, ending in a call to action. */
  description: string;
  /** One or two sentences for the index card. */
  summary: string;
  what: string[];
  whoOrders: string[];
  /**
   * What arrives at the end, QUOTED RATHER THAN WRITTEN, by the same rule as
   * the catalogue's receives: sentences of this line's own signed protocol, or
   * SCOPE_PENDING alone. Checked by protocol-registry-audit.
   */
  deliverable: string[];
  /** A limit of what the firm provides, its own line. Pinned in the same audit. */
  notes?: string[];
  turnaround: string;
  faqs: Faq[];
};

export const services: Service[] = [
  {
    slug: "roof-inspections",
    name: "Roof Inspections and Certifications",
    shortName: "Roof Certifications",
    h1: "Roof Certification in Texas, Sealed by a Licensed Engineer",
    title: pricedTitle("Roof Certification in Texas", "roof-inspections"),
    description: sealedDescription("Roof certification letter in Texas", "roof-inspections", "See what it states."),
    summary:
      "A sealed engineering opinion on the condition of a roof as it stood on the date it was inspected, issued after a documented field inspection to a written protocol.",
    what: [
      "A roof certification is a written opinion, signed and sealed by a licensed Texas Professional Engineer, on the present condition of a roof covering, with the decking and attic beneath it where they can be observed. It follows a field inspection carried out to a written protocol, and it states what was observed, what those observations mean, and the limitations the opinion carries. It does not estimate how many years the roof has left, and the reason is in the protocol the engineer signed: a remaining life figure is a forecast rather than an observation.",
      "The inspection is non destructive. A technician documents the covering type and how it was installed, flashing and penetrations, drainage and ponding, the condition of the decking where it can be observed, and any evidence of prior repair or storm damage. Photographs carry their location and time from the firm's field application, so the reviewing engineer can see what the technician saw rather than take a conclusion on trust.",
      "The engineer is the author of the opinion. Field work gathers evidence. The licensed engineer in responsible charge reviews that evidence, forms the opinion, and applies the seal. Keeping those two roles distinct is what allows one consistent standard to hold across a state with 254 counties in it.",
    ],
    whoOrders: [
      "Lenders and loan officers who need a sealed condition opinion before a file can close. If a checklist demands a remaining life figure in years, say so before ordering and you will be told honestly whether this letter meets it",
      "Insurance carriers and agents underwriting or renewing a property policy",
      "Buyers and sellers resolving a roof question raised by a general home inspection",
      "Property managers and commercial owners documenting the condition of a portfolio",
      "Roofing contractors whose customer has been asked for an engineer's opinion",
    ],
    /*
     * QUOTED FROM 254-RC-001 v1.1 SECTION 11, WORD FOR WORD. Operator ruling of
     * the overnight of 2026-10-08: this list follows the same rule as the
     * catalogue's "what you receive", a sentence of the signed protocol or the
     * pending sentence. The items it replaced, including a photographic record
     * and a PDF for a loan file, are not in the protocol; they are listed for
     * the engineer as candidates for its next version. protocol-registry-audit
     * compares each item against the signed PDF.
     */
    deliverable: [
      "On a pass determination, the engineer issues a sealed letter addressed to the recipient recorded at intake, for the purpose recorded at intake.",
      "The letter identifies the property, the date of inspection, the covering type, the method by which the evidence was collected and reviewed, and the observed condition.",
      "The letter states observed condition only. It does not estimate remaining service life, forecast future performance, or represent that the roof will not leak.",
      "The letter states that the inspection was visual and non-destructive, that it reflects condition on the date of inspection only, and that no representation is made about concealed conditions.",
    ],
    turnaround:
      "Roof certifications are ordinarily reviewed and sealed within a few business days of the field inspection. Where a closing date requires it, expedited review is available and is agreed before the inspection is scheduled rather than after.",
    faqs: [
      {
        q: "What is the difference between a roof inspection and a roof certification?",
        a: "The inspection is the field work. The certification is the sealed engineering opinion that follows it. A roofing contractor can inspect a roof and give you a quote. Only a licensed Professional Engineer can issue a sealed opinion on the condition observed, and that seal is usually what a lender or a carrier is actually asking for.",
      },
      {
        q: "How long is a roof certification good for?",
        a: "It states a condition observed on a particular date, so it does not expire on its own. How long it is treated as current is for the lender or carrier receiving it to decide. A significant storm between the inspection and the closing will normally prompt a fresh look regardless of the date on the letter.",
      },
      {
        q: "Will the letter say how many years the roof has left?",
        a: "No. It states the condition observed on the date of the inspection, with the limitations that opinion carries. A remaining life figure is a forecast rather than an observation, and the protocol the engineer of record signed removes it deliberately. If a carrier or a lender requires a years figure, say so before ordering and you will be told honestly whether this letter meets their requirement.",
      },
      {
        q: "Does the inspection include the attic?",
        a: "Where the underside of the deck can be reached safely it is examined, because it carries the clearest evidence of active leakage. Where it cannot be reached, the letter says so and states the opinion from what could be observed. What the inspection could not see belongs in the letter, not out of it.",
      },
      {
        q: "Is the roof walked?",
        /*
         * RULING Q7, 2026-10-19: cut to RC-001. The protocol has each plane
         * photographed from the eave or a ladder (Appendix B) and the letter
         * state that the inspection was visual and non destructive (section
         * 11). It has no walking rule and no aerial imagery, and the answer
         * that stood here described both.
         */
        a: "The protocol does not call for it. Each roof plane is photographed from the eave or a ladder, and the letter states that the inspection was visual and non destructive.",
      },
    ],
  },

  {
    slug: "windstorm-wpi-8",
    name: "Windstorm WPI-8 Certifications",
    shortName: "Windstorm WPI-8",
    h1: "Windstorm WPI-8 Certifications in Texas",
    title: pricedTitle("WPI-8 Windstorm Certification", "windstorm-wpi-8"),
    description: fromPriceDescription("WPI-8 windstorm certification in Texas", "windstorm-wpi-8", "Which coastal counties need one and who may inspect. See the scope."),
    summary:
      "The windstorm certificate of compliance required in the Texas coastal catastrophe area, inspected and submitted by an engineer appointed by the Texas Department of Insurance.",
    what: [
      "The WPI-8 is the certificate of compliance issued by the Texas Department of Insurance for construction inside the [designated catastrophe area](/windstorm/catastrophe-area) along the Texas coast. It records that the work was inspected and found to comply with the windstorm building code applicable where the structure stands, and it is the document an insurer looks for before windstorm coverage is written through the Texas Windstorm Insurance Association.",
      "There are two routes to one. The Department may inspect the work itself. The alternative, and in practice the common one, is inspection and certification by a Texas licensed Professional Engineer [appointed by the Department for windstorm inspections](/windstorm/appointed-engineers), who documents compliance on form WPI-2 so that the Department can issue the WPI-8.",
      "The inspection is sequenced with construction rather than performed once at the end. Roof deck attachment, sheathing, framing connections, and [opening protection](/windstorm/opening-protection) all have to be observed before they are covered up. That is the single most common reason a coastal project cannot be certified later: not that the work was done badly, but that nobody was there to see it while it could still be seen.",
      /*
       * THE TWO PATHS, ON ONE PAGE, BY OPERATOR RULING OF 2026-09-20.
       *
       * Not a second service line and not a second page. A buyer arriving here
       * does not yet know which of the two situations he is in, and asking him
       * to choose between two windstorm lines before he has read anything is
       * asking him to guess. So the page describes both and the difference
       * decides itself.
       *
       * The existing building case carries NO PRICE, deliberately. The engineer
       * of record's reasons are stated rather than summarised, because each one
       * is a thing that can make a certification impossible and a buyer is
       * better served knowing that in a paragraph than in a refund.
       *
       * AMENDED BY OPERATOR RULING 5 OF 2026-10-07: three situations, not two.
       * Ongoing and completed construction are both fixed prices, the two
       * deliverables in data/catalog.ts; only an existing building with NO
       * RECENT WORK is quoted per job. The copy had folded completed
       * construction into the quoted case. The 1988 sentence follows WS-001
       * v1.1 section 12 (declined, with a referral to TWIA) under ruling 6 of
       * the same day: the protocol wins every conflict.
       */
      "Three situations reach this page, and two of them carry a published price. Construction that has not started, or that is under way and still open to view, is inspected in stages as it goes. Construction that is already complete is evaluated after the fact, at its own price. Only an existing building with no recent work is quoted per job, because whether it can be certified at all is not knowable from a form.",
      "What separates the second case from the third is when the work was done rather than when the house went up: under Texas Insurance Code section 2210.251 the date that matters is the date of the work, and a structure can have more than one, so a roof replaced last year on a house built in 1975 is completed construction at the published price. Where there is no recent work to certify, two more things decide the case. The construction that would be inspected is already covered, so parts of it have to be opened up before anything can be verified. And where opening protection does not meet the standard, doors and windows may need replacing before a certification is possible at all. Either can change what the work is, which is why that case is scoped one property at a time rather than sold at a price.",
    ],
    whoOrders: [
      "Builders and general contractors working inside the catastrophe area",
      "Roofing contractors reroofing a coastal structure, which is itself a certifiable improvement",
      "Owners who need windstorm coverage through the Texas Windstorm Insurance Association",
      "Buyers and sellers who have found that a prior improvement was never certified",
      "Insurance agents assembling what a carrier needs before binding coverage",
    ],
    /*
     * No signed protocol for this line yet: the pending sentence, 2026-10-08.
     * The statement that the Department issues the certificate is a limit of
     * what the firm provides, not part of the deliverable, so it moved to
     * notes word for word, as the order email's did.
     */
    deliverable: receivesFrom("254-WS-001"),
    notes: [
      "The certificate itself, the WPI-8 or the WPI-8E, which is issued by the Department on the strength of that submission and never by the firm.",
    ],
    turnaround:
      "Field inspections are scheduled around the construction sequence rather than around a queue, and the WPI-2 is ordinarily submitted within a few business days of the final inspection. The WPI-8 itself is issued by the Texas Department of Insurance on the Department's own timeline.",
    faqs: [
      {
        q: "Which Texas counties require a WPI-8?",
        a: `The designated catastrophe area covers the fourteen Texas seacoast counties, Aransas, Brazoria, Calhoun, Cameron, Chambers, Galveston, Jefferson, Kenedy, Kleberg, Matagorda, Nueces, Refugio, San Patricio, and Willacy, together with ${HARRIS_DESIGNATION}. Structures outside that area do not need one.`,
      },
      {
        q: "The building is already finished and was never certified. What happens?",
        a: "It depends on when the work was done, not on when the house went up. Texas Insurance Code section 2210.251 turns on the date of the work, so a reroof finished last year on a house built in 1975 is completed construction, evaluated after the fact at a published price. Work that began before January 1, 1988 is declined, with a referral to the Texas Windstorm Insurance Association. An existing building with no recent work is quoted per job rather than priced from a list, because the construction that needs inspecting is already covered and parts of it have to be opened up before it can be verified, and because doors and windows that do not meet the opening protection standard may need replacing before a certification is possible. That is also why the answer for that case is sometimes that it cannot be certified.",
      },
      {
        q: "Is the WPI-8 the same thing as the engineer's letter?",
        a: "No, and the difference matters at closing. The appointed engineer submits form WPI-2. The Texas Department of Insurance issues the WPI-8 on the strength of it. The two are spoken about interchangeably in the field, but the document a title company or a carrier needs is the one issued by the Department.",
      },
      {
        q: "Can a WPI-8 be obtained after the work is already finished?",
        a: "Not straightforwardly. The certificate rests on inspections made while the work was open to view. Where a structure was completed without inspection, an appointed engineer may be able to evaluate it after the fact through a separate and more involved process, and in some cases the only remedy is to expose the work again.",
      },
      {
        q: "Does a WPI-8 transfer to a new owner?",
        a: "Yes. It attaches to the structure and to the improvement it certified rather than to the person who owned it at the time, and it remains on file with the Department. A buyer can ask for the certificate history on a coastal property before closing.",
      },
      {
        q: "What happens if required opening protection was never installed?",
        a: "The inspection records what is present. Where an element the applicable code requires is absent, it cannot be certified, and the certificate does not issue until the work complies. An engineer who certifies around a missing element is risking an appointment that took years to obtain.",
      },
    ],
  },

  {
    slug: "foundation-inspections",
    name: "Foundation Inspections and Certifications",
    shortName: "Foundation Certifications",
    h1: "Foundation Inspections and Certifications in Texas",
    title: pricedTitle("Foundation Certification", "foundation-inspections"),
    description: sealedDescription("Foundation certification in Texas", "foundation-inspections", "See the scope."),
    summary:
      "A sealed engineering opinion on how a foundation is performing, supported by floor elevation measurement and a documented inspection of the structure, the drainage, and the site.",
    what: [
      "A foundation certification is an engineer's opinion on how a foundation is performing, not a pass or fail stamp. It rests on measurement: relative floor elevations taken on a grid across the slab or the framed floor, so that movement can be described in tenths of an inch rather than in adjectives.",
      "Much of Texas sits on expansive clay. Soils across the Blackland Prairie, the Houston and Beaumont clays of the upper coast, and the Taylor and Del Rio formations behind the Balcones Escarpment change volume with moisture, and a slab that moves seasonally on those soils is behaving the way the ground it sits on behaves. Reading that correctly is the difference between a report that causes a sale to fall through and one that explains what is actually happening.",
      "The inspection records the elevation survey, the distress evident in the structure and where it sits relative to the measured movement, the condition of drainage and grading around the perimeter, tree proximity, plumbing leak indicators where they are visible, and any prior repair. The engineer reviews all of it before an opinion is written.",
    ],
    whoOrders: [
      "Lenders and underwriters who need a foundation question resolved before a file closes",
      "Buyers and sellers who have received a general inspection report flagging movement",
      "Homeowners deciding whether a crack is cosmetic or structural",
      "Foundation repair contractors whose customer has been asked for an independent opinion",
      "Attorneys and owners documenting the condition of a structure at a point in time",
    ],
    /* No signed protocol for this line yet: the pending sentence, 2026-10-08. */
    deliverable: receivesFrom("254-FC-001"),
    turnaround:
      "Foundation reports are ordinarily reviewed and sealed within a few business days of the field visit. Elevation data is reduced before review, so a report is never sealed ahead of the measurements it rests on.",
    faqs: [
      {
        q: "What does a foundation certification actually say?",
        a: "It states how the foundation is performing, supported by measured floor elevations, and it states the limits of that opinion. It is not a warranty and it is not a prediction. An engineer describes what a structure has done and what the evidence supports; nobody can certify what the ground will do next season.",
      },
      {
        q: "Is a floor elevation survey the same as a foundation inspection?",
        a: "The survey is one input to the inspection. Elevations tell you the shape the floor is in now. They do not tell you whether that shape is original construction tolerance, seasonal movement, or a failure in progress. That reading is the engineering, and it also takes the distress pattern, the drainage, and the site into account.",
      },
      {
        q: "How much slab movement is a problem?",
        a: "There is no single number, which is why an opinion is worth more than a threshold. Deflection is judged against the span it occurs over and against how the structure above has responded to it. A half inch across sixty feet of a stiff slab and a half inch across twelve feet under a cracked masonry wall are not the same finding.",
      },
      {
        q: "Will an engineer recommend a specific repair contractor?",
        a: "No. An engineer who writes the scope and also stands to sell the repair has an interest in the size of the scope. The report describes what the evidence supports and stays independent of who performs the work, which is also what makes it useful for comparing bids.",
      },
      {
        q: "Does an engineer's report help with a lender or a buyer?",
        a: "It usually does, because it replaces an open question with a documented professional opinion. What it cannot do is guarantee an outcome. A lender decides on its own criteria, and any firm that promises a particular result before the inspection has happened is not doing engineering.",
      },
    ],
  },

  {
    slug: "solar-structural-letters",
    dateModified: "2026-11-01",
    name: "Solar Structural Letters",
    shortName: "Solar Letters",
    h1: "Solar Structural Letters for Texas Installations",
    title: pricedTitle("Solar Structural Letter", "solar-structural-letters"),
    description: fromPriceDescription("Solar structural letter in Texas", "solar-structural-letters", "Gravity load on the existing framing and each attachment. See the scope."),
    summary:
      "The sealed structural review most Texas jurisdictions require before a rooftop solar permit is issued: the existing framing and each attachment under the gravity load of the array.",
    what: [
      "A solar structural letter is the sealed engineering review a building official asks for before permitting a rooftop photovoltaic array. It answers one question in writing: can this roof structure carry this array, attached this way, under the loads that apply at this address.",
      "The review takes the existing framing as it is. Rafter or truss size, spacing, span, and species, along with the condition of the members, are recorded from the field, together with the array layout, the racking system, the attachment type, and the spacing of the standoffs. The weight of the array is applied to that framing as gravity load, including the load at each attachment, under the applicable edition of the International Residential Code or International Building Code. Wind uplift is not calculated, and the letter says so.",
      "The answer belongs to the roof rather than to the product. The same array on two houses with different rafters, spans, or member condition gives two different answers, which is why the letter is written for an address and a measured roof rather than for a racking system.",
    ],
    whoOrders: [
      "Solar installers and EPCs assembling a permit package",
      "Homeowners whose jurisdiction has returned a permit application asking for an engineer's letter",
      "Commercial owners adding a ballasted or attached array to an existing roof",
      "Racking and equipment suppliers supporting a dealer network across multiple jurisdictions",
    ],
    /* No signed protocol for this line yet: the pending sentence, 2026-10-08. */
    deliverable: receivesFrom("254-SL-001"),
    turnaround:
      "Review begins when the record is complete: the array design and either the technician's field record or installer site survey photographs the engineer has accepted. No issue date is estimated before the engineer has made a determination.",
    faqs: [
      {
        q: "Does every Texas jurisdiction require a structural letter for solar?",
        a: "No, and it is worth checking before ordering one. Requirements vary by authority having jurisdiction and by the size and attachment method of the array. Many cities require a sealed letter for any rooftop array, some require one only above a threshold, and some accept a manufacturer's certification for a listed racking system.",
      },
      {
        q: "What information does an engineer need from the installer?",
        a: "The address, the array layout and module count, the module weight, the racking system and attachment hardware, the standoff spacing, and framing measurements taken on site: member size, spacing, span, and species where it can be determined. Photographs of the attic framing are worth more than a description of it.",
      },
      {
        q: "What happens if the existing framing will not carry the array?",
        a: "The letter says so, with a written list of what has to change. Where the array itself can change, a revised design from the installer is recalculated without another visit. Where the structure has to be strengthened, that design is a separate engagement, and the finished work is verified on a return visit before any letter of adequacy is issued.",
      },
      {
        q: "Is a ground mount treated the same way?",
        a: "No. A ground mount is a foundation and a frame rather than a review of existing roof framing, so it is a design task with its own soil and wind considerations. It is a different scope with a different deliverable.",
      },
    ],
  },

  {
    slug: "manufactured-home-foundation-certifications",
    name: "Manufactured Home Foundation Certifications",
    shortName: "Manufactured Home Certifications",
    h1: "What Lenders Require on a Manufactured Home Foundation",
    title: pricedTitle("Manufactured Home Foundations", "manufactured-home-foundation-certifications"),
    /* The loan programs stay in it: FHA, VA and USDA, Robert's answer to 6560030875 (2026-11-01). Price and seal, as answer 2 allows, because the three programs and the turnaround do not both fit. */
    description: fromPriceDescription("Manufactured home foundation certification for FHA, VA and USDA loans", "manufactured-home-foundation-certifications", "See what it confirms for a lender."),
    summary:
      "The engineer's foundation certification required before an FHA, VA or USDA loan will close on a manufactured home, measured against the HUD permanent foundations guide.",
    what: [
      "Federally backed lending on a manufactured home turns on one document that a general home inspection cannot supply: a certification, signed and sealed by a licensed Professional Engineer, that the foundation system meets the standard in the HUD Permanent Foundations Guide for Manufactured Housing. FHA, VA and USDA programs all require it, and a file will sit unclosed without it.",
      "The inspection looks at the whole support system rather than at the home. Pier type, spacing, and bearing, footing size and depth where it can be seen, anchoring and tie down where the design relies on it, perimeter enclosure, crawl space ventilation and vapor retarder, and site drainage away from the structure are all recorded and compared against the guide.",
      "Texas adds a second layer worth knowing about before an inspection is ordered. The Texas Department of Housing and Community Affairs administers manufactured housing statements of ownership and installation records separately from any lender requirement, and a home that was installed correctly may still have a record problem that the engineer's certification neither creates nor cures.",
    ],
    whoOrders: [
      "Lenders, loan officers, and mortgage brokers closing FHA, VA or USDA files",
      "Title companies that have found the certification missing from a file",
      "Buyers and sellers of a manufactured home on owned land",
      "Homeowners refinancing a manufactured home into a federally backed program",
      "Retailers and installers who want the foundation right before a buyer finds out it is not",
    ],
    /* No signed protocol for this line yet: the pending sentence, 2026-10-08. */
    deliverable: receivesFrom("254-MH-001"),
    turnaround:
      "These are usually scheduled against a closing date, so say if the lender has set one. Review begins when the record is complete, and no issue date is estimated before the engineer has made a determination. Where a reinspection is needed after corrective work, it is scheduled as its own visit.",
    faqs: [
      {
        q: "Why does a manufactured home need an engineer when a site built home does not?",
        a: "Because the loan programs say so. FHA, VA and USDA all require a licensed engineer's certification that the foundation meets the HUD permanent foundations standard, and no other inspection satisfies that requirement. It is a lending condition rather than a judgment about the home.",
      },
      {
        q: "What is the HUD Permanent Foundations Guide for Manufactured Housing?",
        a: "It is the federal standard, commonly referred to by its publication number, that defines what makes a manufactured home foundation permanent: how it supports the home, how it resists wind and settlement, and how the site is drained and enclosed. The certification is an opinion measured against that document.",
      },
      {
        q: "What is the most common reason a certification cannot be issued?",
        a: "Missing or inadequate anchorage, piers that are leaning, cracked, loose, or not in contact with the beam, and an incomplete perimeter enclosure are the recurring three. All of them are correctable, and all of them are cheaper to correct before a buyer is under contract.",
      },
      {
        q: "Does the certification cover the condition of the home itself?",
        a: "No. It addresses the foundation system and the site. The condition of the home, its roof, and its systems is a separate scope, and a certification that quietly implies otherwise would be misread by everyone who relies on it.",
      },
      {
        q: "Does the home have to be on land the borrower owns?",
        a: "For the federally backed programs that require this certification, generally yes, and the home usually has to be permanently affixed with the title surrendered or converted to real property under state law. Those are lending and title questions rather than engineering ones, and they are worth settling with the lender first.",
      },
    ],
  },

  {
    slug: "structural-letters",
    name: "Structural Letters for Permits",
    shortName: "Structural Letters",
    h1: "Structural Letters for Permits in Texas",
    title: pricedTitle("Engineering Letter for a Permit", "structural-letters"),
    /*
     * REWRITTEN TO PL-001 v1.1 BY RULING 6 OF 2026-10-07 (docs/conflicts-v1.1.md
     * items 20 to 22). The page described a letter that sizes a beam, draws a
     * detail and specifies a remediation. PL-001 section 12 routes every one
     * of those to the design or repair specification line, and section 2
     * limits the letter to a permitting authority's written request about a
     * described structure or element.
     */
    description: fromPriceDescription("Engineering letter for a Texas permit", "structural-letters", "It answers a building department's written request. See the scope."),
    summary:
      "The sealed letter a building department asks for, in writing, when it needs an engineer's opinion on a described structure or element before it issues or closes a permit.",
    what: [
      "A structural letter for permit answers one written request from a permitting authority: an engineer's opinion that a described structure or element satisfies the requirement the authority named. The request is recorded as written and attached to the file, and the letter answers that request and nothing else. A request the owner can only describe is not enough to start from.",
      "Where the letter concerns existing construction, which is most of them, it rests on a technician's visit: the element is measured and photographed in place against a job list the engineer writes, and photographs a customer supplies do not stand in for that. Only a letter that can be answered from drawings and documents alone is written without a visit, and the engineer decides which at acceptance.",
      "What a letter does not do is design. Sizing a new beam for a wall that is coming out, drawing a detail, or setting out a repair method is design or a repair specification, each its own engagement, and a request that needs one is routed there. The letter states its opinion on the element named, with the date of inspection, and says plainly that it does not cover the rest of the structure or anything concealed.",
    ],
    whoOrders: [
      "Homeowners and remodelers whose building department has asked in writing for an engineer's letter",
      "Contractors answering a failed inspection or a plan review comment about an existing element",
      "Owners closing a permit on work the authority wants an engineer to confirm",
      "Architects and designers who need one existing condition confirmed for a permit file",
      "Contractors correcting work that was done without a permit and is now being inspected",
    ],
    /* No signed protocol for this line yet: the pending sentence, 2026-10-08. */
    deliverable: receivesFrom("254-PL-001"),
    turnaround:
      "The engineer triages each order within one business day and records whether it is a site job or a desk job. Review begins when the record is complete, and no issue date is estimated before the engineer has made a determination.",
    faqs: [
      {
        q: "When does a Texas building department require a sealed letter?",
        a: "It varies by jurisdiction and by scope. Removing or altering a load bearing element, adding an opening in a shear wall or a masonry wall, and changing the load path in any way are the usual triggers. Many departments will tell you plainly at plan review, and it is worth asking for the request in writing, because the letter answers it as it was written.",
      },
      {
        q: "Can a letter be issued without anyone visiting the site?",
        a: "Only where the letter can be answered from drawings and documents alone, and the engineer decides that at acceptance. A letter about existing construction rests on a technician's visit, and photographs a customer takes do not replace it. An engineer who seals a member based on a homeowner's description of the attic is sealing a description, not a structure.",
      },
      {
        q: "What if the wall is already out?",
        a: "The engineer can give an opinion on what is in place now against what the authority asked. If something has to change, the letter says so with a list of what. Designing the fix is a separate engagement, on the design or the repair specification line.",
      },
      {
        q: "Is a letter cheaper than a full plan set?",
        a: "Usually, because it is a smaller scope. The judgment worth making is not which is cheaper but which the permit needs. A letter covering a project that genuinely needs drawings will be rejected at review, and the project pays for both.",
      },
    ],
  },

  {
    slug: "repair-specifications",
    name: "Repair Specifications",
    shortName: "Repair Specifications",
    h1: "Engineered Repair Specifications in Texas",
    title: pricedTitle("Repair Specification", "repair-specifications"),
    description: fromPriceDescription("Engineered repair specification in Texas", "repair-specifications", "Defines what is repaired and how, so contractors bid one scope. See more."),
    summary:
      "A sealed document that defines exactly what is repaired and how it is repaired, so every contractor bids the same scope and a building department can permit the work.",
    what: [
      "A repair specification is the engineering that sits between a finding and a contract. Something is damaged or distressed, an opinion exists about why, and somebody now has to build the fix. The specification states what is repaired, in what sequence, to what standard, and with what materials and connections.",
      "Its practical value is that it makes bids comparable. Three contractors reading three different assumptions about the same damage produce three prices that cannot be set beside each other. Three contractors reading one sealed specification produce three prices for identical work, and the owner is choosing a builder rather than guessing at a scope.",
      "It is also what a building department can permit. A repair described as making good the damaged area is not a scope a plans examiner can review. A specification that names the members, the connections, the fasteners, and the inspections is.",
    ],
    whoOrders: [
      "Owners and property managers repairing storm, water, fire, or impact damage",
      "General contractors who need a defined scope before they will price the work",
      "Adjusters and carriers who need the scope of repair established by an engineer on a claim that is not in dispute",
      "Condominium and homeowner associations putting repair work out to bid",
      "Owners correcting distress identified in a prior engineering report",
    ],
    /* No signed protocol for this line yet: the pending sentence, 2026-10-08. */
    deliverable: receivesFrom("254-RS-001"),
    turnaround:
      "Repair specifications follow the assessment they rest on, and the schedule depends on the size of the damage rather than on a queue. A scope is agreed before work begins so that the document arrives when the bidding does.",
    faqs: [
      {
        q: "How is a repair specification different from a contractor's estimate?",
        a: "An estimate is a price for work the contractor has defined. A specification is the definition itself, written by an engineer with no interest in the size of the job. That independence is exactly what makes competing estimates comparable.",
      },
      {
        q: "Does a specification say what the damage cost?",
        a: "No. It states what has to be repaired and how. Pricing is the contractor's role and valuation is the adjuster's role. An engineer who wanders into either has stopped being useful to both.",
      },
      {
        q: "Can a specification be written from photographs?",
        a: "No. A technician visits first, because the repair depends on what the damaged element connects to and photographs rarely show that. The one exception is damage this firm has already documented on an earlier job, where the engineer finds that record still current.",
      },
      {
        q: "Who inspects the repair once it is built?",
        a: "Verification is not part of the specification; it is ordered separately once the work is done. A technician then captures each item to the same evidence standard, with the contractor's photographs of anything covered, and the engineer closes each item individually. A completion letter is issued only when every item is closed. Where the engineer has set a hold point, work stops at that item until a verification visit releases it.",
      },
    ],
  },

  {
    slug: "residential-light-commercial-design",
    name: "Residential and Light Commercial Design",
    shortName: "Design",
    h1: "Residential and Light Commercial Design in Texas",
    title: pricedTitle("Residential and Light Commercial Design", "residential-light-commercial-design"),
    description:
      "Sealed structural design for Texas homes, additions, and light commercial buildings: foundations for expansive soil and framing plans. See the price.",
    summary:
      "Sealed structural design for homes, additions, and light commercial buildings: foundation design for the soil on site, framing plans, and drawings a permit office can review.",
    what: [
      "Design is the work of deciding what to build rather than reporting on what was built. For residential and light commercial structures in Texas that most often means the foundation, the framing, and the lateral system, drawn and sealed so the project can be permitted and constructed.",
      "Foundation design in this state is a soil problem before it is a concrete problem. On the expansive clays that run through the Blackland Prairie, the upper coast, and much of Central Texas, a slab is designed for the soil's plasticity and its expected moisture variation, commonly as a post tensioned or stiffened slab on ground proportioned to the geotechnical report. On the sands and stable formations of parts of West Texas and the Panhandle, the same house takes a different and often simpler foundation.",
      "Framing design covers gravity load paths and the lateral system that resists wind. Design wind speed and exposure vary widely across Texas, and a plan drawn for one region is not automatically valid in another. Additions carry their own problem, which is that they have to connect to an existing structure whose framing has to be discovered rather than assumed.",
    ],
    whoOrders: [
      "Builders and general contractors who need sealed structural drawings for permit",
      "Architects and designers who need a structural engineer of record on a project",
      "Homeowners adding a second story, a room, or a garage conversion",
      "Developers of small commercial shells, retail buildings, and light industrial structures",
      "Owner builders in jurisdictions that require sealed plans for a residential permit",
    ],
    /* No signed protocol for this line yet: the pending sentence, 2026-10-08. */
    deliverable: [SCOPE_PENDING],
    turnaround:
      "Design schedules are set per project, because a garage conversion and a small retail shell are not the same undertaking. A schedule is agreed in writing before the work starts, and it is tied to the receipt of the survey and the geotechnical report.",
    faqs: [
      {
        q: "Does a residential project in Texas need a licensed engineer?",
        a: "It depends on the jurisdiction and the scope. Many Texas cities require sealed structural drawings for a residential permit, and most require them for anything beyond conventional light frame construction. Some rural counties require very little. The building department is the authority on its own requirement.",
      },
      {
        q: "Is a geotechnical report needed before foundation design?",
        a: "For a slab on expansive soil, effectively yes. The design depends on the plasticity index and the expected moisture variation, and those come from borings, not from the neighborhood. Designing without them means assuming a worse soil than may exist and paying for it in concrete and steel.",
      },
      {
        q: "Can an existing house be added to without opening up the structure?",
        a: "Partly. Some of the existing framing can be established from the attic and the crawl space, and some cannot be known without exposure. A design that depends on an unverified assumption states the assumption on the drawings so it is checked during construction rather than discovered afterward.",
      },
      {
        q: "What does engineer of record mean on a project?",
        a: "It is the licensed engineer who takes responsible charge of the design, seals it, and answers for it. It is a professional obligation attached to a person, not a company logo, and it is the reason the seal on a drawing set carries the weight it does.",
      },
    ],
  },

];

export const serviceBySlug = (slug: string): Service | undefined =>
  services.find((s) => s.slug === slug);

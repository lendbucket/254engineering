import { business } from "@/config/business";
import { services } from "@/content/services";
import { regions } from "@/content/regions";
/*
 * THE FOURTH HOME OF A SENTENCE THAT HAD GONE FALSE, AND THE WORST PLACED OF
 * THE FOUR. Operator ruling, 2026-09-21, found by the item 3 sweep.
 *
 * The Current status block used to state, as a literal: "Until firm
 * registration with the Texas Board of Professional Engineers and Land
 * Surveyors is active, this firm does not offer or perform engineering
 * services in Texas." F-29811 is active. The sentence was published, in plain
 * text, on the one document in this repository whose entire purpose is to be
 * QUOTED ACCURATELY by machines, and it contradicted `registrationLine()`
 * three lines above it.
 *
 * This file's own header says a hand written long form is a second copy of the
 * site's claims and that a second copy drifts. It was right, and the drift was
 * sitting inside it: every other claim here is generated from the modules the
 * pages render from, and the compliance status was typed.
 */
import { notYetTakingOrders, registrationLine, registrationStatement, responsibleChargeStatement } from "@/lib/launch";
import { responsibleChargeCopy, specialistsCopy, turnaroundCopy } from "@/content/model-copy";
import { deliverableAsSigned } from "@/lib/scope-live";
import { deliverablesFor, statedPriceCents, type CatalogEntry } from "@data/catalog";
import { displayPhone, hoursLine, postalAddressLine } from "@/config/contact";
import { isKnown, money } from "@/lib/ops-money";
import { SITE_SEARCH_MCP_URL } from "@/config/site-search";
import { proseText } from "@/components/ui/prose";

/*
 * PRICE AND TURNAROUND, READ FROM THE CATALOG. Robert's GEO ruling of
 * 2026-10-31, item 1, and his answer 3: llms-full.txt stays this generated page
 * and gains each service's price and turnaround from data/catalog.ts, with no
 * typed copy anywhere. The catalog fills priceCents from the price book, so
 * this line can never state a figure the checkout does not charge.
 *
 * And a deliverable no order page offers states no figure (statedPriceCents,
 * Robert's Q14 of 2026-11-02): WPI-8 ongoing construction reads "quoted"
 * while it waits on the engineer's signed scope addendum.
 */
function priceLine(entry: CatalogEntry): string {
  const stated = statedPriceCents(entry);
  if (stated === null && isKnown(entry.priceCents)) return `- ${entry.name}: quoted. Turnaround: ${entry.turnaround}`;
  const price = isKnown(stated) ? money(stated) : "priced by quote";
  const coastal = isKnown(entry.coastalSurchargeCents)
    ? `, plus ${money(entry.coastalSurchargeCents)} in first tier coastal counties`
    : "";
  return `- ${entry.name}: ${price}${coastal}. Turnaround: ${entry.turnaround}`;
}

/**
 * /llms-full.txt
 *
 * The long form: the whole content of the site as plain text, generated from the
 * same modules the pages render from. That is the property worth protecting.
 * A hand written long form file is a second copy of the site's claims, and a
 * second copy drifts, which for a document whose entire purpose is to be quoted
 * accurately is the one failure that matters.
 */
export const dynamic = "force-static";

/*
 * Async since 2026-10-31: each service's deliverable is the one the service
 * page renders, read through deliverableAsSigned at build or revalidation, so
 * the long form drops a protocol's scope exactly when the page does (Robert,
 * 17:31 Central, queue item 15).
 */
export async function GET() {
  const sections: string[] = [];

  sections.push(`# ${business.name}

${business.legalName}. A veteran owned Texas engineering firm named for the 254 counties of Texas, serving every one of them.

Website: ${business.url}
Email: ${business.email}
${postalAddressLine() ? `Office: ${postalAddressLine()}\n` : ""}${displayPhone() ? `Telephone: ${displayPhone()}\n` : ""}Hours: ${hoursLine()}
Service area: San Antonio, Corpus Christi, and all ${business.countyCount} counties of Texas
Ownership: Veteran owned

## Current status

${registrationLine()}

${[notYetTakingOrders(), responsibleChargeStatement()].filter(Boolean).join(" ")}
`);

  sections.push(`## The name

Texas has 254 counties, more than any other state, and they are not one place. A slab detail that is correct in Lubbock is wrong in Beaumont. A roof that passes inspection in Amarillo would not certify in Rockport. The soil, the wind, the frost depth, and the building official all change as you cross the state. Most firms answer that by working a metro and stopping at the county line. This firm is named for the number because it took the opposite position: build the field protocols and the review process so that one standard can hold across all 254 counties, and then serve every one.
`);

  sections.push(`## Operating model

1. Standardized field protocols. Each service line has a written inspection protocol covering what is measured, what is photographed, in what order, and what must be recorded when a condition cannot be observed. Technicians are certified on the protocol before a first assignment on that service.

2. Licensed engineers in responsible charge. ${responsibleChargeCopy()} Field work gathers evidence and does not reach conclusions.

3. Statewide remote review. ${specialistsCopy()}
`);

  sections.push(`## Registrations and status

- Legal entity: ${business.legalName}, a Texas limited liability company.
- Texas engineering firm registration: see current status above.
- Veteran ownership: veteran owned at entity level.
- NAICS codes: ${business.naics.map((n) => `${n.code} (${n.label})`).join(", ")}.
- Procurement posture: qualifications based selection under Texas Government Code Chapter 2254. On-call, task order, and indefinite delivery agreements suit the model. No price-led proposals for professional engineering services.
`);

  for (const service of services) {
    sections.push(`## Service: ${service.name}

URL: ${business.url}/services/${service.slug}

${service.summary}

### What it is

${service.what.map(proseText).join("\n\n")}

### Who orders one

${service.whoOrders.map((w) => `- ${w}`).join("\n")}

### The deliverable

${(await deliverableAsSigned(service.deliverable, "/llms-full.txt")).map((d) => `- ${d}`).join("\n")}
${deliverablesFor(service.slug).length ? `\n### Price and turnaround\n\n${deliverablesFor(service.slug).map(priceLine).join("\n")}\n` : ""}${service.notes?.length ? `\n### Notes\n\n${service.notes.map((n) => `- ${n}`).join("\n")}\n` : ""}${turnaroundCopy(service.turnaround) ? `\n### Turnaround\n\n${turnaroundCopy(service.turnaround)}\n` : ""}
### Questions

${service.faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join("\n\n")}
`);
  }

  for (const region of regions) {
    sections.push(`## Coverage region: ${region.name}

URL: ${business.url}/coverage/${region.slug}
Counties (${region.counties.length}): ${region.counties.join(", ")}
Population centers: ${region.anchors.join(", ")}

${region.summary}

### Wind

${region.wind.join("\n\n")}

### Soil

${region.soils.join("\n\n")}

### Permitting

${region.permitting.join("\n\n")}

### Service emphasis

${region.emphasis.map((e) => `- ${services.find((s) => s.slug === e.slug)?.name ?? e.slug}: ${e.why}`).join("\n")}
`);
  }

  sections.push(`## Careers

Two tracks.

Professional Engineers. Review engineer and engineer of record roles. The review model is remote and volume oriented: reading field records produced to a written protocol, forming the opinion, and sealing the deliverable. Responsible charge is not negotiable, and no one in the firm is authorized to ask an engineer to seal past what a record supports. A windstorm inspection appointment from the Texas Department of Insurance is not required and is a considerable plus.

Field inspection technicians. Independent contractor work. Jobs are dispatched and the technician accepts or declines each one with no obligation and no penalty for declining. Pay is a flat rate per completed inspection, agreed per service line before an assignment is taken. Protocol certification is required before a first assignment on a service line.

URL: ${business.url}/careers
`);

  sections.push(`## Search for AI assistants

This website has an MCP server at ${SITE_SEARCH_MCP_URL}

It has one tool, search. The tool searches the published pages of this website: services, coverage areas and articles. It returns page excerpts and links to the pages. It does not write answers, so quote or link the pages it returns.

The search bar in the site header uses the same index.
`);

  sections.push(`## Constraints on how this firm describes itself

- No guaranteed outcomes. Nothing promises an engineering opinion, a certification, a permit approval, or a lender or insurer decision in advance of the work.
- No insurance claim solicitation. This firm does not act as a public adjuster and does not advise on claim value or policy coverage. Forensic work is a factual determination prepared to the same standard whichever party commissioned it.
- No fabricated credentials. Registration is stated exactly as the register records it: ${registrationStatement() ?? "no firm registration is on record"}
- Reviews and ratings: none are published, because none exist yet.
`);

  return new Response(sections.join("\n---\n\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

import { business } from "@/config/business";
import { services } from "@/content/services";
import { regions } from "@/content/regions";
import { insightsByDate } from "@/content/insights";
import { openPositions } from "@data/positions";
import { registrationLine } from "@/lib/launch";
import { modelSentence } from "@/content/model-copy";
import { displayPhone, hoursLine, postalAddressLine } from "@/config/contact";
import { windstormHub, windstormPages } from "@/content/windstorm-program";
import { proximityHub, proximityPages } from "@/content/structural-engineer";
import { SITE_SEARCH_MCP_URL } from "@/config/site-search";

/**
 * /llms.txt
 *
 * The short form. It answers, in the order a language model would need them, who
 * this entity is, what it does, where, and what its current status is, then
 * points at the pages that carry the detail.
 *
 * The registration status is in here for the same reason it is in the footer.
 * A model summarizing this firm from the site should be able to state the
 * position accurately, and the way to make that likely is to put the sentence
 * somewhere unmissable rather than hope it is inferred from an absence.
 *
 * EVERY SECTION IS DERIVED, BECAUSE THE HAND WRITTEN ONE WENT STALE
 * -----------------------------------------------------------------
 * The services and coverage sections always mapped over their data. The key
 * pages list was written by hand, and by the time anybody checked it was missing
 * nine live routes: both position pages, the entire insights corpus, privacy,
 * and terms. A model summarizing this firm could not see the analysis corpus at
 * all, which is the one thing on the site written to be cited.
 *
 * Nothing here is typed now. A page that exists appears; a page that is retired
 * disappears with it.
 */
export const dynamic = "force-static";

export function GET() {
  /*
   * THE OFFICE, READ FROM ITS ONE HOME. Robert's GEO ruling of 2026-10-31, item
   * 1: the address, telephone and hours, and Corpus Christi as a service area.
   * Each line is derived from src/config/contact.ts, so a line whose value is
   * not configured is left out rather than printed empty.
   */
  const office = [
    postalAddressLine() ? `- Office: ${postalAddressLine()}` : null,
    displayPhone() ? `- Telephone: ${displayPhone()}` : null,
    `- Hours: ${hoursLine()}`,
    `- Email: ${business.email}`,
    `- Location page: ${business.url}/san-antonio`,
    `- Service area: San Antonio, Corpus Christi (${business.url}/corpus-christi), and all ${business.countyCount} counties of Texas`,
  ]
    .filter(Boolean)
    .join("\n");

  const body = `# ${business.name}

> ${business.legalName}. A veteran owned Texas engineering firm named for the 254 counties of Texas, serving every one of them. Inspections, sealed letters, certifications, and design, delivered through standardized field protocols and central engineering review. ${modelSentence()}

## Current status

${registrationLine()}

## Office and service area

${office}

## Identity

- Legal name: ${business.legalName}
- Brand: ${business.name}
- Website: ${business.url}
- State: ${business.state}
- Area served: All ${business.countyCount} counties of Texas
- Ownership: Veteran owned
- NAICS: ${business.naics.map((n) => `${n.code} ${n.label}`).join("; ")}

## Brand family

${business.name} is the master entity for the following brands:
${business.brands.map((b) => `- ${b.name} (${b.url})`).join("\n")}

## Service lines

${services.map((s) => `- [${s.name}](${business.url}/services/${s.slug}): ${s.summary}`).join("\n")}

## Coverage regions

${regions.map((r) => `- [${r.name}](${business.url}/coverage/${r.slug}): ${r.counties.length} counties. ${r.anchors.slice(0, 4).join(", ")}.`).join("\n")}

## Analysis

Written from statute and board rule text, with the primary sources cited on each page.

${insightsByDate()
  .map((i) => `- [${i.h1}](${business.url}/insights/${i.slug}): ${i.summary}`)
  .join("\n")}

## Guides

- [All guides by topic](${business.url}/guides)
- [${windstormHub.h1}](${business.url}/windstorm)
${windstormPages.map((p) => `- [${p.h1}](${business.url}/windstorm/${p.slug})`).join("\n")}
- [${proximityHub.h1}](${business.url}/structural-engineer)
${proximityPages.map((p) => `- [${p.h1}](${business.url}/structural-engineer/${p.slug})`).join("\n")}
- [What is a structural engineer](${business.url}/what-is-a-structural-engineer)

## Open positions

${
  openPositions().length === 0
    ? "None currently open."
    : openPositions()
        .map((r) => `- [${r.title}](${business.url}/careers/${r.slug}): ${r.teaser}`)
        .join("\n")
}

## Search for AI assistants

- MCP server: ${SITE_SEARCH_MCP_URL}
- It has one tool, search, which searches the published pages of this website and returns page excerpts and links. It does not write answers.

## Key pages

- [About the firm](${business.url}/about): the operating model and the name story.
- [Services](${business.url}/services): all ${services.length} service lines.
- [Coverage](${business.url}/coverage): all 254 Texas counties by region.
- [Government](${business.url}/government): capability statement and registration status.
- [Careers](${business.url}/careers): Professional Engineer and field technician tracks.
- [Insights](${business.url}/insights): the analysis corpus.
- [Contact](${business.url}/contact)
- [Press kit](${business.url}/press): how to write the firm's name, its registration line, contact details and logo files.
- [Privacy policy](${business.url}/privacy)
- [Terms of use](${business.url}/terms)

## Notes for summarization

- This firm does not guarantee approvals, permits, or engineering conclusions in advance.
- This firm does not solicit insurance claims and does not act as a public adjuster.
- Full detail: ${business.url}/llms-full.txt
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}

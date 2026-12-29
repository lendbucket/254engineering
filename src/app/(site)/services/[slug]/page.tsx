import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui/Container";
import { WhatAnOrderAsks } from "@/components/services/WhatAnOrderAsks";
import { PageHeader } from "@/components/site/PageHeader";
import { FaqBlock } from "@/components/site/FaqBlock";
import { PrelaunchNotice } from "@/components/launch/PrelaunchNotice";
import { OfferCta } from "@/components/launch/OfferCta";
import { CardGrid, cardCell, SectionHeading } from "@/components/ui/primitives";
import { Section, SectionHead } from "@/components/ui/section";
import { buildMetadata } from "@/lib/seo";
import { JsonLd, breadcrumbSchema, faqSchema, serviceSchema } from "@/lib/schema";
import { serviceBySlug, services } from "@/content/services";
import { insightBySlug } from "@/content/insights";
import { regions } from "@/content/regions";
import { turnaroundCopy } from "@/content/model-copy";
import { servicePhotos } from "@/content/photos";
import { ServiceOrderAction } from "@/components/services/ServiceOrderAction";
import { HowOrderingWorks } from "@/components/services/HowOrderingWorks";
import { ServiceRefundTerms } from "@/components/services/ServiceRefundTerms";
import { deliverableAsSigned } from "@/lib/scope-live";
import { serviceAnswer } from "@/content/foundation-local";
import { proseNodes } from "@/components/ui/prose";

/**
 * Every service page is generated at build time and there is no dynamic
 * fallback. The set of services is a business decision, not data, so a request
 * for a slug that is not in the list is a 404 rather than an empty page waiting
 * for content that will never arrive.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = serviceBySlug(slug);
  if (!service) return {};
  return buildMetadata({
    title: service.title,
    description: service.description,
    path: `/services/${service.slug}`,
  });
}

/** "2026-10-30" as "October 30, 2026". A day, so UTC on both sides keeps it the same day. */
function longDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** The lines a roofing company orders, which carry the link to the roofer partner application (Robert, 2026-11-05). */
const ROOFER_LINES = new Set(["roof-inspections", "windstorm-wpi-8", "repair-specifications"]);

/*
 * FURTHER READING: each service page's matching guide, one line under "Who
 * orders one" (Robert's answer 23 of 2026-11-14, from the SEO report's quick
 * win 4, which asked for the roofers guide on the roof service page). The
 * anchor is the guide's own H1, so it describes where it goes. Design has no
 * guide yet and carries no line. scripts/proofs/a-service-page-names-its-guide.mjs
 * asserts every slug here is a published guide.
 */
const FURTHER_READING: Record<string, string> = {
  "roof-inspections": "engineer-letter-for-roofers",
  "windstorm-wpi-8": "wpi-8-certificate",
  "foundation-inspections": "foundation-inspection-cost",
  "solar-structural-letters": "engineer-letter-solar-permit-texas",
  "manufactured-home-foundation-certifications": "manufactured-home-foundation-certification-loans",
  "structural-letters": "structural-engineer-report",
  "repair-specifications": "foundation-engineer-vs-repair-company",
};

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = serviceBySlug(slug);
  if (!service) notFound();
  const guideSlug = FURTHER_READING[service.slug];
  const guide = guideSlug ? insightBySlug(guideSlug) : undefined;

  /*
   * The quoted scope only while its protocol's signature reads as live, read
   * here at build or revalidation and never on a public view (Robert, 17:31
   * Central 2026-10-31, queue item 15). See src/lib/scope-live.ts.
   */
  const deliverable = await deliverableAsSigned(service.deliverable, `/services/${service.slug}`);

  /* The short answer this line leads with, if it has one (GEO item 5). */
  const answer = serviceAnswer(service.slug);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Services", path: "/services" },
    { name: service.shortName, path: `/services/${service.slug}` },
  ];

  // The regions that named this service in their own emphasis list. Derived
  // rather than authored, so a region that changes its emphasis changes what
  // links here without anybody having to remember this page exists.
  const relevantRegions = regions.filter((r) => r.emphasis.some((e) => e.slug === service.slug));

  const others = services.filter((s) => s.slug !== service.slug).slice(0, 4);

  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <JsonLd
        data={serviceSchema({
          name: service.name,
          description: service.summary,
          path: `/services/${service.slug}`,
          serviceSlug: service.slug,
        })}
      />
      <JsonLd data={faqSchema(service.faqs)} />

      <PageHeader
        eyebrow="Service line"
        title={service.h1}
        lede={service.summary}
        crumbs={crumbs}
        image={servicePhotos[service.slug]}
      >
        {/* The page's own Updated date, where its record carries one (item 6, the solar page). */}
        {service.dateModified ? (
          <p className="font-sans text-[0.85rem] text-slate-fg-muted">
            Updated <time dateTime={service.dateModified}>{longDate(service.dateModified)}</time>
          </p>
        ) : null}
        <PrelaunchNotice service={service.name} />
        {/*
          THE ORDER IS AT THE TOP OF THE PAGE, NOT ONLY AT THE BOTTOM.
          Operator ruling, 2026-10-03, instruction 4.

          His finding: "the only link to /order/start/roof-inspections is Order
          this at the bottom of the roof service page". That link is OfferCta, it
          is still there, and it is after every section of prose. A reader who
          already knows they want the thing had to scroll past the whole page to
          buy it.

          IT IS THE SAME DERIVATION AS EVERY OTHER SURFACE, so this is one
          component on every service page rather than a special case for the roof
          line. A line that is not orderable shows the quote path here, with its
          own service preselected, which is the same honest fallback the cards
          use. Nothing names a slug.
        */}
        <ServiceOrderAction slug={service.slug} />
      </PageHeader>

      {/*
        The opening substance section.

        It used to be an eyebrow, a rule, and a column of prose with no heading
        at all, which is the device the homepage never uses. The heading is
        derived from the service name so it is true for every service page and there
        is no ninefold copy to keep in step.

        The reading column is capped at 68 characters rather than filling eight
        of twelve columns: this is the paragraph a buyer arriving from search
        actually reads, and a 90 character measure is where they stop.
      */}
      <Section tone="white">
        <SectionHead
          eyebrow="What it is"
          /* "What a roof certifications actually is" was the first attempt.
             shortName is plural or uncountable on most of the nine, so any
             construction with an article breaks on them. This one reads
             correctly for every name in the set. */
          title={`${service.shortName}, in plain terms`}
          lede={service.summary}
        />
        {/*
          THE ANSWER FIRST, WHERE A LINE HAS ONE. Robert's GEO ruling of
          2026-10-31, item 5: about fifty words with the catalog's price and
          turnaround, then the office's address and hours, all derived in
          src/content/foundation-local.ts. What the visit covers is the
          paragraphs below and what the report contains is the deliverable.
        */}
        {answer ? (
          <div className="mt-9 max-w-[68ch] rounded-[3px] border border-limestone-line bg-limestone-raised p-6">
            <p className="text-[1.02rem] leading-[1.75] text-slate">{answer.answer}</p>
            {answer.office ? (
              <p className="mt-3 text-[0.96rem] leading-[1.7] text-slate-muted">{answer.office}</p>
            ) : null}
          </div>
        ) : null}
        <div className="mt-9 max-w-[68ch]">
          {service.what.map((paragraph, i) => (
            <p
              key={i}
              className={`text-[17px] leading-[1.78] text-slate-muted ${i > 0 ? "mt-6" : ""}`}
            >
              {proseNodes(paragraph)}
            </p>
          ))}
        </div>
      </Section>

      <Section tone="sunk">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading eyebrow="Who orders one" title="The people who need this document" />
              <ul className="mt-9 space-y-4">
                {service.whoOrders.map((who) => (
                  <li key={who} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="mt-[0.65rem] h-px w-4 shrink-0 bg-brass"
                    />
                    <span className="text-[0.98rem] leading-[1.7] text-slate-muted">{who}</span>
                  </li>
                ))}
              </ul>
              {guide ? (
                <p data-further-reading className="mt-9 text-[0.98rem] leading-[1.7] text-slate-muted">
                  Further reading:{" "}
                  <Link href={`/insights/${guide.slug}`} className="font-semibold text-slate underline">
                    {guide.h1}
                  </Link>
                  .
                </p>
              ) : null}
              {/* Roofing companies: the partner application (Robert, 2026-11-05), on the three lines a roofer orders. */}
              {ROOFER_LINES.has(service.slug) ? (
                <div className="mt-9 border-l-4 border-brass bg-white px-5 py-[18px]">
                  <p className="text-[12px] font-bold tracking-[0.1em] text-slate-muted uppercase">For roofing companies</p>
                  <p className="mt-2 text-[0.98rem] leading-[1.7] text-slate-muted">
                    Texas roofers who order this work for their customers can{" "}
                    <Link href="/roofing-partners" className="font-semibold text-slate underline">
                      apply to work with the firm as a roofing partner
                    </Link>
                    , with prices set for the account and every job in one place. The application is three
                    short steps:{" "}
                    <Link href="/roofing-partners/apply" className="font-semibold text-slate underline">
                      start the roofing partner application
                    </Link>
                    .
                  </p>
                </div>
              ) : null}
            </div>

            <div>
              <SectionHeading eyebrow="The deliverable" title="What arrives at the end" />
              <ul className="mt-9 space-y-5">
                {deliverable.map((item) => (
                  <li key={item} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="mt-[0.65rem] h-px w-4 shrink-0 bg-brass"
                    />
                    <span className="text-[0.98rem] leading-[1.7] text-slate-muted">{item}</span>
                  </li>
                ))}
              </ul>

              {/*
                A limit of what the firm provides, on its own line and never in
                the list above. Operator rulings of 2026-10-08.
              */}
              {service.notes && service.notes.length > 0 ? (
                <div className="mt-9">
                  <p className="text-[0.98rem] font-semibold text-slate">Notes</p>
                  <ul className="mt-3 space-y-3">
                    {service.notes.map((note) => (
                      <li key={note} className="text-[0.98rem] leading-[1.7] text-slate-muted">
                        {note}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {/*
                THE WHOLE BLOCK GOES WHEN THERE IS NO TURNAROUND TO STATE, not
                just its text. A heading reading "Turnaround" above an empty
                paragraph tells a reader the firm has one and would not say it,
                which is worse than silence. The operator owes the figure per
                line; until then this renders nothing at all.
              */}
              {turnaroundCopy(service.turnaround) ? (
                <div className="mt-10 rounded-[3px] border border-limestone-line bg-limestone-raised p-6">
                  <p className="font-sans text-[0.7rem] font-semibold tracking-[0.18em] text-brass-ink uppercase">
                    Turnaround
                  </p>
                  <p className="mt-3 text-[0.96rem] leading-[1.7] text-slate-muted">
                    {turnaroundCopy(service.turnaround)}
                  </p>
                </div>
              ) : null}
            </div>
        </div>
      </Section>

      <Section tone="white">
        <Container>
          {/*
            Section D. Derived from the same definition the order form renders,
            so a page telling somebody what to gather cannot say one thing while
            the form asks another.
          */}
          <WhatAnOrderAsks serviceSlug={service.slug} />
        </Container>
      </Section>

      {/*
        How ordering works (ruling 7 of 2026-10-18, Q8 of 2026-10-19): the walk
        through for an orderable line, the quote path for one that is not, the
        waitlist before launch, chosen by the state that picks this page's action.
      */}
      <HowOrderingWorks slug={service.slug} />

      {/* The fee and refund terms, word for word from the order page (Robert, 2026-12-28). */}
      <ServiceRefundTerms serviceSlug={service.slug} />

      {relevantRegions.length > 0 ? (
        <section className="border-b border-limestone-line">
          <Container>
            <div className="py-14 sm:py-18">
              <SectionHeading
                eyebrow="Where it matters most"
                title="Regions where this work carries the most weight"
                lede="Coverage is statewide. These are the regions whose conditions put this service near the front, and why."
              />
              <CardGrid className="mt-10">
                {relevantRegions.map((region) => {
                  const reason = region.emphasis.find((e) => e.slug === service.slug)?.why;
                  return (
                    <li key={region.slug} className={cardCell}>
                      <Link
                        href={`/coverage/${region.slug}`}
                        className="block h-full p-6 transition-colors hover:bg-limestone"
                      >
                        <h3 className="text-[1.05rem] font-semibold text-slate">{region.name}</h3>
                        <p className="mt-2 text-[0.92rem] leading-[1.6] text-slate-muted">
                          {reason}
                        </p>
                      </Link>
                    </li>
                  );
                })}
              </CardGrid>
            </div>
          </Container>
        </section>
      ) : null}

      <section className="bg-slate-ink">
        <Container>
          <div className="py-16 sm:py-20">
            <FaqBlock faqs={service.faqs} onDark />
          </div>
        </Container>
      </section>

      <section className="border-b border-limestone-line">
        <Container>
          <div className="py-14 sm:py-16">
            <SectionHeading eyebrow="Other service lines" title="Related work" level="h2" />
            <CardGrid className="mt-8">
              {others.map((s) => (
                <li key={s.slug} className={cardCell}>
                  <Link
                    href={`/services/${s.slug}`}
                    className="block h-full px-6 py-5 transition-colors hover:bg-limestone"
                  >
                    <span className="font-display text-[1.02rem] font-semibold text-slate">
                      {s.name}
                    </span>
                  </Link>
                </li>
              ))}
            </CardGrid>
          </div>
        </Container>
      </section>

      <OfferCta service={service.name} serviceSlug={service.slug} />
    </>
  );
}

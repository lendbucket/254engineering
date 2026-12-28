import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/site/PageHeader";
import { ButtonLink } from "@/components/ui/primitives";
import { CARD, Callout, Section, SectionHead } from "@/components/ui/section";
import { founder } from "@/config/contact";
import {
  NO_OTHER_PROGRAM_SENTENCE,
  NO_PAYMENT_SENTENCE,
  PARTNER_AUDIENCES,
  PARTNER_HUB,
  partnerAudienceBySlug,
} from "@/content/partner-program";
import { BOOK_A_CALL_URL } from "@/content/book-a-call";
import { JsonLd, breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

/**
 * /partners/<reader>: one page per kind of partner other than roofers, who
 * keep /roofing-partners. The copy is in src/content/partner-program.ts, with
 * what every page may and may not say.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return PARTNER_AUDIENCES.filter((a) => a.slug !== "roofers").map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const a = partnerAudienceBySlug(slug);
  if (!a) return {};
  return buildMetadata({ title: a.title, description: a.description, path: a.path });
}

export default async function PartnerAudiencePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const a = partnerAudienceBySlug(slug);
  if (!a) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Partner program", path: PARTNER_HUB.path },
    { name: a.label, path: a.path },
  ];

  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <PageHeader crumbs={crumbs} eyebrow={a.eyebrow} title={a.h1} lede={a.lede} image={a.photo}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href={a.apply.href} tone="onDark">
            {a.apply.label}
          </ButtonLink>
          <ButtonLink href="#what-the-firm-looks-for" tone="onDarkOutline">
            What the firm looks for
          </ButtonLink>
        </div>
      </PageHeader>

      {/* The strip: the services this reader most often needs. */}
      <section className="border-b border-limestone-line bg-white">
        <div className="mx-auto grid max-w-[1200px] gap-6 px-[clamp(16px,4vw,28px)] py-8 sm:grid-cols-2 lg:grid-cols-4">
          {a.services.map((s) => (
            <Link key={s.href} href={s.href} className="flex min-h-[44px] items-center text-[15px] font-semibold text-slate hover:text-brass-ink">
              {s.label}
            </Link>
          ))}
        </div>
      </section>

      <Section tone="sunk" id="what-a-partner-gets">
        <SectionHead eyebrow="The partner account" title="What working with the firm looks like" />
        <ul className="mt-10 grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
          {a.offer.map((o) => (
            <li key={o.title} className={`${CARD} p-6`}>
              <p className="text-[11.5px] font-bold tracking-[0.1em] text-brass-ink uppercase">{o.tag}</p>
              <h3 className="mt-3 font-display text-[19px] leading-[1.3] font-bold text-slate">{o.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.65] text-slate-muted">{o.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="white" id="what-the-firm-looks-for">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <SectionHead
              eyebrow="What the firm looks for"
              title="Read by a person, every time"
              lede="A person at the firm approves or declines every partner. These are what that person asks about."
            />
            <ul className="mt-6 space-y-3 text-[15.5px] leading-[1.65] text-slate-ink">
              {a.looksFor.map((line) => (
                <li key={line} className="flex gap-3">
                  <span aria-hidden="true" className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-brass" />
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-5">
            <Callout label="Plainly" title="What a partnership is not">
              {NO_PAYMENT_SENTENCE} {NO_OTHER_PROGRAM_SENTENCE}
            </Callout>
            <Callout label="Your contact" title={founder.name}>
              Questions go to {founder.name}, the firm&apos;s founder, through the{" "}
              <Link href="/contact" className="font-semibold text-slate underline">
                contact page
              </Link>
              . The{" "}
              <Link href={PARTNER_HUB.path} className="font-semibold text-slate underline">
                partner program
              </Link>{" "}
              page covers the other kinds of partner.
            </Callout>
          </div>
        </div>
      </Section>

      <section className="bg-gradient-to-b from-slate to-slate-deep text-slate-fg">
        <div className="mx-auto max-w-[1200px] px-[clamp(16px,4vw,28px)] py-[clamp(48px,7vw,88px)]">
          <SectionHead
            onDark
            eyebrow="Get started"
            title="Start with a conversation"
            lede="Tell the firm who you are, where you work and what your clients need, and a person will answer."
          />
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href={a.apply.href} tone="onDark">
              {a.apply.label}
            </ButtonLink>
            <ButtonLink href={BOOK_A_CALL_URL} tone="onDarkOutline" newTab>
              Book a call
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

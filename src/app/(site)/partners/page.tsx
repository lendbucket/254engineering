import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/PageHeader";
import { ButtonLink } from "@/components/ui/primitives";
import { CARD_LINK, Callout, Section, SectionHead } from "@/components/ui/section";
import { founder } from "@/config/contact";
import { partnerPhotos } from "@/content/photos";
import { NO_OTHER_PROGRAM_SENTENCE, NO_PAYMENT_SENTENCE, PARTNER_AUDIENCES, PARTNER_HUB } from "@/content/partner-program";
import { BOOK_A_CALL_URL } from "@/content/book-a-call";
import { JsonLd, breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

/**
 * /partners: the hub of the 254 Engineering Partner Program. Robert's add-on
 * of 2026-12-28 ("P2 yes. Make it one program."). Every claim on it is
 * explained, with its source, at the top of src/content/partner-program.ts.
 */
export const metadata: Metadata = buildMetadata({
  title: PARTNER_HUB.title,
  description: PARTNER_HUB.description,
  path: PARTNER_HUB.path,
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Partner program", path: PARTNER_HUB.path },
];

export default function PartnersHubPage() {
  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <PageHeader crumbs={crumbs} eyebrow={PARTNER_HUB.eyebrow} title={PARTNER_HUB.h1} lede={PARTNER_HUB.lede} image={partnerPhotos.hub}>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="#who-it-is-for" tone="onDark">
            Find your page
          </ButtonLink>
          <ButtonLink href={BOOK_A_CALL_URL} tone="onDarkOutline" newTab>
            Ask a question first
          </ButtonLink>
        </div>
      </PageHeader>

      <Section tone="sunk" id="who-it-is-for">
        <SectionHead
          eyebrow="Who it is for"
          title="Four kinds of business, one firm"
          lede="Each page below is written for the person who would read it, with the services that reader most often needs and what the firm looks for before it approves a partner."
        />
        <ul className="mt-10 grid gap-5 [grid-template-columns:repeat(auto-fit,minmax(min(260px,100%),1fr))]">
          {PARTNER_AUDIENCES.map((a) => (
            <li key={a.slug}>
              <Link href={a.path} className={`${CARD_LINK} p-6`}>
                <h3 className="font-display text-[19px] leading-[1.3] font-bold text-slate">{a.label}</h3>
                <p className="mt-2 text-[15px] leading-[1.65] text-slate-muted">{a.forWhom}</p>
                <p className="mt-4 text-[14px] font-semibold text-slate underline underline-offset-4">The page for {a.label.toLowerCase()}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="white" id="how-it-works">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div>
            <SectionHead
              eyebrow="How it works"
              title="A person reads every application"
              lede="There is no quota and no limit by county. Every partner is approved or declined by a person at the firm, and nothing about that decision is left to software."
            />
            <ul className="mt-6 space-y-3 text-[15.5px] leading-[1.65] text-slate-ink">
              <li className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-brass" />
                You tell the firm who you are, where you work and what your customers need.
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-brass" />
                A person at the firm reviews it, and may call you or the people you name.
              </li>
              <li className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-2 w-2 shrink-0 rounded-full bg-brass" />
                An approved partner sends work, and sees where each job stands, from one account.
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-5">
            <Callout label="Plainly" title="What a partnership is not">
              {NO_PAYMENT_SENTENCE} {NO_OTHER_PROGRAM_SENTENCE}
            </Callout>
            <Callout label="Your contact" title={founder.name}>
              Questions before you start go to {founder.name}, the firm&apos;s founder, through the{" "}
              <Link href="/contact" className="font-semibold text-slate underline">
                contact page
              </Link>
              .
            </Callout>
          </div>
        </div>
      </Section>
    </>
  );
}

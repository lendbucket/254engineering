import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BreakerSteps,
  CallPanel,
  CloseBand,
  Folds,
  PartnerHero,
  PartnerSubnav,
  PhoneDock,
  PlainBoard,
  SectionHead,
  look,
} from "@/components/partners/look";
import { partnerActions } from "@/components/partners/actions";
import {
  NO_OTHER_PROGRAM_SENTENCE,
  NO_PAYMENT_SENTENCE,
  PARTNER_AUDIENCES,
  PARTNER_HUB,
  PARTNER_LINKS,
  PARTNER_STEPS_EVERY,
  PARTNER_STEPS_ONCE,
  PLAIN_CELLS,
  PLAIN_LEAD,
  PLAIN_TITLE,
  partnerAudienceBySlug,
} from "@/content/partner-program";
import { JsonLd, breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

/**
 * /partners/<reader>: one page per kind of partner other than roofers, who
 * keep /roofing-partners. The copy, and what every page may and may not say,
 * is in src/content/partner-program.ts; the look is
 * src/components/partners/look.module.css (Robert's overnight add-on of
 * 2026-12-29, items 2 to 6).
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return PARTNER_AUDIENCES.map((a) => ({ slug: a.slug }));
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
  const act = partnerActions(a.apply);

  return (
    <div className={look.root}>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <PartnerSubnav links={PARTNER_LINKS} current={a.path} />
      <PartnerHero eyebrow={a.eyebrow} lines={a.hero} say={a.say} primary={act.primary} secondary={act.secondary} />

      <section className={`${look.sec} ${look.bone}`} id="what-helps">
        <div className={look.in}>
          <SectionHead title={a.callTitle} lead={a.callLead} />
          <CallPanel photo={a.photo} call={a.call} items={a.take} gets={a.gets} />
          <p className={look.after}>The call shown is an example of the kind of question the firm takes.</p>
        </div>
      </section>

      <section className={`${look.sec} ${look.how}`} id="how-it-works">
        <div className={look.in}>
          <SectionHead onDark title={PARTNER_HUB.howTitle} lead={PARTNER_HUB.howLead} />
          <BreakerSteps once={PARTNER_STEPS_ONCE} every={PARTNER_STEPS_EVERY} />
        </div>
      </section>

      <div className={look.band} />
      <section className={`${look.sec} ${look.bone}`} id="plainly">
        <div className={look.in}>
          <SectionHead title={PLAIN_TITLE} lead={PLAIN_LEAD} />
          <PlainBoard cells={PLAIN_CELLS} />
          <p className={look.small}>
            {NO_PAYMENT_SENTENCE} {NO_OTHER_PROGRAM_SENTENCE}
          </p>
        </div>
      </section>

      <section className={look.sec} id="what-the-firm-looks-for">
        <div className={`${look.in} ${look.rule2}`}>
          <div>
            <SectionHead title={a.questionsTitle} />
            <p className={look.lead}>A person at the firm reads every application. These are what that person asks about:</p>
            <ul className={look.looks}>
              {a.looksFor.map((l) => (
                <li key={l}>
                  <i className={look.lines} aria-hidden="true" />
                  <span>{l}</span>
                </li>
              ))}
            </ul>
          </div>
          <Folds items={a.questions} />
        </div>
      </section>

      <CloseBand
        title={a.closeTitle}
        body="A person at the firm answers the phone and reviews every application."
        primary={a.apply}
        secondary={{ href: "/contact", label: "Talk to the firm" }}
      />
      <p className={`${look.in} ${look.after}`}>
        The <Link href={PARTNER_HUB.path}>partner program</Link> page covers the other kinds of partner.
      </p>
      <PhoneDock call={act.dockCall} other={act.dockOther} />
    </div>
  );
}

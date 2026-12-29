import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  BreakerSteps,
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
  ROOFERS_CARD,
} from "@/content/partner-program";
import { JsonLd, breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

/**
 * /partners: the hub of the 254 Engineering Partner Program. Robert's add-on
 * of 2026-12-28 ("P2 yes. Make it one program."), in the look of his overnight
 * add-on of 2026-12-29. Every claim on it is explained, with its source, at the
 * top of src/content/partner-program.ts. Realtors come first, as he ranked them.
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
  const act = partnerActions({ href: "#who-it-is-for", label: "Find your page" });
  const cards = [...PARTNER_AUDIENCES, ROOFERS_CARD];

  return (
    <div className={look.root}>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <PartnerSubnav links={PARTNER_LINKS} current={PARTNER_HUB.path} />
      <PartnerHero
        eyebrow={PARTNER_HUB.eyebrow}
        lines={PARTNER_HUB.hero}
        say={PARTNER_HUB.say}
        primary={act.primary}
        secondary={act.secondary}
      />

      <section className={`${look.sec} ${look.bone}`} id="who-it-is-for">
        <div className={look.in}>
          <SectionHead title={PARTNER_HUB.whoTitle} lead={PARTNER_HUB.whoLead} />
          <ul className={look.cards}>
            {cards.map((c) => (
              <li key={c.slug}>
                <Link href={c.path} className={look.card}>
                  <Image src={c.photo.src} alt={c.photo.alt} width={1200} height={675} sizes="(min-width: 1080px) 25vw, (min-width: 760px) 50vw, 100vw" />
                  <div>
                    <h3 className={look.h3}>{c.label}</h3>
                    <p>{c.forWhom}</p>
                    <span className={look.go}>The page for {c.label.toLowerCase()}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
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

      <section className={look.sec} id="questions">
        <div className={`${look.in} ${look.rule2}`}>
          <SectionHead title="Partner program questions" />
          <Folds items={PARTNER_HUB.questions} />
        </div>
      </section>

      <CloseBand
        title={PARTNER_HUB.closeTitle}
        body="A person at the firm answers the phone and reviews every application."
        primary={act.primary.href.startsWith("tel:") ? act.primary : { href: "/contact", label: "Talk to the firm" }}
        secondary={act.primary.href.startsWith("tel:") ? { href: "/contact", label: "Talk to the firm" } : undefined}
      />
      <PhoneDock call={act.dockCall} other={act.primary.href.startsWith("tel:") ? { href: "/contact", label: "Talk to the firm" } : act.dockOther} />
    </div>
  );
}

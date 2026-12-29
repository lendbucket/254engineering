import type { Metadata } from "next";
import Link from "next/link";
import {
  BreakerSteps,
  CallPanel,
  CloseBand,
  PartnerHero,
  PartnerSubnav,
  PhoneDock,
  PlainBoard,
  SectionHead,
  look,
} from "@/components/partners/look";
import { business } from "@/config/business";
import { displayPhone, founder, telHref } from "@/config/contact";
import { partnerPhotos } from "@/content/photos";
import { PARTNER_LINKS } from "@/content/partner-program";
import { firmName, isOpen, isTrading, sealingIsAvailable } from "@/lib/launch";
import { JsonLd, breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";
import { BOOK_A_CALL_URL } from "@/content/book-a-call";

/**
 * ===========================================================================
 * /roofing-partners: THE ROOFER PARTNER PROGRAM, SOLD IN THE BRAND'S VOICE.
 * Robert's request and rulings of 2026-11-05. Restyled IN PLACE in the partner
 * pages' look by his overnight add-on of 2026-12-29 (item 7: "Build on the live
 * roofing partners page. Don't make a second one."): the same claims, the same
 * gate readings, in the components of src/components/partners/look.tsx.
 * ===========================================================================
 *
 * WHAT IT SAYS, and each claim is something the platform does:
 *   - partner pricing: an approved account carries prices the firm sets for
 *     it (trade prices, trade-pricing.ts, never below the ruled floors). No
 *     figure is printed, because none is fixed for a partner as such;
 *   - one place to order and track every job: the B2B account's orders list;
 *   - the engineer's review and the sealed letter through the platform: the
 *     review queue and the letter on the order page;
 *   - a named contact: Robert Reyna, as founder, which is how contact.ts
 *     names him and is no engineering title (ruling 5).
 *
 * WHAT IT NEVER SAYS, by CLAUDE.md section 1 and his request: no turnaround
 * for sealed work, no present tense service claim unless the gate allows it
 * (every such sentence reads isOpen, isTrading or sealingIsAvailable, so the
 * page is right in whichever mode it renders), no payment of any kind for
 * sending work (22 TAC 137.63(c)(4)), said in exactly one sentence, no mark for
 * the roofer to sell with (ruling 2), and no cap on partners (ruling 4).
 * a-roofer-application-is-decided-by-a-person.mjs reads this file for those.
 */
export const metadata: Metadata = buildMetadata({
  title: "Become a 254 Roofing Partner in Texas | 254 Engineering",
  description:
    "Texas roofing companies: open a partner account in four answers, with prices set for your account, every job in one place and a named contact. Get started.",
  path: "/roofing-partners",
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Roofing partners", path: "/roofing-partners" },
];

const APPLY = "/roofing-partners/apply";

export default function RoofingPartnersPage() {
  const open = isOpen();
  const trading = isTrading();
  const sealing = sealingIsAvailable();
  const phone = displayPhone();
  const tel = telHref();

  const create = { href: APPLY, label: "Create your partner account" };
  const call = phone && tel ? { href: tel, label: `Call ${phone}` } : null;

  const offer = [
    {
      title: "Prices set for your account",
      body: "An approved partner account carries its own prices for the services your company orders, set by the firm when the account opens and shown before every order.",
      link: { href: "/services/roof-inspections", label: "Roof inspections and certification letters" },
    },
    {
      title: open ? "Order and track every job in one place" : "Every job in one place",
      body: open
        ? "Each order, its status, its documents and its invoice sit in your account, for every property and every crew, so nobody on your side has to keep a spreadsheet of where each one stands."
        : "A partner account is built to hold each order, its status, its documents and its invoice, for every property and every crew, in one list.",
      link: { href: "/services/windstorm-wpi-8", label: "Windstorm (WPI-8)" },
    },
    {
      title: sealing ? "The engineer's review and the sealed letter" : "The engineer's review, then the letter",
      body: sealing
        ? "Every job is reviewed by the firm's licensed engineer, and the sealed letter is delivered through your account, where it stays."
        : "The platform is built so that each job is reviewed by the firm's engineer before any letter is sealed, and so that the letter reaches your account rather than an inbox.",
      link: { href: "/services/repair-specifications", label: "Repair specifications" },
    },
    {
      title: `A named contact: ${founder.name}`,
      body: `${founder.name}, the firm's founder, is your contact at the firm. You call or write to a person who knows your account, not a queue.`,
      link: { href: "/about", label: `About ${firmName()}` },
    },
  ];

  const steps = [
    {
      title: "Create your partner account",
      body: "Your company name, the owner's name, an email and a phone number. Your account opens on the spot, and an email link sets your password; then you sign in.",
    },
    {
      title: "Finish your profile",
      body: "Inside your account: your work, your general liability cover with its certificate, and two references. Each part saves on its own, and none of it stops you signing in.",
    },
    {
      title: "The firm approves it",
      body: "A person at the firm reviews every partner account: an office in Texas, general liability cover with a certificate, and two references a person calls. Partner pricing and ordering turn on at approval.",
    },
  ];

  const plain = [
    {
      n: "None",
      title: "Nothing for sending work",
      body: "The firm pays nothing to any roofer for sending it work: no fee, no commission and no credit.",
    },
    {
      n: "None",
      title: "No mark to sell with",
      body: "A partner sells under its own name and is given no badge, logo or mark of the firm's to use.",
    },
    {
      n: "Every",
      title: "Partner account reviewed by a person",
      body: "There is no quota and no limit by county. A partner account that meets the three things below is reviewed on its merits.",
    },
  ];

  return (
    <div className={look.root}>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <PartnerSubnav links={PARTNER_LINKS} current="/roofing-partners" />
      <PartnerHero
        eyebrow="Roofing partners"
        lines={[{ text: "Engineering" }, { text: "for Texas" }, { text: "roofers", big: true }, { text: "from one account" }]}
        say={
          trading
            ? "Become a 254 roofing partner. A partner account orders inspections, roof certification letters, windstorm work and repair specifications in one place, at prices set for your account, with a person at the firm to call."
            : "Become a 254 roofing partner. A partner account is built for inspections, roof certification letters, windstorm work and repair specifications in one place, at prices set for your account, with a person at the firm to call."
        }
        primary={call ?? create}
        secondary={call ? create : undefined}
      />

      <section className={`${look.sec} ${look.bone}`} id="what-a-partner-gets">
        <div className={look.in}>
          <SectionHead
            title="What working with the firm looks like"
            lead="Four things, each of them something the platform does rather than a promise on a page."
          />
          <CallPanel
            photo={partnerPhotos.roofers}
            call="The homeowner's insurer wants a roof certification letter on the roof your crew just finished."
            items={offer}
          />
          <p className={look.after}>The call shown is an example of the kind of question the firm takes.</p>
        </div>
      </section>

      <section className={`${look.sec} ${look.how}`} id="how-it-works">
        <div className={look.in}>
          <SectionHead
            onDark
            title="Three steps to a partner account"
            lead="A person at the firm approves every partner. That is what keeps the program selective."
          />
          <BreakerSteps once={steps} />
        </div>
      </section>

      <div className={look.band} />
      <section className={`${look.sec} ${look.bone}`} id="what-the-firm-looks-for">
        <div className={look.in}>
          <SectionHead title="254 pays no roofer for sending work" />
          <PlainBoard cells={plain} />
          <div className={look.rule2} style={{ marginTop: 40 }}>
            <div>
              <h3 className={look.h3}>What the firm looks for</h3>
              <ul className={look.looks}>
                {[
                  "An office in Texas, in a city you name.",
                  "General liability cover, with the carrier, the limits and a certificate.",
                  "Two references a person at the firm checks, with their telephone numbers.",
                ].map((l) => (
                  <li key={l}>
                    <i className={look.lines} aria-hidden="true" />
                    <span>{l}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className={look.h3}>Your contact: {founder.name}</h3>
              <p className={look.lead}>
                {trading ? "The engineering on every job is the firm's, under its registration. " : ""}
                Questions before you start go to {founder.name}, the firm&apos;s founder, at{" "}
                <a href={`mailto:${business.email}`}>{business.email}</a>
                {phone && tel ? (
                  <>
                    {" "}or <a href={tel}>{phone}</a>
                  </>
                ) : null}
                {/* Robert, 2026-11-06: the page's path to a quote, once "Ask a question first" goes to his booking page. */}
                , or through the <Link href="/contact">contact page</Link>. The{" "}
                <Link href="/partners">partner program</Link> covers the other kinds of partner:{" "}
                <Link href="/partners/realtors">realtors and brokerages</Link>,{" "}
                <Link href="/partners/property-managers">property managers</Link>, and{" "}
                <Link href="/partners/builders-and-investors">builders and investors</Link>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <CloseBand
        title="Your partner account opens in four answers"
        body="Company, owner, email and phone. Everything else waits inside your account, to finish whenever you are ready."
        primary={{ href: APPLY, label: "Get started" }}
        secondary={{ href: BOOK_A_CALL_URL, label: "Ask a question first", newTab: true }}
      />
      <PhoneDock call={tel ? { href: tel, label: "Call" } : create} other={call ? { href: APPLY, label: "Get started" } : { href: "/partners", label: "Partner program" }} />
    </div>
  );
}

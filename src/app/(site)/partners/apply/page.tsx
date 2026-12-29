import type { Metadata } from "next";
import Link from "next/link";
import { PartnerSignUpForm } from "@/components/forms/PartnerSignUpForm";
import { PartnerSubnav, PhoneDock, look } from "@/components/partners/look";
import { business } from "@/config/business";
import { displayPhone, founder, telHref } from "@/config/contact";
import { NO_PAYMENT_SENTENCE, PARTNER_LINKS } from "@/content/partner-program";
import { selfServiceSignUpClosedSentence, selfServiceSignUpOpen } from "@/lib/launch";
import { JsonLd, breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

/**
 * THE PARTNER APPLICATION FOR EVERY KIND BUT A ROOFER (plan 8160182249 B3,
 * Robert's add-on of 2026-12-28), in the look of his overnight add-on of
 * 2026-12-29: a navy ground with the gold band, the application as a white slip
 * on it, and the phone bar. Roofers apply at /roofing-partners/apply, which is
 * unchanged. The form shows only while public sign up is open, as the roofer's
 * does, because it opens an account through the same door.
 */
export const metadata: Metadata = buildMetadata({
  title: "Apply for a Real Estate Partner Account | 254 Engineering",
  description:
    "Realtors, brokerages, property managers, lenders, builders and investors: apply for a partner account. A person at the firm reviews every one. Apply today.",
  path: "/partners/apply",
});

const crumbs = [
  { name: "Home", path: "/" },
  { name: "Partner program", path: "/partners" },
  { name: "Apply", path: "/partners/apply" },
];

export default function PartnerApplyPage() {
  const phone = displayPhone();
  const tel = telHref();
  const host = new URL(business.url).host;
  const call = phone && tel ? { href: tel, label: "Call" } : { href: "/contact", label: "Talk to the firm" };

  return (
    <div className={look.root}>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <PartnerSubnav links={PARTNER_LINKS} current="/partners/apply" />
      <section className={`${look.sec} ${look.how}`} id="apply">
        <div className={`${look.in} ${look.onDark}`}>
          <p className={look.eyebrow}>Partner program</p>
          <h1 className={look.h2}>Apply for a partner account</h1>
          <p className={look.lead}>Three short screens. A person at the firm reviews every application.</p>
          <div style={{ maxWidth: 680, marginTop: 28 }}>
            {selfServiceSignUpOpen() ? (
              <PartnerSignUpForm host={host} />
            ) : (
              <p role="status" className={look.lead}>
                {selfServiceSignUpClosedSentence()} To talk about a partner account in the meantime, call or email {founder.name}.
              </p>
            )}
          </div>
        </div>
      </section>
      <div className={look.band} />
      <section className={`${look.sec} ${look.bone}`}>
        <div className={`${look.in} ${look.rule2}`}>
          <div>
            <h2 className={look.h3}>A roofing company?</h2>
            <p className={look.lead}>
              Roofing companies have their own partner account, with a profile for their work, insurance and references.{" "}
              <Link href="/roofing-partners/apply">Create a roofing partner account</Link>.
            </p>
          </div>
          <div>
            <h2 className={look.h3}>Talk to a person: {founder.name}</h2>
            <p className={look.lead}>
              {phone && tel ? (
                <>
                  Call <a href={tel}>{phone}</a>, or email{" "}
                </>
              ) : (
                <>Email </>
              )}
              <a href={`mailto:${business.email}`}>{business.email}</a>, or write through the{" "}
              <Link href="/contact">contact page</Link>. {NO_PAYMENT_SENTENCE}
            </p>
          </div>
        </div>
      </section>
      <PhoneDock call={call} other={{ href: "/partners", label: "Partner program" }} />
    </div>
  );
}

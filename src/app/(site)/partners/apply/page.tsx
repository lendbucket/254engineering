import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/site/PageHeader";
import { PartnerSignUpForm } from "@/components/forms/PartnerSignUpForm";
import { Callout } from "@/components/ui/section";
import { Container } from "@/components/ui/Container";
import { business } from "@/config/business";
import { displayPhone, founder, telHref } from "@/config/contact";
import { NO_PAYMENT_SENTENCE } from "@/content/partner-program";
import { selfServiceSignUpClosedSentence, selfServiceSignUpOpen } from "@/lib/launch";
import { JsonLd, breadcrumbSchema } from "@/lib/schema";
import { buildMetadata } from "@/lib/seo";

/**
 * THE PARTNER APPLICATION FOR EVERY KIND BUT A ROOFER (plan 8160182249 B3,
 * Robert's add-on of 2026-12-28). Roofers apply at /roofing-partners/apply,
 * which is unchanged. The form shows only while public sign up is open, as the
 * roofer's does, because it opens an account through the same door.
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
  return (
    <>
      <JsonLd data={breadcrumbSchema(crumbs)} />
      <PageHeader
        crumbs={crumbs}
        eyebrow="Partner program"
        title="Apply for a partner account"
        lede="Tell the firm who you are, where you work and what your customers need. A person reviews every application."
      />
      <section className="bg-limestone">
        <Container>
          <div className="grid gap-8 py-[clamp(36px,6vw,72px)] lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="rounded-[4px] border border-limestone-line border-t-4 border-t-brass bg-white p-[clamp(20px,3vw,36px)]">
              {selfServiceSignUpOpen() ? (
                <PartnerSignUpForm host={host} />
              ) : (
                <p role="status" className="text-[16px] leading-[1.7] text-slate-ink">
                  {selfServiceSignUpClosedSentence()} To talk about a partner account in the meantime, call or email{" "}
                  {founder.name}.
                </p>
              )}
            </div>
            <aside className="flex flex-col gap-5 lg:pt-2">
              <Callout label="A roofing company?" title="Roofers apply on their own page">
                Roofing companies have their own partner account, with a profile for their work, insurance and references.{" "}
                <Link href="/roofing-partners/apply" className="font-semibold text-slate underline">
                  Create a roofing partner account
                </Link>
                .
              </Callout>
              <Callout label="Talk to a person" title={founder.name}>
                {phone && tel ? (
                  <>
                    Call{" "}
                    <a href={tel} className="font-semibold whitespace-nowrap text-slate underline">
                      {phone}
                    </a>
                    , or email{" "}
                  </>
                ) : (
                  <>Email </>
                )}
                <a href={`mailto:${business.email}`} className="font-semibold text-slate underline">
                  {business.email}
                </a>
                .
              </Callout>
              <Callout label="What the firm pays" title="Nothing, to anybody">
                {NO_PAYMENT_SENTENCE}
              </Callout>
            </aside>
          </div>
        </Container>
      </section>
    </>
  );
}

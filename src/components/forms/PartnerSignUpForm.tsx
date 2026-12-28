"use client";

import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/primitives";
import { trackEvent } from "@/components/site/Analytics";
import { GA_EVENTS } from "@/lib/analytics";
import { LICENSED_PARTNER_TYPES, PARTNER_TYPES, PARTNER_TYPE_LABEL, partnerSignUpSchema, type PartnerType } from "@/lib/roofer-application";

/**
 * THE PARTNER APPLICATION FOR EVERY KIND BUT A ROOFER (0142, plan 8160182249
 * B3). Robert's fields: name, company, phone, email, partner type, cities,
 * licence number, and the work needed. A person reviews every one. Roofers keep
 * RooferSignUpForm, which is unchanged.
 *
 * It posts to the same door, /api/roofer-application, which opens the account
 * the same way (door 1) and parses this shape with partnerSignUpSchema, the
 * schema this form checks against, so the two cannot disagree about a field.
 *
 * The analytics event on a sent application carries the kind of partner and
 * nothing else: no name, email, phone, company, city or licence number.
 */

type Name = "partnerType" | "legalName" | "ownerName" | "email" | "phone" | "cities" | "licenseNumber" | "workNeeded";
const NAMES: Name[] = ["partnerType", "legalName", "ownerName", "email", "phone", "cities", "licenseNumber", "workNeeded"];
const KINDS = PARTNER_TYPES.filter((t) => t !== "roofer");

const INPUT =
  "block w-full min-h-[48px] rounded-[3px] border bg-white px-4 py-3 font-sans text-[16px] text-slate-ink placeholder:text-[#5F6877] transition-colors focus:outline-none focus:border-slate";

function check(values: Record<Name, string>): Partial<Record<Name, string>> {
  const r = partnerSignUpSchema.safeParse(values);
  if (r.success) return {};
  const found: Partial<Record<Name, string>> = {};
  for (const issue of r.error.issues) {
    const key = issue.path[0] as Name;
    if (NAMES.includes(key) && !found[key]) found[key] = issue.message;
  }
  return found;
}

export function PartnerSignUpForm({ host, kind }: { host: string; kind?: PartnerType }) {
  const [values, setValues] = useState<Record<Name, string>>({
    partnerType: kind && kind !== "roofer" ? kind : "",
    legalName: "",
    ownerName: "",
    email: "",
    phone: "",
    cities: "",
    licenseNumber: "",
    workNeeded: "",
  });
  const [touched, setTouched] = useState<Partial<Record<Name, boolean>>>({});
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});
  const [sending, setSending] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);

  /* An audience page links here with ?type=<kind>; the page stays static, so it is read in the browser. */
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("type");
    if (asked && (KINDS as readonly string[]).includes(asked)) setValues((v) => (v.partnerType ? v : { ...v, partnerType: asked }));
  }, []);

  const licensed = (LICENSED_PARTNER_TYPES as readonly string[]).includes(values.partnerType);

  const change = (name: Name, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name]) setErrors((e) => ({ ...e, [name]: check(next)[name] }));
  };
  const leave = (name: Name) => {
    setTouched((t) => ({ ...t, [name]: true }));
    setErrors((e) => ({ ...e, [name]: check(values)[name] }));
  };

  async function send() {
    const found = check(values);
    setTouched(Object.fromEntries(NAMES.map((n) => [n, true])));
    setErrors(found);
    if (Object.keys(found).length) {
      setBanner("A few answers need another look. They are marked below.");
      return;
    }
    setSending(true);
    setBanner(null);
    const honeypot = (document.querySelector<HTMLInputElement>('input[name="website"]')?.value ?? "").trim();
    try {
      const res = await fetch("/api/roofer-application", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          licenseNumber: values.licenseNumber || undefined,
          website: honeypot || undefined,
          landingPath: window.location.pathname,
          referrer: document.referrer || undefined,
        }),
      });
      const body = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; errors?: Partial<Record<Name, string>> };
      if (res.ok && body.ok) {
        trackEvent(GA_EVENTS.partnerApplication, host, { partner_type: values.partnerType });
        setSent(body.message ?? "Check your email for the link to set your password and sign in.");
        return;
      }
      if (body.errors) {
        setErrors((e) => ({ ...e, ...body.errors }));
        setBanner("A few answers need another look. They are marked below.");
      } else {
        setBanner(body.message ?? "That did not go through, and nothing was saved. Your answers are still here; try again.");
      }
    } catch {
      setBanner("That did not go through, and it looks like the connection rather than anything you entered. Your answers are still here; try again in a moment.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    return (
      <div role="status">
        <h2 className="font-display text-[clamp(24px,3vw,30px)] leading-[1.2] font-bold text-slate">Check your email</h2>
        <p className="mt-4 text-[16px] leading-[1.7] text-slate-ink">{sent}</p>
        <p className="mt-3 text-[15.5px] leading-[1.7] text-slate-muted">
          A person at the firm reviews every partner application and may call you about what you told the firm.
        </p>
      </div>
    );
  }

  const field = (name: Name, label: string, input: React.ReactNode, hint?: string) => (
    <div key={name}>
      <label htmlFor={`ps-${name}`} className="block font-sans text-[14px] font-bold text-slate">
        {label}
      </label>
      {hint ? (
        <p id={`ps-${name}-hint`} className="mt-1 text-[14px] leading-[1.5] text-slate-muted">
          {hint}
        </p>
      ) : null}
      {input}
      {errors[name] ? (
        <p id={`ps-${name}-error`} className="mt-2 text-[0.85rem] font-medium text-brass-ink">
          {errors[name]}
        </p>
      ) : null}
    </div>
  );
  const common = (name: Name) => ({
    id: `ps-${name}`,
    name,
    value: values[name],
    onBlur: () => leave(name),
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `ps-${name}-error` : undefined,
    className: `${INPUT} mt-2 ${errors[name] ? "border-brass-ink" : "border-limestone-line"}`,
  });
  const text = (name: Name, type: string, autoComplete?: string) => (
    <input
      {...common(name)}
      type={type}
      autoComplete={autoComplete}
      inputMode={type === "tel" ? "tel" : undefined}
      onChange={(e) => change(name, e.target.value)}
    />
  );

  return (
    <div>
      {banner ? (
        <div role="alert" className="mb-6 rounded-[4px] border border-brass-ink/40 bg-[#FDF6E7] px-5 py-4 text-[15px] font-medium text-slate-ink">
          {banner}
        </div>
      ) : null}
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
        className="grid gap-5"
      >
        <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
          </label>
        </div>
        {field(
          "partnerType",
          "What kind of business are you?",
          <select {...common("partnerType")} onChange={(e) => change("partnerType", e.target.value)}>
            <option value="">Select one</option>
            {KINDS.map((k) => (
              <option key={k} value={k}>
                {PARTNER_TYPE_LABEL[k]}
              </option>
            ))}
          </select>,
        )}
        {field("legalName", "Company name", text("legalName", "text", "organization"))}
        {field("ownerName", "Your name", text("ownerName", "text", "name"))}
        {field("email", "Email", text("email", "email", "email"))}
        {field("phone", "Phone", text("phone", "tel", "tel"))}
        {field("cities", "Cities you work in", text("cities", "text"), "Separate them with commas, for example San Antonio, New Braunfels.")}
        {field(
          "licenseNumber",
          licensed ? "Texas real estate license number" : "License number, if you hold one",
          text("licenseNumber", "text"),
          licensed ? "The firm checks it against the Texas Real Estate Commission's public records." : undefined,
        )}
        {field(
          "workNeeded",
          "What work do your customers most often need?",
          <textarea {...common("workNeeded")} rows={4} onChange={(e) => change("workNeeded", e.target.value)} className={`${common("workNeeded").className} leading-[1.6]`} />,
          "For example foundation letters before closing, or roof certifications for insurance.",
        )}
        <button type="submit" disabled={sending} className={`${buttonClass("primary")} w-full sm:w-auto`}>
          {sending ? "Sending your application..." : "Send your application"}
        </button>
        <p className="text-[14px] leading-[1.6] text-slate-muted">
          A person at the firm reviews every application. The firm pays no referral fee or commission to anyone for sending
          work.
        </p>
      </form>
    </div>
  );
}

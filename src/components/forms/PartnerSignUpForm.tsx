"use client";

import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/components/site/Analytics";
import { GA_EVENTS } from "@/lib/analytics";
import { LICENSED_PARTNER_TYPES, PARTNER_TYPES, PARTNER_TYPE_LABEL, partnerSignUpSchema, type PartnerType } from "@/lib/roofer-application";
import look from "@/components/partners/look.module.css";
import f from "./PartnerSignUpForm.module.css";

/**
 * THE PARTNER APPLICATION FOR EVERY KIND BUT A ROOFER (0142, plan 8160182249
 * B3). Robert's fields: name, company, phone, email, partner type, cities,
 * licence number, and the work needed. A person reviews every one. Roofers keep
 * RooferSignUpForm, which is unchanged.
 *
 * THREE SHORT SCREENS, PHONE FIRST, AND BACK KEEPS THE ANSWERS (Robert's
 * overnight add-on of 2026-12-29, item 6), in the look of the approved Wattsmith
 * application: a progress bar, one question group per screen, a leaning Next
 * button and a plain Back. Every answer lives in one state object for the whole
 * form, so going back shows what was typed; nothing is posted until the last
 * screen. Each screen is checked against the same schema the server parses,
 * for its own fields only, before Next moves on.
 *
 * It posts to the same door, /api/roofer-application, which opens the account
 * the same way (door 1) and parses this shape with partnerSignUpSchema.
 *
 * The analytics event on a sent application carries the kind of partner and
 * nothing else: no name, email, phone, company, city or licence number.
 */

type Name = "partnerType" | "legalName" | "ownerName" | "email" | "phone" | "cities" | "licenseNumber" | "workNeeded";
const NAMES: Name[] = ["partnerType", "legalName", "ownerName", "email", "phone", "cities", "licenseNumber", "workNeeded"];
const KINDS = PARTNER_TYPES.filter((t) => t !== "roofer");

const SCREENS: { label: string; title: string; fields: Name[] }[] = [
  { label: "You", title: "First, how do we reach you?", fields: ["phone", "ownerName", "email"] },
  { label: "Your business", title: "What kind of business are you?", fields: ["partnerType", "legalName", "licenseNumber"] },
  { label: "Your work", title: "Where do you work, and on what?", fields: ["cities", "workNeeded"] },
];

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
  const [screen, setScreen] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});
  const [sending, setSending] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [sent, setSent] = useState<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  /* An audience page links here with ?type=<kind>; the page stays static, so it is read in the browser. */
  useEffect(() => {
    const asked = new URLSearchParams(window.location.search).get("type");
    if (asked && (KINDS as readonly string[]).includes(asked)) setValues((v) => (v.partnerType ? v : { ...v, partnerType: asked }));
  }, []);

  /* A new screen takes focus at its heading, so a screen reader hears where it is. Not on first load. */
  useEffect(() => {
    if (moved.current) heading.current?.focus();
  }, [screen, sent]);

  const licensed = (LICENSED_PARTNER_TYPES as readonly string[]).includes(values.partnerType);
  const current = SCREENS[screen];
  const last = screen === SCREENS.length - 1;

  const change = (name: Name, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (errors[name]) setErrors((e) => ({ ...e, [name]: check(next)[name] }));
  };

  function screenErrors(): Partial<Record<Name, string>> {
    const all = check(values);
    const mine: Partial<Record<Name, string>> = {};
    for (const n of current.fields) if (all[n]) mine[n] = all[n];
    return mine;
  }

  function next() {
    const mine = screenErrors();
    setErrors(mine);
    if (Object.keys(mine).length) {
      setBanner("A few answers need another look. They are marked below.");
      return;
    }
    setBanner(null);
    moved.current = true;
    if (last) void send();
    else setScreen((s) => s + 1);
  }

  function back() {
    setBanner(null);
    setErrors({});
    moved.current = true;
    setScreen((s) => Math.max(0, s - 1));
  }

  async function send() {
    const found = check(values);
    if (Object.keys(found).length) {
      /* A field on an earlier screen the server would refuse: go back to it, answers kept. */
      const at = SCREENS.findIndex((s) => s.fields.some((n) => found[n]));
      setErrors(found);
      setScreen(at < 0 ? 0 : at);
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
        const at = SCREENS.findIndex((s) => s.fields.some((n) => body.errors?.[n]));
        setErrors(body.errors);
        if (at >= 0) setScreen(at);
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
      <div className={f.slip} role="status">
        <div className={f.screen}>
          <h2 ref={heading} tabIndex={-1} className={f.title}>
            Thank you. Check your email.
          </h2>
          <p className={f.help}>{sent}</p>
          <p className={f.help}>A person at the firm reviews every partner application and may call you about what you told the firm.</p>
        </div>
      </div>
    );
  }

  const describedBy = (name: Name, hint?: boolean) =>
    [hint ? `ps-${name}-hint` : "", errors[name] ? `ps-${name}-error` : ""].filter(Boolean).join(" ") || undefined;

  const field = (name: Name, label: string, input: React.ReactNode, hint?: string) => (
    <div key={name} className={`${f.f} ${errors[name] ? f.bad : ""}`}>
      <label htmlFor={`ps-${name}`}>{label}</label>
      {input}
      {hint ? (
        <p id={`ps-${name}-hint`} className={f.help}>
          {hint}
        </p>
      ) : null}
      <p id={`ps-${name}-error`} className={f.err}>
        {errors[name] ?? ""}
      </p>
    </div>
  );
  const text = (name: Name, type: string, autoComplete?: string, hint?: boolean) => (
    <input
      id={`ps-${name}`}
      name={name}
      type={type}
      value={values[name]}
      autoComplete={autoComplete}
      inputMode={type === "tel" ? "tel" : type === "email" ? "email" : undefined}
      aria-invalid={errors[name] ? true : undefined}
      aria-describedby={describedBy(name, hint)}
      onChange={(e) => change(name, e.target.value)}
    />
  );

  const render: Record<Name, () => React.ReactNode> = {
    phone: () => field("phone", "Mobile phone", text("phone", "tel", "tel", true), "A person at the firm calls this number about your application."),
    ownerName: () => field("ownerName", "Your name", text("ownerName", "text", "name")),
    email: () => field("email", "Email", text("email", "email", "email", true), "Your sign in link comes here."),
    partnerType: () => (
      <fieldset key="partnerType" className={`${f.f} ${errors.partnerType ? f.bad : ""}`} aria-describedby={describedBy("partnerType")}>
        <legend>You are a</legend>
        <div className={f.tiles}>
          {KINDS.map((k) => (
            <label key={k}>
              <input type="radio" name="partnerType" value={k} checked={values.partnerType === k} onChange={() => change("partnerType", k)} />
              <span>{PARTNER_TYPE_LABEL[k]}</span>
            </label>
          ))}
        </div>
        <p id="ps-partnerType-error" className={f.err}>
          {errors.partnerType ?? ""}
        </p>
      </fieldset>
    ),
    legalName: () => field("legalName", "Company or brokerage", text("legalName", "text", "organization")),
    licenseNumber: () =>
      field("licenseNumber", licensed ? "Texas real estate license number" : "License number, if you hold one", text("licenseNumber", "text", "off")),
    cities: () => field("cities", "Cities you work in", text("cities", "text", "off", true), "Separate them with commas, for example San Antonio, New Braunfels."),
    workNeeded: () =>
      field(
        "workNeeded",
        "What work do your customers most often need?",
        <textarea
          id="ps-workNeeded"
          name="workNeeded"
          rows={4}
          value={values.workNeeded}
          aria-invalid={errors.workNeeded ? true : undefined}
          aria-describedby={describedBy("workNeeded", true)}
          onChange={(e) => change("workNeeded", e.target.value)}
        />,
        "For example foundation letters before closing, or roof certification letters for insurance.",
      ),
  };

  return (
    <form
      noValidate
      className={f.slip}
      onSubmit={(e) => {
        e.preventDefault();
        next();
      }}
    >
      <ol className={f.prog} aria-hidden="true">
        {SCREENS.map((s, i) => (
          <li key={s.label} className={i <= screen ? f.on : undefined}>
            <i />
            <span>{s.label}</span>
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className={f.trap}>
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>
      <div className={f.screen}>
        <p className={f.step}>
          Step {screen + 1} of {SCREENS.length}
        </p>
        <h2 ref={heading} tabIndex={-1} className={f.title}>
          {current.title}
        </h2>
        {banner ? (
          <p role="alert" className={f.banner}>
            {banner}
          </p>
        ) : null}
        {current.fields.map((n) => render[n]())}
        {last ? <p className={f.help}>A person at the firm reviews every application. The firm pays nobody for a referral.</p> : null}
      </div>
      <div className={f.nav}>
        {screen > 0 ? (
          <button type="button" className={f.back} onClick={back}>
            Back
          </button>
        ) : (
          <span />
        )}
        <button type="submit" className={look.btn} disabled={sending}>
          <span>{last ? (sending ? "Sending..." : "Send") : "Next"}</span>
        </button>
      </div>
    </form>
  );
}

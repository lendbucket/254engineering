import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { COUNTY_MAP_VIEWBOX } from "@/content/county-geometry";
import { countyMapFileName, countyMapLabel } from "@/components/map/county-map-file";
import s from "./look.module.css";

/**
 * The partner pages' building blocks, in the look Robert approved for
 * Wattsmith's partner pages and made 254's own (overnight add-on of
 * 2026-12-29, items 2 and 3). The reasoning for each piece, and what was left
 * out, is at the top of look.module.css. Every sentence these render is passed
 * in by the page, so the copy lives with the page that says it.
 */

export const look = s;

const Arrow = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden="true">
    <path d="M4 12h15M13 5.5 19.5 12 13 18.5" />
  </svg>
);

const Phone = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 3h4l2 5-2.6 1.9a12 12 0 0 0 5.7 5.7L16 13l5 2v4a2 2 0 0 1-2.2 2A17 17 0 0 1 3 5.2 2 2 0 0 1 5 3Z" />
  </svg>
);

export type Action = { href: string; label: string; newTab?: boolean };

/** A leaning button. A tel: link gets the handset, anything else the arrow. */
export function LeanButton({ action, tone = "gold" }: { action: Action; tone?: "gold" | "dark" | "line" }) {
  const cls = [s.btn, tone === "dark" ? s.dark : "", tone === "line" ? s.line : ""].join(" ");
  const isTel = action.href.startsWith("tel:");
  const inner = (
    <span>
      {isTel ? <Phone /> : null}
      {action.label}
      {isTel ? null : <Arrow />}
    </span>
  );
  if (isTel || action.newTab) {
    return (
      <a className={cls} href={action.href} {...(action.newTab ? { target: "_blank", rel: "noopener" } : {})}>
        {inner}
      </a>
    );
  }
  return (
    <Link className={cls} href={action.href}>
      {inner}
    </Link>
  );
}

/** The statewide county map, as the file the coverage routes already serve. */
function CountyMap({ eager = false }: { eager?: boolean }) {
  return (
    <Image
      src={`/maps/${countyMapFileName()}`}
      alt={countyMapLabel()}
      width={COUNTY_MAP_VIEWBOX.width}
      height={COUNTY_MAP_VIEWBOX.height}
      unoptimized
      loading={eager ? "eager" : "lazy"}
    />
  );
}

/** The partner pages' own row of links. */
export function PartnerSubnav({ links, current }: { links: { href: string; label: string }[]; current: string }) {
  return (
    <nav className={s.subnav} aria-label="Partner program pages">
      <div className={s.in}>
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={l.href === current ? "page" : undefined}>
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

/**
 * The gold hero. `lines` are the headline's stacked lines, read as one h1; the
 * line marked big is set larger, as the design set its figure.
 */
export function PartnerHero({
  eyebrow,
  lines,
  say,
  primary,
  secondary,
}: {
  eyebrow: string;
  lines: { text: string; big?: boolean }[];
  say: string;
  primary: Action;
  secondary?: Action;
}) {
  return (
    <>
      <section className={s.hero}>
        <div className={`${s.in} ${s.heroRow}`}>
          <div>
            <p className={s.eyebrow}>
              <i className={s.lines} aria-hidden="true" />
              {eyebrow}
            </p>
            <h1 className={s.h1}>
              {lines.map((l, i) => (
                <span key={i} className={l.big ? s.big : undefined}>
                  {l.text}
                  {i < lines.length - 1 ? " " : ""}
                </span>
              ))}
            </h1>
            <p className={s.say}>{say}</p>
            <div className={s.cta}>
              <LeanButton action={primary} tone="dark" />
              {secondary ? <LeanButton action={secondary} tone="line" /> : null}
            </div>
          </div>
          <div className={s.mapWrap}>
            <CountyMap eager />
          </div>
        </div>
        <div className={s.heroFoot} />
      </section>
      <div className={s.band} />
    </>
  );
}

export function SectionHead({ title, lead, onDark = false }: { title: string; lead?: string; onDark?: boolean }) {
  return (
    <div className={onDark ? s.onDark : undefined}>
      <h2 className={s.h2}>{title}</h2>
      {lead ? <p className={s.lead}>{lead}</p> : null}
    </div>
  );
}

/** The call a reader gets, beside what the firm does about it. */
export function CallPanel({
  photo,
  call,
  items,
  gets,
}: {
  photo: { src: string; alt: string };
  call: string;
  items: { title: string; body: string; link?: { href: string; label: string } }[];
  gets?: { title: string; body: string };
}) {
  return (
    <div className={s.panel}>
      <div className={s.scene}>
        <Image src={photo.src} alt={photo.alt} width={1200} height={800} sizes="(min-width: 760px) 50vw, 100vw" />
        <div className={s.call}>
          <small>The call you get</small>
          <p>{call}</p>
        </div>
      </div>
      <div className={s.take}>
        <ul>
          {items.map((it) => (
            <li key={it.title}>
              <h3 className={s.h3}>{it.title}</h3>
              <p>{it.body}</p>
              {it.link ? <Link href={it.link.href}>{it.link.label}</Link> : null}
            </li>
          ))}
        </ul>
        {gets ? (
          <div className={s.gets}>
            <b>{gets.title}</b>
            {gets.body}
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** The breaker panel: steps done once, then steps for every job. */
export function BreakerSteps({
  once,
  every,
}: {
  once: { title: string; body: string }[];
  every?: { title: string; body: string }[];
}) {
  /* On a wide screen each list alternates its text left and right of the panel. */
  const row = (list: { title: string; body: string }[], start: number) => (
    <ol className={s.steps} start={start}>
      {list.map((st, i) => (
        <li key={st.title} className={s.step}>
          <span className={s.brk} aria-hidden="true">
            <u>ON</u>
            <i>{start + i}</i>
          </span>
          <div className={s.txt}>
            <h3 className={s.h3}>{st.title}</h3>
            <p>{st.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
  return (
    <div className={s.box}>
      <div className={s.steel} aria-hidden="true" />
      <p className={s.once}>Do this once</p>
      {row(once, 1)}
      {every?.length ? (
        <>
          <p className={s.once}>Then, for every job</p>
          {row(every, once.length + 1)}
        </>
      ) : null}
    </div>
  );
}

/** The plain board: three cells, the last one navy. */
export function PlainBoard({ cells }: { cells: { n: string; title: string; body: string }[] }) {
  return (
    <div className={s.board}>
      {cells.map((c, i) => (
        <div key={c.title} className={i === cells.length - 1 ? s.top3 : undefined}>
          <p className={s.n}>{c.n}</p>
          <h3 className={s.h3}>{c.title}</h3>
          <p>{c.body}</p>
        </div>
      ))}
    </div>
  );
}

export function Folds({ items }: { items: { q: string; a: ReactNode }[] }) {
  return (
    <div className={s.fold}>
      {items.map((it) => (
        <details key={it.q}>
          <summary>{it.q}</summary>
          <p>{it.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CloseBand({
  title,
  body,
  primary,
  secondary,
}: {
  title: string;
  body: string;
  primary: Action;
  secondary?: Action;
}) {
  return (
    <>
      <div className={s.band} />
      <section className={s.close}>
        <div className={s.in}>
          <div>
            <h2 className={s.h2}>{title}</h2>
            <p>{body}</p>
            <div className={s.cta}>
              <LeanButton action={primary} tone="dark" />
              {secondary ? <LeanButton action={secondary} tone="line" /> : null}
            </div>
          </div>
          <div className={s.closeMap}>
            <CountyMap />
          </div>
        </div>
      </section>
    </>
  );
}

/** The phone bar: call first, on a phone only. */
export function PhoneDock({ call, other }: { call: Action; other: Action }) {
  return (
    <div className={s.dock}>
      <a href={call.href}>
        {call.href.startsWith("tel:") ? <Phone /> : null}
        {call.label}
      </a>
      <Link href={other.href}>{other.label}</Link>
    </div>
  );
}

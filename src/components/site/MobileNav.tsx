"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { partnerLink, primaryNav } from "./nav";
import { Wordmark } from "@/components/brand/Wordmark";
import { SiteSearch } from "./SiteSearch";

/**
 * The mobile navigation sheet.
 *
 * Three behaviours are load bearing and each is asserted by
 * scripts/mobile-audit.ts: it opens, it locks the body while open, and it closes
 * on navigation with the lock released. The third one is the one that breaks
 * silently. App Router navigation does not unmount this component, so a sheet
 * that only closes in its own click handler stays open when the browser back
 * button changes the route, and the body stays locked behind it on a page the
 * user can no longer scroll.
 *
 * Closing on `pathname` change rather than on click is what covers both.
 *
 * WHY THAT IS DONE DURING RENDER AND NOT IN AN EFFECT
 * ---------------------------------------------------
 * It used to be a useEffect on [pathname] that called setOpen(false), and
 * react-hooks/set-state-in-effect flagged it. The rule is right. An effect that
 * synchronously sets state runs after the browser has already committed a
 * render, so the sheet was painted open on the new route and then closed on a
 * second pass.
 *
 * The replacement is React's documented pattern for adjusting state when a value
 * changes: keep the previous value in state and compare during render. React
 * discards the in progress render and restarts with the new state before
 * anything reaches the DOM, so the sheet is never painted open on a route it
 * should have closed for. Behaviour is identical, including the back button case
 * above, which is the whole reason this is keyed on pathname rather than on a
 * click handler.
 */
export function MobileNav({
  prelaunch,
  anythingOrderable,
}: {
  prelaunch: boolean;
  /**
   * Whether any line can actually be ordered, decided on the server and passed
   * in. It is a prop rather than a call here because this is a client component
   * and the gate is read at module load on the server: asking it from the
   * browser would answer from a module that was never given the register.
   */
  anythingOrderable: boolean;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  // Close on navigation. See the note above for why this is not an effect.
  const [renderedPathname, setRenderedPathname] = useState(pathname);
  if (pathname !== renderedPathname) {
    setRenderedPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        className="-ml-1 flex min-h-[48px] items-center gap-[10px] px-1 py-[15px] text-[14.5px] font-bold tracking-[0.04em] text-slate-fg"
      >
        <span aria-hidden="true" className="flex flex-col gap-[4px]">
          <span className="block h-[2px] w-[18px] bg-current" />
          <span className="block h-[2px] w-[18px] bg-current" />
          <span className="block h-[2px] w-[18px] bg-current" />
        </span>
        MENU
      </button>

      {open ? (
        <div
          data-testid="mobile-menu"
          className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-slate-deep"
        >
          <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
            <Wordmark onDark height={52} />
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="-mr-2 inline-flex h-11 w-11 items-center justify-center text-slate-fg"
            >
              <span aria-hidden="true" className="relative block h-5 w-5">
                <span className="absolute top-1/2 left-0 h-px w-full rotate-45 bg-current" />
                <span className="absolute top-1/2 left-0 h-px w-full -rotate-45 bg-current" />
              </span>
            </button>
          </div>

          {/* The site search below lg (Robert, 2026-11-30): the header carries it from lg up. SiteSearch says why. */}
          <div className="px-5 pt-4">
            <SiteSearch where="menu" />
          </div>

          <nav aria-label="Primary" className="px-5 py-4">
            <ul>
              {primaryNav.map((item) => (
                <li key={item.href} className="border-b border-white/10">
                  <Link
                    href={item.href}
                    className="block py-4 text-[15.5px] font-semibold text-slate-fg"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              {/* The roofer partner application (Robert, 2026-11-05), after the nine: nav.ts says why it is not in the bar. */}
              <li className="border-b border-white/10">
                <Link href={partnerLink.href} className="block py-4 text-[15.5px] font-semibold text-brass-light">
                  {partnerLink.label}
                </Link>
              </li>
            </ul>
            {/* The same destination as the desktop header button. See SiteHeader. */}
            <Link
              href={prelaunch ? "/waitlist" : "/order"}
              className="block border-b border-white/10 py-4 text-[15.5px] font-bold text-brass-light"
            >
              {prelaunch ? "Join the Waitlist" : anythingOrderable ? "Order online" : "Start a job"}
            </Link>
          </nav>
        </div>
      ) : null}
    </div>
  );
}

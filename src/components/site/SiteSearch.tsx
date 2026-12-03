import Script from "next/script";
import type { CSSProperties, DetailedHTMLProps, HTMLAttributes } from "react";
import { SITE_SEARCH_API_URL, SITE_SEARCH_SCRIPT } from "@/config/site-search";
import { SearchNoThumbnails } from "./SearchNoThumbnails";

/**
 * THE SITE SEARCH BAR, Cloudflare's `search-bar-snippet`, results only.
 * Everything about the endpoint, the pinned version and why it is results
 * only is written once, in src/config/site-search.ts.
 *
 * WHY `lazyOnload`. The module is about 20 KB compressed and nothing on the
 * page needs it before the masthead has painted, so it loads during browser
 * idle time after the load event, the same way Google's tag does
 * (src/components/site/Analytics.tsx). Until it arrives the element is an
 * unknown tag, so the wrapper reserves the input's height and the header does
 * not move when it upgrades.
 *
 * THE COLOURS ARE THE SITE'S. The snippet's own defaults are a blue primary
 * and Bootstrap greys. Each variable below is set to a token from
 * globals.css, and text on white is slate ink or slate muted, both above
 * 4.5:1. Outer styles on the host element win over the component's `:host`
 * rules, which is what lets these apply. `theme="light"` because the header
 * band is white in every mode the site has.
 *
 * WHAT THE PINNED BUILD CANNOT CHANGE, recorded rather than discovered.
 * v0.0.25's search bar observes seven attributes (api-url, placeholder,
 * max-results, debounce-ms, theme, hide-branding, show-url) and no
 * `translations`, so its loading lines ("Finding the best matches..." and
 * nine others), its "Found 10 results" count and its "Powered by Cloudflare
 * AI Search" line render as Cloudflare wrote them, inside its shadow root.
 * Branding is left on: hiding another company's attribution is a ruling.
 */

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "search-bar-snippet": DetailedHTMLProps<HTMLAttributes<HTMLElement>, HTMLElement> & {
        placeholder?: string;
        theme?: "light" | "dark" | "auto";
      };
    }
  }
}

const THEME = {
  "--search-snippet-primary-color": "var(--color-slate)",
  "--search-snippet-primary-hover": "var(--color-slate-soft)",
  "--search-snippet-background": "#ffffff",
  "--search-snippet-surface": "#ffffff",
  "--search-snippet-text-color": "var(--color-slate-ink)",
  "--search-snippet-text-secondary": "var(--color-slate-muted)",
  "--search-snippet-text-description": "var(--color-slate-muted)",
  "--search-snippet-border-color": "var(--color-slate-muted)",
  "--search-snippet-hover-background": "var(--color-brass-tint)",
  "--search-snippet-focus-ring": "rgba(1, 39, 88, 0.35)",
  "--search-snippet-font-family": "var(--font-sans)",
  "--search-snippet-input-height": "44px",
  "--search-snippet-button-height": "44px",
  "--search-snippet-z-dropdown": "60",
  /*
   * THE SNIPPET'S OWN FLOOR IS WIDER THAN A SMALL PHONE. v0.0.25 sets
   * `--search-snippet-min-width: 320px` on its host, and a 320px screen less
   * the header's two 16px gutters leaves 288px, so the box ran from 16 to 336
   * and every public page scrolled sideways at 320. Found by mobile-audit on
   * board 46384605303, fourteen routes, one cause. The wrapper is already
   * full width and capped at lg, so the host needs no floor of its own.
   */
  "--search-snippet-min-width": "0px",
} as CSSProperties;

/*
 * THE RESULTS MUST PAINT OVER THE NAVIGATION BAND. The band below the header
 * is `sticky top-0 z-50`, a positioned layer, and the snippet's own
 * --search-snippet-z-dropdown only orders things inside its shadow root.
 * Unpositioned, this wrapper painted under the band and the results panel was
 * cut off at the white band's lower edge, found by reading the screenshots of
 * 2026-11-30 rather than by any check.
 *
 * The first fix lifted it only on `focus-within`, so it would not paint over
 * the phone menu sheet, which is `fixed z-50` inside that band. Robert read a
 * 1280 screenshot with the results still behind the bar (2026-11-30): a panel
 * left open once focus has moved drops back under it. Since the search left
 * the phone header, that reason is gone. The header copy exists only from lg
 * up, where there is no menu sheet, so it is lifted to z-[60] always. The
 * sheet copy sits inside the sheet's own stacking context, where z-10 puts
 * the panel over the sheet's links.
 *
 * "Error: Failed to fetch" OFF THE DOMAIN IS EXPECTED, NOT A FINDING. The
 * Cloudflare instance's authorized hosts are 254engineering.com and
 * www.254engineering.com (set by the chat, 2026-11-30). Read from its
 * response headers that day: a preflight from either answers with
 * Access-Control-Allow-Origin naming it, and one from localhost or a
 * vercel.app preview answers with no such header, so the browser refuses the
 * read and the snippet prints its own fetch error. On a local build, a
 * preview or the board's server, that line is the authorized hosts working.
 */
/*
 * TWO PLACES, ONE COMPONENT. Above lg it sits in the white header band. Below
 * lg it lives in the menu sheet, so the header on a phone is exactly main's: a
 * full width row under the mark added 86px to every page (a 62px host plus the
 * 24px row gap) and put /insights/pre-purchase-home-inspection 53px over its
 * 16000px ceiling at 390 on board 46384605303. Robert, 2026-11-30, answer 2 to
 * 7275847616. The header copy is display:none below lg, so nothing of it is
 * measured or tapped on a phone, and the sheet copy exists only while the
 * sheet is open.
 */
export function SiteSearch({ where }: { where: "header" | "menu" }) {
  const place = where === "header" ? "hidden lg:block lg:max-w-[420px] lg:flex-1 z-[60]" : "block z-10";
  return (
    <div className={`relative min-h-[44px] w-full ${place}`}>
      <Script src={SITE_SEARCH_SCRIPT} type="module" strategy="lazyOnload" />
      <search-bar-snippet
        api-url={SITE_SEARCH_API_URL}
        placeholder="Search 254engineering.com"
        max-results="10"
        show-url="true"
        theme="light"
        style={THEME}
        className="block w-full"
      />
      <SearchNoThumbnails />
    </div>
  );
}

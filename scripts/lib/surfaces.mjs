/**
 * THE SURFACES THIS PLATFORM HAS. ONE LIST, DERIVED FROM BY EVERY AUDIT THAT
 * OPENS A BROWSER.
 *
 * WHY THIS EXISTS
 * ---------------
 * Operator ruling, 2026-09-07, after a sweep found the same defect twice in one
 * afternoon and then a third time in a different form.
 *
 * The first form was a measurement that moved: point 1 of the native standard
 * took the scrolling off the document and gave it to an element, and two audits
 * went on measuring the document. Their portal rows were green on a comparison
 * that could not fail.
 *
 * The second form is this one, and it is worse because it is silent in a way no
 * injection into an existing page can find. Every audit carried its OWN
 * hand written list of what to measure. There was no list of what exists. So a
 * surface entered the harness only where somebody remembered, and the partner
 * portal, which shipped in Phase 9 Section 4, reached exactly two audits out of
 * eight. Five signed in pages, two credential forms and four APIs were measured
 * for nothing: not contrast, not tap targets, not overflow, not form behaviour,
 * not the perimeter. The customer account surface, which shipped a phase
 * earlier, was in fewer still.
 *
 * Nobody decided that. It is what happens when the denominator is a memory.
 *
 * WHAT THIS FILE IS, AND WHAT IT IS NOT
 * -------------------------------------
 * It is the declaration: every surface, its prefix, whether opening it needs a
 * session, and which probe makes one. It is not a list of routes. Routes are
 * DERIVED by walking the directories each surface names, because a route list
 * in here would be the same memory problem one level down.
 *
 * `scripts/surface-audit.mjs` is the enforcement. It walks src/app for anything
 * that renders a page or answers a request, asserts every one of them belongs to
 * a declared surface, and asserts that the audits which must derive from this
 * file actually import it. Adding a surface without declaring it fails there,
 * which is the whole point of writing this down.
 *
 * THE CANARY
 * ----------
 * Every consumer calls a function from this file rather than reading the array,
 * and each of those functions refuses to return an empty list. An inventory that
 * quietly matched nothing would turn every audit deriving from it into an audit
 * measuring nothing, which is precisely the failure this file was written to
 * end, arriving through the fix for it.
 */

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

/**
 * How a surface is opened.
 *
 *   none      anybody can reach it
 *   staff     eng_ops cookie, from createProbe(role)
 *   partner   eng_partner cookie, from createPartnerProbe
 *   customer  eng_customer cookie, from createCustomerProbe
 *
 * Three principals, three cookies, three credential stores, and the separation
 * is asserted by accounts-audit. A surface naming the wrong one would be a
 * probe that cannot open it, which fails loudly rather than passing quietly.
 */
export const SESSIONS = ["none", "staff", "partner", "customer"];

export const SURFACES = [
  {
    key: "site",
    label: "the public website",
    prefix: "/",
    /*
     * The only surface whose routes come from the sitemap rather than from a
     * directory walk: it is the one surface that is meant to be indexed, the
     * sitemap is the list search engines act on, and an audit walking the
     * directory instead would measure pages the sitemap deliberately omits.
     */
    routesFrom: "sitemap",
    dirs: ["src/app/(site)"],
    sourceDirs: ["src/app/(site)"],
    session: "none",
    probe: null,
    shell: false,
    indexed: true,
  },
  {
    key: "order",
    label: "the order flow",
    prefix: "/order",
    routesFrom: "declared",
    /*
     * Both routes are dynamic and neither is in the sitemap, so there is nothing
     * to walk and nothing to fetch: a slug and a reference have to come from
     * somewhere that knows what a real one looks like. order-audit owns the
     * behaviour; what the browser audits need is a page to measure, so the
     * catalog's first slug and a reference shape are declared here and the
     * reference page is expected to render its own "not found" state, which is
     * itself a screen a person sees.
     */
    /*
     * /order/referred/demo-title is a partner's order page (run item 16): the
     * code is the development seed's active demo partner, so the audits measure
     * the real page rather than a 404.
     */
    routes: ["/order/start/roof-inspections", "/order/254-B2026-000000", "/order/referred/demo-title"],
    dirs: ["src/app/(order)/order"],
    sourceDirs: ["src/app/(order)", "src/components/order"],
    session: "none",
    probe: null,
    shell: false,
    indexed: false,
  },
  {
    key: "ads",
    label: "the Google Ads landing page",
    prefix: "/start",
    /*
     * Robert's add-on of 2026-11-15: /start is noindex and kept out of the
     * sitemap, so the site surface (which reads the sitemap) never reaches it.
     * Declared here so every browser audit measures it anyway, plain and as an
     * ad opens it with a letter chosen.
     */
    routesFrom: "declared",
    routes: ["/start", "/start?letter=foundation"],
    dirs: ["src/app/(ads)/start"],
    sourceDirs: ["src/app/(ads)", "src/components/start"],
    session: "none",
    probe: null,
    shell: false,
    indexed: false,
  },
  {
    key: "portal",
    label: "the staff portal",
    prefix: "/portal",
    routesFrom: "walk",
    dirs: ["src/app/portal/(app)"],
    publicDirs: ["src/app/portal/(public)"],
    /*
     * The whole prefix, not the route groups: layout.tsx sits above both of
     * them and is the file the app shell lives in.
     */
    sourceDirs: ["src/app/portal", "src/components/portal"],
    apiDirs: ["src/app/api/portal"],
    componentDirs: ["src/components/portal"],
    session: "staff",
    probe: "createProbe",
    /** The scrolling lives in [data-portal-scroll], not on the document. */
    shell: true,
    indexed: false,
    /*
     * Routes an audit cannot open with the default probe, and why. A route in
     * here is still measured; it is measured with the role named.
     */
    roleFor: {
      "/portal/review": "engineer",
      "/portal/protocols": "engineer",
      /* Files he withheld certification on. Gated on holdsLicence like the
       * review queue, so an administrator probe is refused and the browser
       * audits would report the page as broken rather than the probe. */
      "/portal/waiting": "engineer",
      /* The engineer's own seal and signature, 2026-10-07. Gated on
       * holdsLicence and nested under /portal/profile, which an administrator
       * opens, so inheritance from the parent would have probed it as admin
       * and reported the refusal as a broken page. */
      "/portal/profile/seal": "engineer",
      "/portal/jobs": "field_tech",
      "/portal/certification": "field_tech",
    },
    defaultRole: "admin",
  },
  {
    key: "partner",
    label: "the partner portal",
    prefix: "/partner",
    routesFrom: "walk",
    dirs: ["src/app/partner/(app)"],
    publicDirs: ["src/app/partner/(public)"],
    sourceDirs: ["src/app/partner", "src/components/partner"],
    apiDirs: ["src/app/api/partner"],
    componentDirs: ["src/components/partner"],
    session: "partner",
    probe: "createPartnerProbe",
    /** Same shell, and deliberately the same data attribute. */
    shell: true,
    indexed: false,
  },
  {
    key: "account",
    label: "the customer account surface",
    prefix: "/account",
    routesFrom: "walk",
    dirs: ["src/app/account"],
    sourceDirs: ["src/app/account"],
    /*
     * No route group here: login and set-password sit beside the signed in
     * pages in one directory, so the public half is named rather than derived.
     *
     * /account/sign-up joined on 2026-11-23 (Robert's answer 4 of 7099393468).
     * It is a page for somebody with no account, and it redirects a signed-in
     * customer to /account (src/app/account/sign-up/page.tsx). Declared as
     * signed in, every browser audit opened it with the customer probe's
     * session and was sent to /account: perf-audit reported it NOT MEASURED on
     * 3 of 3 runs in run 7082713762 and again in run 7121307050. security-audit
     * has always listed it as a front door.
     *
     * /account/forgot-password joined on 2026-11-28 (Robert's answer 6 of
     * 2026-11-24, given on issue #1 as 7242473646). It is the same gap: a page
     * for somebody who cannot sign in, declared as signed in, so every browser
     * audit measured it under the customer probe's session. Unlike sign-up it
     * does not redirect a signed-in customer (walk 2, 2026-11-15), so nothing
     * went NOT MEASURED; the session it was measured under was simply not the
     * one its readers arrive with. security-audit already lists it as a front
     * door.
     */
    publicRoutes: ["/account/login", "/account/set-password", "/account/sign-up", "/account/forgot-password"],
    apiDirs: ["src/app/api/account"],
    componentDirs: ["src/components/order"],
    session: "customer",
    probe: "createCustomerProbe",
    shell: false,
    indexed: false,
  },
];

/**
 * Directories under src/app that are not a surface, and why each one is not.
 *
 * Every entry is a claim that nothing here renders a page a person navigates to.
 * surface-audit checks that claim by looking for page.tsx underneath, so an
 * exemption cannot be used to hide a screen.
 */
export const NOT_A_SURFACE = {
  api: "route handlers, covered by each surface's apiDirs and by security-audit",
  "(site)": "the public website's own group, declared as the site surface",
  "(order)": "the order flow's own group since 2026-10-08, declared as the order surface",
  "(ads)": "the Google Ads landing page's own group since 2026-11-15, declared as the ads surface",
  onboarding: "a token addressed link, measured by onboarding-audit end to end",
  apply: "the careers application flow, measured by the careers module in forms-audit",
};

const nonEmpty = (list, what) => {
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error(
      `surfaces: ${what} is empty. Every audit deriving from this file would ` +
        `then measure nothing and report green, which is the failure this ` +
        `inventory exists to prevent.`,
    );
  }
  return list;
};

/** Every declared surface. Throws rather than returning nothing. */
export function surfaces() {
  return nonEmpty(SURFACES, "the surface inventory");
}

/** The surfaces matching a predicate, refusing to return an empty set. */
export function surfacesWhere(predicate, what = "a filtered surface list") {
  return nonEmpty(SURFACES.filter(predicate), what);
}

/**
 * Every file a set of surfaces renders, for the audits that read source rather
 * than open a browser.
 *
 * Separate from routesOf on purpose: a route tree is shaped by Next's route
 * groups and a file tree is not, and asking one question with the other's
 * answer is how token-audit briefly stopped checking the portal's own layout.
 */
export function sourceDirsOf(list = SURFACES) {
  return nonEmpty(
    [...new Set(list.flatMap((s) => s.sourceDirs ?? []))],
    "the source directories of the given surfaces",
  );
}

/** Surfaces whose pages a person navigates and an audit can open. */
export function measurableSurfaces() {
  return surfacesWhere((s) => s.routesFrom !== "sitemap", "the measurable surfaces");
}

/**
 * THE AD LANDING ROUTES, FOR THE COPY AUDITS THAT WALK THE SITEMAP. /start is
 * noindex and out of the sitemap by Robert's ruling (Q6, 2026-11-15), so an
 * audit whose subject is the sitemap never read it: voice, placeholder and cta
 * passed on 2026-11-15 without fetching it once. They append these, derived
 * from the declaration rather than typed into each, and refuse an empty list.
 */
export function adLandingRoutes() {
  const ads = SURFACES.find((s) => s.key === "ads");
  return nonEmpty(ads ? routesOf(ads) : [], "the ad landing routes");
}

/** Surfaces that need a session, which is what the perimeter is about. */
export function guardedSurfaces() {
  return surfacesWhere((s) => s.session !== "none", "the guarded surfaces");
}

/** Surfaces built as an app shell, where the scrolling is not the document's. */
export function shellSurfaces() {
  return surfacesWhere((s) => s.shell, "the app shell surfaces");
}

/**
 * The routes a surface actually has, by walking what is on disk.
 *
 * Dynamic segments are skipped, exactly as security-audit's own discovery does,
 * because probing one means inventing an id. A surface with dynamic routes worth
 * measuring declares them in `routes`, where the invented value is visible and
 * arguable rather than buried in a walker.
 */
export function routesOf(surface, { root = process.cwd(), include = "all" } = {}) {
  if (surface.routesFrom === "sitemap") return [];
  if (surface.routesFrom === "declared") return [...(surface.routes ?? [])];

  const found = [];

  const walk = (dir, prefix) => {
    if (!existsSync(dir)) return;
    if (existsSync(join(dir, "page.tsx"))) found.push(prefix || "/");
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith("[")) continue;
      if (entry.name === "api") continue;
      const segment = entry.name.startsWith("(") ? "" : `/${entry.name}`;
      walk(join(dir, entry.name), `${prefix}${segment}`);
    }
  };

  if (include === "all" || include === "signed-in") {
    for (const dir of surface.dirs ?? []) walk(join(root, dir), surface.prefix);
  }
  if (include === "all" || include === "public") {
    for (const dir of surface.publicDirs ?? []) walk(join(root, dir), surface.prefix);
    for (const route of surface.publicRoutes ?? []) found.push(route);
  }

  /*
   * A signed in list must not contain the public pages, or an audit measuring
   * "the screens behind the door" would be measuring the sign in screen too and
   * counting it as coverage. The account surface has no route group, so this is
   * where that separation is made.
   */
  const publicRoutes = new Set(surface.publicRoutes ?? []);
  const filtered =
    include === "signed-in" ? found.filter((r) => !publicRoutes.has(r)) : found;

  return [...new Set(filtered)].sort();
}

/** The API paths a surface answers on, walked the same way. */
export function apisOf(surface, { root = process.cwd() } = {}) {
  const found = [];
  const walk = (dir, prefix) => {
    if (!existsSync(dir)) return;
    if (existsSync(join(dir, "route.ts"))) found.push(prefix);
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith("[")) continue;
      const segment = entry.name.startsWith("(") ? "" : `/${entry.name}`;
      walk(join(dir, entry.name), `${prefix}${segment}`);
    }
  };
  for (const dir of surface.apiDirs ?? []) {
    const prefix = `/${dir.replace(/^src\/app\//, "")}`;
    walk(join(root, dir), prefix);
  }
  return [...new Set(found)].sort();
}

/**
 * Every page an audit could open, as one flat list with the session each needs.
 *
 * This is what contrast, mobile and overflow derive from. The shape carries the
 * probe rather than the cookie, because the probe is the thing an audit has to
 * create and a list that hid that would be a list an audit could not use.
 */
/**
 * WHICH PRINCIPAL OPENS THIS ROUTE, INHERITING DOWN THE PATH.
 *
 * `roleFor` was an EXACT match, and the board found what that costs the first
 * time a nested page was added under a screen only one role can open.
 * `/portal/protocols` is declared engineer; `/portal/protocols/rc-001` was not
 * declared at all, so it fell through to the admin default, and an admin does
 * not hold the engineer LICENCE the page requires.
 *
 * The audits then reported it as a defect in the PAGE. mobile-overflow printed
 * `/portal/protocols/rc-001 @360 (not 200)` twice and the height table recorded
 * HTTP 404, while roles-audit, four hundred lines earlier in the same run,
 * printed `an engineer can open /portal/protocols/rc-001 (HTTP 200)`. Both were
 * right. The page was fine and the probe was wrong, and nothing said so.
 *
 * A child route is opened by whoever opens its parent, which is what the app's
 * own guards do: the rc-001 page carries the same holdsLicence check its index
 * does. So the lookup walks up the path rather than demanding an entry per
 * page, and a nested screen added tomorrow is measured by the right principal
 * without anybody remembering this file exists.
 *
 * MATCHED ON A SEGMENT BOUNDARY, never as a bare prefix. `/portal/review` must
 * not capture a future `/portal/reviewers`, which is the matcher-attaches-to-
 * its-neighbour defect this repository has recorded four times.
 */
export function roleForRoute(surface, path) {
  const declared = surface.roleFor ?? {};
  if (declared[path]) return declared[path];
  for (const [prefix, role] of Object.entries(declared)) {
    if (path.startsWith(`${prefix}/`)) return role;
  }
  return surface.defaultRole ?? null;
}

export function allPages({ root = process.cwd() } = {}) {
  const out = [];
  for (const surface of measurableSurfaces()) {
    for (const path of routesOf(surface, { root, include: "signed-in" })) {
      out.push({
        surface: surface.key,
        path,
        session: surface.session,
        probe: surface.probe,
        role: roleForRoute(surface, path),
        shell: Boolean(surface.shell),
        name: `${surface.key}: ${path.replace(`${surface.prefix}`, "").replace(/^\//, "") || "home"}`,
      });
    }
    for (const path of routesOf(surface, { root, include: "public" })) {
      if (out.some((p) => p.path === path)) continue;
      out.push({
        surface: surface.key,
        path,
        session: "none",
        probe: null,
        role: null,
        shell: false,
        name: `${surface.key}: ${path.replace(`${surface.prefix}`, "").replace(/^\//, "") || "home"}`,
      });
    }
  }
  return nonEmpty(out, "the page list every browser audit derives from");
}

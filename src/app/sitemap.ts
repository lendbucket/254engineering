import type { MetadataRoute } from "next";
import { business } from "@/config/business";
import { services } from "@/content/services";
import { regions } from "@/content/regions";
import { location } from "@/content/location";
import { sanAntonio } from "@/content/location-san-antonio";
import { windstormPages } from "@/content/windstorm-program";
import { proximityPages } from "@/content/structural-engineer";
import { openPositions } from "@data/positions";
import { insights } from "@/content/insights";
import { PARTNER_AUDIENCES, PARTNER_HUB } from "@/content/partner-program";
import { INSIGHT_SECTIONS, postsInSection } from "@/content/insight-sections";

/**
 * The sitemap.
 *
 * Built from the same content modules the pages are, so a service or a region
 * added to the data is in the sitemap without anybody remembering this file. The
 * alternative, a hand kept list, is the thing that silently stops matching the
 * site about three months in.
 *
 * WHAT IS DELIBERATELY ABSENT
 * ---------------------------
 * /waitlist. It carries noindex in its metadata and a disallow in robots.txt, so
 * including it here would be the sitemap contradicting the other two signals, and
 * Search Console reports that contradiction as an error rather than resolving it.
 *
 * `lastModified` IS OMITTED ENTIRELY, and that is the correction rather than the
 * shortcut. It used to carry `new Date()`, which is the build timestamp, stamped
 * identically onto all twenty six URLs. That is not a modification date, it is
 * the deploy clock wearing one, and it tells a crawler that every page on the
 * site changed at the same instant every time anything ships. The field then
 * stops being believed, which costs more than never having sent it.
 *
 * The editorial corpus has now landed, and it is the exception. Every post in
 * src/content/insights.ts carries a hand set `dateModified`, so those URLs, and
 * only those URLs, emit the field. The service and region pages are still
 * generated from data files with no timestamps and still send nothing, which is
 * the correct answer for them rather than a gap waiting to be filled.
 *
 * scripts/seo-audit.mjs and scripts/placeholder-audit.mjs both crawl this list,
 * which gives it a second job: a page missing from here is a page no audit
 * checks. That is the more expensive failure of the two.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const entry = (
    path: string,
    priority: number,
    changeFrequency: "monthly" | "yearly",
    lastModified?: string,
  ) => ({
    url: `${business.url}${path === "/" ? "" : path}`,
    changeFrequency,
    priority,
    // Omitted entirely rather than sent as undefined, so the field is absent
    // from the XML for every page that has no true date. See the note above.
    ...(lastModified ? { lastModified: new Date(`${lastModified}T00:00:00Z`) } : {}),
  });

  return [
    entry("/", 1, "monthly"),
    entry("/about", 0.9, "monthly"),
    entry("/process", 0.9, "monthly"),
    /*
     * The chooser, 2026-10-03. It is the destination of the header button on
     * every page and of "Start a job", so it is a top level entry point rather
     * than a step inside a flow, and it belongs here beside /process.
     *
     * IT WAS BUILT WITHOUT THIS LINE AND THE OMISSION HID A DEFECT. seo-audit
     * derives its subject from the sitemap, so a route absent from here has no
     * title rule and no description rule applied to it at all. Its title was 49
     * characters against a floor of 50 and its description 138 against a floor
     * of 140, both measured, and the board passed seo-audit anyway because the
     * page was invisible to it. A route nobody lists is a route nobody checks.
     */
    entry("/order", 0.9, "monthly"),
    entry("/services", 0.9, "monthly"),
    ...services.map((s) => entry(`/services/${s.slug}`, 0.8, "monthly")),
    entry("/coverage", 0.9, "monthly"),
    ...regions.map((r) => entry(`/coverage/${r.slug}`, 0.8, "monthly")),
    // The location pages: one per open office with a real address, today San
    // Antonio, plus Corpus Christi as a highlighted market until its address is
    // set. Operator ruling, 2026-10-29, in CLAUDE.md section 2. It replaced
    // "one of these exists and only one ever will". The reasoning is at the top
    // of src/content/location.ts.
    entry(`/${sanAntonio.slug}`, 0.8, "monthly"),
    entry(`/${location.slug}`, 0.8, "monthly"),
    entry("/windstorm", 0.9, "monthly"),
    ...windstormPages.map((w) => entry(`/windstorm/${w.slug}`, 0.8, "monthly")),
    entry("/structural-engineer", 0.9, "monthly"),
    ...proximityPages.map((p) => entry(`/structural-engineer/${p.slug}`, 0.8, "monthly")),
    entry("/structural-engineer/cost", 0.8, "monthly"),
    entry("/what-is-a-structural-engineer", 0.8, "monthly"),
    entry("/government", 0.9, "monthly"),
    /* The roofer partner program and its application (Robert, 2026-11-05). The confirmation is noindex and absent. */
    entry("/roofing-partners", 0.8, "monthly"),
    entry("/roofing-partners/apply", 0.6, "monthly"),
    /* The partner program's hub and its other readers' pages (Robert's add-on of 2026-12-28). */
    entry(PARTNER_HUB.path, 0.8, "monthly"),
    ...PARTNER_AUDIENCES.filter((a) => a.slug !== "roofers").map((a) => entry(a.path, 0.7, "monthly")),
    entry("/partners/apply", 0.6, "monthly"),
    entry("/careers", 0.8, "monthly"),
    ...openPositions().map((p) => entry(`/careers/${p.slug}`, 0.7, "monthly")),
    entry("/insights", 0.8, "monthly"),
    /* The section pages the hub links to (Robert's answer 3 of 2026-11-13). Like the hub, no per-page date. */
    ...INSIGHT_SECTIONS.filter((s) => postsInSection(s.key).length > 0).map((s) => entry(`/insights/section/${s.slug}`, 0.7, "monthly")),
    entry("/guides", 0.7, "monthly"),
    ...insights.map((i) => entry(`/insights/${i.slug}`, 0.7, "monthly", i.dateModified)),
    /* The design brief is not listed. It is a quote form, noindex, follow
     * since 2026-10-25 (Robert, from the Ahrefs crawl), and a sitemap lists
     * only pages meant for the index. The audits that crawl the sitemap read
     * it by name. */
    entry("/contact", 0.7, "yearly"),
    /* The press kit (Robert, 2026-10-26, 15:57 Central, piece 1). */
    entry("/press", 0.5, "yearly"),
    /*
     * The partner badge (/partners/badge) is NOT listed: Robert, 2026-11-02,
     * answer to 6572085510, "remove it from the sitemap and mark it noindex".
     * It is a tool for partners, linked from /press, and the sitemap-driven
     * audits read it by name instead.
     */
    entry("/privacy", 0.3, "yearly"),
    entry("/terms", 0.3, "yearly"),
  ];
}

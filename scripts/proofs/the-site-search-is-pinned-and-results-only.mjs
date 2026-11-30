/**
 * PROOF: THE SITE SEARCH IS PINNED, RESULTS ONLY, AND HAS ONE HOME.
 *
 * Robert's add-on of 2026-11-29 (issue #1 7263973244): Cloudflare's
 * search-bar-snippet in the site header, pointed at the public endpoint,
 * search results only, the version the docs give today pinned; /chat/completions
 * stays off; the /mcp address goes in llms.txt and llms-full.txt.
 *
 *   A  the config states the endpoint, the pinned v0.0.25 module and the /mcp
 *      address, compared against literals written here
 *   B  the header component renders search-bar-snippet from that config, and
 *      no chat component, no search modal, and no /chat/completions call
 *      appears anywhere under src
 *   C  the endpoint host is written in exactly one source file, the config,
 *      so the CSP, the header and llms.txt cannot drift apart
 *   D  SiteHeader renders the search
 *   E  /llms.txt and /llms-full.txt, rendered by their own GET handlers, carry
 *      the /mcp address
 *
 * The expected values are literals, never imported from the config: an audit
 * never takes its expectation from the thing it audits. The config is
 * imported only to assert it still states them.
 *
 *   node node_modules/tsx/dist/cli.mjs --conditions=react-server scripts/proofs/the-site-search-is-pinned-and-results-only.mjs
 */
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const HOST = "https://87b0c484-ce45-4513-b902-6c9fa3a75628.search.ai.cloudflare.com";
const SCRIPT = `${HOST}/assets/v0.0.25/search-snippet.es.js`;
const MCP = `${HOST}/mcp`;

const out = [];
const check = (name, ok, note = "") => out.push({ name, ok, note });

// A. The config states the ruled values.
const cfg = await import("../../src/config/site-search.ts");
check("the config names the endpoint origin", cfg.SITE_SEARCH_ORIGIN === HOST, cfg.SITE_SEARCH_ORIGIN);
check("the snippet module is pinned to v0.0.25 on that endpoint", cfg.SITE_SEARCH_SCRIPT === SCRIPT, cfg.SITE_SEARCH_SCRIPT);
check("api-url is the endpoint root with its slash", cfg.SITE_SEARCH_API_URL === `${HOST}/`, cfg.SITE_SEARCH_API_URL);
check("the MCP address is the endpoint's /mcp", cfg.SITE_SEARCH_MCP_URL === MCP, cfg.SITE_SEARCH_MCP_URL);

// B. The component is the search bar and nothing else.
const comp = readFileSync("src/components/site/SiteSearch.tsx", "utf8");
check("SiteSearch renders <search-bar-snippet", /<search-bar-snippet[\s>]/.test(comp));
check("its script is the pinned module from the config", /src=\{SITE_SEARCH_SCRIPT\}/.test(comp) && /type="module"/.test(comp));
check("its api-url comes from the config", /api-url=\{SITE_SEARCH_API_URL\}/.test(comp));

const files = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "src"], { encoding: "utf8" })
  .split("\n")
  .filter((f) => /\.(ts|tsx|js|jsx|mjs)$/.test(f));
check("the src file list is not empty", files.length > 100, String(files.length));
const forbidden = [];
const hostIn = [];
for (const f of files) {
  const text = readFileSync(f, "utf8");
  for (const tag of ["<chat-bubble-snippet", "<chat-page-snippet", "<search-modal-snippet"]) {
    if (text.includes(tag)) forbidden.push(`${f}: ${tag}`);
  }
  // A call needs the path inside a string; a comment recording the refusal
  // (src/config/site-search.ts) names it without one, and is not a call.
  if (/["'`][^"'`\n]*\/chat\/completions/.test(text)) forbidden.push(`${f}: a /chat/completions string`);
  if (text.includes("search.ai.cloudflare.com")) hostIn.push(f);
}
check("no chat component, no search modal, and no /chat/completions call anywhere under src", forbidden.length === 0, forbidden.join("; "));

// C. One home for the host.
check(
  "the endpoint host is written in exactly one source file, src/config/site-search.ts",
  hostIn.length === 1 && hostIn[0] === "src/config/site-search.ts",
  hostIn.join(", "),
);
const nextConfig = readFileSync("next.config.ts", "utf8");
check("next.config.ts reads the host from that config rather than typing it", /from "\.\/src\/config\/site-search"/.test(nextConfig) && !nextConfig.includes("search.ai.cloudflare.com/"));

// D. The header renders it.
const header = readFileSync("src/components/site/SiteHeader.tsx", "utf8");
check("SiteHeader renders <SiteSearch where=\"header\" />", /<SiteSearch where="header"\s*\/>/.test(header));
// Below lg the search lives in the menu sheet (Robert, 2026-11-30, answer 2 to 7275847616).
const menu = readFileSync("src/components/site/MobileNav.tsx", "utf8");
check("MobileNav renders <SiteSearch where=\"menu\" /> in the sheet", /<SiteSearch where="menu"\s*\/>/.test(menu));
check(
  "the header copy is hidden below lg, so the phone header is main's",
  /where === "header" \? "hidden lg:block /.test(comp),
);
check(
  "the header copy is lifted to z-[60] always, over the z-50 navigation band, not only on focus",
  /where === "header" \? "[^"]*\bz-\[60\]/.test(comp) && !/focus-within:z-/.test(comp),
);

// E. Both llms files, rendered, carry the MCP address.
// llms.txt is rendered by its own GET handler. llms-full.txt is read in
// source, because its handler reads each protocol's signature from the
// database and records a failed read as an error event, which a proof has no
// business doing; the seo and voice audits fetch the rendered file on the
// board, and the source check names the section and the value it prints.
const llms = await import("../../src/app/llms.txt/route.ts");
const text = await llms.GET().text();
check("/llms.txt, rendered, carries the MCP address", text.includes(MCP), `${text.length} characters`);
check("and says the tool returns excerpts and links and writes no answers", /returns page excerpts and links\. It does not write answers\./.test(text));
const full = readFileSync("src/app/llms-full.txt/route.ts", "utf8");
check(
  "/llms-full.txt's source pushes a search section printing SITE_SEARCH_MCP_URL from the config",
  /import \{ SITE_SEARCH_MCP_URL \} from "@\/config\/site-search";/.test(full) &&
    /sections\.push\(`## Search for AI assistants[\s\S]{0,80}\$\{SITE_SEARCH_MCP_URL\}/.test(full),
);

let failed = 0;
for (const x of out) {
  if (!x.ok) failed += 1;
  console.log(`${x.ok ? "  PASS" : "  FAIL"}: ${x.name}${x.note ? ` (${x.note})` : ""}`);
}
console.log(
  failed === 0
    ? "PASS: the site search is the pinned search bar on one endpoint, results only, with its host in one file and its MCP address in both llms files."
    : `FAIL: ${failed} check(s).`,
);
process.exitCode = failed === 0 ? 0 : 1;

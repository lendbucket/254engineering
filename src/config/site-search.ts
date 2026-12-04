/**
 * THE SITE SEARCH, ONE HOME FOR ITS OUTSIDE HOST. Robert's add-on of
 * 2026-11-29 (issue #1 7263973244, answers 1 to 3), and the instance he built
 * in the Cloudflare dashboard that evening (record 7265858986).
 *
 *   namespace          254engineering
 *   instance           fragrant-tooth-5b3c
 *   public endpoint    87b0c484-ce45-4513-b902-6c9fa3a75628
 *
 * Verified from this machine at 02:31 UTC 2026-11-30 (issue #1 7267100042):
 * /chat/completions refuses with 401, code 60009, "chat completions endpoint
 * disabled"; three test searches returned 30 chunks, every one a
 * 254engineering.com page; /mcp lists one tool, `search`, carrying the voice
 * checked description.
 *
 * RESULTS ONLY. The header carries `search-bar-snippet`, which calls /search
 * and nothing else. No chat component is loaded, and the endpoint refuses chat
 * completions as well, so no sentence about the firm written by a model
 * appears on this site unaudited (answer 2).
 *
 * THE SNIPPET IS PINNED. The version is the one Cloudflare's UI snippets page
 * gave on 2026-11-29, v0.0.25, served by the endpoint itself under /assets.
 * The file at that path was read the same day: 115,812 bytes, sha256
 * 796c5d2c15e01ff42641c430b930fb58e11cf04535cec43cb393dbff705a1d6f, served
 * with a one year immutable cache. Moving the version is an edit to this file
 * and to the literal in scripts/proofs/the-site-search-is-pinned-and-results-only.mjs.
 *
 * THE ONE OUTSIDE HOST. next.config.ts reads `SITE_SEARCH_ORIGIN` from here
 * into script-src (the snippet) and connect-src (its /search call). Result
 * images are the pages' own og images on 254engineering.com, which 'self'
 * already allows, so img-src gains nothing.
 *
 * AUTHORIZED HOSTS ARE A BROWSER CONTROL. The endpoint answers CORS for
 * 254engineering.com and www.254engineering.com only, so the bar returns no
 * results on localhost or on a Vercel preview. That is expected, and adding
 * localhost to the endpoint is Robert's call, not this repository's.
 */
export const SITE_SEARCH_ENDPOINT_ID = "87b0c484-ce45-4513-b902-6c9fa3a75628";

export const SITE_SEARCH_ORIGIN = `https://${SITE_SEARCH_ENDPOINT_ID}.search.ai.cloudflare.com`;

export const SITE_SEARCH_SNIPPET_VERSION = "v0.0.25";

/** The web component's module, pinned to one version. */
export const SITE_SEARCH_SCRIPT = `${SITE_SEARCH_ORIGIN}/assets/${SITE_SEARCH_SNIPPET_VERSION}/search-snippet.es.js`;

/** What the component's api-url attribute takes: the endpoint root, with its slash. */
export const SITE_SEARCH_API_URL = `${SITE_SEARCH_ORIGIN}/`;

/** The MCP address published in llms.txt and llms-full.txt for AI assistants. */
export const SITE_SEARCH_MCP_URL = `${SITE_SEARCH_ORIGIN}/mcp`;

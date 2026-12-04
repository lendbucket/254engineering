/**
 * THE SESSION A PUBLIC PAGE'S OWN GUARD ASKS FOR, READ FROM ITS SOURCE.
 *
 * Robert's answer 4 of 2026-11-30 (issue #1, 7279814076, to question 4 of
 * 7275847616): close the class rather than the instance.
 *
 * The instance was /portal/mfa. It sits in the staff surface's public half, so
 * the inventory hands it session "none", and its guard sends anybody without a
 * session waiting on a second factor to /portal/login. The perf gate measured
 * it as somebody it refuses and reported it NOT MEASURED on every run, and the
 * fix named the route. /portal/mfa/enrol has the same guard and stayed NOT
 * MEASURED, because a named list only covers the names somebody typed.
 *
 * So the session is derived from the thing that actually decides, the guard in
 * the page, the way surface-audit derives roleFor from holdsLicence rather than
 * from a list:
 *
 *   - a page that redirects to its surface's sign in screen when it has no
 *     session NEEDS one. It does not belong to the signed out reader;
 *   - if that page also reads a session waiting on its second factor
 *     (readPendingSession), it is measured under exactly that, "pending". A
 *     full session reaches the portal shell anyway; the half session is the
 *     one only the public half serves, and it is who these pages exist for;
 *   - a page that needs a session and does not read a pending one is measured
 *     under the surface's own full session, "full";
 *   - anything else is a signed out page, "none", which is what the inventory
 *     already says.
 *
 * WHAT THIS DOES NOT SEE, SAID SO NOBODY ASSUMES IT. It reads pages under a
 * surface's publicDirs. A public route declared by name (the account surface's
 * publicRoutes) has no route group to walk, and none of those four pages
 * requires a session today. The match is on the literal call shapes
 * `redirect("<prefix>/login")` and `readPendingSession(`, so a guard written
 * some other way reads as "none", and the proof
 * a-public-page-is-measured-under-the-session-its-guard-asks-for asserts the
 * two pages that must come out "pending" so that silence turns red.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/** Every page under a surface's public route groups, as { path, file }. */
export function publicPageFiles(surface, { root = process.cwd() } = {}) {
  const found = [];
  const walk = (dir, prefix) => {
    if (!existsSync(dir)) return;
    const file = join(dir, "page.tsx");
    if (existsSync(file)) found.push({ path: prefix || "/", file });
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      if (entry.name.startsWith("[")) continue;
      if (entry.name === "api") continue;
      const segment = entry.name.startsWith("(") ? "" : `/${entry.name}`;
      walk(join(dir, entry.name), `${prefix}${segment}`);
    }
  };
  for (const dir of surface.publicDirs ?? []) walk(join(root, dir), surface.prefix);
  return found;
}

/** "pending", "full" or "none", from the page source and its surface's prefix. */
export function guardSessionOf(source, prefix) {
  const signIn = `redirect("${prefix}/login")`;
  if (!source.includes(signIn)) return "none";
  return source.includes("readPendingSession(") ? "pending" : "full";
}

/**
 * Every public page whose guard asks for a session, by path:
 * Map<path, { kind: "pending" | "full", surface }>. Signed out pages are left
 * out, so an empty map means "every public page is signed out".
 */
export function guardedPublicPages(surfaces, { root = process.cwd() } = {}) {
  const out = new Map();
  for (const surface of surfaces) {
    for (const { path, file } of publicPageFiles(surface, { root })) {
      const kind = guardSessionOf(readFileSync(file, "utf8"), surface.prefix);
      if (kind !== "none") out.set(path, { kind, surface: surface.key });
    }
  }
  return out;
}

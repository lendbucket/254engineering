/**
 * The inline link token body copy may carry, [anchor text](/internal/path),
 * and its plain-words form. Kept apart from src/components/ui/prose.tsx, which
 * renders the token as a next/link, so that a text surface such as
 * llms-full.txt can strip it without importing React: the proof that reads
 * that route runs in plain Node, where next/link does not load.
 */
export const PROSE_LINK = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;

/** The anchor text stays and the path goes, so a text surface never prints a token. */
export function proseText(text: string): string {
  return text.replace(PROSE_LINK, "$1");
}

"use client";

import { useEffect, useRef } from "react";

/**
 * NO THUMBNAIL BESIDE A SEARCH RESULT. Robert, 2026-12-02 (issue #1
 * 7366456994): the result thumbnails showed a cropped slice of each page's
 * share image, a lone "4" and cut text in his live screenshots at 390 and
 * 1280, so a result shows the logo or no image. This is no image: ten copies
 * of the same mark beside ten results say nothing about any of them.
 *
 * WHERE THE PICTURE COMES FROM. The pinned v0.0.25 snippet builds each result
 * from the index's `item.metadata.image`, which the crawler takes from the
 * page's share image, and draws it in a 64px square with object-fit cover, so
 * a 1200 by 630 card is cut to its middle. The snippet observes no attribute
 * that turns it off and exposes no part, so nothing outside its shadow root
 * can reach the square.
 *
 * WHY A STYLESHEET ADOPTED INTO THE SHADOW ROOT. The root is open, and an
 * adopted sheet survives the snippet rewriting its own markup on every search,
 * where a <style> element it might replace would not. The share images stay
 * as they are, because they are what a link shows wherever it is shared.
 *
 * It sits inside SiteSearch's wrapper and reaches only the snippet beside it,
 * so the header copy and the menu sheet copy each look after themselves.
 */
const HIDE = ".search-result-image-container { display: none !important; }";

export function SearchNoThumbnails() {
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let cancelled = false;
    const host = mark.current?.parentElement?.querySelector("search-bar-snippet");
    if (!host || typeof customElements === "undefined") return;

    customElements.whenDefined("search-bar-snippet").then(() => {
      const root = host.shadowRoot;
      if (cancelled || !root) return;
      if ("adoptedStyleSheets" in root && typeof CSSStyleSheet !== "undefined" && "replaceSync" in CSSStyleSheet.prototype) {
        const sheet = new CSSStyleSheet();
        sheet.replaceSync(HIDE);
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
        return;
      }
      const style = document.createElement("style");
      style.textContent = HIDE;
      root.appendChild(style);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return <span ref={mark} hidden />;
}

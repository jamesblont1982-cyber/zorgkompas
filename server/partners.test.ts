import { createElement } from "react";
import { readFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import { PartnersSection } from "../client/src/components/site/Partners";
import { partners } from "../client/src/content/partners";
import { publicPaths } from "../client/src/content/site";

function page(path: string) {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(Home) })
  );
}

describe("homepage-only original partner logo marquee", () => {
  it("uses exactly the seven user-confirmed organizations in the requested order", () => {
    expect(partners.map(p => p.name)).toEqual([
      "Jeugdbescherming Gelderland",
      "Gemeente Berkelland",
      "Gemeente Maasdriel",
      "Gemeente Overbetuwe",
      "Gemeente West Betuwe",
      "Gemeente Zevenaar",
      "Gemeente Nijmegen",
    ]);
    expect(new Set(partners.map(p => p.id)).size).toBe(7);
  });

  it("renders the exact title once, with no subtitle, prose, buttons or extra navigation", () => {
    const html = renderToStaticMarkup(createElement(PartnersSection));
    expect(html).toContain(
      '<h2 id="partners-heading">Zorgkompas Groep Partners</h2>'
    );
    expect((html.match(/<h2/g) || []).length).toBe(1);
    expect(html).not.toMatch(/<p\b|<h3\b|<button\b|<nav\b|<a\b/);
    expect(html).toContain('aria-labelledby="partners-heading"');
  });

  it("duplicates the entire identical logo row but exposes organization names only once to accessibility APIs", () => {
    const html = renderToStaticMarkup(createElement(PartnersSection));
    const rows = [
      ...html.matchAll(/<ul class="partners-row"([^>]*)>([\s\S]*?)<\/ul>/g),
    ];
    expect(rows).toHaveLength(2);
    expect(rows[0][1]).not.toContain("aria-hidden");
    expect(rows[1][1]).toContain('aria-hidden="true"');
    const sources = (row: string) =>
      [...row.matchAll(/src="([^"]+)"/g)].map(m => m[1]);
    expect(sources(rows[0][2])).toEqual(partners.map(p => p.src));
    expect(sources(rows[1][2])).toEqual(sources(rows[0][2]));
    expect((rows[1][2].match(/alt=""/g) || []).length).toBe(7);
    for (const p of partners) expect(rows[0][2]).toContain(`alt="${p.name}"`);
  });

  it("uses existing local originals with intrinsic dimensions rather than generated or remote hotlinked logos", () => {
    for (const p of partners) {
      expect(p.src).toMatch(/^\/official\/partners\/.+\.(svg|png|webp|jpg)$/);
      expect(existsSync(resolve("client/public", p.src.slice(1)))).toBe(true);
      expect(p.width).toBeGreaterThan(0);
      expect(p.height).toBeGreaterThan(0);
    }
  });

  it("adds the section only to Home immediately before the unchanged quality section, without removing recruitment/contact", () => {
    const html = page("/");
    expect((html.match(/id="partners-heading"/g) || []).length).toBe(1);
    expect(html).toContain('class="home-jobs"');
    expect(html).toContain('class="home-contact"');
    expect(html.indexOf('class="home-jobs"')).toBeLessThan(
      html.indexOf('id="partners-heading"')
    );
    expect(html.indexOf("Samen kijken naar wat passend is.")).toBeLessThan(
      html.indexOf('id="partners-heading"')
    );
    expect(html.indexOf('id="partners-heading"')).toBeLessThan(
      html.indexOf('id="quality-heading"')
    );
    expect(html).toMatch(/<\/section><\/main><section class="quality-section"/);
    for (const path of publicPaths.filter(p => p !== "/"))
      expect(page(path)).not.toContain('id="partners-heading"');
  });

  it("uses a linear infinite half-track translation, desktop hover pause and a static complete reduced-motion fallback", () => {
    const css = readFileSync(
      resolve("client/src/components/site/Partners.css"),
      "utf8"
    );
    expect(css).toContain("64s linear infinite");
    expect(css).toContain("translateX(-50%)");
    expect(css).toContain("padding: 0 var(--partner-gap) 0 0");
    expect(css).toContain("max(64px, calc(100vw / 7 - var(--partner-slot)))");
    expect(css).toContain("animation-play-state: paused");
    expect(css).toContain("prefers-reduced-motion: reduce");
    expect(css).toContain("animation: none");
    expect(css).toContain('.partners-row[aria-hidden="true"]');
    expect(css).toContain("font-family: var(--head)");
    expect(css).toContain("object-fit: contain");
    expect(css).not.toMatch(/grayscale|filter:|mix-blend-mode|border:\s*[^0]/);
  });
});

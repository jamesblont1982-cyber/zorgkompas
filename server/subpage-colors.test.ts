import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import { publicPaths } from "../client/src/content/site";

const css = readFileSync("client/src/index.css", "utf8");
const rule = (selector: string) => {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (
    css.match(new RegExp(`(?:^|\\n)${escaped}\\s*\\{([^}]+)\\}`))?.[1] || ""
  );
};
const markup = (path: string) =>
  renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(Home) })
  );

describe("consistent mint subpage headers", () => {
  it("uses the existing De Eik mint and navy in the shared header, not per-location color overrides", () => {
    expect(css).toContain("--mint: #dcefeb");
    expect(rule(".sub-hero")).toContain("background: var(--mint)");
    expect(rule(".sub-hero")).toContain("color: var(--navy)");
    expect(rule(".sub-hero")).toContain("--focus-color: var(--navy)");
    expect(rule(".sub-hero h1")).toContain("color: var(--navy)");
    expect(rule(".sub-hero .eyebrow")).toContain("color: var(--navy)");
    expect(rule(".breadcrumbs")).toContain("color: var(--navy)");
    expect(rule(".breadcrumbs a:hover")).toContain("color: var(--navy)");
    expect(rule(".sub-hero-layout > p")).toContain("color: #425c6c");
    expect(rule(".care24-hero-summary > p")).toContain("color: #425c6c");
    expect(css).not.toMatch(/\.location-page-de-(?:eik|linde)\s+\.sub-hero/);
    expect(rule(".vacancies-page .sub-hero")).not.toMatch(/background:|color:/);
  });

  it("retains one shared header on every subpage and none on the homepage", () => {
    expect(markup("/")).not.toContain('class="sub-hero"');
    for (const path of publicPaths.filter(p => p !== "/")) {
      const html = markup(path);
      expect((html.match(/class="sub-hero"/g) || []).length).toBe(1);
      expect(html).toContain('aria-label="Broodkruimelnavigatie"');
    }
  });

  it("keeps the existing care24 actions but removes the light-on-dark link variant from the now light header", () => {
    const hero =
      markup("/24-uursbegeleiding").match(
        /<section class="sub-hero">([\s\S]*?)<\/section>/
      )?.[1] || "";
    expect(hero).toContain("Bespreek of deze woonvorm past");
    expect(hero).toContain("Zo werkt aanmelden");
    expect(hero).not.toContain("text-link-light");
  });
});

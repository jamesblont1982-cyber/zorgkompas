import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import { ResponsiveRail } from "../client/src/components/site/ResponsiveRail";
import { MobileDisclosure } from "../client/src/components/site/MobileDisclosure";

const markup = (path: string) => renderToStaticMarkup(createElement(Router, { ssrPath: path, children: createElement(Home) }));

describe("responsive native UI contracts", () => {
  it("renders every card without hiding content or autoplay during SSR", () => {
    const html = renderToStaticMarkup(createElement(ResponsiveRail, { className: "topics", label: "Onderwerpen", children: [1, 2, 3].map(i => createElement("article", { key: i }, `Onderwerp ${i}`)) }));
    for (const i of [1, 2, 3]) expect(html).toContain(`Onderwerp ${i}`);
    expect(html).toContain('data-responsive-rail="true"');
    expect(html).toContain('aria-label="Volgende kaart: Onderwerpen"');
    expect(html).not.toContain('aria-hidden="true">Onderwerp');
  });
  it("preserves ordered-list semantics", () => {
    const html = renderToStaticMarkup(createElement(ResponsiveRail, { as: "ol", className: "steps", label: "Stappen", children: createElement("li", null, "Stap één") }));
    expect(html).toMatch(/<ol[^>]*><li>Stap één<\/li><\/ol>/);
  });
  it("starts native disclosure open on server and retains all explanatory text", () => {
    const html = renderToStaticMarkup(createElement(MobileDisclosure, { title: "Wonen", anchorId: "wonen", children: createElement("p", null, "Alle bestaande uitleg") }));
    expect(html).toMatch(/<details[^>]*open=""/);
    expect(html).toContain("<summary>");
    expect(html).toContain("Alle bestaande uitleg");
  });
  it("uses rails only for chosen comparison topics, never privacy or complaints", () => {
    expect(markup("/ambulante-begeleiding")).toContain("responsive-track");
    for (const path of ["/privacy", "/klachten", "/toegankelijkheid"]) expect(markup(path)).not.toContain("responsive-track");
  });
  it("keeps eighteen-plus action and source links outside optional explanatory details", () => {
    const html = markup("/18-jaar-en-dan");
    const details = [...html.matchAll(/<details[^>]*zk-mobile-disclosure[\s\S]*?<\/details>/g)].map(m => m[0]);
    expect(details.length).toBeGreaterThan(5);
    for (const detail of details) {
      expect(detail).not.toContain('class="zk-knowledge-step"');
      expect(detail).not.toContain("zk-knowledge-source");
    }
    expect(html).toContain('href="#zorgverzekering"');
    expect(html).toContain('href="#digid"');
    expect(html).not.toMatch(/<a[^>]*class="zk-eighteen-life-area"/);
    expect(html).toContain('href="/downloads/gespreksagenda-18-jaar-en-dan.pdf"');
  });
  it("keeps both woonlocations and contact safety in the document", () => {
    for (const path of ["/", "/locaties", "/contact", "/voor-verwijzers"]) {
      const html = markup(path);
      expect(html).toContain("De Linde"); expect(html).toContain("De Eik");
      expect(html).toContain("BSN");
    }
  });
});

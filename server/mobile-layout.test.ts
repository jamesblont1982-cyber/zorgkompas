import { createElement } from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import { pages, publicPaths } from "../client/src/content/site";
import { woonlocaties } from "../client/src/content/locations";
import { homePrinciples } from "../client/src/content/homepage";
import {
  firstContactNote,
  safeContactNote,
} from "../client/src/content/contact";

const css = readFileSync("client/src/index.css", "utf8");
const phone = css.slice(css.indexOf("@media (max-width: 640px)"));
const desktop = css.slice(0, css.indexOf("@media (max-width: 640px)"));
const homeCss = readFileSync(
  "client/src/components/site/HomeRenewal.css",
  "utf8"
);
const homePhone = homeCss.slice(homeCss.indexOf("@media (max-width: 700px)"));
const footerCss = readFileSync("client/src/components/site/Footer.css", "utf8");
const footerPhone = footerCss.slice(
  footerCss.indexOf("@media (max-width: 640px)")
);
const markup = (path = "/") =>
  renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(Home) })
  );
const main = (html: string) => html.match(/<main[\s\S]*?<\/main>/)![0];
const escapeHtml = (value: string) => value.replace(/&/g, "&amp;");

function rule(source: string, selector: string) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (
    source.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]+)\\}`))?.[1] ||
    ""
  );
}

describe("mobile-first refinements without losing care information", () => {
  it("keeps the three principles and every explanation openly in the homepage", () => {
    const html = main(markup());
    const method = html.match(
      /<section class="home-method home-chapter"[\s\S]*?<\/section>/
    )![0];
    const principles = [
      ...method.matchAll(
        /<li><span class="home-principle-number" aria-hidden="true">(\d{2})<\/span><h3>(.*?)<\/h3><p>(.*?)<\/p><\/li>/g
      ),
    ];
    expect(homePrinciples.map(item => item.title)).toEqual([
      "Vertrouwen en verbinding",
      "Gentle Teaching",
      "Groei en zelfstandigheid",
    ]);
    expect(principles.map(principle => principle.slice(1))).toEqual(
      homePrinciples.map((item, index) => [
        `0${index + 1}`,
        item.title,
        item.text,
      ])
    );
    expect(method).not.toMatch(
      /<details|\shidden(?:=|[ >])|aria-hidden="true"[^>]*>[^<]*Vertrouwen/
    );
    const hero = html.match(/<section class="hero">[\s\S]*?<\/section>/)![0];
    expect(hero).toContain("Voor jongeren van 12 tot 23 jaar");
    expect(hero).toContain(pages["/"].intro);
    expect(principles).toHaveLength(3);
    expect(rule(homePhone, ".home-renewal .home-principles li")).toContain(
      "flex: 0 0 84%"
    );
  });

  it("shows one clear homepage contact route while keeping detailed contact safety on /contact and footer", () => {
    const html = main(markup());
    expect(html).toContain('class="home-contact home-chapter"');
    expect(html).toContain("Hoe werkt een eerste contact?");
    expect(html).toContain("Eerste contact is nog geen formele aanmelding");
    expect(html).toContain(safeContactNote);
    expect(html).toContain('data-contact-channel="phone"');
    expect(html).toContain('data-contact-channel="whatsapp"');
    expect(html).toContain('data-contact-channel="email"');
    expect(html).toContain('href="/aanmelden"');
    expect(html).toContain("Voor wie zoekt u informatie?");
    expect(html).toContain('href="/contact"');
    expect(markup()).toContain(safeContactNote);
    expect(main(markup("/contact"))).toContain(firstContactNote);
    expect(main(markup("/contact"))).toContain(safeContactNote);
  });

  it("keeps every confirmed room fact in the visible concise summary without duplicate homepage bullets", () => {
    const home = main(markup());
    const locations = home.match(
      /<section class="home-places home-chapter"[\s\S]*?<\/section>/
    )![0];
    expect(locations).not.toContain('class="location-feature-list"');
    for (const location of woonlocaties) {
      expect(home).toContain(`<p>${escapeHtml(location.summary)}</p>`);
      expect(main(markup(location.href))).toContain(location.features[0].title);
    }
    expect(woonlocaties[0].summary).toMatch(
      /6 kamers.*3 kamers beneden.*3 studio’s boven/
    );
    expect(woonlocaties[1].summary).toMatch(
      /3 kamers.*1 zelfstandige studio.*badkamer en toilet/
    );
    const homeTablet = homeCss.slice(
      homeCss.indexOf("@media (max-width: 1024px)")
    );
    expect(homeTablet).toContain("scroll-snap-type: x mandatory");
    expect(homeTablet).toContain("overflow-x: auto");
    expect(rule(homeCss, ".home-renewal .home-care-grid")).toContain(
      "grid-template-columns: repeat(3, minmax(0, 1fr))"
    );
    expect(rule(homeCss, ".home-renewal .home-visual-grid")).toContain(
      "grid-template-columns: repeat(2, minmax(0, 1fr))"
    );
    expect(rule(homeCss, ".home-renewal .home-slider-dots")).toContain(
      "display: none"
    );
    expect(rule(homeCss, ".home-renewal .home-visual-grid article")).toContain(
      "min-width: 0"
    );
  });

  it("provides one focusable contact-form fragment without changing mail-draft submission", () => {
    const html = main(markup("/contact"));
    expect(html).not.toContain('class="text-link contact-form-jump"');
    expect((html.match(/id="contact-vraag"/g) || []).length).toBe(1);
    expect(html).toContain(
      'id="contact-vraag" class="contact-form" tabindex="-1"'
    );
    const form = html.match(/<form[^>]*>/)![0];
    expect(form).toContain('method="post"');
    expect(form).toContain('action="/contact"');
    expect(html).toContain("E-mail voorbereiden");
    expect(html).toContain("U controleert de tekst en verstuurt de e-mail zelf.");
    expect(html).toContain('href="tel:112"');
    expect(html).toContain(firstContactNote);
    expect(html).toContain(safeContactNote);
    expect(rule(phone, ".contact-form textarea")).toContain("font-size: 16px");
    expect(rule(desktop, ".contact-form textarea")).toContain(
      "font-size: 14px"
    );
  });

  it("gives non-compact care-card actions and legal footer actions sufficient mobile targets", () => {
    expect(rule(phone, ".care-link")).toContain("min-height: 44px");
    expect(rule(footerPhone, ".site-footer .footer-legal a")).toContain(
      "min-height: 44px"
    );
    expect(rule(footerPhone, ".site-footer .footer-legal a")).toContain(
      "min-width: 44px"
    );
  });

  it("preserves image proportions and all five full quality logos above every footer", () => {
    expect(rule(homeCss, ".home-renewal .hero-visual")).toContain(
      "aspect-ratio: 3 / 2"
    );
    expect(rule(homeCss, ".home-renewal .home-place-logo-link img")).toContain(
      "height: 100%"
    );
    expect(
      rule(homeCss, ".home-renewal .home-place-logo-link img")
    ).toContain(
      "object-fit: contain"
    );
    expect(rule(phone, ".environment-photo img")).toContain("height: auto");
    expect(rule(phone, ".environment-photo img")).toContain(
      "max-height: 200px"
    );
    expect(rule(css, ".quality-image img")).toContain("object-fit: contain");
    expect(rule(phone, ".quality-image")).toContain("height: 36px");
    expect(rule(phone, ".quality-grid")).toContain("overflow-x: auto");
    expect(markup()).toContain('class="home-place-logo-link"');
    for (const path of publicPaths) {
      const html = markup(path);
      for (const id of ["hkz", "skj", "sbb", "jeugdstem", "klachtenportaal"]) {
        expect(html).toContain(`/official/quality/clean/${id}.webp`);
      }
      expect(html).toContain("/official/quality/clean/big.webp");
      expect(html.indexOf('class="quality-section"')).toBeLessThan(
        html.indexOf("<footer")
      );
    }
  });

  it("uses one compact responsive jobs invitation and keeps all jobs, SKJ and MBO/HBO stages on the detail page", () => {
    const preview = main(markup()).match(
      /<section class="home-jobs"[\s\S]*?<\/section>/
    )![0];
    expect(preview).toContain("Werken bij Zorgkompas Groep?");
    expect(preview).toContain(
      "Ontdek onze mogelijkheden en bekijk de actuele vacatures."
    );
    expect(preview.match(/<a /g)).toHaveLength(1);
    expect(preview).toContain('href="/werken-bij"');
    expect(preview).toContain("Bekijk vacatures");
    expect(preview).not.toMatch(/Openstaande vacature|vacancy-preview/);
    const details = main(markup("/werken-bij"));
    for (const text of [
      "Gedragswetenschapper",
      "Jeugdzorgwerker C",
      "Jeugdzorgwerker D",
      "MBO",
      "HBO",
    ])
      expect(details).toContain(text);
    expect(details).toContain("SKJ");
    expect(rule(homePhone, ".home-renewal .home-jobs-inner")).toContain(
      "flex-direction: column"
    );
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import { Footer } from "../client/src/components/site/Shell";
import Home from "../client/src/pages/Home";
import { safeContactNote } from "../client/src/content/contact";
import { site } from "../client/src/content/site";
import { render } from "../client/src/entry-server";

function markup(component = Footer) {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: "/", children: createElement(component) })
  );
}
function footer() {
  return markup().slice(markup().indexOf('<footer class="site-footer">'));
}
const css = readFileSync("client/src/components/site/Footer.css", "utf8");
const escaped = (text: string) => text.replace(/&/g, "&amp;");

describe("approved light footer variant B", () => {
  it("keeps the exact original complete logo without a brand panel", () => {
    const html = footer();
    expect(html).toContain('src="/official/zorgkompas-groep-logo.jpg"');
    expect(html).toContain('width="148" height="83"');
    expect(html).toContain('class="footer-slogan"');
    expect(html).toContain("Zorg met richting,<br/>samen voor jongeren.");
    expect(html).not.toContain("footer-brand-panel");
    expect(html.match(/alt="Zorgkompas Groep"/g)).toHaveLength(1);
    expect(html).toContain(`href="${site.linkedin}"`);
  });

  it("puts collapsible contact before both navigation lists in reading order", () => {
    const html = footer();
    const contact = html.indexOf(
      'class="footer-links footer-link-group footer-contact"'
    );
    expect(contact).toBeGreaterThan(0);
    expect(contact).toBeLessThan(html.indexOf('id="footer-discover-links"'));
    expect(contact).toBeLessThan(html.indexOf('id="footer-audience-links"'));
    expect(html).toContain('aria-controls="footer-contact-links"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain(">Contact<svg");
    expect(html).toContain('class="footer-address"');
    for (const value of [
      site.phone,
      site.email,
      site.address,
      site.postalCode,
      site.city,
      "Bezoek op afspraak",
      safeContactNote,
    ]) {
      expect(html).toContain(escaped(value));
    }
    expect(html.match(new RegExp(escaped(safeContactNote), "g"))).toHaveLength(
      1
    );
  });

  it("distinguishes a true phone action from WhatsApp and e-mail", () => {
    const html = footer();
    expect(html).toContain(`class="footer-phone" href="${site.tel}"`);
    expect(html).toContain(`href="${site.whatsapp}"`);
    expect(html).toContain("Bel ons");
    expect(html).toContain("WhatsApp ons");
    expect(html).toContain("Mail ons");
    expect(html).toContain(`href="mailto:${site.email}"`);
    expect(html).not.toContain("Bel direct");
  });

  it("keeps all unique link destinations and uses the approved shorter labels", () => {
    const html = footer();
    const hrefs = [...html.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
    expect(hrefs).toHaveLength(27);
    expect(new Set(hrefs).size).toBe(hrefs.length);
    expect(hrefs).toEqual([
      "/",
      site.linkedin,
      site.tel,
      site.whatsapp,
      `mailto:${site.email}`,
      escaped(site.mapsUrl),
      "/zorg-en-begeleiding",
      "/werkwijze",
      "/een-dag-bij-zorgkompas",
      "/mijn-verhaal",
      "/over-ons",
      "/ons-team",
      "/locaties",
      "/locaties/de-linde",
      "/locaties/de-eik",
      "/werken-bij",
      "/werken-bij#stages",
      "/voor-jongeren",
      "/voor-ouders",
      "/voor-verwijzers",
      "/18-jaar-en-dan",
      "/kennisplein",
      "/aanmelden",
      "/privacy",
      "/klachten",
      "/toegankelijkheid",
      "/cookiebeleid#cookie-instellingen",
    ]);
    for (const label of [
      "Een dag bij Zorgkompas",
      "Ons team &amp; deskundigheid",
      "Onze woonlocaties",
      "De Linde – Babberich",
      "De Eik – Arnhem",
      "Stages",
      "Privacyverklaring",
      "Klachtenregeling",
    ]) {
      expect(html).toContain(`>${label}</a>`);
    }
  });

  it("groups registrations and legal navigation in a separate bottom bar", () => {
    const html = footer();
    const bottom = html.slice(html.indexOf('class="footer-bottom"'));
    expect(bottom).toContain('class="footer-identifiers"');
    expect(bottom).toContain(`KvK ${site.kvk}`);
    expect(bottom).toContain(`AGB ${site.agb}`);
    expect(bottom).toContain('class="footer-legal"');
    expect(bottom).toContain(`© ${new Date().getFullYear()} ${site.name}`);
    expect(bottom).toContain('aria-label="Juridische informatie"');
    for (const href of ["/privacy", "/klachten", "/toegankelijkheid"]) {
      expect(bottom).toContain(`href="${href}"`);
    }
    expect(bottom).toContain("Cookie-instellingen");
  });

  it("keeps partners and quality separate and above the footer", () => {
    const html = markup(Home);
    expect(html.indexOf('class="partners-section"')).toBeLessThan(
      html.indexOf('class="quality-section"')
    );
    expect(html.indexOf('class="quality-section"')).toBeLessThan(
      html.indexOf('<footer class="site-footer">')
    );
    expect(footer()).not.toContain("partners-section");
    expect(footer()).not.toContain("quality-section");
  });

  it("uses one isolated stylesheet without obsolete dark footer rules", () => {
    const globalCss = readFileSync("client/src/index.css", "utf8");
    expect(globalCss).not.toMatch(
      /^\s*\.(?:site-footer|footer-|linkedin-link)/m
    );
    expect(css).toContain("background: #fff");
    expect(css).toContain("var(--sand)");
    expect(css).toContain("var(--navy)");
    expect(css).toContain("var(--teal)");
    expect(css).toContain("var(--head)");
    expect(css).toContain("@media (max-width: 640px)");
    expect(css).toContain("prefers-reduced-motion");
  });

  it("verwerkt Fase 3: Deskundigheid, registratie & ondersteuning met SKJ, officiële BIG-verwijzing en Jeugdstem", () => {
    const html = markup();
    expect(html).toContain(
      '<h2 id="quality-heading">Deskundigheid, registratie &amp; ondersteuning</h2>'
    );
    expect(html).toContain('src="/official/quality/clean/skj.webp"');
    expect(html).toContain("SKJ-geregistreerde medewerkers");
    expect(html).toContain('href="https://www.bigregister.nl/"');
    expect(html).toContain('src="/official/quality/clean/big.webp"');
    expect(html).toContain("BIG-register");
    expect(html).toContain("GZ-psycholoog (BIG-geregistreerd)");
    expect(html).toContain('src="/official/quality/clean/jeugdstem.webp"');
    expect(html).toContain("088 555 1000");
    expect(html).toContain('href="https://jeugdstem.nl/"');
    expect(html).not.toContain('class="quality-note"');
  });

  it("houdt privacy, klachtenregeling, toegankelijkheid, kwaliteit, Kennisplein, 18+ en vacatures & stages compleet", () => {
    const privacy = render("/privacy");
    expect(privacy.status).toBe(200);
    expect(privacy.body).toContain("Autoriteit Persoonsgegevens");
    expect(privacy.body).toContain(site.kvk);
    expect(privacy.body).toContain(site.agb);

    const cookiePolicy = render("/cookiebeleid");
    expect(cookiePolicy.status).toBe(200);
    expect(cookiePolicy.body).toContain("Cookiebeleid");
    expect(cookiePolicy.body).toContain("G-52C320LNBE");

    const klachten = render("/klachten");
    expect(klachten.status).toBe(200);
    expect(klachten.body).toContain("088 555 1000");
    expect(klachten.body).toContain("https://jeugdstem.nl/");

    const toegankelijkheid = render("/toegankelijkheid");
    expect(toegankelijkheid.status).toBe(200);
    expect(toegankelijkheid.body).toContain("WCAG 2.2 AA");

    const team = render("/ons-team");
    expect(team.status).toBe(200);
    expect(team.body).toContain("https://www.bigregister.nl/");

    for (const route of ["/kennisplein", "/18-jaar-en-dan", "/werken-bij"]) {
      expect(render(route).status).toBe(200);
    }
  });
});

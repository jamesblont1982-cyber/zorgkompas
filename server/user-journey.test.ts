import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { readFileSync } from "node:fs";
import { render } from "../client/src/entry-server";
import {
  HelpGuide,
  AdmissionRoute,
} from "../client/src/components/site/UserJourney";
import {
  helpAudiences,
  helpOptions,
  helpGuide,
  admissionSteps,
  admissionRoute,
} from "../client/src/content/user-journey";
import { pages, publicPaths } from "../client/src/content/site";
import { search } from "../client/src/lib/site-search";

const main = (route: string) =>
  render(route).body.match(/<main[\s\S]*?<\/main>/)![0];

describe("hulpwijzer en visuele aanmeldroute", () => {
  it("heeft drie situaties en precies vier keuzes naar bestaande informatiepagina’s", () => {
    expect(helpAudiences.map(role => role.id)).toEqual([
      "jongeren",
      "ouders",
      "verwijzers",
    ]);
    expect(helpAudiences.map(role => role.label)).toEqual([
      "Jongeren",
      "Ouders & naasten",
      "Verwijzers & gemeenten",
    ]);
    expect(helpAudiences.map(role => role.href)).toEqual([
      "/voor-jongeren",
      "/voor-ouders",
      "/voor-verwijzers",
    ]);
    expect(helpGuide.title).toBe("Voor wie zoekt u informatie?");
    expect(helpOptions.map(option => option.href)).toEqual([
      "/24-uursbegeleiding",
      "/ambulante-begeleiding",
      "/werkwijze",
      "/aanmelden",
    ]);
    for (const link of [...helpAudiences, ...helpOptions])
      expect(pages[link.href]).toBeDefined();
    expect(publicPaths).toHaveLength(33);
  });
  it("vervangt de oude homepagekeuzebalk met één zichtbare hulpwijzer en behoudt het fragment", () => {
    const html = main("/");
    expect(html.match(/id="voor-wie"/g)).toHaveLength(1);
    expect(html.match(/class="zk-help-guide home-audiences"/g)).toHaveLength(1);
    expect(html).not.toContain('class="audience-band"');
    expect(html.indexOf('id="voor-wie"')).toBeLessThan(
      html.indexOf('id="begeleiding"')
    );
    expect(html).toContain("Voor wie zoekt u informatie?");
    expect(html).toContain("Jongeren");
    expect(html).toContain("Ouders &amp; naasten");
    expect(html).toContain("Verwijzers &amp; gemeenten");
  });
  it("biedt drie native keuzes zonder persoonlijke invoer en een no-JavaScript-terugval", () => {
    const html = renderToStaticMarkup(createElement(HelpGuide));
    expect(html.match(/class="zk-help-choice"/g)).toHaveLength(3);
    expect(html).not.toMatch(/<form|<input|<select|<textarea/);
    expect(html).toContain("<noscript>");
    for (const role of helpAudiences)
      expect(html).toContain(`href="${role.href}"`);
    expect(html).toContain("Geen persoonlijke of medische gegevens nodig.");
    expect(html.match(/class="zk-help-choice"[^>]*disabled=""/g)).toHaveLength(
      3
    );
    expect(html).toContain('class="zk-help-progress sr-only"');
    expect(html).toContain('aria-label="Twee stappen naar informatie"');
    expect(html).toContain(`<h3 class="sr-only">${helpGuide.firstStep}</h3>`);
  });
  it("heeft geen gegevensopslag, queryparameters, tracking of AI-verzoek in de hulpwijzer", () => {
    const source = readFileSync(
      "client/src/components/site/UserJourney.tsx",
      "utf8"
    );
    expect(source).not.toMatch(
      /localStorage|sessionStorage|fetch\(|axios|URLSearchParams|sendBeacon|analytics|invokeLLM/
    );
    expect(source).toContain("setSelected(null)");
    expect(source).toContain("preventScroll: true");
    expect(source).toContain('type="button"');
    expect(source).toContain("useState<HelpAudience | null>(null)");
    expect(source).toContain("previous.current = role.id");
    expect(source).toContain("choices.current[previous.current]?.focus");
    expect(source).toContain("heading.current?.focus");
    expect(source).toContain("setSelected(role.id)");
  });
  it("toont de vijf door de gebruiker gevraagde hoofdfasen in de juiste volgorde", () => {
    expect(admissionSteps.map(step => step.title)).toEqual([
      "Eerste contact",
      "Kennismaking",
      "Mogelijkheden bespreken",
      "Afspraken en voorbereiding",
      "Start van de begeleiding",
    ]);
    const html = main("/aanmelden");
    expect(html.match(/id="aanmeldstap-/g)).toHaveLength(5);
    expect(new Set(admissionSteps.map(step => step.id)).size).toBe(5);
    expect(html).toContain("Hoe werkt aanmelden bij Zorgkompas?");
  });
  it("presenteert geen vast protocol, gegarandeerde kennismaking of automatische start", () => {
    const html = main("/aanmelden");
    expect(html).toContain("hoofdlijnen van hoe het contact kan verlopen");
    expect(html).toContain("Bij een mogelijke kennismaking");
    expect(html).toContain("Zorgkompas die kan leveren");
    expect(html).toContain(admissionRoute.boundary);
    expect(html).toContain("nog geen formele aanmelding");
    expect(JSON.stringify(admissionSteps)).not.toMatch(
      /binnen \d+|wachttijd|gegarandeerd|altijd een plek|direct starten|diagnosecriteria/
    );
  });
  it("vervangt alleen de aanmeldtopickaarten en laat details/FAQ/bronnen/downloads intact", () => {
    const html = main("/aanmelden");
    expect(html).not.toContain('class="topic-grid"');
    expect(html).toContain("Wat kunt u alvast vertellen?");
    expect(html).toContain("Wie regelt de financiering?");
    expect(html).toContain("www.regelhulp.nl");
    expect(html).toContain('href="/informatie-documenten#zorgkompas-documenten"');
    const home = main("/");
    expect(home).not.toContain('class="contact-start-steps"');
    expect(home).not.toContain('id="aanmeldstap-');
    expect(home).toContain("Voor wie zoekt u informatie?");
    const audiences = home.match(
      /<section id="voor-wie" class="zk-help-guide home-audiences" aria-labelledby="help-guide-title">([\s\S]*?)<\/section>/
    )![1];
    expect(audiences.match(/class="zk-help-choice /g)).toHaveLength(3);
    expect(helpOptions.map(option => option.href)).toContain("/aanmelden");
    expect(home).toContain('class="home-contact home-chapter"');
    expect(home).toContain('id="home-contact-title"');
    expect(home).toContain("Hoe werkt een eerste contact?");
    expect(home).toContain("Eerste contact is nog geen formele aanmelding");
    expect(home).toContain('href="/contact"');
    expect(main("/contact")).not.toContain('class="contact-start-steps"');
  });
  it("heeft één exacte aanmeldcontactknop zonder een tweede contactbanner", () => {
    const html = main("/aanmelden");
    expect(html.match(/Neem contact op over een aanmelding/g)).toHaveLength(1);
    expect(html).not.toContain('class="contact-banner');
    const route = renderToStaticMarkup(
      createElement(Router, {
        ssrPath: "/aanmelden",
        children: createElement(AdmissionRoute),
      })
    );
    expect(route).toContain('href="/contact"');
  });
  it.each(["/voor-jongeren", "/voor-ouders"])(
    "verwijst op %s via de nieuwe doelgroep-overview naar de bestaande aanmeldpagina",
    route => {
      const html = main(route);
      expect(html).toContain('class="zk-audience-overview"');
      expect(html).toContain('href="#audience-contact"');
      expect(html).toContain('href="/contact#contact-vraag"');
      expect(html).toContain('href="/aanmelden"');
      expect(html).not.toContain('class="zk-journey-links"');
    }
  );
  it("houdt animatie beperkt en respecteert verminderde beweging", () => {
    const css = readFileSync(
      "client/src/components/site/UserJourney.css",
      "utf8"
    );
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain("animation: none");
    expect(css).toContain("repeat(5, minmax(0, 1fr))");
    expect(css).toContain("border-left: 1px solid");
  });
  it.each([
    ["hulpwijzer", "/"],
    ["Hoe werkt aanmelden", "/aanmelden"],
  ])("maakt %s vindbaar in de lokale index", (query, route) => {
    expect(search(query).some(hit => hit.href === route)).toBe(true);
  });
});

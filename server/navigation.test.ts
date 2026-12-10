import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import {
  Footer,
  Header,
  QualitySection,
} from "../client/src/components/site/Shell";
import { VacancyCards } from "../client/src/components/site/Vacancies";
import {
  isNavigationActive,
  navigation,
} from "../client/src/content/navigation";
import { pages, site } from "../client/src/content/site";

function markup(component: typeof Header, path = "/") {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(component) })
  );
}

describe("header dropdown navigation", () => {
  it("renders the six requested primary headings in order with unique group IDs", () => {
    expect(navigation.map(item => item.label)).toEqual([
      "Voor wie",
      "Zorgaanbod",
      "Woonlocaties",
      "Werkwijze",
      "Over ons",
      "Contact & aanmelden",
    ]);
    expect(new Set(navigation.map(item => item.id)).size).toBe(
      navigation.length
    );
  });

  it("names the existing residential detail entrance Kamers & studio", () => {
    const offerGroup = navigation.find(item => item.id === "begeleiding")!;
    const living = offerGroup.children!.find(
      item => item.href === "/wonen-en-studios"
    );
    expect(living?.label).toBe("Kamers & studio");
    expect(JSON.stringify(navigation)).not.toContain("Eigen studio");
    expect(markup(Header)).toContain("Kamers &amp; studio");
  });

  it("keeps all four offer links and both houses reachable through their existing groups", () => {
    expect(
      navigation
        .find(item => item.id === "begeleiding")
        ?.children?.map(child => child.href)
    ).toEqual([
      "/zorg-en-begeleiding",
      "/24-uursbegeleiding",
      "/ambulante-begeleiding",
      "/wonen-en-studios",
    ]);
    expect(
      navigation.filter(item => item.children?.length).map(item => item.id)
    ).toEqual([
      "doelgroepen",
      "begeleiding",
      "locaties",
      "werkwijze",
      "over-ons",
      "contact",
    ]);
    expect(navigation.find(item => item.id === "locaties")?.children).toEqual([
      { label: "Alle woonlocaties", href: "/locaties" },
      { label: "De Linde · Babberich", href: "/locaties/de-linde" },
      { label: "De Eik · Arnhem", href: "/locaties/de-eik" },
    ]);
  });

  it("groups all four audience entrances without duplicating them in Werkwijze", () => {
    expect(
      navigation.find(item => item.id === "doelgroepen")?.children
    ).toEqual([
      { label: "Jongeren", href: "/voor-jongeren" },
      { label: "Ouders & naasten", href: "/voor-ouders" },
      { label: "Gemeenten & verwijzers", href: "/voor-verwijzers" },
      { label: "18 jaar en dan?", href: "/18-jaar-en-dan" },
    ]);
    expect(navigation.find(item => item.id === "werkwijze")?.children).toEqual([
      { label: "Onze werkwijze", href: "/werkwijze" },
      { label: "Een dag bij Zorgkompas", href: "/een-dag-bij-zorgkompas" },
    ]);
  });

  it("links only to existing pages with no empty or invented categories", () => {
    for (const item of navigation) {
      for (const link of [item, ...(item.children || [])]) {
        expect(pages[link.href.split("#", 1)[0]]).toBeDefined();
        expect(link.label.trim().length).toBeGreaterThan(0);
      }
      if (item.children) {
        expect(new Set(item.children.map(child => child.href)).size).toBe(
          item.children.length
        );
      }
    }
    const hrefs = navigation.flatMap(
      item => item.children?.map(child => child.href) || [item.href]
    );
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it("places only the confirmed vacancy and MBO/HBO stage entrances under Over ons", () => {
    const children = navigation
      .find(item => item.id === "over-ons")
      ?.children?.filter(child => child.href.startsWith("/werken-bij"));
    expect(children).toEqual([
      { label: "Vacatures", href: "/werken-bij" },
      { label: "Stages (MBO & HBO)", href: "/werken-bij#stages" },
    ]);
    expect(JSON.stringify(children)).not.toMatch(/vrijwilligers|\bWO\b|BBL/i);
    const html = markup(VacancyCards, "/werken-bij");
    for (const child of children || []) {
      const fragment = child.href.split("#")[1];
      if (fragment) expect(html).toContain(`id="${fragment}"`);
    }
  });

  it("marks a grouped heading active on its existing child pages", () => {
    for (const path of [
      "/24-uursbegeleiding",
      "/voor-jongeren",
      "/voor-ouders",
      "/voor-verwijzers",
      "/18-jaar-en-dan",
      "/ons-team",
      "/werken-bij",
      "/locaties/de-linde",
      "/locaties/de-eik",
      "/contact",
      "/aanmelden",
    ]) {
      expect(
        navigation.filter(item => isNavigationActive(item, path))
      ).toHaveLength(1);
    }
    const offerGroup = navigation.find(item => item.id === "begeleiding")!;
    expect(isNavigationActive(offerGroup, "/24-uursbegeleiding")).toBe(true);
    expect(isNavigationActive(offerGroup, "/contact")).toBe(false);
  });

  it("uses one primary contact disclosure with separate contact and registration links", () => {
    expect(navigation.find(item => item.id === "contact")?.children).toEqual([
      { label: "Contact", href: "/contact" },
      { label: "Aanmelden", href: "/aanmelden" },
    ]);
    const html = markup(Header);
    expect(html.match(/nav-trigger-primary/g)).toHaveLength(1);
    expect(html).toMatch(
      /<button id="nav-trigger-contact" type="button"[^>]*>.*?Contact &amp; aanmelden/
    );
    expect(html.match(/href="\/contact"/g)).toHaveLength(1);
    expect(html.match(/href="\/aanmelden"/g)).toHaveLength(1);
    expect(html).not.toContain("button-dark");
    for (const item of navigation) {
      for (const child of item.children || []) {
        expect(html.split(`href="${child.href}"`)).toHaveLength(2);
      }
    }
    expect(markup(Header, "/aanmelden")).toMatch(
      /id="nav-trigger-contact"[^>]*class="[^"]*is-active/
    );
  });

  it("shows the mint employee portal link beside the contact group", () => {
    const html = markup(Header);
    expect(html).toContain('href="/medewerkers"');
    expect(html).toContain("nav-portal-link");
    expect(html).toContain("Medewerkersportaal");
    expect(markup(Header, "/medewerkers")).toMatch(
      /href="\/medewerkers"[^>]*class="[^"]*is-active/
    );
  });

  it("renders collapsed, labelled disclosure buttons connected to real hidden link lists in SSR", () => {
    const html = markup(Header);
    for (const item of navigation.filter(item => item.children?.length)) {
      expect(html).toContain(`id="nav-trigger-${item.id}"`);
      expect(html).toContain(`aria-controls="nav-submenu-${item.id}"`);
      expect(html).toMatch(
        new RegExp(`<ul id="nav-submenu-${item.id}"[^>]*hidden=""`)
      );
      for (const child of item.children || [])
        expect(html).toContain(`href="${child.href}"`);
    }
    const disclosureCount = navigation.filter(item => item.children?.length).length + 1;
    expect((html.match(/aria-expanded="false"/g) || []).length).toBe(disclosureCount);
    expect(html).toContain('class="nav-location-count"');
    expect(html).toContain('aria-label="2 woonlocaties"');
    expect(html).not.toContain('role="menu"');
    expect(html).toContain('href="/contact"');
    expect(html).toContain('href="/locaties"');
    expect(html).toContain('href="/voor-verwijzers"');
  });
});

describe("simplified header and footer contact", () => {
  it("reserves the rendered header logo size before styles finish loading", () => {
    const html = markup(Header);
    expect(html).toContain('width="148"');
    expect(html).toContain('height="83"');
    expect(html).toContain('loading="eager"');
  });

  it("removes the top contact bar while retaining the original logo and navigation", () => {
    const html = markup(Header);
    expect(html).not.toContain("topline");
    expect(html).not.toContain("Kleinschalige jeugdzorg · 12–23 jaar");
    expect(html).not.toContain(site.phone);
    expect(html).toContain("/official/zorgkompas-groep-logo.jpg");
    expect(html).toContain('id="main-navigation"');
  });

  it("replaces Bel direct with three distinct footer contact links and retains quality logos", () => {
    const html = markup(Footer);
    expect(html).not.toContain("Bel direct");
    expect(site.tel).toBe("tel:+31614262385");
    expect(site.whatsapp).toBe("https://wa.me/31614262385");
    expect(site.email).toBe("info@zorgkompasgroep.nl");
    for (const [label, href] of [
      ["Bel ons", site.tel],
      ["WhatsApp ons", site.whatsapp],
      ["Mail ons", `mailto:${site.email}`],
    ]) {
      const links = [
        ...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g),
      ].filter(link => link[1] === href);
      expect(links).toHaveLength(1);
      expect(links[0][2]).toContain(`<strong>${label}</strong>`);
    }
    expect(html).toContain(`href="${site.tel}"`);
    expect(html).toContain(`href="${site.whatsapp}"`);
    expect(html).toContain(site.phone);
    expect(html).toContain(`href="mailto:${site.email}"`);
    for (const id of ["hkz", "skj", "sbb", "jeugdstem", "klachtenportaal"]) {
      expect(html).toContain(`/official/quality/clean/${id}.webp`);
    }
  });
});

describe("quality logo alternative text", () => {
  it("uses neutral SBB text without changing the other quality logos", () => {
    const html = markup(QualitySection);
    expect(html).toContain('alt="SBB"');
    expect(html).not.toContain("erkend leerbedrijf");
    for (const alt of [
      "HKZ Zorg &amp; Welzijn",
      "SKJ Kwaliteitsregister Jeugd",
      "JeugdStem vertrouwenspersonen",
      "Klachtenportaal Zorg",
    ]) {
      expect(html).toContain(`alt="${alt}"`);
    }
  });
});

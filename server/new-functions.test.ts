import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { execFileSync } from "node:child_process";
import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import { search, index } from "../client/src/lib/site-search";
import { pages, publicPaths, site } from "../client/src/content/site";
import { professionalsContent } from "../client/src/content/professional-quality";
import { downloads } from "../client/src/content/downloads";
import { contactChannels } from "../client/src/content/contact-channels";
import {
  SiteSearch,
  excerpt,
} from "../client/src/components/search/SiteSearch";
import { render } from "../client/src/entry-server";

const root = path.resolve(import.meta.dirname, "..");
const source = (file: string) => fs.readFileSync(path.join(root, file), "utf8");

describe("nieuwe gratis websitefuncties", () => {
  it("indexeert alle openbare pagina's en uitsluitend bestaande veilige routes", () => {
    expect(
      index
        .filter(hit => hit.kind === "page")
        .map(hit => hit.href)
        .sort()
    ).toEqual([...publicPaths].sort());
    expect(new Set(index.map(hit => hit.id)).size).toBe(index.length);
    for (const hit of index) {
      expect(pages[hit.href]).toBeDefined();
      expect(hit.href).not.toMatch(/^\/\//);
    }
  });
  it.each([
    "",
    "!!!",
    "ik en de",
    "x".repeat(257),
    "<script>alert(1)</script>",
    "qzxflorbnotfound",
  ])("geeft geen verzonnen antwoord op onbruikbare invoer %s", query => {
    expect(search(query)).toEqual([]);
  });
  it("vindt de drie Linde-studio’s maar wijst zelfstandigheid en eigen sanitair uitsluitend aan De Eik toe", () => {
    expect(search("studio")[0].href).toBe("/locaties/de-eik");
    expect(
      search("studio").some(hit => hit.href === "/locaties/de-linde")
    ).toBe(true);
    for (const query of [
      "zelfstandige studio",
      "studio eigen badkamer",
      "studio toilet",
    ]) {
      expect(search(query)[0].href).toBe("/locaties/de-eik");
      expect(search(query).some(hit => hit.href === "/locaties/de-linde")).toBe(
        false
      );
    }
    expect(
      search("kamers").some(hit => hit.href === "/locaties/de-linde")
    ).toBe(true);
    expect(search("kamers").some(hit => hit.href === "/locaties/de-eik")).toBe(
      true
    );
  });
  it.each([
    ["buurtbus 566", "/locaties/de-linde"],
    ["Velperpoort", "/locaties/de-eik"],
    ["Statenkwartier", "/locaties/de-eik"],
    ["Gedragswetenschapper", "/werken-bij"],
    ["Jeugdzorgwerker C", "/werken-bij"],
    ["Jeugdzorgwerker D", "/werken-bij"],
    ["Jeugdwerker C", "/werken-bij"],
    ["Jeugdwerker D", "/werken-bij"],
    ["coacht begeleiders", "/werken-bij"],
    ["planmatig begeleiden", "/werken-bij"],
    ["stages HBO", "/werken-bij"],
    ["factsheet", "/kennisplein"],
    ["DigiD", "/18-jaar-en-dan"],
    ["aanmleden", "/aanmelden"],
    ["Hoeveel kamers heeft De Eik?", "/locaties/de-eik"],
    ["Waar ligt De Linde?", "/locaties/de-linde"],
  ])("vindt nieuwe en bestaande broninhoud: %s", (query, href) => {
    expect(search(query).some(hit => hit.href === href)).toBe(true);
  });
  it("laat een exacte functieletter toe maar verzint geen ander functieniveau", () => {
    expect(
      search("Jeugdzorgwerker D").some(hit => hit.href === "/werken-bij")
    ).toBe(true);
    expect(search("Jeugdzorgwerker X")).toEqual([]);
  });
  it("geeft alleen originele FAQ-antwoorden en respecteert de doelgroep", () => {
    const hits = search("18 jaar", "jongeren", "faq");
    expect(hits.length).toBeGreaterThan(0);
    expect(
      hits.every(
        hit => hit.kind === "faq" && ["all", "jongeren"].includes(hit.audience)
      )
    ).toBe(true);
    for (const hit of hits)
      expect(pages[hit.href].faq?.some(item => item.answer === hit.text)).toBe(
        true
      );
    expect(search("plek beschikbaar", "ouders", "faq").length).toBeGreaterThan(
      0
    );
  });
  it("indexeert alle 12 verwijzers-FAQ's als originele FAQ-resultaten", () => {
    const professionalFaqs = professionalsContent.faq.items;
    const indexed = index.filter(
      hit =>
        hit.kind === "faq" &&
        hit.href === "/voor-verwijzers" &&
        hit.audience === "verwijzers"
    );

    expect(indexed).toHaveLength(
      (pages["/voor-verwijzers"].faq ?? []).length + professionalFaqs.length
    );
    for (const faq of professionalFaqs) {
      expect(
        indexed.some(hit => hit.title === faq.question && hit.text === faq.answer)
      ).toBe(true);
      const hits = search(faq.question, "verwijzers", "faq");
      expect(
        hits.some(hit => hit.title === faq.question && hit.text === faq.answer)
      ).toBe(true);
    }
  });
  it("verwijst met de voormalige homepage-FAQ naar het volledige antwoord op zorg en begeleiding", () => {
    const hits = search("vrijblijvend overleggen", "all", "faq");
    expect(hits.some(hit => hit.href === "/zorg-en-begeleiding")).toBe(true);
    expect(index.some(hit => hit.kind === "faq" && hit.href === "/")).toBe(
      false
    );
    for (const hit of hits) {
      expect(render(hit.href).body).toContain(hit.text.replace(/&/g, "&amp;"));
    }
  });
  it("bewaart geen zoekterm en gebruikt geen netwerk of HTML-injectie", () => {
    const code = source("client/src/lib/site-search.ts");
    const ui = source("client/src/components/search/SiteSearch.tsx");
    expect(code + ui).not.toMatch(
      /localStorage|sessionStorage|console\.|fetch\(|XMLHttpRequest|sendBeacon|dangerouslySetInnerHTML|URLSearchParams|document\.cookie/
    );
    expect(ui).toContain("maxLength={256}");
    expect(ui).not.toMatch(/<form/);
    expect(ui).toContain('import("../../lib/site-search")');
  });
  it("toont een relevante passage zonder de brontekst of zoekterm als HTML te behandelen", () => {
    const text =
      "Algemene informatie. ".repeat(35) +
      "Hier rijdt buurtbus 566 naar het station.";
    expect(excerpt(text, "buurtbus")).toContain("buurtbus 566");
    expect(excerpt(text, "buurtbus").length).toBeLessThanOrEqual(322);
    const body = renderToString(
      React.createElement(Router, {
        ssrPath: "/zoeken",
        children: React.createElement(SiteSearch),
      })
    );
    expect(body).toContain('type="search"');
    expect(body).toContain("geen naam, diagnose");
    expect(body).toContain("Vind een antwoord");
  });
  it.each(["/zoeken", "/kennisplein", "/18-jaar-en-dan"])(
    "levert betekenisvolle SSR met één H1 op %s",
    route => {
      const page = render(route);
      expect(page.status).toBe(200);
      expect(page.body.match(/<h1[ >]/g)).toHaveLength(1);
      expect(page.head).toContain('content="noindex, nofollow"');
      expect(page.head).toContain(`${site.origin}${route}`);
      expect(page.body).toContain(
        route === "/18-jaar-en-dan"
          ? 'id="eighteen-hero-title"'
          : 'id="subpage-hero-title"'
      );
    }
  );
  it("behoudt directe mailacties zonder fictieve ontvangst of agenda", () => {
    expect(contactChannels.map(channel => channel.href)).toEqual([
      "tel:+31614262385",
      "https://wa.me/31614262385",
      "mailto:info@zorgkompasgroep.nl",
    ]);
    const contact = render("/contact").body;
    expect(contact).toContain(
      "De website verstuurt of registreert geen aanvraag."
    );
    expect(contact).toContain("geen online reservering");
    const form = contact.match(
      /<form\b[^>]*id="contact-vraag"[^>]*>[\s\S]*?<\/form>/
    )![0];
    expect(form).toContain('method="post"');
    expect(
      form.match(/<(?:input|select|textarea|button)\b[^>]*disabled=""/g)
    ).toHaveLength(6);
  });
  it("linkt uitsluitend echte PDF/ODT-bestanden met juiste grootte", () => {
    for (const item of downloads) {
      const file = path.join(root, "client/public", item.href);
      expect(fs.statSync(file).size).toBe(item.bytes);
      expect(fs.readFileSync(file).subarray(0, 5).toString()).toBe("%PDF-");
      expect(
        fs
          .readFileSync(path.join(root, "client/public", item.sourceHref))
          .subarray(0, 2)
          .toString()
      ).toBe("PK");
    }
    const hub = render("/kennisplein").body;
    expect(hub).not.toContain("Bewaar in Bestanden");
    expect(hub).not.toContain("Bewerkbare bron (ODT)");
    expect(hub).not.toContain("Aanmeldfactsheet Zorgkompas Groep");
  });
  it("behoudt de nieuw bevestigde woonfeiten en veilige aanmeldgrenzen in zowel PDF als ODT", () => {
    for (const item of downloads) {
      const pdf = path.join(root, "client/public", item.href);
      const odt = path.join(root, "client/public", item.sourceHref);
      const texts = [
        execFileSync("pdftotext", [pdf, "-"], {
          encoding: "utf8",
          timeout: 10000,
        }),
        execFileSync("unzip", ["-p", odt, "content.xml"], {
          encoding: "utf8",
          timeout: 10000,
        }).replace(/<[^>]+>/g, " "),
      ].map(text => text.replace(/\s+/g, " "));
      for (const text of texts) {
        const linde = text.match(
          /De Linde\s*·\s*Babberich\.?\s*([\s\S]*?)De Eik/
        )?.[1];
        expect(linde).toBeDefined();
        expect(linde).toContain(
          "6 kamers in totaal: 3 kamers beneden en 3 studio’s boven"
        );
        expect(linde).not.toMatch(
          /zelfstandig|sanitair|badkamer|toilet|douche|keuken/i
        );
        expect(text).toMatch(
          /De Eik\s*·\s*Arnhem\.?\s*3 kamers in totaal, waaronder 1 zelfstandige studio met een eigen badkamer en toilet/
        );
        expect(text).toContain(
          "Aantallen zeggen niets over actuele beschikbaarheid"
        );
        expect(text).toContain("https://www.zorgkompasgroep.nl/aanmelden");
        expect(text).toContain(
          "nog geen formele aanmelding of toezegging van een plek"
        );
        expect(text).not.toMatch(
          /3 zelfstandige studio|eigen keuken|maximaal 6 jongeren/i
        );
      }
    }
  });
});

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import { pages, publicPaths } from "../client/src/content/site";
import { professionalsContent } from "../client/src/content/professional-quality";

function main(path: string) {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(Home) })
  ).match(/<main[\s\S]*?<\/main>/)![0];
}
function visibleText(html: string) {
  return html.replace(/<[^>]+>/g, " ");
}

function section(html: string, id: string) {
  const match = html.match(
    new RegExp(`<section[^>]* id="${id}"[^>]*>([\\s\\S]*?)<\\/section>`)
  );
  expect(match, `missing rendered section ${id}`).not.toBeNull();
  return match![1];
}

describe("targeted publication preparation without publication", () => {
  it("explains the organization, relational methods and actual towns without partner certification claims", () => {
    const html = main("/over-ons");
    for (const text of [
      "Onze visie",
      "Onze missie",
      "Onze kernwaarden",
      "Gentle Teaching",
      "presentiebenadering",
      "mentor of persoonlijk begeleider",
      "vaste aanspreekpunt",
      "persoonlijk begeleidingsplan",
      "evalueren",
      "Zelfstandigheid",
      "gemeenten",
      "scholen",
      "privacy",
      "Babberich",
      "Arnhem",
    ])
      expect(html).toContain(text);
    expect(html).toContain('href="/ons-team"');
    expect(visibleText(html)).not.toMatch(/gecertificeerd|erkend door|100%|8[,.]4/);
  });

  it("makes individual planning and evaluations explicit without inventing a universal duration", () => {
    const html = main("/werkwijze");
    expect(html).toContain("Wat staat er in een begeleidingsplan?");
    expect(html).toContain("Tijdens een evaluatie");
    expect(html).toContain(
      "mentor of persoonlijk begeleider je vaste aanspreekpunt"
    );
    expect(html).toContain("geen vaste trajectduur");
    expect(html).toContain("welke informatie gedeeld mag worden");
    expect(html).toContain(
      "Ook tussendoor kun je aangeven dat iets anders nodig is"
    );
    expect(html).not.toMatch(
      /na zes weken|iedere zes maanden|verplichte observatieperiode/
    );
  });

  it("gives parents useful routes and privacy-aware involvement", () => {
    const html = main("/voor-ouders");
    for (const text of [
      "12 tot 23 jaar",
      "De jongere centraal in wonen en begeleiding",
      "Dagelijks leven en doelen",
      "gezag of wettelijke vertegenwoordiging",
      "Betrokkenheid betekent niet automatisch toegang tot alle gegevens",
    ])
      expect(html).toContain(text);
    for (const href of [
      "/zorg-en-begeleiding",
      "/aanmelden",
      "/werkwijze",
      "/18-jaar-en-dan",
      "/klachten",
    ])
      expect(html).toContain(`href="${href}"`);
    expect(html).toContain('class="zk-audience-contact"');
    expect(html).not.toContain('class="contact-banner"');
  });

  it("renders the compact professional page with clear offer, collaboration and funding information", () => {
    const html = main("/voor-verwijzers");
    expect(html).not.toContain('class="zk-journey-links"');
    expect(html).toContain("Voor verwijzers &amp; gemeenten");
    expect(html).toContain("kleinschalige woonbegeleiding en ambulante ondersteuning");
    expect(html).toContain("Wonen met 24-uursbegeleiding");
    expect(html).toContain("Ambulante begeleiding");
    expect(html).toContain("Eén crisiskamer");
    expect(html).toContain("geen wakende nachtdienst");
    expect(html).toContain("Informeer rechtstreeks naar de actuele mogelijkheden");
    expect(html).not.toContain("acute crisissituatie of voor tijdelijke opvang na een crisis");
    expect(html).toContain("Doelgroep en passendheid");
    expect(html).toContain("De woonomgeving en veiligheid.");
    expect(html).toContain("Eerste overleg");
    expect(html).toContain("Passendheid");
    expect(html).toContain("Vervolgafspraken");
    expect(html).toContain("momenteel geen gemeentelijke contracten afgesloten");
    expect(html).toContain("PGB-aanvragen worden individueel beoordeeld");
    expect(html).toContain("Tarieven en productinformatie zijn op aanvraag beschikbaar");
    expect(html).toContain("SKJ-geregistreerde medewerkers");
    expect(html).toContain("GZ-psycholoog met BIG-registratie");
    expect(html).toContain("KvK 95320938");
    expect(html).toContain("AGB 98108646");
    expect(html).toContain("Bekijk PDF");
    expect(html).toContain("Bespreek een hulpvraag");
    expect(html).toContain("Informeer naar mogelijke plaatsing of crisisplaatsing");
    expect(html).toContain("Deel cliëntdossiers, BSN-nummers en medische gegevens niet");
    expect(html).not.toContain("crisisafdeling");
    expect(html).not.toContain("directe beschikbaarheid");
    expect(html.match(/class="faq-section"/g) || []).toHaveLength(0);
    expect(html).toContain("Vragen van gemeenten en verwijzers");
    const faq = html.match(/<section class="zk-pq-section zk-referrer-section zk-referrer-faq"[\s\S]*?<\/section>/)?.[0];
    expect(faq).toBeDefined();
    expect(faq?.match(/<details>/g)).toHaveLength(12);
    expect(html).not.toContain('class="topic-grid"');
  });

  it("separates three complaint routes, does not mandate an internal first step and qualifies KPZ", () => {
    const html = main("/klachten");
    expect(pages["/klachten"].topics!.map(item => item.title)).toEqual([
      "Over onze begeleiding via de Jeugdwet",
      "Over onze begeleiding via de Wmo",
      "Over een besluit van de gemeente",
    ]);
    for (const topic of pages["/klachten"].topics!) {
      expect(html).toContain(topic.title);
      expect(html).toContain(topic.text);
      expect(html).toContain(`href="${topic.href}"`);
    }
    for (const text of [
      "rechtstreeks naar de bevoegde onafhankelijke klachtencommissie",
      "bemiddeling is niet verplicht",
      "gratis onafhankelijke hulp",
      "toestemming van Zorgkompas is niet nodig",
      "actuele aansluiting en regeling",
      "Een verwijzing of logo bewijst die aansluiting niet",
      "Wkkgz) is niet automatisch",
      "Onafhankelijke cliëntondersteuning",
      "dient u nog geen klacht in",
      "bezwaarclausule en termijn",
      "vervangt dit bezwaar niet",
    ])
      expect(html).toContain(text);
    expect(html).not.toMatch(
      /wij zijn aangesloten|onze aansluiting bij|verplicht eerst|binnen zes weken/
    );
  });

  it("describes person-bound SKJ and does not infer organization status from logos", () => {
    const html = main("/ons-team");
    expect(html).toContain("De registratie hoort bij de professional");
    expect(html).toContain("niet bij de organisatie");
    expect(html).not.toMatch(/HKZ-gecertificeerd|SBB-erkend|certificering van de organisatie/);
  });

  it("places safe information-sharing and decision-making beside the enrolment explanation", () => {
    const html = main("/aanmelden");
    for (const text of [
      "Deel geen dossier, BSN of medische informatie",
      "mailconcept dat u zelf controleert en verstuurt",
      "wie over de hulp mag beslissen",
      "welke informatie gedeeld mag worden",
      "financieringsbesluit vervangt die afstemming niet",
      "nog geen formele aanmelding",
      "Een eerste vraag geeft geen toezegging over zorg, vergoeding of een plek",
      "moet duidelijk zijn of Zorgkompas binnen die route zorg kan leveren",
    ])
      expect(html).toContain(text);
  });

  it("distinguishes regular contact, agreed client emergency routes and 112 without invented hours", () => {
    const html = main("/contact");
    for (const text of [
      "Bereikbaarheid en spoed",
      "niet bij spoed",
      "spoedafspraken",
      "acuut levensgevaar",
      "Openbaar bezoekadres",
      "niet automatisch het adres van een woonplek",
      "noodzakelijke gevoelige",
      "Een directe reactie is niet gegarandeerd",
      "U controleert de tekst en verstuurt de e-mail zelf",
    ])
      expect(html).toContain(text);
    expect(html).toContain('href="tel:112"');
    expect(html).toContain("E-mail voorbereiden");
    expect(html).not.toMatch(
      /24\/7 bereikbaar|binnen één werkdag|maandag tot en met vrijdag/
    );
  });

  it("keeps meaningful route-specific SEO within practical length bounds", () => {
    expect(publicPaths).toHaveLength(35);
    for (const path of publicPaths) {
      expect(pages[path].title.length, `${path} title`).toBeGreaterThanOrEqual(
        30
      );
      expect(pages[path].title.length, `${path} title`).toBeLessThanOrEqual(65);
      expect(
        pages[path].description.length,
        `${path} description`
      ).toBeGreaterThanOrEqual(50);
      expect(
        pages[path].description.length,
        `${path} description`
      ).toBeLessThanOrEqual(160);
    }
    expect(pages["/"].title).toBe("Zorgkompas | Jeugdzorg Gelderland voor jongeren van 12–23 jaar");
    expect(pages["/"].description).toContain("ambulante begeleiding");
    expect(pages["/"].description).toContain("Gelderland");
    expect(pages["/locaties/de-linde"].title).toContain("Babberich");
    expect(pages["/locaties/de-eik"].title).toContain("Arnhem");
    expect(pages["/locaties/de-eik"].title).toContain("De Eik");
  });

  it("removes historical residential wording from all current page output", () => {
    for (const path of publicPaths) {
      expect(main(path)).not.toMatch(
        /bovenverdieping|3 eigen studio|3 zelfstandige studio|jeugdreclassering aanbieden/
      );
    }
  });
});

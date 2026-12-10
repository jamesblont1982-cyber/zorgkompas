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
    expect(html).not.toMatch(/gecertificeerd|erkend door|100%|8[,.]4/);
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
      "Kennismaken en aanmelden",
      "Begeleidingsplan en evaluaties",
      "gezag of wettelijke vertegenwoordiging",
      "niet in iedere situatie automatisch toegang",
    ])
      expect(html).toContain(text);
    for (const href of ["/zorg-en-begeleiding", "/aanmelden", "/werkwijze"])
      expect(html).toContain(`href="${href}"`);
  });

  it("renders equivalent professional night, plan, network and funding content with one central FAQ and source note", () => {
    const html = main("/voor-verwijzers");
    expect(html).toContain("Waar wilt u beginnen?");
    expect(html).toContain(
      "Kies via de hulpwijzer welke informatie u zoekt"
    );
    expect(html).toContain(
      "In een eerste overleg verkennen wij samen of onze begeleiding passend is"
    );
    expect(html).toContain(
      "wij kijken samen met u of de hulpvraag en benodigde ondersteuning aansluiten op ons aanbod"
    );
    expect(html).not.toContain("Eerste overleg verkent passendheid");
    const offer = section(html, "professionals-aanbod");
    expect(offer).toContain("Twee vormen van begeleiding");
    expect(offer).toContain("’s nachts is er een slaapdienst");
    expect(offer).toContain("Dit is geen wakende nachtdienst");
    expect(offer).toContain(
      "Bespreek met ons welke ondersteuning, ook in de nacht"
    );
    expect(offer).toContain("3 kamers beneden en 3 studio’s boven");
    expect(offer).toContain("De studio is één van de 3 kamers van De Eik");
    expect(offer).toContain("niet een extra kamer of afzonderlijk zorgproduct");

    const plan = section(html, "professionals-plan");
    for (const text of [
      "Gentle Teaching",
      "presentiebenadering",
      "mentor of persoonlijk begeleider",
      "Persoonlijke doelen",
      "Bij evaluaties",
      "wat moet worden bijgesteld",
      "geen vaste rapportagefrequentie, trajectduur of digitaal portaal beloofd",
      "Samen met ouders en netwerk",
      "leeftijd, bevoegdheid, toestemming en geldende regels",
      "niet automatisch toegang tot alle gegevens",
      "Illustratieve voorbeelden, geen vast programma",
    ])
      expect(plan).toContain(text);
    for (const item of professionalsContent.plan.coordination) {
      expect(plan).toContain(item.title);
      expect(plan).toContain(item.text);
    }

    const beforeStart = section(html, "professionals-voor-start");
    expect(beforeStart).toContain("wie mag over de hulp beslissen");
    expect(beforeStart).toContain("afgesproken veilige route");
    expect(beforeStart).toContain(
      "Bespreek eerst of Zorgkompas binnen die route kan leveren"
    );

    const funding = section(html, "professionals-financiering");
    for (const text of [
      "Stem de financiering vooraf af",
      "Stem ook af wie de zorg betaalt",
      "Stem per route en gemeente met ons af welke leveringsafspraken gelden",
      "Jeugdhulp loopt niet automatisch door tot 23 jaar",
      "leeftijd alleen geeft geen recht op een vervolgroute",
      "Zorgkompas Groep heeft op dit moment nog geen gemeentelijke contracten afgesloten",
      "toekomstige samenwerkingsmogelijkheden en afspraken met gemeenten",
      "Aanmelden op basis van een PGB is mogelijk",
      "Een PGB-aanvraag leidt niet automatisch tot acceptatie of een start",
      "Tarieven en aanvullende productinformatie verstrekken wij uitsluitend op aanvraag",
      "Er staan daarom geen bedragen of prijslijsten op deze website",
      "Een eerste contact, verwijzing of PGB-aanvraag is geen toezegging",
    ])
      expect(funding).toContain(text);

    expect(html.match(/class="faq-section"/g) || []).toHaveLength(1);
    for (const item of pages["/voor-verwijzers"].faq!) {
      expect(html.split(`<summary>${item.question}`).length - 1).toBe(1);
      expect(html).toContain(item.answer);
    }
    expect(html).toContain(
      "Wij bespreken ook of Zorgkompas binnen die route kan leveren"
    );
    const sources = html.match(/<p class="source-note">([\s\S]*?)<\/p>/g)!;
    expect(sources).toHaveLength(1);
    for (const source of pages["/voor-verwijzers"].sources!) {
      expect(sources[0]).toContain(`href="${source.href}"`);
      expect(sources[0]).toContain(source.label);
    }
    expect(sources[0]).toContain(
      "Bespreek uw zorgroute met uw gemeente of verwijzer"
    );
    const documents = section(html, "professionals-documenten");
    for (const text of [
      "Welke informatie en documenten zijn er?",
      "Openbaar op deze website",
      "Informatie en route-uitleg",
      "geen formeel kwaliteitscertificaat of eigen beleidsregeling",
      "Niet openbaar gepubliceerd",
      "Vraag ons welke actuele afspraken of documenten op de betreffende begeleiding van toepassing zijn",
    ])
      expect(documents).toContain(text);
    expect(documents).not.toMatch(
      /HKZ-gecertificeerd|aangesloten bij Klachtenportaal Zorg|eigen meldcode is openbaar beschikbaar/
    );
    expect(documents).not.toContain('class="zk-document"');
    expect(documents).not.toContain("Aanmeldfactsheet Zorgkompas Groep");
    // The rich component replaces the old three-card block; no duplicated topics.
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
    const html = main("/kwaliteit");
    expect(html).toContain("Een SKJ-registratie is persoonsgebonden");
    expect(html).toContain("niet een certificering van de organisatie");
    expect(html).toContain("de vereiste registratie hangt af van de taken");
    expect(html).toContain('href="https://skjeugd.nl/professionals/"');
    expect(html).toContain(
      "logo van Klachtenportaal Zorg (KPZ) bewijst op zichzelf geen actuele aansluiting"
    );
    expect(html).not.toMatch(
      /onze SKJ-geregistreerde|HKZ-gecertificeerd|SBB-erkend/
    );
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
      "U controleert en verstuurt het zelf",
    ])
      expect(html).toContain(text);
    expect(html).toContain('href="tel:112"');
    expect(html).toContain("Open e-mailconcept");
    expect(html).not.toMatch(
      /24\/7 bereikbaar|binnen één werkdag|maandag tot en met vrijdag/
    );
  });

  it("keeps meaningful route-specific SEO within practical length bounds", () => {
    expect(publicPaths).toHaveLength(34);
    for (const path of publicPaths) {
      expect(pages[path].title.length, `${path} title`).toBeGreaterThanOrEqual(
        30
      );
      expect(pages[path].title.length, `${path} title`).toBeLessThanOrEqual(60);
      expect(
        pages[path].description.length,
        `${path} description`
      ).toBeGreaterThanOrEqual(50);
      expect(
        pages[path].description.length,
        `${path} description`
      ).toBeLessThanOrEqual(160);
    }
    expect(pages["/"].title).toBe("Jeugdzorg Gelderland voor jongeren | Zorgkompas");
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

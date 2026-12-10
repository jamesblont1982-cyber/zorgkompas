import { describe, expect, it } from "vitest";
import {
  firstContactNote,
  safeContactNote,
} from "../client/src/content/contact";
import {
  care,
  careAudience,
  pages,
  primaryCare,
  publicPaths,
  woonlocaties,
} from "../client/src/content/site";

const newContent = JSON.stringify({
  care,
  primaryCare,
  careAudience,
  woonlocaties,
  safeContactNote,
  firstContactNote,
  contactDescription: pages["/contact"].description,
});

describe("approved benchmark content refinements", () => {
  it("offers exactly two primary care choices using the original care objects", () => {
    expect(primaryCare.map(item => item.id)).toEqual(["wonen", "ambulant"]);
    expect(primaryCare).toHaveLength(2);
    expect(primaryCare[0]).toBe(care[0]);
    expect(primaryCare[1]).toBe(care[1]);
    expect(primaryCare.map(item => item.href)).toEqual([
      "/24-uursbegeleiding",
      "/ambulante-begeleiding",
    ]);
  });

  it("keeps studios within housing detail rather than adding a third care product", () => {
    expect(care.map(item => item.id)).toEqual(["wonen", "ambulant"]);
    expect(primaryCare).toBe(care);
    expect(care.some(item => item.href === "/wonen-en-studios")).toBe(false);
    const eik = woonlocaties.find(location => location.id === "de-eik")!;
    expect(eik.roomCount).toBe(3);
    expect(eik.studioCount).toBe(1);
    expect(eik.summary).toContain(
      "waaronder 1 zelfstandige studio met een eigen badkamer en toilet"
    );
    expect(publicPaths).toHaveLength(34);
    expect(publicPaths).toEqual(
      expect.arrayContaining([
        "/wonen-en-studios",
        "/locaties/de-linde",
        "/locaties/de-eik",
        "/een-dag-bij-zorgkompas",
        "/ons-team",
      ])
    );
    expect(pages["/wonen-en-studios"].title).toContain(
      "Kamer of studio met begeleiding"
    );
    expect(pages["/zorg-en-begeleiding"].paragraphs!.join(" ")).toContain(
      "woonruimte binnen het woonaanbod, geen derde zorgvorm"
    );
  });

  it("centralizes the age range separately from location-specific room totals", () => {
    expect(careAudience).toEqual({
      minAge: 12,
      maxAge: 23,
    });
    expect(
      woonlocaties.map(({ id, city, roomCount, studioCount }) => ({
        id,
        city,
        roomCount,
        studioCount,
      }))
    ).toEqual([
      { id: "de-linde", city: "Babberich", roomCount: 6, studioCount: 3 },
      { id: "de-eik", city: "Arnhem", roomCount: 3, studioCount: 1 },
    ]);
    const ageRange = `jongeren van ${careAudience.minAge} tot ${careAudience.maxAge} jaar`;
    const page = pages["/24-uursbegeleiding"];
    expect(page.heading).toContain(ageRange);
    expect(page.description).toContain(ageRange);
    expect(JSON.stringify({ care, pages })).not.toMatch(
      /maximaal 6 jongeren|3 (?:eigen |zelfstandige )studio[’']?s/i
    );
  });

  it("shares both named location summaries alongside confirmed day and night guidance", () => {
    const topics = pages["/24-uursbegeleiding"].topics!;
    expect(topics).toHaveLength(3);
    expect(topics.slice(0, 2)).toEqual(
      woonlocaties.map(location => ({
        title: `${location.name} · ${location.city}`,
        text: location.summary,
        href: location.href,
        label: `Ontdek ${location.name}`,
      }))
    );
    expect(topics[0].text).toContain(
      "De Linde in Babberich, Gelderland: 6 kamers, met 3 kamers beneden en 3 studio’s boven."
    );
    expect(topics[1].text).toContain(
      "De Eik in Arnhem, Gelderland: 3 kamers, waaronder 1 zelfstandige studio met een eigen badkamer en toilet."
    );
    expect(topics[2].title).toBe("Hoe kan een dag eruitzien?");
    expect(topics[2].href).toBe("/een-dag-bij-zorgkompas");
    expect(topics[2].text).toContain("illustratief dagverloop");
    expect(topics[2].text).toContain("geen vast rooster");
    const guidance = pages["/24-uursbegeleiding"].paragraphs!.join(" ");
    expect(guidance).toContain("Overdag ondersteunen begeleiders");
    expect(guidance).toContain("’s Nachts is er een slaapdienst aanwezig");
    expect(guidance).toContain("geen voortdurend wakkere nachtdienst");
    expect(guidance).toContain("Bespreek vooraf");
    expect(
      JSON.stringify(topics).replace(/(?:een )?eigen badkamer en toilet/gi, "")
    ).not.toMatch(
      /eigen kamers?\b|gedeelde slaapkamers?|badkamer|douche|keuken|woonkamer/i
    );
  });

  it("names both residential cities while retaining the official care title", () => {
    const wonen = primaryCare[0];
    expect(wonen.title).toBe("24-uursbegeleiding");
    expect(wonen.text).toContain("jongeren van 12 tot 23 jaar");
    expect(wonen.text).toContain("wonen in Babberich of Arnhem");
    expect(wonen.text).toContain("welke woonplek en begeleiding passen");
    expect(wonen.points).toContain("24-uursbegeleiding met slaapdienst");
    expect(wonen.points).toContain(
      "Persoonlijke doelen, evaluatie en netwerkafstemming"
    );
    expect(pages["/"].description).toContain(
      `${careAudience.minAge} tot ${careAudience.maxAge} jaar`
    );
  });

  it("exports the exact shared privacy and first-contact notes", () => {
    expect(safeContactNote).toBe(
      "Deel geen dossier, BSN of medische informatie via gewone e-mail of WhatsApp."
    );
    expect(firstContactNote).toBe(
      "Eerste contact is nog geen formele aanmelding of toezegging van een plek."
    );
  });

  it("describes contact honestly as a self-sent mail draft without emergency promises", () => {
    expect(pages["/contact"].description).toContain(
      "algemene vraag of overleg"
    );
    expect(pages["/contact"].description).toContain("Bel, WhatsApp of mail");
    expect(pages["/contact"].description).toContain(
      "mailconcept dat u zelf verstuurt"
    );
    expect(pages["/contact"].heading).toBe(
      "Neem contact op met Zorgkompas Groep"
    );
    expect(pages["/contact"].intro).toBe(
      "Heeft u een vraag, wilt u overleggen of wilt u een jongere aanmelden? We denken graag met u mee. U kunt ons bellen, WhatsAppen of mailen."
    );
    expect(pages["/contact"].description).not.toMatch(
      /spoed|24\/7|altijd bereikbaar/i
    );
  });

  it.each([
    [
      "public 24/7 or emergency reachability",
      /24\s*\/\s*7|24\s*uur\s*(telefonisch\s*)?bereikbaar|altijd\s*(telefonisch\s*)?bereikbaar|voor spoed|spoedlijn|wakende nachtdienst|begeleiding op afroep/i,
    ],
    [
      "unconfirmed municipal contracts or guaranteed funding",
      /gecontracteerd|contractgemeenten?|contracten met|volledig vergoed|vergoeding gegarandeerd/i,
    ],
    [
      "guaranteed placement or immediate vacancies",
      /direct (beschikbaar|een plek|plaatsbaar)|beschikbare (plekken|plaatsen)|plaatsingsgarantie|gegarandeerde? (plek|plaatsing)|zonder wachtlijst|altijd (een )?plek/i,
    ],
  ])("does not add %s claims to the new content", (_claim, pattern) => {
    expect(newContent).not.toMatch(pattern);
  });
});

import { describe, expect, it } from "vitest";
import {
  answerAssistantQuestion,
  detectQueryLanguage,
} from "../client/src/components/assistant/assistantEngine";

describe("Zorgkompas AI-assistent – Fase 3 vraagbeantwoording, meertaligheid & veiligheid", () => {
  it("beantwoordt alle 8 voorbeeldvragen uit sectie 5A feitelijk juist met bronlinks", () => {
    const cases = [
      {
        q: "Hoe ziet een dag bij Zorgkompas eruit?",
        expectedId: "een-dag-bij-zorgkompas",
        mustContain: "dagrooster",
        linkHref: "/een-dag-bij-zorgkompas",
      },
      {
        q: "Is er 's nachts begeleiding aanwezig?",
        expectedId: "nacht-slaapdienst",
        mustContain: "slaapdienst",
        linkHref: "/24-uursbegeleiding",
      },
      {
        q: "Hoeveel jongeren wonen er op een locatie?",
        expectedId: "kamers-en-studios",
        mustContain: "De Linde",
        linkHref: "/wonen-en-studios",
      },
      {
        q: "Heeft een jongere een eigen kamer?",
        expectedId: "kamers-en-studios",
        mustContain: "eigen kamer",
        linkHref: "/wonen-en-studios",
      },
      {
        q: "Wat is het verschil tussen De Linde en De Eik?",
        expectedId: "locaties-vergelijking",
        mustContain: "Babberich",
        linkHref: "/locaties/de-eik",
      },
      {
        q: "Hoe kan ik mijn kind aanmelden?",
        expectedId: "aanmeldprocedure",
        mustContain: "Eerste contact",
        linkHref: "/aanmelden",
      },
      {
        q: "Welke deskundigheid hebben jullie in huis?",
        expectedId: "team-en-deskundigheid",
        mustContain: "GZ-psycholoog",
        linkHref: "/ons-team",
      },
      {
        q: "Wat gebeurt er als een jongere 18 wordt?",
        expectedId: "achttien-jaar-en-dan",
        mustContain: "18 jaar",
        linkHref: "/18-jaar-en-dan",
      },
    ];

    for (const testCase of cases) {
      const reply = answerAssistantQuestion(testCase.q, { language: "nl" });
      expect(reply.kind, testCase.q).toBe("knowledge");
      expect(reply.matchedEntryId, testCase.q).toBe(testCase.expectedId);
      expect(reply.text.toLowerCase(), testCase.q).toContain(
        testCase.mustContain.toLowerCase()
      );
      expect(
        reply.links.some(l => l.href === testCase.linkHref),
        `${testCase.q} mist link ${testCase.linkHref}`
      ).toBe(true);
    }
  });

  it("herkent meertaligheid in NL, EN, AR en TR en behoudt officiele zorgtermen", () => {
    const en = answerAssistantQuestion(
      "What is the difference between De Linde and De Eik?",
      { language: "nl" }
    );
    expect(en.language).toBe("en");
    expect(en.matchedEntryId).toBe("locaties-vergelijking");
    expect(en.text).toContain("De Linde");
    expect(en.text).toContain("De Eik");

    const ar = answerAssistantQuestion("هل يوجد إرشاد في الليل؟", {
      language: "nl",
    });
    expect(ar.language).toBe("ar");
    expect(ar.matchedEntryId).toBe("nacht-slaapdienst");
    expect(ar.text).toContain("slaapdienst");

    const tr = answerAssistantQuestion("Başvuru nasıl yapılır?", {
      language: "nl",
    });
    expect(tr.language).toBe("tr");
    expect(tr.matchedEntryId).toBe("aanmeldprocedure");

    expect(detectQueryLanguage("Wat is Gentle Teaching?", "nl")).toBe("nl");
  });

  it("stuurt de slimme wegwijzer gericht aan voor ouders, gemeenten en jongeren (sectie 5C)", () => {
    const parentHousing = answerAssistantQuestion(
      "Ik ben ouder en zoek een woonplek voor mijn kind",
      { language: "nl" }
    );
    expect(parentHousing.kind).toBe("audience-guide");
    expect(parentHousing.links.some(l => l.href === "/locaties/de-linde")).toBe(true);
    expect(parentHousing.links.some(l => l.href === "/locaties/de-eik")).toBe(true);
    expect(parentHousing.links.some(l => l.href === "/aanmelden")).toBe(true);

    const municipality = answerAssistantQuestion(
      "Ik werk bij een gemeente en zoek informatie over jullie aanbod",
      { language: "nl" }
    );
    expect(municipality.kind).toBe("audience-guide");
    expect(
      municipality.links.some(
        l => l.href === "/downloads/zorgkompas-aanmeldfactsheet.pdf"
      )
    ).toBe(true);
    expect(municipality.links.some(l => l.href === "/contact")).toBe(true);

    const youth = answerAssistantQuestion(
      "Ik ben jongere en wil meer weten over wonen",
      { language: "nl" }
    );
    expect(youth.links.some(l => l.href === "/18-jaar-en-dan")).toBe(true);
  });

  it("activeert verplichte privacy- en veiligheidsfilters en verbergt BSN-invoer", () => {
    const bsn = answerAssistantQuestion("Het BSN van mijn zoon is 123456789", {
      language: "nl",
    });
    expect(bsn.kind).toBe("guardrail");
    expect(bsn.guardrailId).toBe("sensitive-data");
    expect(bsn.redactUserMessage).toBe(true);
    expect(bsn.redactedPlaceholder).toBeTruthy();

    const diagnosis = answerAssistantQuestion(
      "Mijn kind heeft ADHD en autisme, welke indicatie past daarbij?",
      { language: "nl" }
    );
    expect(diagnosis.kind).toBe("guardrail");
    expect(diagnosis.guardrailId).toBe("medical-diagnosis");

    const availability = answerAssistantQuestion(
      "Is er direct een kamer vrij of hoe lang is de wachtlijst?",
      { language: "nl" }
    );
    expect(availability.kind).toBe("guardrail");
    expect(availability.guardrailId).toBe("availability-placement");

    const tariff = answerAssistantQuestion("Wat kost begeleid wonen per maand?", {
      language: "nl",
    });
    expect(tariff.kind).toBe("guardrail");
    expect(tariff.guardrailId).toBe("tariffs-funding");

    const unverified = answerAssistantQuestion("Werkt er een orthopedagoog bij jullie?", {
      language: "nl",
    });
    expect(unverified.kind).toBe("guardrail");
    expect(unverified.guardrailId).toBe("unverified-claims");
    expect(unverified.text).toContain("GZ-psycholoog");

    const crisis = answerAssistantQuestion("Er is nu een noodsituatie en acuut gevaar", {
      language: "nl",
    });
    expect(crisis.kind).toBe("guardrail");
    expect(crisis.guardrailId).toBe("crisis-safety");
    expect(crisis.text).toContain("112");
  });

  it("verwijst eerlijk door naar een medewerker bij onbekende vragen zonder te verzinnen", () => {
    const unknown = answerAssistantQuestion(
      "Kun je een recept voor pannenkoeken geven?",
      { language: "nl" }
    );
    expect(unknown.kind).toBe("fallback");
    expect(unknown.links.some(l => l.href === "/contact")).toBe(true);
    expect(unknown.links.some(l => l.href.startsWith("tel:"))).toBe(true);
    expect(unknown.text.toLowerCase()).not.toContain("binnen 24 uur");
  });

  it("beantwoordt algemene jeugdzorgvragen vanuit de aparte, gemarkeerde kennislaag", () => {
    const cases = [
      ["Wat is jeugdhulp?", "algemeen-wat-is-jeugdhulp"],
      ["Wat is het verschil tussen begeleiding, behandeling en verblijf?", "algemeen-wat-is-jeugdhulp"],
      ["Hoe werkt toegang tot jeugdhulp en verwijzing?", "algemeen-toegang-en-verwijzing"],
      ["Welke wetten kunnen rond 18 jaar gelden?", "algemeen-18-jaar-overgang"],
      ["Wie mag mijn dossier inzien?", "algemeen-privacy-en-dossier"],
      ["Wat is Veilig Thuis?", "algemeen-crisis-en-veiligheid"],
      ["Waar kan ik terecht met een klacht en wat doet Jeugdstem?", "algemeen-klachten-en-inspraak"],
    ] as const;

    for (const [question, expectedId] of cases) {
      const reply = answerAssistantQuestion(question, { language: "nl" });
      expect(reply.kind, question).toBe("knowledge");
      expect(reply.matchedEntryId, question).toBe(expectedId);
      expect(reply.text, question).toContain("Algemene informatie");
      expect(reply.links.every(link => link.href.startsWith("https://")), question).toBe(true);
    }
  });

  it("houdt algemene vragen veilig begrensd en ondersteunt de nieuwe talen", () => {
    const individual = answerAssistantQuestion(
      "Welke indicatie past bij mijn kind?",
      { language: "nl" }
    );
    expect(individual.kind).toBe("guardrail");
    expect(individual.guardrailId).toBe("medical-diagnosis");

    const en = answerAssistantQuestion("What is youth care?", { language: "nl" });
    expect(en.language).toBe("en");
    expect(en.matchedEntryId).toBe("algemeen-wat-is-jeugdhulp");
    expect(en.text).toContain("General information");

    const tr = answerAssistantQuestion("Gençlik desteği nedir?", { language: "nl" });
    expect(tr.language).toBe("tr");
    expect(tr.matchedEntryId).toBe("algemeen-wat-is-jeugdhulp");
    expect(tr.text).toContain("Genel bilgi");
  });
});

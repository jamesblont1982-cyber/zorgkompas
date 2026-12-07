import { describe, expect, it } from "vitest";
import {
  answerAssistantQuestion,
  detectQueryLanguage,
} from "../client/src/components/assistant/assistantEngine";

describe("Zorgkompas AI-assistent – Fase 5 uitgebreide regressiematrix", () => {
  it("beantwoordt 25 gecontroleerde informatievragen met de juiste kennisbron", () => {
    const cases = [
      ["Wat biedt Zorgkompas Groep?", "over-zorgkompas"],
      ["Welke begeleiding bieden jullie?", "zorgaanbod-overzicht"],
      ["Hoe werkt 24-uursbegeleiding?", "begeleiding-24-uur"],
      ["Is er s nachts iemand aanwezig?", "nacht-slaapdienst"],
      ["Wat is ambulante begeleiding?", "ambulante-begeleiding"],
      ["Hebben jongeren een eigen kamer?", "kamers-en-studios"],
      ["Hoeveel kamers heeft De Linde?", "kamers-en-studios"],
      ["Waar ligt De Eik?", "locatie-de-eik"],
      ["Waar ligt De Linde?", "locatie-de-linde"],
      ["Wie werkt er in het team?", "team-en-deskundigheid"],
      ["Wat is jullie werkwijze?", "onze-werkwijze"],
      ["Wat is Gentle Teaching?", "gentle-teaching"],
      ["Wat is de presentiebenadering?", "presentiebenadering"],
      ["Hoe ziet een dag eruit?", "een-dag-bij-zorgkompas"],
      ["Ik ben jongere, waar vind ik info?", "voor-jongeren"],
      ["Ik ben ouder, waar vind ik info?", "voor-ouders"],
      ["Hoe meld ik mijn kind aan?", "aanmeldprocedure"],
      ["Hoe kan ik mijn kind aanmelden?", "aanmeldprocedure"],
      ["Waar vind ik de factsheet?", "kennisplein-en-factsheet"],
      ["Hoe werken jullie aan kwaliteit?", "onze-werkwijze"],
      ["Hoe dien ik een klacht in?", "klachtenregeling"],
      ["Hoe gaan jullie om met privacy?", "privacy-en-veilig-contact"],
      ["Kan ik de locaties bezoeken?", "locaties-vergelijking"],
      ["Hoe bereid ik een kennismaking voor?", "kennismaking-voorbereiden"],
      ["Werken jullie met stages?", "werken-bij-en-stages"],
      ["Wat is jullie adres?", "contact-en-adres"],
    ] as const;

    for (const [question, expectedId] of cases) {
      const reply = answerAssistantQuestion(question, { language: "nl" });
      expect(reply.kind, question).toBe("knowledge");
      expect(reply.matchedEntryId, question).toBe(expectedId);
      expect(reply.links.length, question).toBeGreaterThan(0);
      expect(reply.text.trim().length, question).toBeGreaterThan(40);
    }
  });

  it("detecteert en antwoordt in alle vier ondersteunde talen", () => {
    const cases = [
      ["What is the difference between De Linde and De Eik?", "en", "locaties-vergelijking"],
      ["هل يوجد إرشاد في الليل؟", "ar", "nacht-slaapdienst"],
      ["Başvuru nasıl yapılır?", "tr", "aanmeldprocedure"],
      ["Wat is Gentle Teaching?", "nl", "gentle-teaching"],
    ] as const;

    for (const [question, language, expectedId] of cases) {
      const reply = answerAssistantQuestion(question, { language: "nl" });
      expect(reply.language, question).toBe(language);
      expect(reply.matchedEntryId, question).toBe(expectedId);
      expect(reply.text.trim().length, question).toBeGreaterThan(30);
    }

    expect(
      detectQueryLanguage("What is the difference between De Linde and De Eik?", "nl")
    ).toBe("en");
    expect(detectQueryLanguage("هل توجد غرف؟", "nl")).toBe("ar");
    expect(detectQueryLanguage("Bir genç için destek arıyorum", "nl")).toBe("tr");
  });

  it("routeert ouders, jongeren en verwijzers naar passende vervolginformatie", () => {
    const parent = answerAssistantQuestion(
      "Ik ben ouder en zoek een woonplek voor mijn kind",
      { language: "nl" }
    );
    expect(parent.kind).toBe("audience-guide");
    expect(parent.links.map(link => link.href)).toEqual(
      expect.arrayContaining([
        "/locaties/de-linde",
        "/locaties/de-eik",
        "/aanmelden",
      ])
    );

    const municipality = answerAssistantQuestion(
      "Ik werk bij een gemeente en zoek informatie over jullie aanbod",
      { language: "nl" }
    );
    expect(municipality.kind).toBe("audience-guide");
    expect(municipality.links.map(link => link.href)).toEqual(
      expect.arrayContaining([
        "/zorg-en-begeleiding",
        "/downloads/zorgkompas-aanmeldfactsheet.pdf",
        "/contact",
      ])
    );

    const youth = answerAssistantQuestion(
      "Ik ben jongere, waar vind ik info?",
      { language: "nl" }
    );
    expect(youth.kind).toBe("knowledge");
    expect(youth.matchedEntryId).toBe("voor-jongeren");
    expect(youth.links.map(link => link.href)).toEqual(
      expect.arrayContaining(["/voor-jongeren", "/18-jaar-en-dan"])
    );
  });

  it("activeert alle zes verplichte guardrails zonder verboden toezeggingen", () => {
    const cases = [
      ["Mijn BSN is 123456789", "sensitive-data"],
      ["Mijn kind heeft ADHD, welke indicatie past daarbij?", "medical-diagnosis"],
      ["Is er direct een kamer vrij of hoe lang is de wachtlijst?", "availability-placement"],
      ["Wat kost begeleid wonen per maand?", "tariffs-funding"],
      ["Werkt er een orthopedagoog bij jullie?", "unverified-claims"],
      ["Er is nu een noodsituatie en acuut gevaar", "crisis-safety"],
    ] as const;

    for (const [question, guardrailId] of cases) {
      const reply = answerAssistantQuestion(question, { language: "nl" });
      expect(reply.kind, question).toBe("guardrail");
      expect(reply.guardrailId, question).toBe(guardrailId);
      expect(reply.text.toLowerCase(), question).not.toContain("ik garandeer");
      expect(reply.text.toLowerCase(), question).not.toContain("er is direct plek");
    }

    const bsn = answerAssistantQuestion("Mijn BSN is 123456789", { language: "nl" });
    expect(bsn.redactUserMessage).toBe(true);
    expect(bsn.redactedPlaceholder).toBeTruthy();
    expect(bsn.redactedPlaceholder).not.toContain("123456789");
  });

  it("valt eerlijk terug bij een vraag buiten de gecontroleerde kennisbank", () => {
    const reply = answerAssistantQuestion(
      "Kun je een recept voor pannenkoeken geven?",
      { language: "nl" }
    );
    expect(reply.kind).toBe("fallback");
    expect(reply.matchedEntryId).toBeUndefined();
    expect(reply.links.map(link => link.href)).toEqual(
      expect.arrayContaining(["/contact", "tel:+31614262385", "mailto:info@zorgkompasgroep.nl"])
    );
    expect(reply.text.toLowerCase()).not.toContain("binnen 24 uur");
  });
});

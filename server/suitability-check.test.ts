import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import {
  evaluateSuitability,
  resultContent,
  suitabilityQuestions,
  type SuitabilityAnswers,
} from "../client/src/components/site/SuitabilityCheck";
import { professionalsContent } from "../client/src/content/professional-quality";

const baseAnswers: SuitabilityAnswers = {
  age: "within",
  indication: "yes",
  reindication: "yes",
  "day-activity": "yes",
  motivation: "yes",
  treatment: "yes",
  "acute-psychiatry": "no",
  safety: "yes",
  addiction: "yes",
  nursing: "yes",
  intensity: "protected",
  crisis: "yes",
  "debt-support": "yes",
};

function markup(path = "/voor-verwijzers") {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(Home) })
  );
}

function withAnswer(id: string, value: string): SuitabilityAnswers {
  return { ...baseAnswers, [id]: value };
}

describe("suitability check", () => {
  it("returns green only when all relevant conditions are positive", () => {
    expect(evaluateSuitability(baseAnswers)).toBe("green");
  });

  it("returns orange for incomplete or uncertain information", () => {
    for (const [id, value] of [
      ["age", "over"],
      ["age", "unknown"],
      ["indication", "unknown"],
      ["reindication", "unknown"],
      ["day-activity", "unknown"],
      ["motivation", "unknown"],
      ["treatment", "unknown"],
      ["acute-psychiatry", "unknown"],
      ["safety", "unknown"],
      ["addiction", "unknown"],
      ["nursing", "unknown"],
      ["intensity", "unknown"],
      ["crisis", "unknown"],
      ["debt-support", "unknown"],
      ["day-activity", "no"],
    ]) {
      expect(evaluateSuitability(withAnswer(id, value)), `${id}=${value}`).toBe("orange");
    }
  });

  it("returns red for every hard exclusion scenario", () => {
    for (const [id, value] of [
      ["age", "under"],
      ["motivation", "no"],
      ["acute-psychiatry", "yes"],
      ["safety", "no"],
      ["addiction", "no"],
      ["nursing", "no"],
      ["intensity", "no"],
      ["crisis", "no"],
      ["debt-support", "no"],
    ]) {
      expect(evaluateSuitability(withAnswer(id, value)), `${id}=${value}`).toBe("red");
    }
  });

  it("keeps reduced motivation with a coercive framework potentially discussable", () => {
    expect(evaluateSuitability(withAnswer("motivation", "coercive"))).toBe("green");
  });

  it("supports ambulant care when protected living is not needed", () => {
    expect(evaluateSuitability(withAnswer("intensity", "ambulant"))).toBe("green");
  });

  it("keeps multiple unknown answers in consultation rather than rejection", () => {
    expect(evaluateSuitability({
      ...baseAnswers,
      age: "unknown",
      treatment: "unknown",
      intensity: "unknown",
      safety: "unknown",
    })).toBe("orange");
  });

  it("does not treat age above 23 as an automatic exclusion", () => {
    expect(evaluateSuitability(withAnswer("age", "over"))).toBe("orange");
  });

  it("keeps exactly thirteen policy-relevant questions and splits the age answers", () => {
    expect(suitabilityQuestions).toHaveLength(13);
    expect(suitabilityQuestions[0].options.map(option => option.label)).toEqual([
      "Ja, 12 tot en met 23 jaar",
      "Nee, jonger dan 12 jaar",
      "Ouder dan 23 jaar",
      "Leeftijd is nog niet bekend",
    ]);
    expect(suitabilityQuestions.map(question => question.id)).toEqual([
      "age",
      "indication",
      "reindication",
      "day-activity",
      "motivation",
      "treatment",
      "acute-psychiatry",
      "safety",
      "addiction",
      "nursing",
      "intensity",
      "crisis",
      "debt-support",
    ]);
    expect(suitabilityQuestions[1].help).toContain("verstandelijke, psychische en/of sociale problematiek");
    expect(suitabilityQuestions[10].options.map(option => option.value)).toEqual([
      "ambulant",
      "protected",
      "no",
      "unknown",
    ]);
  });

  it("provides a clear non-admission disclaimer and next step for every result", () => {
    for (const result of Object.values(resultContent)) {
      expect(result.text).toBeTruthy();
      expect(result.nextStep).toBeTruthy();
    }
    expect(resultContent.red.text).toContain("geen automatische afwijzing");
    expect(resultContent.orange.title).toBe("Eerst overleg nodig");
    expect(resultContent.green.title).toBe("Mogelijk passend");
  });

  it("renders the title, first question, progress indicator and privacy wording in SSR", () => {
    const html = markup();
    expect(html).toContain("Is Zorgkompas passend voor deze jongere?");
    expect(html).toContain("Samen werken aan passende jeugdhulp.");
    expect(html).not.toContain("S amen werken aan passende jeugdhulp");
    expect(html).toContain("Vraag 1 van 13");
    expect(html).toContain("Valt de jongere binnen de belangrijkste doelgroep van 12 tot en met 23 jaar?");
    expect(html).toContain("worden niet opgeslagen of verstuurd");
    expect(html).toContain("Deel geen persoonsgegevens");
    expect(html).toContain("Vorige");
    expect(html).toContain("Volgende vraag");
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain('id="professionals-passendheid"');
    expect(html).toContain('id="professionals-aanmelden"');
  });

  it("keeps one set of six clickable topic blocks above the suitability check", () => {
    const html = markup();
    const navigations = [...html.matchAll(/<nav class="zk-pq-overview zk-pq-overview--referrer"[\s\S]*?<\/nav>/g)];
    expect(navigations).toHaveLength(1);
    const suitabilityIndex = html.indexOf('class="zk-suitability-check"');
    const navigation = navigations[0][0];
    expect(html.indexOf(navigation)).toBeLessThan(suitabilityIndex);
    expect(navigation.match(/<li class="zk-referrer-overview-item">/g)).toHaveLength(6);
    for (const [id, label] of [
      ["professionals-aanbod", "Zorgaanbod"],
      ["professionals-passendheid", "Doelgroep &amp; passendheid"],
      ["professionals-aanmelden", "Aanmelden &amp; samenwerken"],
      ["professionals-financiering", "Financiering &amp; kwaliteit"],
      ["professionals-contact", "Contact"],
      ["suitability-check", "Interactieve eerste indicatie"],
    ]) {
      expect(navigation).toContain(`href="#${id}"`);
      expect(navigation).toContain(label);
    }
    expect(html).toContain('id="suitability-check"');
  });

  it("renders verified availability, admission details and at least ten referrer FAQs", () => {
    const html = markup();
    expect(html).toContain("Actuele beschikbaarheid: op aanvraag.");
    expect(html).toContain("Beoordeling");
    expect(html).toContain("Vervolgafspraken");
    expect(html).toContain("Mogelijke plaatsing");
    const faq = html.match(/<section class="zk-pq-section zk-referrer-section zk-referrer-faq"[\s\S]*?<\/section>/)?.[0];
    expect(faq).toBeDefined();
    expect(faq?.match(/<details>/g)).toHaveLength(4);
    expect(faq).toContain("Bekijk alle veelgestelde vragen");
    expect(faq).toContain('aria-expanded="false"');
    const visibleFaqDetails = faq?.match(/<details>[\s\S]*?<\/details>/g) ?? [];
    expect(visibleFaqDetails).toHaveLength(4);
    for (const detail of visibleFaqDetails) {
      expect(detail).toMatch(/<summary>[\s\S]*<\/summary>/);
      expect(detail).toMatch(/<p>[\s\S]*<\/p>/);
    }
    for (const item of professionalsContent.faq.items) {
      expect(item.question.length).toBeGreaterThan(0);
      expect(item.answer.length).toBeGreaterThan(0);
    }
    expect(professionalsContent.faq.items).toHaveLength(12);
    expect(html.match(/<section class="faq-section"/g) ?? []).toHaveLength(0);
    expect(html).not.toContain("Veeg of gebruik de pijlen");
    expect(html).not.toContain("1 / 0");
  });

  it("renders the official separate inclusion and exclusion policy disclosures", () => {
    const html = markup();
    const policy = html.match(/<section class="zk-pq-section zk-referrer-section zk-referrer-policy"[\s\S]*?<\/section>/)?.[0];
    expect(policy).toBeDefined();
    expect(policy).toContain("In- en exclusiebeleid Jeugdwet");
    expect(policy?.match(/<details>/g)).toHaveLength(2);
    expect(policy).toContain("Inclusiecriteria");
    expect(policy).toContain("Exclusiecriteria");
    expect(policy).toContain("geldige Jeugdwet-indicatie");
    expect(policy).toContain("jonger dan 12 jaar");
    expect(policy).toContain("acute ontregeling");
    expect(policy).toContain("actief suïcidaal gedrag");
    expect(policy).toContain("schuldhulpverlening");
  });

  it("keeps the application route free of dossier uploads", () => {
    const admissionHtml = markup("/aanmelden");
    const contactHtml = markup("/contact");
    expect(admissionHtml).not.toContain('type="file"');
    expect(contactHtml).not.toContain('type="file"');
    expect(contactHtml).toContain("Deel geen dossier, BSN");
    expect(contactHtml).toContain("eigen mailprogramma");
  });

  it("does not add browser storage, network calls or a public API route", () => {
    const html = markup();
    expect(html).not.toContain("localStorage");
    expect(html).not.toContain("sessionStorage");
    expect(html).not.toContain("fetch(");
    expect(suitabilityQuestions).toHaveLength(13);
  });
});

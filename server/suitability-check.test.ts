import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import {
  evaluateSuitability,
  suitabilityQuestions,
  type SuitabilityAnswers,
} from "../client/src/components/site/SuitabilityCheck";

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
  intensity: "yes",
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
      ["age", "over-or-unknown"],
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
      ["day-activity", "no"],
    ]) {
      expect(evaluateSuitability(withAnswer(id, value)), `${id}=${value}`).toBe("red");
    }
  });

  it("keeps reduced motivation with a coercive framework potentially discussable", () => {
    expect(evaluateSuitability(withAnswer("motivation", "coercive"))).toBe("green");
  });

  it("renders the title, first question, progress indicator and privacy wording in SSR", () => {
    const html = markup();
    expect(html).toContain("Is Zorgkompas passend voor deze jongere?");
    expect(html).toContain("Vraag 1 van 13");
    expect(html).toContain("Valt de jongere binnen de belangrijkste doelgroep van 12 tot 23 jaar?");
    expect(html).toContain("worden niet opgeslagen of verstuurd");
    expect(html).toContain("Deel geen persoonsgegevens");
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toContain('id="professionals-passendheid"');
    expect(html).toContain('id="professionals-aanmelden"');
  });

  it("adds the same five clickable topic blocks above the suitability check", () => {
    const html = markup();
    const navigations = [...html.matchAll(/<nav class="zk-pq-overview zk-pq-overview--referrer"[\s\S]*?<\/nav>/g)];
    expect(navigations).toHaveLength(2);
    const suitabilityIndex = html.indexOf('class="zk-suitability-check"');
    const secondNavigation = navigations[1][0];
    expect(html.indexOf(secondNavigation)).toBeLessThan(suitabilityIndex + 500);
    expect(secondNavigation.match(/<li class="zk-referrer-overview-item">/g)).toHaveLength(5);
    for (const [id, label] of [
      ["professionals-aanbod", "Zorgaanbod"],
      ["professionals-passendheid", "Doelgroep &amp; passendheid"],
      ["professionals-aanmelden", "Aanmelden &amp; samenwerken"],
      ["professionals-financiering", "Financiering &amp; kwaliteit"],
      ["professionals-contact", "Contact"],
    ]) {
      expect(secondNavigation).toContain(`href="#${id}"`);
      expect(secondNavigation).toContain(label);
    }
  });

  it("does not add browser storage, network calls or a public API route", () => {
    const html = markup();
    expect(html).not.toContain("localStorage");
    expect(html).not.toContain("sessionStorage");
    expect(html).not.toContain("fetch(");
    expect(suitabilityQuestions).toHaveLength(13);
  });
});

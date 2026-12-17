import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import { pages } from "../client/src/content/site";

function markup(path = "/24-uursbegeleiding") {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(Home) })
  );
}

const page = pages["/24-uursbegeleiding"];

describe("confirmed 24-hour residential care", () => {
  it("retains the official heading and names both locations and the age range without promising a vacancy", () => {
    const html = markup();
    expect((html.match(/<h1[\s>]/g) || []).length).toBe(1);
    expect(page.heading).toBe(
      "24-uursbegeleiding voor jongeren van 12 tot 23 jaar"
    );
    expect(html).toContain(`<h2>${page.heading}</h2>`);
    expect(page.heading).toContain("jongeren van 12 tot 23 jaar");
    expect(page.description).toContain("jongeren van 12 tot 23 jaar");
    expect(page.intro).toContain("De Linde in Babberich");
    expect(page.intro).toContain("De Eik in Arnhem");
    expect(page.description).toContain("Babberich of Arnhem");
    expect(JSON.stringify(page)).not.toMatch(
      /maximaal 6 jongeren|6 beschikbare|direct beschikbaar|direct een plek/i
    );
  });

  it("describes De Linde in Babberich with six rooms across two floors", () => {
    const location = page.topics![0];
    expect(location.title).toBe("De Linde · Babberich");
    expect(location.href).toBe("/locaties/de-linde");
    for (const text of ["6 kamers", "3 kamers beneden", "3 studio’s boven"]) {
      expect(location.text).toContain(text);
    }
    expect(markup()).toContain(location.text);
  });

  it("does not claim private or shared bedrooms anywhere in public copy or metadata", () => {
    expect(
      JSON.stringify(pages).replace(/(?:een )?eigen badkamer en toilet/gi, "")
    ).not.toMatch(/eigen kamers?\b|gedeelde slaapkamers?/i);
    expect(markup()).not.toMatch(/eigen kamers?\b|gedeelde slaapkamers?/i);
    expect(
      JSON.stringify(pages).replace(/(?:een )?eigen badkamer en toilet/gi, "")
    ).not.toMatch(
      /3 (?:eigen |zelfstandige )studio[’']?s|eigen keuken|gedeelde (?:badkamer|keuken|woonkamer)|eigen badkamer|badkamer met douche/i
    );
    expect(JSON.stringify(page)).toContain(
      "1 zelfstandige studio met een eigen badkamer en toilet"
    );
  });

  it("describes De Eik in Arnhem with one studio included in its three rooms", () => {
    const location = page.topics![1];
    expect(location.title).toBe("De Eik · Arnhem");
    expect(location.href).toBe("/locaties/de-eik");
    for (const text of [
      "3 kamers",
      "waaronder 1 zelfstandige studio met een eigen badkamer en toilet",
    ]) {
      expect(location.text).toContain(text);
    }
    expect(markup()).toContain(location.text);
  });

  it("explains the sleeping night duty without claiming a waking duty or call procedure", () => {
    expect(page.paragraphs!.join(" ")).toContain(
      "’s Nachts is er een slaapdienst aanwezig"
    );
    expect(page.paragraphs!.join(" ")).toContain(
      "Overdag ondersteunen begeleiders"
    );
    expect(page.paragraphs!.join(" ")).toContain(
      "geen voortdurend wakkere nachtdienst"
    );
    expect(page.paragraphs!.join(" ")).toContain(
      "Bespreek vooraf welke ondersteuning en bereikbaarheidsafspraken"
    );
    for (const paragraph of page.paragraphs!)
      expect(markup()).toContain(paragraph);
    expect(markup()).toContain("’s Nachts is er een slaapdienst aanwezig");
    expect(JSON.stringify(page)).not.toMatch(
      /wakende nachtdienst|24\/7 begeleiding beschikbaar|wakker maken|oproepsysteem/i
    );
    const studioQuestion = page.faq!.find(item =>
      item.question.includes("eigen studio")
    )!;
    expect(studioQuestion.answer).toContain(
      "Een studio is een woonruimte; 24-uursbegeleiding is de ondersteuning"
    );
    expect(studioQuestion.answer).toContain(
      "De zelfstandige studio van De Eik heeft een eigen badkamer en toilet"
    );
    expect(studioQuestion.answer).toContain("onderdeel van het woonaanbod");
    expect(studioQuestion.answer).toContain("Welke begeleiding en afspraken");
    expect(studioQuestion.answer).toContain("bespreken we vooraf");
    expect(markup()).toContain(studioQuestion.answer);
    expect(studioQuestion.answer).not.toMatch(
      /slaapdienst|wakende nachtdienst/i
    );
  });

  it("offers separate contact and enrolment links in the hero before the body", () => {
    const html = markup();
    const continuation = html.match(
      /<div class="container hero-continuation">([\s\S]*?)<\/div>\s*<div class="container sub-content">/
    )![1];
    expect(continuation).toContain('href="/contact"');
    expect(continuation).toContain("Bespreek of deze woonvorm past");
    expect(continuation).toContain('href="/aanmelden"');
    expect(continuation).toContain("Zo werkt aanmelden");
    expect(html.indexOf("hero-continuation")).toBeLessThan(
      html.indexOf("sub-content")
    );
  });

  it("keeps practical daily examples, both locations, guidance and all six FAQs", () => {
    for (const text of [
      "op tijd opstaan",
      "koken",
      "boodschappen",
      "wassen",
      "geld",
      "contact",
      "school",
      "werk",
    ]) {
      expect(page.paragraphs!.join(" ")).toContain(text);
    }
    expect(page.topics).toHaveLength(3);
    expect(page.faq).toHaveLength(6);
    const day = page.topics![2];
    expect(day.title).toBe("Hoe kan een dag eruitzien?");
    expect(day.text).toContain("illustratief dagverloop");
    expect(day.text).toContain("Jouw afspraken en doelen bepalen");
    expect(day.text).toContain("geen vast rooster");
    expect(day.href).toBe("/een-dag-bij-zorgkompas");
    expect(markup()).toContain(day.text);
    expect(markup()).toContain(`href="${day.href}"`);
    for (const question of [
      "Hoe weet ik of deze woonvorm past?",
      "Wat kan ik voorbereiden voor een kennismaking?",
      "Wat is het verschil met een eigen studio?",
    ]) {
      expect(page.faq!.some(item => item.question === question)).toBe(true);
    }
  });

  it("explains the confirmed mentor or personal support worker as a point of contact", () => {
    const item = page.faq!.find(
      item => item.question === "Wie is mijn vaste aanspreekpunt?"
    )!;
    expect(item.answer).toContain("mentor of persoonlijk begeleider");
    expect(item.answer).toContain("vast aanspreekpunt");
    expect(markup()).toContain(item.answer);
  });

  it("makes visits and weekends individual agreements within the young person's care plan", () => {
    for (const question of [
      "Kan ik familie of vrienden ontvangen?",
      "Kan ik in het weekend naar huis?",
    ]) {
      const item = page.faq!.find(item => item.question === question)!;
      expect(item.answer).toContain("in overleg");
      expect(item.answer).toContain("eigen zorgplan");
      expect(item.answer).toContain("jouw situatie");
      expect(item.answer).not.toMatch(
        /altijd welkom|ieder weekend|vaste bezoekuren|altijd naar huis/i
      );
      expect(markup()).toContain(item.answer);
    }
  });

  it("does not add the page-specific hero to home or other subpages", () => {
    for (const path of [
      "/",
      "/ambulante-begeleiding",
      "/wonen-en-studios",
      "/aanmelden",
    ]) {
      const html = markup(path);
      expect(html).not.toContain("care24-hero-actions");
      expect(html).not.toContain("care24-page");
    }
    const html = markup();
    expect(html.indexOf('class="quality-section"')).toBeLessThan(
      html.indexOf('<footer class="site-footer"')
    );
  });
});

import { describe, expect, it } from "vitest";
import { pages, publicPaths } from "../client/src/content/site";

const affectedPaths = [
  "/24-uursbegeleiding",
  "/ambulante-begeleiding",
  "/wonen-en-studios",
  "/werkwijze",
  "/voor-jongeren",
  "/voor-ouders",
  "/voor-verwijzers",
  "/aanmelden",
];

describe("source-based care content", () => {
  it.each(affectedPaths)(
    "has distinct, usable practical questions on %s",
    path => {
      const questions = pages[path].faq;
      expect(questions?.length).toBeGreaterThanOrEqual(2);
      expect(new Set(questions!.map(item => item.question)).size).toBe(
        questions!.length
      );
      for (const item of questions!) {
        expect(item.question.trim().length).toBeGreaterThan(15);
        expect(item.answer.trim().length).toBeGreaterThan(80);
      }
    }
  );

  it("does not turn the 12–23 doelgroep into automatic extended youth care", () => {
    const faq = pages["/voor-jongeren"].faq!.find(item =>
      item.question.includes("18 jaar")
    )!;
    expect(faq.answer).toContain("stopt meestal bij 18 jaar");
    expect(faq.answer).toContain("onder voorwaarden");
    expect(faq.answer).toContain("gaat niet vanzelf");
    expect(faq.answer).toContain("maximaal 23 jaar");
    expect(faq.answer).toContain("gemeente of verwijzer");
    expect(
      pages["/voor-jongeren"].sources!.some(source =>
        source.href.endsWith("/vanuit-de-jeugdwet")
      )
    ).toBe(true);
  });

  it("keeps public routes and provider-specific services separate from the source material", () => {
    const retainedPaths = [
      "/",
      "/zorg-en-begeleiding",
      "/24-uursbegeleiding",
      "/ambulante-begeleiding",
      "/wonen-en-studios",
      "/over-ons",
      "/werkwijze",
      "/voor-jongeren",
      "/voor-ouders",
      "/voor-verwijzers",
      "/aanmelden",
      "/locaties",
      "/locaties/de-linde",
      "/locaties/de-eik",
      "/werken-bij",
      "/contact",
      "/mijn-verhaal",
      "/privacy",
      "/cookiebeleid",
      "/klachten",
      "/toegankelijkheid",
      "/18-jaar-en-dan",
      "/kennisplein",
      "/informatie-documenten",
      "/zoeken",
      "/kennisplein/categorie-1",
      "/kennisplein/categorie-2",
      "/kennisplein/categorie-3",
      "/kennisplein/categorie-4",
      "/kennisplein/categorie-5",
      "/kennisplein/categorie-6",
      "/kennisplein/categorie-7",
      "/kennisplein/categorie-8",
    ];
    expect(retainedPaths).toHaveLength(33);
    expect(publicPaths).toHaveLength(41);
    expect(new Set(publicPaths).size).toBe(41);
    expect([...publicPaths].sort()).toEqual(
      [
        ...retainedPaths,
        "/een-dag-bij-zorgkompas",
        "/ons-team",
        "/kennisplein/wat-is-jeugdzorg",
        "/kennisplein/wanneer-begeleiding-jongere",
        "/kennisplein/begeleid-wonen-jongeren",
        "/kennisplein/aanmelding-jeugdzorg",
        "/kennisplein/jeugdhulp-of-jeugdzorg",
        "/kennisplein/begeleiding-18-tot-23-jaar",
      ].sort()
    );
    for (const path of publicPaths) expect(pages[path]).toBeDefined();
    expect(publicPaths).not.toContain("/404");
    const content = JSON.stringify(affectedPaths.map(path => pages[path]));
    expect(content).not.toMatch(/IWIB|Next Level|NextLevel|Pluryn/i);
    for (const path of affectedPaths) {
      for (const source of pages[path].sources || []) {
        expect(new URL(source.href).hostname).toBe("www.regelhulp.nl");
      }
    }
  });
});

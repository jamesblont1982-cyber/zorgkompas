import { describe, expect, it } from "vitest";
import { render } from "../client/src/entry-server";
import { pages } from "../client/src/content/site";

const html = render("/voor-ouders").body;
const hero = html.match(/<section class="sub-hero parents-hero"[\s\S]*?<\/section>/)?.[0] || "";

describe("Ouders & naasten hero", () => {
  it("renders the supplied heading and introduction exactly once in its labelled hero", () => {
    expect(hero).toContain('aria-labelledby="parents-hero-title"');
    expect(hero).toContain('id="parents-hero-title">Ouders &amp; naasten: samen betrokken.</h1>');
    expect(hero).toContain(pages["/voor-ouders"].intro);
    expect(hero.match(/<h1\b/g)).toHaveLength(1);
    expect(hero).toContain('aria-label="Broodkruimelnavigatie"');
  });

  it("offers three 16:9 image variants without lazy loading the hero", () => {
    expect(hero).toContain('media="(max-width: 600px)"');
    expect(hero).toContain('media="(max-width: 1023px)"');
    for (const variant of ["mobile", "tablet", "desktop"]) {
      expect(hero).toContain(`/images/parents/ouders-naasten-20261211-${variant}.webp`);
    }
    expect(hero).toContain('width="1024" height="576"');
    expect(hero).toContain('fetchPriority="high"');
    expect(hero).not.toContain('loading="lazy"');
    expect(hero).toContain('alt="Een jongere en twee vrouwen in gesprek in een warme, huiselijke woonkamer"');
  });

  it("retains involvement, communication, privacy and contact information below the hero", () => {
    const content = html.split('<div class="container sub-content">')[1];
    expect(content).toContain("Samen houden we zicht op wat de jongere nodig heeft");
    expect(content).toContain("De jongere centraal in wonen en begeleiding");
    expect(content).toContain('href="/contact#contact-vraag"');
    expect(content).toContain('href="/aanmelden"');
    expect(content).toContain("toestemming");
    expect(content).toContain("contactmomenten");
  });

  it("does not introduce the parents hero or its image into other page bodies", () => {
    for (const path of Object.keys(pages).filter(path => path !== "/voor-ouders")) {
      const other = render(path).body;
      expect(other).not.toContain("parents-hero");
      expect(other).not.toContain("ouders-naasten-20261211");
    }
  });
});

import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { render } from "../client/src/entry-server";
import { heroCopy } from "../client/src/content/hero-copy";
import { heroImages } from "../client/src/content/hero-images";

function hero(path: string) {
  const html = render(path).body;
  return html.match(/<section class="sub-hero eighteen-hero[^\"]*"[\s\S]*?<\/section>/)?.[0] ?? "";
}

describe("mobile hero text refinement", () => {
  it("marks the long supplied titles without changing their words or images", () => {
    for (const path of ["/voor-jongeren", "/voor-verwijzers"]) {
      const html = hero(path);
      expect(html).toContain('data-hero-title-length="long"');
      expect(html).toContain(heroCopy[path].title.split(" ").slice(1).join(" "));
      expect(html).toContain(heroCopy[path].subtitle);
      expect(html).toContain(heroImages[path].src);
      expect(html).toContain(heroImages[path].mobileSrc);
      expect(html).not.toContain("<br");
      expect(html).not.toContain("&shy;");
    }
    expect(hero("/voor-verwijzers")).toContain('data-hero-copy-length="long"');
    expect(hero("/voor-jongeren")).not.toContain('data-hero-copy-length="long"');
    expect(hero("/locaties/de-linde")).toContain('data-hero-title-length="short"');
  });

  it("handles future long titles centrally rather than through a route-specific exception", () => {
    const path = "/werkwijze";
    const original = heroCopy[path];
    try {
      heroCopy[path] = { ...original, title: "Samen op weg naar jouw volgende stap" };
      const html = hero(path);
      expect(html).toContain('data-hero-title-length="long"');
      expect(html).toContain("op weg naar jouw volgende stap");
      expect(html).toContain(original.subtitle);
      expect(html).toContain(heroImages[path].src);
    } finally {
      heroCopy[path] = original;
    }
  });

  it("keeps the referrer hero copy inside its panel at every breakpoint", () => {
    const css = readFileSync("client/src/components/site/SubpageHero.css", "utf8");
    const referrer = css.slice(
      css.indexOf('.subpage .uniform-hero[data-hero-page="referrers"]')
    );
    expect(referrer).toContain("box-sizing: border-box");
    expect(referrer).toContain("min-width: 0");
    expect(referrer).toContain("overflow: hidden");
    expect(referrer).toContain("max-width: min(100%, 22ch)");
    expect(referrer).toContain("max-width: 100%");
    expect(referrer).toContain("h1 .headline-first-word");
    expect(referrer).toContain("white-space: normal");
  });

  it("keeps the reference copy and confines new CSS to phone text, without clipping", () => {
    const reference = hero("/18-jaar-en-dan");
    expect(reference).toContain('src="/images/eighteen-hero-girl.webp"');
    expect(reference).toContain('id="eighteen-hero-title"');
    expect(reference).toContain("jaar, en dan?");
    expect(reference).toContain("Jouw toekomst. Jouw keuzes. Wij denken met je mee.");
    const css = readFileSync("client/src/components/site/SubpageHero.css", "utf8");
    const mobile = css.slice(css.indexOf("/* Text-only phone refinements."));
    expect(mobile).toContain("@media (max-width: 640px)");
    expect(mobile).toContain("overflow-wrap: normal");
    expect(mobile).toContain("word-break: normal");
    expect(mobile).toContain("hyphens: none");
    expect(mobile).toContain("text-wrap: balance");
    expect(mobile).not.toMatch(/(?:^|\n)\s*(?:width|height|min-height|padding|object-fit|object-position|display|position|background|font-family)\s*:/);
    expect(mobile).not.toMatch(/line-clamp|text-overflow|overflow:\s*hidden|@media\s*\(min-width/);
  });
});

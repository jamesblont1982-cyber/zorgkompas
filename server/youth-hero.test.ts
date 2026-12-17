import { describe, expect, it } from "vitest";
import { statSync } from "node:fs";
import { render } from "../client/src/entry-server";
import { heroImages } from "../client/src/content/hero-images";
import { heroCopy } from "../client/src/content/hero-copy";

describe("supplied youth hero", () => {
  it("uses the exact requested copy and photograph inside the existing central hero", () => {
    const html = render("/voor-jongeren").body;
    const hero = html.match(/<section class="sub-hero eighteen-hero uniform-hero"[\s\S]*?<\/section>/)?.[0];
    expect(hero).toBeDefined();
    expect(hero).toContain('id="subpage-hero-title"');
    expect(hero).toContain("leven. Jouw keuzes. Jouw toekomst.");
    expect(hero).toContain("Een plek waar je jezelf kunt ontwikkelen, ontdekken en groeien.");
    expect(hero).toContain('class="eighteen-hero-panel"');
    expect(hero).toContain('fetchPriority="high"');
    for (const variant of ["desktop", "tablet", "mobile"]) {
      expect(hero).toContain(`/images/youth/jongeren-20261211-${variant}.webp`);
    }
  });

  it("keeps every part outside the hero and requested second photo unchanged", () => {
    const image = heroImages["/voor-jongeren"];
    const copy = heroCopy["/voor-jongeren"];
    let before: string;
    try {
      heroImages["/voor-jongeren"] = {
        src: "/images/locations/de-linde/04-slaapkamer-20261211.webp",
        mobileSrc: "/images/locations/de-linde/04-slaapkamer-20261211-mobile.webp",
        width: 1672, height: 941,
        alt: "Slaapkamer van De Linde met bed, kledingkast en planten",
      };
      heroCopy["/voor-jongeren"] = { title: "Voor jou", subtitle: "Jouw vragen. Jouw doelen. Wij denken mee." };
      before = render("/voor-jongeren").body;
    } finally {
      heroImages["/voor-jongeren"] = image;
      heroCopy["/voor-jongeren"] = copy;
    }
    const outsideHero = (html: string) => html
      .replace(/<section class="sub-hero eighteen-hero uniform-hero"[\s\S]*?<\/section>/, "")
      .replace(/<figure class="zk-audience-welcome-image">[\s\S]*?<\/figure>/, "")
      .replace(/<link\b[^>]*rel="preload"[^>]*as="image"[^>]*\/>/g, "");
    expect(outsideHero(render("/voor-jongeren").body)).toBe(outsideHero(before!));
  });

  it("keeps the reference, referrers and other bedroom-backed routes intact", () => {
    expect(render("/18-jaar-en-dan").body).toContain('src="/images/eighteen-hero-girl.webp"');
    expect(heroImages["/voor-verwijzers"].src).toBe("/images/referrers/verwijzers-gemeenten-20261211-desktop.webp");
    expect(heroCopy["/voor-verwijzers"].title).toBe("Samen werken aan passende jeugdhulp.");
    expect(heroImages["/kennisplein"].src).toBe("/images/heroes/over-ons/kennisplein-20261214.jpeg");
    const figure = render("/voor-jongeren").body.match(/<figure class="zk-audience-welcome-image">[\s\S]*?<\/figure>/)?.[0];
    for (const src of [heroImages["/voor-jongeren"].src, heroImages["/voor-jongeren"].tabletSrc!, heroImages["/voor-jongeren"].mobileSrc!]) {
      expect(figure).toContain(src);
    }
    expect(figure).toContain('loading="lazy"');
    expect(figure).toContain('aspect-ratio:16 / 9;height:auto');
    expect(figure).toContain("Een ontspannen moment in een groene omgeving.");
  });

  it("serves lightweight local responsive variants with a descriptive alt", () => {
    const image = heroImages["/voor-jongeren"];
    expect(image.alt).toContain("donker krullend haar");
    expect(image.alt).toContain("donkere hoodie");
    expect(image.width).toBe(1600);
    expect(image.height).toBe(901);
    for (const src of [image.src, image.tabletSrc!, image.mobileSrc!]) {
      expect(statSync(`client/public${src}`).size).toBeLessThan(100 * 1024);
    }
    expect(statSync(`client/public${image.mobileSrc}`).size).toBeLessThan(40 * 1024);
  });
});

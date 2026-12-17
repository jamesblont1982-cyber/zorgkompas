import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, statSync } from "node:fs";
import { render } from "../client/src/entry-server";
import { pages } from "../client/src/content/site";
import { heroImages } from "../client/src/content/hero-images";
import { heroCopy } from "../client/src/content/hero-copy";

describe("central reference-based subpage heroes", () => {
  it("uses the central reference layout and keeps all existing titles, introductions and breadcrumb links", () => {
    for (const [path, page] of Object.entries(pages)) {
      if (path === "/" || path === "/18-jaar-en-dan") continue;
      const html = render(path).body;
      expect(html, path).toContain('class="sub-hero eighteen-hero uniform-hero"');
      expect(html, path).toContain('aria-labelledby="subpage-hero-title"');
      expect(html, path).toContain('class="eighteen-hero-panel"');
      expect(html, path).toContain('class="eighteen-hero-lead"');
      expect(html, path).toContain(page.heading.replaceAll("&", "&amp;"));
      expect(html, path).toContain(`class="headline-first-word"`);
      expect(html, path).toContain(heroCopy[path].title.split(" ").slice(1).join(" ").replaceAll("&", "&amp;"));
      expect(html, path).toContain('class="container hero-continuation"');
      expect(html, path).toContain('aria-label="Broodkruimelnavigatie"');
      expect(html, path).toContain('fetchPriority="high"');
    }
  });
  it("keeps the exact existing reference image, visible copy and reference-only classes", () => {
    const html = render("/18-jaar-en-dan").body;
    expect(html).toContain('class="sub-hero eighteen-hero"');
    expect(html).not.toContain("uniform-hero");
    expect(html).toContain('src="/images/eighteen-hero-girl.webp" width="1600" height="901"');
    expect(html).toContain('id="eighteen-hero-title"');
    expect(html).toContain("jaar, en dan?");
    expect(html).toContain("Jouw toekomst. Jouw keuzes. Wij denken met je mee.");
    expect(html).toContain("Voor jongeren, ouders en naasten. Een voorlichtingsbijeenkomst over de stap naar 18 jaar.");
  });
  it("retains the approved parent photograph and exact copy, without changing page content", () => {
    const html = render("/voor-ouders").body;
    expect(html).toContain("ouders-naasten-20261211-desktop.webp");
    expect(html).toContain("ouders-naasten-20261211-mobile.webp");
    expect(html).not.toContain("hero-uniform/");
    expect(html).toContain("Ouders &amp; naasten: samen betrokken.");
    expect(html).toContain("Ook voor u zijn wij er. Met aandacht, open communicatie en samenwerking werken we samen aan de ontwikkeling van uw kind.");
    expect(html).toContain("Samen houden we zicht op wat de jongere nodig heeft");
    expect(html).toContain("contactmomenten");
    expect(html).toContain("toestemming");
  });
  it("reuses each audience hero photograph for its second photo", () => {
    const parents = render("/voor-ouders").body;
    const figure = parents.match(/<figure class="zk-audience-welcome-image">[\s\S]*?<\/figure>/)?.[0];
    expect(figure).toBeDefined();
    for (const src of [heroImages["/voor-ouders"].src, heroImages["/voor-ouders"].mobileSrc, heroImages["/voor-ouders"].tabletSrc]) {
      expect(figure).toContain(src);
    }
    expect(figure).toContain('loading="lazy"');
    expect(figure).toContain('aspect-ratio:16 / 9;height:auto');
    expect(figure).not.toContain("de-linde/02-woonkamer.webp");
    const youth = render("/voor-jongeren").body.match(/<figure class="zk-audience-welcome-image">[\s\S]*?<\/figure>/)?.[0];
    expect(youth).toContain(heroImages["/voor-jongeren"].src);
    expect(youth).toContain("Een ontspannen moment in een groene omgeving.");
  });
  it("maps every non-reference subpage to an existing local public asset", () => {
    for (const path of Object.keys(pages).filter(p=>p!=="/" && p!=="/18-jaar-en-dan")) {
      const image=heroImages[path];
      expect(image,path).toBeDefined();
      for (const src of [image.src,image.mobileSrc,image.tabletSrc].filter(Boolean)) {
        expect(existsSync(`client/public${src}`),String(src)).toBe(true);
      }
    }
  });
  it("retains existing care24 actions and genuine location attribution", () => {
    const html = render("/24-uursbegeleiding").body;
    expect(html).toContain("Bespreek of deze woonvorm past");
    expect(html).toContain("Zo werkt aanmelden");
    expect(heroImages["/locaties/de-linde"].src).toContain("de-linde/01-buitenaanzicht");
    expect(heroImages["/locaties/de-eik"].alt).toContain("geen locatiefoto van De Eik");
  });
  it("uses one complete cover photograph behind the translucent reference panel, not a right-side canvas", () => {
    const css=readFileSync("client/src/components/site/SubpageHero.css","utf8");
    expect(css).toContain("object-fit: cover");
    expect(css).toContain("object-fit: contain");
    for (const path of Object.keys(pages).filter(p=>p!=="/")) {
      const html=render(path).body;
      expect(html,path).not.toContain("hero-uniform/");
      expect(html,path).toContain('class="eighteen-hero-image"');
    }
  });
  it("serves a lightweight mobile De Eik environment image while retaining its original desktop source", () => {
    const image=heroImages["/locaties/de-eik"];
    const html=render("/locaties/de-eik").body;
    expect(image.src).toBe("/omgeving/arnhem-jansplaats.webp");
    expect(image.mobileSrc).toBe("/omgeving/arnhem-jansplaats-hero-mobile.webp");
    expect(html).toContain('<source media="(max-width: 640px)" srcSet="/omgeving/arnhem-jansplaats-hero-mobile.webp"');
    expect(statSync(`client/public${image.mobileSrc}`).size).toBeLessThan(64*1024);
    expect(image.alt).toContain("geen locatiefoto van De Eik");
  });
  it("uses the supplied meeting photograph and exact referrer hero copy without replacing page content", () => {
    const html=render("/voor-verwijzers").body;
    expect(html).toContain("passende jeugdhulp.");
    expect(html).toContain("Een betrouwbare partner voor verwijzers en gemeenten. Samen zetten we ons in voor passende, veilige en doelgerichte jeugdhulp.");
    for(const variant of ["desktop","tablet","mobile"]) expect(html).toContain(`verwijzers-gemeenten-20261211-${variant}.webp`);
    expect(heroImages["/voor-verwijzers"].alt).toContain("blonde vrouw rechts");
    expect(html).toContain(pages["/voor-verwijzers"].heading.replaceAll("&","&amp;"));
    expect(html).toContain('class="container hero-continuation"');
  });
});

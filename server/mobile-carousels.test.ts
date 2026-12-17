import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { render } from "../client/src/entry-server";
import { partners } from "../client/src/content/partners";

describe("mobile carousels", () => {
  it("places all photo controls after the image and caption, keeping the original gallery", () => {
    const body = render("/locaties/de-linde").body;
    const controls = body.indexOf('class="linde-gallery-controls"');
    expect(controls).toBeGreaterThan(body.indexOf('class="linde-gallery-caption"'));
    for (const label of ["Vorige foto van De Linde", "Fotocarrousel pauzeren", "Volgende foto van De Linde"]) {
      expect(body.slice(controls)).toContain(`aria-label="${label}"`);
    }
    expect(body).toContain('aria-label="Fotocarrousel bedienen"');
    expect(body).toContain('aria-label="Open foto op volledig scherm: Buitenaanzicht van De Linde"');
    expect(body.match(/class="linde-gallery-dot(?: is-active)?"/g)).toHaveLength(6);
    expect(body).toContain("Neem een kijkje in onze woonlocatie");
    expect(body).toContain("huiselijke woonomgeving");
  });

  it("keeps a double partner row for seamless movement and an explicit reachable pause button", () => {
    const body = render("/").body;
    const section = body.match(/<section class="partners-section"[\s\S]*?<\/section>/)?.[0];
    expect(section).toBeDefined();
    expect(section).toContain('aria-controls="zorgkompas-partners-track"');
    expect(section).toContain("Partners pauzeren");
    expect(section?.match(/class="partners-row"/g)).toHaveLength(2);
    expect(section).toContain('class="partners-row" aria-hidden="true"');
    for (const partner of partners) {
      expect(section).toContain(`src="${partner.src}"`);
      expect(section).toContain(`alt="${partner.name.replaceAll("&", "&amp;")}"`);
    }
  });

  it("retains reduced-motion alternatives without disabling animation on all touchscreens", () => {
    const css = readFileSync("client/src/components/site/Partners.css", "utf8");
    expect(css).not.toContain("@media (pointer: coarse)");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("animation-play-state: paused");
    const galleryCss = readFileSync("client/src/components/site/LindeGallery.css", "utf8");
    expect(galleryCss).toContain("aspect-ratio: 4 / 3");
    expect(galleryCss).toContain("object-fit: contain");
  });
});

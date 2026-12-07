import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { render } from "../client/src/entry-server";
import { homeFaq, pages } from "../client/src/content/site";

const main = (path: string) =>
  render(path).body.match(/<main[\s\S]*?<\/main>/)![0];

describe("compacte homepageafsluiting", () => {
  it("verplaatst alle oorspronkelijke FAQ-antwoorden volledig naar zorg en begeleiding met één home-doorklik", () => {
    const html = main("/");
    const care = main("/zorg-en-begeleiding");
    expect(homeFaq).toHaveLength(4);
    expect(pages["/"].faq).toBeUndefined();
    expect(care.match(/id="faq-title"/g)).toHaveLength(1);
    expect(care.match(/class="faq-section"/g)).toHaveLength(1);
    for (const item of homeFaq) {
      expect(pages["/zorg-en-begeleiding"].faq).toContainEqual(item);
      expect(care.split(item.question)).toHaveLength(2);
      expect(care).toContain(item.answer.replace(/&/g, "&amp;"));
      expect(html).not.toContain(item.question);
      expect(html).not.toContain(item.answer.replace(/&/g, "&amp;"));
    }
    expect(html.match(/href="\/zorg-en-begeleiding#faq-title"/g)).toHaveLength(
      1
    );
    expect(html).not.toMatch(
      /faq-section|home-faq|<details|vacancy-preview|contact-start-steps/
    );
    expect(html).toContain("Voor wie zoekt u informatie?");
    expect(html.match(/class="home-jobs"/g)).toHaveLength(1);
    expect(html).not.toContain('class="home-contact"');
    expect(html.indexOf('class="home-jobs"')).toBeLessThan(
      html.indexOf('class="partners-section"')
    );
  });
  it("behoudt de afzonderlijke vacaturepagina en vijfstaps aanmeldroute zonder homepage-uitnodiging te dupliceren", () => {
    expect(main("/werken-bij")).toContain('class="subpage vacancies-page"');
    expect(main("/werken-bij")).not.toContain("home-jobs-inner");
    expect(main("/werken-bij")).not.toContain("vacancy-preview-inner");
    expect(main("/aanmelden").match(/id="aanmeldstap-/g)).toHaveLength(5);
  });
  it("scopeert alle vernieuwingsregels op de homepage en laat partners, kwaliteit, footer en subpagina’s onaangeroerd", () => {
    const css = readFileSync(
      "client/src/components/site/HomeRenewal.css",
      "utf8"
    );
    expect(css).toContain(".home-renewal .home-jobs");
    expect(css).toContain(".home-renewal .home-contact");
    expect(css).toContain("background: var(--mint-light)");
    expect(css).toMatch(/@media \(max-width: \d+px\)/);
    expect(css).toContain("prefers-reduced-motion");
    expect(css).toContain(".home-renewal h2,\n.home-renewal h3");
    expect(css).toContain(".home-renewal h2::after");
    for (const selector of [
      ".home-renewal .home-chapter h2",
      ".home-renewal .zk-help-guide h2",
      ".home-renewal .home-contact h2",
    ]) {
      expect(css).toContain(selector);
    }
    expect(css).not.toMatch(
      /(?:^|\n)\s*(?:body|\.site-footer|\.partners-section|\.vacancies-page|\.quality-section)\s*\{/
    );
    const selectors = [
      ...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{/g),
    ]
      .flatMap(match =>
        match[1]
          .trim()
          .split(",")
          .map(selector => selector.trim())
      )
      .filter(selector => !selector.startsWith("@"));
    expect(selectors.length).toBeGreaterThan(20);
    for (const selector of selectors) {
      expect(selector).toMatch(/^\.home-renewal(?:\s|[.:#[])/);
      expect(selector).not.toMatch(
        /partners-|quality-|site-footer|vacancies-page/
      );
    }
    const page = readFileSync("client/src/pages/Home.tsx", "utf8");
    const renewal = readFileSync(
      "client/src/components/site/HomeRenewal.tsx",
      "utf8"
    );
    expect(page + renewal).not.toContain("HomeEnding.css");
  });
});

import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { render, renderSitemap } from "../client/src/entry-server";
import { pages, publicPaths, site } from "../client/src/content/site";
import { search, index } from "../client/src/lib/site-search";
import { navigation } from "../client/src/content/navigation";
import { popularTopics } from "../client/src/content/findability";
import {
  locationGalleries,
  locationGalleryNote,
} from "../client/src/content/location-gallery";

const root = path.resolve(import.meta.dirname, "..");
const main = (route: string) =>
  render(route).body.match(/<main[\s\S]*?<\/main>/)![0];

describe("daadwerkelijke doorontwikkeling na 100-aanbiederbenchmark", () => {
  it("behoudt alle publieke routes en neemt de Kennisplein-categorieën mee", () => {
    expect(publicPaths).toHaveLength(35);
    expect(publicPaths).toEqual(
      expect.arrayContaining([
        "/een-dag-bij-zorgkompas",
        "/ons-team",
        "/24-uursbegeleiding",
        "/ambulante-begeleiding",
        "/wonen-en-studios",
        "/18-jaar-en-dan",
        "/zoeken",
        "/kennisplein",
        "/voor-verwijzers",
        "/contact",
        "/privacy",
        "/klachten",
      ])
    );
    const manifest = JSON.parse(
      fs.readFileSync(
        path.join(root, "client/public/manus-routes.json"),
        "utf8"
      )
    );
    const manifestPaths = manifest.routes.map((item: { path: string }) => item.path);
    expect(manifestPaths.filter((path: string) => path !== "/medewerkers").sort()).toEqual(
      [...publicPaths].sort()
    );
    expect(manifestPaths).toContain("/medewerkers");
    expect(renderSitemap().match(/<url>/g)).toHaveLength(33);
  });
  it.each(publicPaths)(
    "levert unieke metadata, hoofdinhoud en Preview-noindex op %s",
    route => {
      const result = render(route);
      expect(result.status).toBe(200);
      expect(result.body.match(/<h1[ >]/g)).toHaveLength(1);
      expect(result.head).toContain('content="noindex, nofollow"');
      expect(result.head).toContain(`${site.origin}${route}`);
      expect(pages[route].description.length).toBeGreaterThan(49);
    }
  );
  it("geeft nieuwe pagina's betekenisvolle eigen inhoud zonder fictieve personen of rooster", () => {
    expect(pages["/een-dag-bij-zorgkompas"].heading).toBe(
      "Een dag bij Zorgkompas"
    );
    const day = main("/een-dag-bij-zorgkompas");
    expect(day).toMatch(/illustratief|voorbeeld/i);
    expect(day).toMatch(/geen vast/i);
    expect(day).toContain("slaapdienst");
    expect(day).toMatch(/school|opleiding/i);
    expect(day).toMatch(/koken/i);
    expect(day).not.toMatch(/\b(?:07|08|09|12|17|18|20|22):00\b/);
    const team = main("/ons-team");
    expect(team).toMatch(/aanspreekpunt/);
    expect(team).toMatch(/ouders|naasten/);
    expect(team).not.toContain("stockportret");
  });
  it("ontsluit nieuwe routes in bestaande dropdowns, footer, kennisplein en lokale index", () => {
    expect(navigation).toHaveLength(5);
    expect(
      navigation.some(item =>
        item.children?.some(child => child.href === "/ons-team")
      )
    ).toBe(true);
    for (const route of ["/een-dag-bij-zorgkompas", "/ons-team"]) {
      expect(
        route === "/ons-team"
          ? navigation.some(item =>
              item.children?.some(child => child.href === route)
            )
          : render("/").body.includes(`href="${route}"`)
      ).toBe(true);
      expect(render("/").body).toContain(`href="${route}"`);
      expect(main("/kennisplein")).toContain("Kennis delen. Samen sterker.");
      expect(index.some(hit => hit.kind === "page" && hit.href === route)).toBe(
        true
      );
    }
  });
  it("maakt populaire onderwerpen bereikbaar zonder zoek-JavaScript", () => {
    const html = main("/zoeken");
    for (const topic of popularTopics)
      expect(html).toContain(`href="${topic.href}"`);
    expect(html).toContain("Direct naar een onderwerp");
  });
  it("legt kwaliteitsnormen uit zonder ze als eigen certificering te presenteren", () => {
    const html = main("/ons-team");
    for (const word of ["BIG", "SKJ", "kwaliteitsafspraken", "deskundigheid"])
      expect(html).toMatch(new RegExp(word, "i"));
    expect(html).not.toMatch(
      /HKZ-gecertificeerd|alle medewerkers hebben|jaarlijkse audit|100% tevreden/
    );
  });
  it("behoudt oorspronkelijke huisstijl, homepagekop, beelden en partneronderdeel", () => {
    const html = render("/").body;
    expect(pages["/"].heading).toBe(
      "Jeugdzorg in Gelderland voor jongeren van 12 tot 23 jaar"
    );
    expect(html).toContain("zorgkompas-home-hero-1600.webp");
    expect(html).toContain("home-care-grid");
    expect(html).toContain("Zorgkompas Groep Partners");
    expect(html).toContain('class="site-footer"');
    expect(html).toContain('href="https://wa.me/31614262385"');
  });
  it("structured data benoemt pagina en broodkruimels zonder Eik-adres of verzonnen credentials", () => {
    const head = render("/locaties/de-eik").head;
    const data = JSON.parse(
      head.match(/data-seo="page">([\s\S]*?)<\/script>/)![1]
    );
    expect(data["@graph"][0]["@type"]).toBe("WebPage");
    expect(
      data["@graph"][1].itemListElement.map(
        (item: { item: string }) => item.item
      )
    ).toEqual([
      `${site.origin}/`,
      `${site.origin}/locaties`,
      `${site.origin}/locaties/de-eik`,
    ]);
    expect(JSON.stringify(data)).not.toMatch(
      /streetAddress|openingHours|hasCredential|aggregateRating/
    );
  });
  it.each([
    ["kwaliteitsafspraken", "/ons-team"],
    ["Een dag bij Zorgkompas", "/een-dag-bij-zorgkompas"],
    ["deskundigheid", "/ons-team"],
  ])("indexeert eigen nieuwe bodytekst: %s", (query, route) => {
    expect(search(query).some(hit => hit.href === route)).toBe(true);
  });
  it("toont de zes afgesproken De Linde-foto's zonder badkamerfoto's in de afgesproken volgorde", () => {
    const gallery = locationGalleries["de-linde"];
    const html = main("/locaties/de-linde");
    expect(gallery.images).toHaveLength(6);
    expect(new Set(gallery.images.map(image => image.src)).size).toBe(6);
    expect(gallery.images.map(image => image.caption)).toEqual([
      "Buitenaanzicht van De Linde",
      "Gemeenschappelijke woonkamer van de woongroep",
      "Gemeenschappelijke keuken en eethoek",
      "Slaapkamer in de woongroep",
      "Studio op de eerste verdieping",
      "Zitruimte van de studio",
    ]);
    expect(html).toContain('class="linde-gallery"');
    expect(html).toContain("Neem een kijkje in onze woonlocatie");
    expect(html).toContain(gallery.images[0].src);
    expect(html).toContain("Fotocarrousel pauzeren");
    expect(html).not.toContain("07-slaapkamer-2.webp");
    expect(html).not.toContain("04-badkamer-wastafel-toilet.webp");
    expect(html).not.toContain("08-badkamer-douche.webp");
    expect(html).not.toContain("05-slaapkamer-1.webp");
    expect(html).not.toContain("06-zitruimte.webp");
    expect(html).not.toContain("09-slaapkamer-schuine-dak.webp");
    expect(html).not.toContain("Tijdelijke voorbeeldfotografie");
    for (const image of gallery.images) {
      expect(image.alt).not.toMatch(/voorbeeldfoto|geen echte locatiefoto/i);
      if (["linde-woonkamer", "linde-keuken-eethoek"].includes(image.id)) {
        expect(image.src).toMatch(/-20261211\.jpeg$/);
        expect(image.mobileSrc).toMatch(/-20261211-mobile\.webp$/);
        expect(image).toMatchObject({ width: 1448, height: 1086 });
      } else {
        expect(image.src).toMatch(/\.webp$/);
      }
    }
  });

  it("toont vier eerlijk gemarkeerde voorbeeldfoto's voor De Eik", () => {
    const gallery = locationGalleries["de-eik"];
    const html = main("/locaties/de-eik");
    expect(gallery.images).toHaveLength(4);
    expect(new Set(gallery.images.map(image => image.src)).size).toBe(4);
    expect(html).toContain(locationGalleryNote);
    for (const image of gallery.images) {
      expect(image.alt).toMatch(/voorbeeldfoto.*geen echte locatiefoto/i);
      expect(image.caption).toMatch(/voorbeeldfoto, geen foto/i);
      expect(image.src).toMatch(/^\/manus-storage\/public\//);
      expect(image.width).toBeGreaterThan(0);
      expect(image.height).toBeGreaterThan(0);
      expect(image.sourceHref).toMatch(/^https:\/\//);
      expect(image.licenseHref).toMatch(/^https:\/\//);
    }
  });
});

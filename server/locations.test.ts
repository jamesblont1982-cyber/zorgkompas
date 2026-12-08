import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { render, renderSitemap } from "../client/src/entry-server";
import { woonlocaties } from "../client/src/content/locations";
import { babberichEnvironment } from "../client/src/content/babberich";
import { arnhemEnvironment } from "../client/src/content/arnhem";
import { pages, publicPaths } from "../client/src/content/site";

function text(html: string) {
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ");
}

function withoutExplicitNightNegation(value: string) {
  return value.replace(/\bgeen\s+wakende\s+nachtdienst\b/gi, "");
}

describe("two confirmed residential locations", () => {
  it("keeps De Eik's studio within the three-room total and avoids guessing Linde studio facilities", () => {
    expect(woonlocaties).toHaveLength(2);
    expect(woonlocaties[0]).toMatchObject({
      name: "De Linde",
      city: "Babberich",
      roomCount: 6,
      studioCount: 3,
    });
    expect(woonlocaties[1]).toMatchObject({
      name: "De Eik",
      city: "Arnhem",
      roomCount: 3,
      studioCount: 1,
    });
    expect(woonlocaties[0].features.map(item => item.title)).toEqual([
      "3 kamers op de begane grond",
      "3 studio’s op de eerste verdieping",
    ]);
    expect(JSON.stringify(woonlocaties[0])).not.toMatch(
      /zelfstandig|sanitair|badkamer|toilet|douche|keuken/i
    );
    const eik = JSON.stringify(woonlocaties[1]);
    expect(eik).toContain("inclusief de zelfstandige studio");
    expect(eik).toContain("een eigen badkamer en toilet");
    expect(eik).not.toMatch(/eigen keuken|4 kamers|3 kamers plus|extra studio/);
  });

  it.each(woonlocaties)(
    "renders $name as a complete distinct page with metadata, actions and cross-link",
    location => {
      const result = render(location.href);
      const html = text(result.body);
      expect(result.status).toBe(200);
      expect(result.head).toContain(
        `<title>${pages[location.href].title}</title>`
      );
      expect(result.head).toContain(
        `https://www.zorgkompasgroep.nl${location.href}`
      );
      expect(result.head).toContain('property="og:title"');
      expect(result.head).toContain('name="twitter:title"');
      expect(result.body.match(/<h1[\s>]/g) || []).toHaveLength(1);
      expect(html).toContain(location.description);
      for (const feature of location.features) {
        expect(html).toContain(feature.title);
      }
      expect(html).toContain(`${location.roomCount} kamers in totaal`);
      if (location.id === "de-linde") {
        expect(html).toContain("3 kamers op de begane grond");
        expect(html).toContain("3 studio’s op de eerste verdieping");
        const ownHousing = result.body
          .split('class="location-detail-layout')[1]
          .split('class="babberich-environment"')[0];
        const ownDescription = ownHousing.split(
          'class="location-room-questions"'
        )[0];
        expect(text(ownDescription)).not.toMatch(
          /zelfstandig|sanitair|badkamer|toilet|douche|keuken/i
        );
      } else {
        expect(html).toContain(
          "Eén daarvan is een zelfstandige studio met een eigen badkamer en toilet"
        );
        expect(
          JSON.stringify({ location, page: pages[location.href] })
        ).not.toMatch(/4 kamers|3 kamers plus|3 studio|eigen keuken/i);
      }
      expect(result.body).toContain(`href="/contact?locatie=${location.id}"`);
      expect(result.body).toContain('href="/aanmelden"');
      expect(result.body).toContain(
        `href="${woonlocaties.find(item => item.id !== location.id)!.href}"`
      );
      expect(html).toContain(
        "Eerste contact is nog geen formele aanmelding of toezegging van een plek."
      );
      expect(result.body).toContain("/official/zorgkompas-groep-logo.jpg");
    }
  );

  it("retains all 26 routes, including both location details and the new day and team pages, in manifest and sitemap", () => {
    expect(publicPaths).toHaveLength(26);
    expect(new Set(publicPaths).size).toBe(26);
    for (const path of [
      "/locaties",
      "/wonen-en-studios",
      "/24-uursbegeleiding",
      "/werken-bij",
      "/een-dag-bij-zorgkompas",
      "/ons-team",
    ])
      expect(publicPaths).toContain(path);
    const manifest = JSON.parse(
      readFileSync(
        new URL("../client/public/manus-routes.json", import.meta.url),
        "utf8"
      )
    );
    const manifestPaths = manifest.routes.map((item: { path: string }) => item.path);
    expect(manifestPaths.filter((path: string) => path !== "/medewerkers").sort()).toEqual(
      [...publicPaths].sort()
    );
    expect(manifestPaths).toContain("/medewerkers");
    const sitemapPaths = [
      ...renderSitemap().matchAll(/<loc>([^<]+)<\/loc>/g),
    ].map(match => new URL(match[1]).pathname);
    expect(sitemapPaths.sort()).toEqual([...publicPaths].sort());
    for (const path of [
      ...woonlocaties.map(location => location.href),
      "/een-dag-bij-zorgkompas",
      "/ons-team",
    ]) {
      expect(render(path).status).toBe(200);
      expect(renderSitemap()).toContain(
        `https://www.zorgkompasgroep.nl${path}`
      );
      expect(
        manifest.routes.find((item: { path: string }) => item.path === path)
          .title
      ).toBe(pages[path].title);
    }
    expect(render("/locaties/onbekend").status).toBe(404);
  });

  it("allows three confirmed Linde studios but no invented facilities or global six-person capacity", () => {
    const actual =
      JSON.stringify(pages) +
      publicPaths.map(path => text(render(path).body)).join(" ");
    expect(actual).not.toContain("eigen sanitair");
    expect(actual).not.toMatch(
      /3\s+(?:eigen\s+|zelfstandige\s+)studio|maximaal 6 jongeren|eigen keuken/i
    );
    expect(actual).toContain("3 studio’s op de eerste verdieping");
    expect(withoutExplicitNightNegation(actual)).not.toMatch(
      /wakende\s+nachtdienst/i
    );
  });

  it("allows an explicit absence of waking night duty but still detects positive promises", () => {
    expect(
      withoutExplicitNightNegation("Dit is geen wakende nachtdienst.")
    ).not.toMatch(/wakende\s+nachtdienst/i);
    for (const promise of [
      "Er is een wakende nachtdienst.",
      "Geen wakende nachtdienst op één plek; hier is een wakende nachtdienst.",
    ]) {
      expect(withoutExplicitNightNegation(promise)).toMatch(
        /wakende\s+nachtdienst/i
      );
    }
  });

  it("keeps an overview that distinguishes the public visit address from residential locations", () => {
    const html = text(render("/locaties").body);
    for (const location of woonlocaties) expect(html).toContain(location.name);
    expect(html).toContain(
      "Het openbare bezoekadres is niet automatisch het adres van een woonlocatie."
    );
    expect(html).toContain("niet de actuele beschikbaarheid");
  });
});

describe("Babberich environment on the existing location page", () => {
  it("server-renders concise local information and useful, qualified transit directions", () => {
    const body = render("/locaties/de-linde").body;
    const actual = text(body);
    expect(actual).toContain(babberichEnvironment.heading);
    expect(actual).toContain(babberichEnvironment.intro);
    for (const topic of babberichEnvironment.topics) {
      expect(actual).toContain(topic.title);
      expect(actual).toContain(topic.text);
    }
    expect(actual).toContain(
      "Buurtbus 566 verbindt Babberich met station Zevenaar"
    );
    expect(actual).toContain(
      "richting Arnhem of richting Doetinchem en Winterswijk"
    );
    expect(actual).toContain(
      "Voor sommige ritten in de avond of het weekend is reserveren nodig"
    );
    expect(body).toContain(
      `href="${babberichEnvironment.transit.plannerHref}"`
    );
    expect(body).toContain(`href="${babberichEnvironment.transit.routeHref}"`);
    expect(JSON.stringify(babberichEnvironment)).not.toMatch(
      /binnen \d+ minuten|\d+ minuten lopen|gegarandeerd|altijd aansluiting|uitsluitend op werkdagen/i
    );
  });

  it("inserts one environment section after housing information and before the cross-link, only for De Linde", () => {
    const body = render("/locaties/de-linde").body;
    expect(body.match(/class="babberich-environment"/g)).toHaveLength(1);
    expect(body.indexOf('class="location-detail-layout')).toBeLessThan(
      body.indexOf('class="babberich-environment"')
    );
    expect(body.indexOf('class="babberich-environment"')).toBeLessThan(
      body.indexOf('class="location-other"')
    );
    for (const path of publicPaths.filter(
      path => path !== "/locaties/de-linde"
    )) {
      expect(render(path).body).not.toContain('class="babberich-environment"');
    }
  });

  it("identifies real environmental/archive photos and renders required source, author and license links", () => {
    const body = render("/locaties/de-linde").body;
    expect(body).toContain("Geen foto van De Linde");
    expect(body).toContain("Archiefbeeld uit 2014");
    for (const photo of Object.values(babberichEnvironment.photos)) {
      expect(body).toContain(`src="${photo.src}"`);
      expect(body).toContain(`alt="${photo.alt}"`);
      expect(body).toContain(`href="${photo.sourceHref}"`);
      expect(body).toContain(`href="${photo.licenseHref}"`);
      expect(body).toContain(photo.author);
      expect(body).toContain(photo.license);
    }
    for (const filename of ["babberich-halsaf.webp", "zevenaar-station.webp"]) {
      const file = readFileSync(
        new URL(`../client/public/omgeving/${filename}`, import.meta.url)
      );
      expect(file.toString("ascii", 0, 4)).toBe("RIFF");
      expect(file.toString("ascii", 8, 12)).toBe("WEBP");
    }
  });
});

describe("Arnhem environment on the existing De Eik page", () => {
  it("names the district and central position while retaining three rooms including one studio and no residential address", () => {
    const location = woonlocaties.find(item => item.id === "de-eik")!;
    const page = pages["/locaties/de-eik"];
    expect(page.intro).toContain("Statenkwartier");
    expect(page.intro).toContain("oostzijde");
    expect(location).toMatchObject({ roomCount: 3, studioCount: 1 });
    expect(location.description).toContain("een eigen badkamer en toilet");
    const newCopy =
      JSON.stringify(arnhemEnvironment) +
      JSON.stringify(page) +
      JSON.stringify(location);
    expect(newCopy).not.toMatch(
      /streetAddress|postalCode|latitude|longitude|google\.com\/maps|(?:straat|laan|weg|singel|plein|kade)\s+\d|\b\d{4}\s?[A-Z]{2}\b/i
    );
    expect(newCopy).not.toMatch(
      /eigen keuken|4 kamers|3 kamers plus|gegarandeerd|\d+ minuten lopen|altijd aansluiting/i
    );
    expect(page.description.length).toBeLessThanOrEqual(160);
  });

  it("server-renders practical city, education, work, independence and qualified transit information", () => {
    const body = render("/locaties/de-eik").body;
    const actual = text(body);
    expect(actual).toContain(arnhemEnvironment.heading);
    expect(actual).toContain(arnhemEnvironment.intro);
    for (const topic of arnhemEnvironment.topics) {
      expect(actual).toContain(topic.title);
      expect(actual).toContain(topic.text);
    }
    for (const phrase of [
      "stadsbussen",
      "station Arnhem Velperpoort",
      "Arnhem Centraal",
      "Zevenaar",
      "actuele verbindingen",
      "zelfstandig reizen",
    ])
      expect(actual).toContain(phrase);
    expect(body).toContain(`href="${arnhemEnvironment.transit.plannerHref}"`);
    expect(body).toContain('href="/contact?locatie=de-eik"');
    expect(body).toContain('href="/locaties/de-linde"');
  });

  it("uses one environment section between existing housing and cross-link only on the Arnhem route", () => {
    const body = render("/locaties/de-eik").body;
    expect(body.match(/class="arnhem-environment"/g)).toHaveLength(1);
    expect(body.indexOf('class="location-detail-layout')).toBeLessThan(
      body.indexOf('class="arnhem-environment"')
    );
    expect(body.indexOf('class="arnhem-environment"')).toBeLessThan(
      body.indexOf('class="location-other"')
    );
    for (const path of publicPaths.filter(path => path !== "/locaties/de-eik"))
      expect(render(path).body).not.toContain('class="arnhem-environment"');
  });

  it("identifies genuine city/archive photos and renders the authors, source and CC BY-SA license", () => {
    const body = render("/locaties/de-eik").body;
    for (const photo of Object.values(arnhemEnvironment.photos)) {
      expect(body).toContain(`src="${photo.src}"`);
      expect(body).toContain(`alt="${photo.alt}"`);
      expect(body).toContain(photo.caption);
      expect(body).toContain(photo.author);
      expect(body).toContain(`href="${photo.sourceHref}"`);
      expect(body).toContain(`href="${photo.licenseHref}"`);
      expect(photo.license).toBe("CC BY-SA 4.0");
    }
    for (const filename of [
      "arnhem-jansplaats.webp",
      "arnhem-velperpoort.webp",
    ]) {
      const file = readFileSync(
        new URL(`../client/public/omgeving/${filename}`, import.meta.url)
      );
      expect(file.toString("ascii", 0, 4)).toBe("RIFF");
      expect(file.toString("ascii", 8, 12)).toBe("WEBP");
    }
  });
});

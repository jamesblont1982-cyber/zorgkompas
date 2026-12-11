import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { render } from "../client/src/entry-server";
import { teamRoles, teamRegistrations } from "../client/src/content/team";
import {
  teamIntroductions,
  experiencePages,
} from "../client/src/content/experience";
import {
  TeamRoleCards,
  TeamPortraits,
} from "../client/src/components/site/Experience";
import { search, index } from "../client/src/lib/site-search";

const rolesHtml = () => renderToStaticMarkup(createElement(TeamRoleCards));
const main = () => render("/ons-team").body.match(/<main[\s\S]*?<\/main>/)![0];

const expectedRoles = [
  "GZ-psycholoog",
  "Gedragswetenschapper",
  "Jeugdzorgwerker C",
  "Jeugdzorgwerker D",
  "Zorgmanager",
];

describe("bevestigde teampagina en registratiegrenzen", () => {
  it("presenteert exact vijf afzonderlijke functies in de opgegeven volgorde zonder orthopedagoog", () => {
    expect(teamRoles.map(role => role.title)).toEqual(expectedRoles);
    const html = rolesHtml();
    expect(html.match(/class="zk-team-role-card"/g)).toHaveLength(5);
    expect(
      [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map(match => match[1])
    ).toEqual(expectedRoles);
    expect(new Set(teamRoles.map(role => role.id)).size).toBe(5);
    expect(html).not.toMatch(/orthopedagoog/i);
  });

  it("houdt GZ-psycholoog en gedragswetenschapper verschillende professionals", () => {
    expect(main()).toContain(
      "De GZ-psycholoog en de gedragswetenschapper zijn verschillende professionals"
    );
    expect(rolesHtml()).toContain('id="team-role-gz-psycholoog"');
    expect(rolesHtml()).toContain('id="team-role-gedragswetenschapper"');
    expect(main()).not.toMatch(/orthopedagoog/i);
  });

  it("vermeldt BIG uitsluitend bij de GZ-psycholoogkaart", () => {
    expect(
      teamRoles
        .filter(role => role.registration === "BIG-geregistreerd")
        .map(role => role.title)
    ).toEqual(["GZ-psycholoog"]);
    const articles = [
      ...rolesHtml().matchAll(/<article[\s\S]*?<\/article>/g),
    ].map(match => match[0]);
    expect(articles[0]).toContain("BIG-geregistreerd");
    for (const index of [1, 2, 3, 4])
      expect(articles[index]).not.toContain("BIG-geregistreerd");
  });

  it("vermeldt SKJ bij gedragswetenschapper en C, niet bij onbevestigde functies", () => {
    expect(
      teamRoles
        .filter(role => role.registration === "SKJ-geregistreerd")
        .map(role => role.title)
    ).toEqual(["Gedragswetenschapper", "Jeugdzorgwerker C"]);
    const articles = [
      ...rolesHtml().matchAll(/<article[\s\S]*?<\/article>/g),
    ].map(match => match[0]);
    for (const index of [1, 2])
      expect(articles[index]).toContain("SKJ-geregistreerd");
    for (const index of [0, 3, 4])
      expect(articles[index]).not.toContain("SKJ-geregistreerd");
    expect(
      rolesHtml().match(/class="zk-team-role-registration"/g)
    ).toHaveLength(3);
  });

  it("toont de bevestigde BIG-geregistreerde GZ-psycholoog en SKJ-medewerkers in SSR", () => {
    const html = main();
    expect(html).toContain(
      "Binnen Zorgkompas Groep is een GZ-psycholoog met BIG-registratie betrokken."
    );
    expect(html).toContain(
      "Binnen Zorgkompas Groep werken SKJ-geregistreerde medewerkers."
    );
    expect(html).toContain(
      "niet bij de organisatie of automatisch bij ieder teamlid"
    );
    expect(teamRegistrations.items).toHaveLength(2);
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
  });

  it("voegt geen registratienummers, diploma’s, aanvullende titels of behandelclaims toe", () => {
    const data = JSON.stringify([teamRoles, teamRegistrations]);
    expect(data).not.toMatch(
      /registratienummer|orthopedagoog-generalist|regiebehandelaar|diagnostiek|behandelbevoegd|BIG:\s*\d|SKJ:\s*\d|universitair diploma|NVO|NIP|HKZ-gecertificeerd/i
    );
    expect(main()).not.toMatch(
      /alle (?:teamleden|medewerkers) zijn SKJ|alle medewerkers zijn BIG/i
    );
  });

  it("toont geen namen, medewerkerfoto’s of lege portretkaarten", () => {
    expect(teamIntroductions).toHaveLength(0);
    expect(renderToStaticMarkup(createElement(TeamPortraits))).toBe("");
    expect(rolesHtml()).not.toMatch(/<img|<button|<a\b/);
    expect(main()).not.toContain('class="zk-team-introduction"');
  });

  it("gebruikt decoratieve iconen en benoemde functiekaarten", () => {
    const html = rolesHtml();
    expect(
      html.match(/class="zk-team-role-icon" aria-hidden="true"/g)
    ).toHaveLength(5);
    for (const role of teamRoles)
      expect(html).toContain(`aria-labelledby="team-role-title-${role.id}"`);
  });

  it.each(["GZ-psycholoog", "gedragswetenschapper", "zorgmanager", "BIG", "SKJ"])(
    "maakt %s vindbaar in de lokale zoekindex",
    query => {
      expect(search(query).some(hit => hit.href === "/ons-team")).toBe(true);
      const page = index.find(
        hit => hit.href === "/ons-team" && hit.kind === "page"
      );
      expect(page).toBeDefined();
    }
  );

  it("behoudt route-eigen metadata en Preview-noindex", () => {
    const page = experiencePages["/ons-team"];
    expect(page.description).toContain("GZ-psycholoog met BIG-registratie");
    expect(page.description).toContain("SKJ-geregistreerde medewerkers");
    expect(page.description.length).toBeLessThanOrEqual(160);
    expect(page.description.length).toBeGreaterThanOrEqual(50);
    expect(render("/ons-team").head).toContain('content="noindex, nofollow"');
  });

  it("verbindt alle zeven Fase 2-pagina's onderling en vermeldt BIG/SKJ en woonlocaties consistent", () => {
    const phase2Pages = [
      "/voor-jongeren",
      "/voor-ouders",
      "/voor-verwijzers",
      "/over-ons",
      "/werkwijze",
      "/ons-team",
      "/locaties",
      "/locaties/de-linde",
      "/locaties/de-eik",
    ];
    for (const route of phase2Pages) {
      const rendered = render(route);
      expect(rendered.status).toBe(200);
      const content = rendered.body.match(/<main[\s\S]*?<\/main>/)![0];
      if (
        !["/voor-jongeren", "/voor-ouders", "/locaties/de-linde", "/locaties/de-eik"].includes(route)
      ) {
        expect(content, route).toContain("GZ-psycholoog met BIG-registratie");
        expect(content, route).toContain("SKJ-geregistreerde medewerkers");
      }
      if (route !== "/ons-team") {
        expect(content, route).toContain('href="/ons-team"');
      }
      if (!route.startsWith("/locaties") && route !== "/voor-verwijzers") {
        expect(content, route).toContain('href="/locaties"');
      }
    }
    const teamMain = main();
    for (const href of [
      "/voor-jongeren",
      "/voor-ouders",
      "/voor-verwijzers",
      "/over-ons",
      "/werkwijze",
      "/locaties",
    ]) {
      expect(teamMain).toContain(`href="${href}"`);
    }
  });
});

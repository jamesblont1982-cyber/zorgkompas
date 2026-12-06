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
  "Gedragswetenschapper",
  "Orthopedagoog",
  "Jeugdzorgwerker C",
  "Jeugdzorgwerker D",
  "Zorgmanager",
];

describe("bevestigde teampagina en registratiegrenzen", () => {
  it("presenteert exact vijf afzonderlijke functies in de opgegeven volgorde", () => {
    expect(teamRoles.map(role => role.title)).toEqual(expectedRoles);
    const html = rolesHtml();
    expect(html.match(/class="zk-team-role-card"/g)).toHaveLength(5);
    expect(
      [...html.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map(match => match[1])
    ).toEqual(expectedRoles);
    expect(new Set(teamRoles.map(role => role.id)).size).toBe(5);
  });

  it("houdt gedragswetenschapper en orthopedagoog verschillende professionals", () => {
    expect(main()).toContain(
      "De gedragswetenschapper en orthopedagoog zijn verschillende professionals"
    );
    expect(rolesHtml()).toContain('id="team-role-gedragswetenschapper"');
    expect(rolesHtml()).toContain('id="team-role-orthopedagoog"');
  });

  it("vermeldt BIG uitsluitend bij de orthopedagoogkaart", () => {
    expect(
      teamRoles
        .filter(role => role.registration === "BIG-geregistreerd")
        .map(role => role.title)
    ).toEqual(["Orthopedagoog"]);
    const articles = [
      ...rolesHtml().matchAll(/<article[\s\S]*?<\/article>/g),
    ].map(match => match[0]);
    expect(articles[1]).toContain("BIG-geregistreerd");
    for (const index of [0, 2, 3, 4])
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
    for (const index of [0, 2])
      expect(articles[index]).toContain("SKJ-geregistreerd");
    for (const index of [1, 3, 4])
      expect(articles[index]).not.toContain("SKJ-geregistreerd");
    expect(
      rolesHtml().match(/class="zk-team-role-registration"/g)
    ).toHaveLength(3);
  });

  it("toont de bevestigde SKJ-professionals en BIG-orthopedagoog in SSR", () => {
    const html = main();
    expect(html).toContain(
      "Binnen Zorgkompas Groep zijn SKJ-geregistreerde professionals werkzaam."
    );
    expect(html).toContain(
      "Onze orthopedagoog beschikt over een BIG-registratie."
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

  it.each(["orthopedagoog", "zorgmanager", "BIG", "SKJ"])(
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
    expect(page.description).toContain("BIG-geregistreerde orthopedagoog");
    expect(page.description.length).toBeLessThanOrEqual(160);
    expect(page.description.length).toBeGreaterThanOrEqual(50);
    expect(render("/ons-team").head).toContain('content="noindex, nofollow"');
  });
});

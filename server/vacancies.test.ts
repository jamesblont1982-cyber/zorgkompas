import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import { render } from "../client/src/entry-server";
import {
  employmentNote,
  recruitmentContext,
  stageDescriptions,
  stageLevels,
  vacancies,
} from "../client/src/content/vacancies";
import { pages, site } from "../client/src/content/site";
import {
  stageEmailHref,
  vacancyEmailHref,
  VacancyCards,
  VacancyPreview,
} from "../client/src/components/site/Vacancies";

function recruitmentMarkup(component: typeof VacancyCards) {
  return renderToStaticMarkup(
    createElement(Router, {
      ssrPath: "/werken-bij",
      children: createElement(component),
    })
  );
}

function occurrences(text: string, value: string) {
  return text.split(value).length - 1;
}

function plain(html: string) {
  return html.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'");
}

describe("source-based Zorgkompas vacancies and stages", () => {
  it("renders the concrete recruitment introduction and uses all verified role names in metadata", () => {
    const page = pages["/werken-bij"];
    expect(page.intro).toContain("12 tot 23 jaar");
    expect(page.intro).toContain("bij wonen of in hun eigen omgeving");
    expect(page.intro).toContain("MBO- en HBO-stageroutes");
    const body = render("/werken-bij").body;
    expect(body).toContain(`<p>${page.intro}</p>`);
    for (const vacancy of vacancies) {
      expect(page.intro).toContain(vacancy.title);
      expect(page.description).toContain(vacancy.title);
    }
    expect(page.description).toContain("Voor C is SKJ vereist");
    expect(JSON.stringify(page)).not.toMatch(/Jeugdzorgwerker C \(SKJ\)/);
    expect(page.bodyTitle).toBeUndefined();
    expect(page.paragraphs).toBeUndefined();
    expect(page.heading).toBe("Vacatures & stages");
    expect(page.title).toContain("MBO/HBO-stages");
    expect(page.description).toContain("Jeugdzorgwerker C");
    expect(page.description).toContain("Jeugdzorgwerker D");
    expect(recruitmentMarkup(VacancyCards)).not.toContain(
      "We zoeken een Gedragswetenschapper en een Jeugdwerker C met SKJ-registratie."
    );
  });

  it("uses official Jeugdzorgwerker titles while preserving the three established anchors", () => {
    expect(vacancies.map(vacancy => vacancy.title)).toEqual([
      "Gedragswetenschapper",
      "Jeugdzorgwerker C",
      "Jeugdzorgwerker D",
    ]);
    expect(vacancies.map(vacancy => vacancy.id)).toEqual([
      "gedragswetenschapper",
      "jeugdwerker-c-skj",
      "jeugdwerker-d",
    ]);
    expect(new Set(vacancies.map(vacancy => vacancy.id)).size).toBe(3);
    for (const vacancy of vacancies) {
      expect(vacancy.summary.length).toBeGreaterThan(30);
      expect(vacancy.previewDescription.length).toBeGreaterThan(15);
      expect(vacancy.profile.length).toBeGreaterThan(30);
      expect(vacancy.focus).toHaveLength(4);
      expect(new Set(vacancy.focus).size).toBe(4);
      for (const point of vacancy.focus)
        expect(point.length).toBeGreaterThan(40);
    }
  });

  it("retains only the confirmed C registration and invents no employment package or treatment duties", () => {
    expect(vacancies[1].requirement).toBe("Een geldige SKJ-registratie.");
    expect(vacancies[0].requirement).toBeUndefined();
    expect(vacancies[2].requirement).toBeUndefined();
    expect(JSON.stringify([vacancies, pages["/werken-bij"]])).not.toMatch(
      /€|\d+\s*(?:uur|werkdagen)|BIG|NVO|NIP|diploma|cao|salarisschaal|vast contract|opleidingsbudget|diagnostiek|therapie|behandelverantwoordelijk|regiebehandelaar/i
    );
    expect(employmentNote).toContain("bespreken we persoonlijk");
  });

  it("gives D genuine daily-support duties and distinguishes its emphasis from C and the scientist", () => {
    const [scientist, c, d] = vacancies;
    expect(c.focus.join(" ")).toContain("persoonlijk begeleider");
    expect(c.focus.join(" ")).toContain("begeleidingsplan");
    expect(d.summary).toContain("houvast in het dagelijks leven");
    expect(d.focus.join(" ")).toContain("dagritme, koken, huishouden");
    expect(d.focus.join(" ")).toContain("afstemming met het team");
    expect(d.focus.join(" ")).toContain("rapporteert bijzonderheden");
    expect(scientist.focus.join(" ")).toContain(
      "adviseert en coacht begeleiders"
    );
    expect(new Set(vacancies.map(vacancy => vacancy.summary)).size).toBe(3);
    expect(recruitmentMarkup(VacancyCards)).not.toContain(
      "In een eerste gesprek"
    );
  });

  it("shows the shared confirmed approach once and all tasks and profiles openly", () => {
    const html = recruitmentMarkup(VacancyCards);
    const text = plain(html);
    expect(occurrences(text, recruitmentContext)).toBe(1);
    expect(occurrences(text, employmentNote)).toBe(1);
    expect(text).toContain("Gentle Teaching");
    expect(text).toContain("presentiebenadering");
    expect(html).not.toContain("<details");
    expect(html).not.toMatch(/\shidden(?:=|[ >])/);
    expect(occurrences(html, 'class="vacancy-card"')).toBe(3);
    expect(occurrences(html, 'class="vacancy-profile"')).toBe(3);
    expect(occurrences(html, "Dit ga je doen")).toBe(3);
    expect(occurrences(html, "Dit breng je mee")).toBe(3);
    vacancies.forEach((vacancy, index) => {
      expect(occurrences(html, `id="${vacancy.id}"`)).toBe(1);
      expect(html).toContain(
        `<span class="vacancy-number" aria-hidden="true">0${index + 1}</span>`
      );
      expect(occurrences(text, vacancy.summary)).toBe(1);
      expect(occurrences(text, vacancy.profile)).toBe(1);
      for (const point of vacancy.focus)
        expect(occurrences(text, point)).toBe(1);
    });
  });

  it("opens separate role-specific drafts using the correct names without sending or collecting uploads", () => {
    const html = recruitmentMarkup(VacancyCards);
    const links = vacancies.map(vacancy => vacancyEmailHref(vacancy.title));
    expect(new Set(links).size).toBe(3);
    for (const vacancy of vacancies) {
      const link = new URL(vacancyEmailHref(vacancy.title));
      expect(link.protocol).toBe("mailto:");
      expect(link.pathname).toBe(site.email);
      expect(link.searchParams.get("subject")).toBe(
        `Interesse in vacature: ${vacancy.title}`
      );
      expect(link.searchParams.get("body")).toContain(vacancy.title);
      expect(link.searchParams.get("body")).not.toMatch(
        /BSN|identiteitsbewijs/
      );
      expect(html).toContain(
        vacancyEmailHref(vacancy.title).replaceAll("&", "&amp;")
      );
    }
    expect(occurrences(html, ">Maak mailconcept ")).toBe(3);
    expect(html).toContain("Je verstuurt het zelf.");
    expect(html).not.toContain("<form");
    expect(html).not.toContain('type="file"');
  });

  it("keeps only MBO/HBO below every role, with conditional supervised learning content and no guarantees", () => {
    expect(stageLevels).toEqual(["MBO", "HBO"]);
    const html = recruitmentMarkup(VacancyCards);
    const stage = html.match(/<aside\b[^>]*id="stages"[\s\S]*?<\/aside>/)?.[0];
    expect(stage).toBeDefined();
    expect(html).toContain('href="#stages"');
    expect(stage).toContain('class="stage-copy"');
    expect(stage).toContain('class="stage-side"');
    expect(stage).toContain("Wij zoeken MBO- en HBO-stagiaires.");
    for (const level of stageLevels) {
      expect(stage).toContain(`<h3>${level}-stage</h3>`);
      expect(stage).toContain(stageDescriptions[level]);
      expect(stageDescriptions[level]).toContain("Onder begeleiding");
      expect(stageDescriptions[level]).toMatch(/opleiding en leerdoelen/);
      expect(stage).toContain(stageEmailHref(level).replaceAll("&", "&amp;"));
    }
    expect(stage).toContain("een stageplaats is niet gegarandeerd");
    for (const vacancy of vacancies) {
      expect(html.indexOf(`id="${vacancy.id}"`)).toBeLessThan(
        html.indexOf('id="stages"')
      );
    }
    expect(stage).not.toMatch(
      /\b(?:WO|BBL|vrijwilligers)\b|€|erkend leerbedrijf|stagevergoeding|\d+\s*uur/i
    );
  });

  it("keeps both level-specific draft fields and asks for no client case or dossier", () => {
    const links = stageLevels.map(stageEmailHref);
    expect(new Set(links).size).toBe(2);
    for (const level of stageLevels) {
      const link = new URL(stageEmailHref(level));
      expect(link.protocol).toBe("mailto:");
      expect(link.pathname).toBe(site.email);
      expect(link.searchParams.get("subject")).toBe(
        `Interesse in ${level}-stage bij Zorgkompas`
      );
      const body = link.searchParams.get("body") || "";
      for (const field of [
        `Opleiding (${level}):`,
        "Onderwijsinstelling:",
        "Leerjaar:",
        "Gewenste stageperiode:",
        "Gewenst aantal dagen per week:",
        "Mijn leerdoelen of korte vraag:",
      ])
        expect(body).toContain(field);
      expect(body).not.toMatch(
        /BSN|identiteitsbewijs|medische gegevens|casus|dossier/i
      );
    }
  });

  it("keeps one homepage overview and three correct role names with original working anchors", () => {
    const html = recruitmentMarkup(VacancyPreview);
    expect(occurrences(html, 'href="/werken-bij"')).toBe(1);
    expect(occurrences(html, "Openstaande vacatures")).toBe(1);
    expect(html).toContain(`${vacancies.length} openstaande vacatures`);
    expect(occurrences(html, 'class="vacancy-preview-link"')).toBe(3);
    for (const vacancy of vacancies) {
      expect(occurrences(html, `href="/werken-bij#${vacancy.id}"`)).toBe(1);
      expect(occurrences(html, `<strong>${vacancy.title}</strong>`)).toBe(1);
      expect(html).toContain(vacancy.previewDescription);
    }
    expect(html).toContain('href="/werken-bij#stages"');
    expect(html).toContain("MBO- &amp; HBO-stages");
    expect(html).not.toMatch(/>Jeugdwerker [CD]</);
  });
});

import React from "react";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import {
  EighteenContent,
  KnowledgeContent,
} from "../client/src/components/site/Knowledge";
import {
  eighteenSections,
  extraKnowledgeSearchText,
  knowledgeArticles,
  knowledgeCheckedLabel,
  knowledgeCheckedOn,
  knowledgeLabels,
  knowledgePages,
  knowledgeSections,
  knowledgeSources,
} from "../client/src/content/knowledge";
import {
  knowledgeDirectoryAudiences,
  knowledgeDirectoryCategories,
  knowledgeDirectoryOrganizations,
} from "../client/src/content/knowledge-directory";

function componentHtml(component: React.ReactNode, path = "/18-jaar-en-dan") {
  return renderToStaticMarkup(
    React.createElement(Router, { ssrPath: path, children: component })
  );
}

function plainText(html: string) {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

function normalized(value: string) {
  return value
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

describe("knowledge page data contract", () => {
  it("exports two meaningful distinct page metadata records and only a type import from site", () => {
    expect(Object.keys(knowledgePages).sort()).toEqual([
      "/18-jaar-en-dan",
      "/kennisplein",
    ]);
    for (const page of Object.values(knowledgePages)) {
      expect(page.title).toContain("Zorgkompas Groep");
      expect(page.description.length).toBeGreaterThan(90);
      expect(page.description.length).toBeLessThanOrEqual(160);
      expect(page.intro.length).toBeGreaterThan(70);
      expect(page.topics!.length).toBeGreaterThan(0);
    }
    const source = readFileSync(
      new URL("../client/src/content/knowledge.ts", import.meta.url),
      "utf8"
    );
    expect(source).toContain('import type { Page } from "./site"');
    expect(source).not.toMatch(/import\s*\{[^}]*\}\s*from\s*["']\.\/site["']/);
  });

  it("uses calm categories whose entries all lead to real existing content, not empty articles", () => {
    const existing = [
      "/18-jaar-en-dan",
      "/werkwijze",
      "/24-uursbegeleiding",
      "/voor-ouders",
      "/voor-verwijzers",
      "/ambulante-begeleiding",
      "/een-dag-bij-zorgkompas",
      "/ons-team",
      "/voor-jongeren",
      "/privacy",
      "/klachten",
      "/kwaliteit",
    ];
    expect(knowledgeArticles).toHaveLength(12);
    expect(knowledgeArticles.map(article => article.href).sort()).toEqual(
      existing.sort()
    );
    expect(knowledgeSections).toHaveLength(5);
    const articleIds = knowledgeSections.flatMap(section => section.articleIds);
    expect(new Set(articleIds).size).toBe(knowledgeArticles.length);
    expect(articleIds.sort()).toEqual(
      knowledgeArticles.map(article => article.id).sort()
    );
    expect(
      knowledgeArticles.find(article => article.href === "/werkwijze")!.title
    ).toBe("Gentle Teaching en presentie");
    expect(
      knowledgeSections.find(section => section.id === "wonen-en-begeleiding")!
        .articleIds
    ).toContain("dag");
    expect(
      knowledgeSections.find(section => section.id === "samen-rondom-jou")!
        .articleIds
    ).toContain("team");
    expect(
      knowledgeSections.find(section => section.id === "rechten-en-privacy")!
        .articleIds
    ).toEqual(["rechten", "privacy"]);
    expect(
      knowledgeSections.find(section => section.id === "klachten-en-kwaliteit")!
        .articleIds
    ).toEqual(["klachten", "kwaliteit"]);
  });

  it("indexes all eighteen paragraphs, headings, next steps and cross-link labels", () => {
    const pageText = JSON.stringify(knowledgePages["/18-jaar-en-dan"]);
    const searchText = normalized(
      pageText + " " + extraKnowledgeSearchText["/18-jaar-en-dan"]
    );
    for (const section of eighteenSections) {
      for (const value of [
        section.title,
        section.shortTitle,
        ...section.paragraphs,
        section.nextStep,
        section.link?.label || "",
      ]) {
        expect(searchText).toContain(normalized(value));
      }
    }
    for (const label of [
      knowledgeLabels.contents,
      knowledgeLabels.contentsIntro,
      knowledgeLabels.stepsEyebrow,
      knowledgeLabels.boundary,
      knowledgeLabels.checked,
      knowledgeLabels.backToHub,
      knowledgeCheckedLabel,
    ]) {
      expect(searchText).toContain(normalized(label));
    }
    for (const section of knowledgeSections) {
      expect(extraKnowledgeSearchText["/kennisplein"]).toContain(
        section.description
      );
    }
  });
});

describe("18+ content rendered without browser APIs or JavaScript interaction", () => {
  const html = componentHtml(React.createElement(EighteenContent));
  const text = plainText(html);

  it("renders every section immediately with working unique in-page anchors", () => {
    expect(eighteenSections).toHaveLength(9);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const section of eighteenSections) {
      expect(html).toContain(`href="#${section.id}"`);
      expect(html).toContain(`id="${section.id}"`);
      expect(html).toContain(`aria-labelledby="${section.id}-title"`);
      expect(text).toContain(section.title);
      for (const paragraph of section.paragraphs)
        expect(text).toContain(paragraph);
      expect(text).toContain(section.nextStep);
    }
    expect(html).not.toMatch(/<(form|input|textarea|select|button|h1|main)\b/);
  });

  it("qualifies age limits, financing and continuation without guarantees or individual advice", () => {
    for (const phrase of [
      "Begin rond je 16e",
      "Jeugdwet stopt meestal bij 18 jaar",
      "alleen onder voorwaarden",
      "maximaal 23 jaar",
      "niet automatisch",
      "Wmo",
      "Zvw",
      "Wlz",
      "gemeente of verwijzer",
      "geen recht op een plek, zorg of vergoeding",
      "geen persoonlijk juridisch of zorgadvies",
      "Houd je inloggegevens voor jezelf",
    ]) {
      expect(text).toContain(phrase);
    }
    expect(text).not.toMatch(
      /€|gegarandeerd|iedereen heeft recht|medisch beoordeeld|reviewer/i
    );
    expect(text).toContain("geen persoonlijke informatie in te vullen");
  });

  it("renders the verified primary sources and honest check date, with no invented reviewer", () => {
    expect(knowledgeCheckedOn).toBe("2026-12-05");
    expect(html).toContain(`dateTime="${knowledgeCheckedOn}"`);
    expect(text).toContain(knowledgeCheckedLabel);
    for (const source of Object.values(knowledgeSources)) {
      expect(["www.regelhulp.nl", "www.rijksoverheid.nl"]).toContain(
        new URL(source.href).hostname
      );
      expect(html).toContain(`href="${source.href}"`);
      expect(text).toContain(source.label);
    }
  });

  it("keeps mobile contents links at least 44px and scopes styling to knowledge classes", () => {
    const css = readFileSync(
      new URL("../client/src/components/site/knowledge.css", import.meta.url),
      "utf8"
    );
    expect(css).toMatch(/\.zk-knowledge-toc a\s*\{[^}]*min-height:\s*44px/s);
    expect(css).toContain("grid-template-columns: minmax(0, 1fr)");
    expect(css).toContain("var(--navy)");
    expect(css).toContain("var(--mint)");
    expect(css).not.toMatch(/(?:^|\n)(?:body|html|h[1-6]|p|a|\*)\s*\{/);
  });
});

describe("interactive knowledge directory and parent-owned downloads", () => {
  it("renders the definitive eight categories and all 49 unique organizations", () => {
    const html = componentHtml(
      React.createElement(KnowledgeContent),
      "/kennisplein"
    );
    const text = plainText(html);
    expect(knowledgeDirectoryCategories).toHaveLength(8);
    expect(knowledgeDirectoryOrganizations).toHaveLength(49);
    expect(new Set(knowledgeDirectoryOrganizations.map(item => item.id)).size).toBe(49);
    expect(html.match(/class="zk-knowledge-directory-category/g)).toHaveLength(8);
    for (const category of knowledgeDirectoryCategories) expect(text).toContain(category.title);
    expect(html).toContain('href="/kennisplein/categorie-1"');
    expect(text).toContain("Waar ben je naar op zoek?");
    expect(text).not.toContain("49 organisaties gevonden");
    expect(text).toContain("112");
  });

  it("renders a category detail page with its organizations and safe external links", () => {
    const html = componentHtml(
      React.createElement(KnowledgeContent, { categoryId: "categorie-1" }),
      "/kennisplein/categorie-1"
    );
    const text = plainText(html);
    expect(text).toContain("Jeugdzorg, opvoeding en ontwikkeling");
    expect(text).toContain(`${knowledgeDirectoryCategories[0].organizationIds.length} organisaties gevonden`);
    expect(text).toContain("Snelfilter op onderwerp");
    expect(html).toContain('aria-label="Snelfilters binnen dit thema"');
    expect(html).toContain("trauma");
    for (const organization of knowledgeDirectoryOrganizations.filter(item => item.categoryId === "categorie-1")) {
      expect(text).toContain(organization.name);
      expect(html).toContain(`href="${organization.url}"`);
      expect(html).toContain('target="_blank"');
      expect(html).toContain('rel="noopener noreferrer"');
    }
    expect(html).toContain('href="/kennisplein"');
  });

  it("contains searchable keywords and all audience filters on the start page", () => {
    const html = componentHtml(React.createElement(KnowledgeContent), "/kennisplein");
    expect(html).toContain('type="search"');
    expect(html).toContain("trauma");
    expect(html).toContain("ADHD");
    expect(html).toContain("privacy");
    expect(html).toContain("Medicatie");
    for (const audience of knowledgeDirectoryAudiences) expect(html).toContain(audience);
    const componentSource = readFileSync(
      new URL("../client/src/components/site/Knowledge.tsx", import.meta.url),
      "utf8"
    );
    expect(componentSource).toContain("Wis filters");
    expect(componentSource).toContain("Geen organisaties gevonden");
  });

  it("renders the supplied document library once and replaces the fallback without changing the downloads anchor", () => {
    const documents = React.createElement(
      "div",
      { "data-test": "document-library" },
      React.createElement(
        "a",
        { href: "/documenten/voorbeeld.pdf" },
        "Voorbeelddocument"
      )
    );
    const html = componentHtml(
      React.createElement(KnowledgeContent, { documents }),
      "/kennisplein"
    );
    expect(html.match(/data-test="document-library"/g)).toHaveLength(1);
    expect(html).toContain('href="/documenten/voorbeeld.pdf"');
    expect(html).toContain('id="downloads"');
    expect(plainText(html)).not.toContain(knowledgeLabels.documentsFallback);
  });
});

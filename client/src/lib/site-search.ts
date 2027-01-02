import Fuse from "./vendor/fuse.mjs";
import { care, pages, publicPaths } from "../content/site";
import { woonlocaties } from "../content/locations";
import { arnhemEnvironment } from "../content/arnhem";
import { babberichEnvironment } from "../content/babberich";
import {
  vacancies,
  stageLevels,
  recruitmentContext,
  employmentNote,
  stageDescriptions,
} from "../content/vacancies";
import { downloads } from "../content/downloads";
import { extraKnowledgeSearchText } from "../content/knowledge";
import { extraFindabilitySearchText } from "../content/findability";
import { extraGuidanceSearchText } from "../content/guidance";
import { extraExperienceSearchText } from "../content/experience";
import { extraLocationSearchText } from "../content/location-gallery";
import {
  extraProfessionalQualitySearchText,
  professionalsContent,
} from "../content/professional-quality";
import { extraJourneySearchText } from "../content/user-journey";
import { extraContactSearchText } from "../content/contact-channels";
import { extraHomepageSearchText } from "../content/homepage";

export type Audience = "all" | "jongeren" | "ouders" | "verwijzers";
export type SearchHit = {
  id: string;
  title: string;
  text: string;
  href: string;
  kind: "page" | "faq";
  audience: Audience;
};

type SearchDocument = {
  hit: SearchHit;
  title: string;
  labels: string;
  keywords: string;
  text: string;
};

// Only these approved, local content modules feed the index. No runtime I/O,
// query persistence, logging, URL changes, generated answers or availability.
const knownRoutes = new Set([
  ...publicPaths,
  ...woonlocaties.map(item => item.href),
]);
const documents: SearchDocument[] = [];
const audienceRoutes: Record<string, Audience> = {
  "/voor-jongeren": "jongeren",
  "/voor-ouders": "ouders",
  "/voor-verwijzers": "verwijzers",
};

function normalize(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b18\s*\+/g, "18 jaar")
    .replace(/\b18e\b/g, "18 jaar")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function join(parts: (string | undefined)[]): string {
  // Preserve approved sentences literally, with paragraph separators only.
  return [
    ...new Set(parts.filter((part): part is string => Boolean(part))),
  ].join("\n\n");
}

function add(hit: SearchHit, labels: string, keywords = ""): void {
  if (
    !knownRoutes.has(hit.href) ||
    !hit.href.startsWith("/") ||
    hit.href.startsWith("//")
  ) {
    throw new Error("Zoekindex bevat een onbekende interne route.");
  }
  documents.push({
    hit: Object.freeze(hit),
    title: normalize(hit.title),
    labels: normalize(labels),
    keywords: normalize(keywords),
    text: normalize(hit.text),
  });
}

for (const href of publicPaths) {
  const page = pages[href];
  const location = woonlocaties.find(item => item.href === href);
  const environment =
    href === "/locaties/de-eik"
      ? arnhemEnvironment
      : href === "/locaties/de-linde"
        ? babberichEnvironment
        : undefined;
  const careItems = care.filter(item => item.href === href || href === "/");
  add(
    {
      id: `page:${href}`,
      title: page.eyebrow,
      text: join([
        page.description,
        page.heading,
        page.intro,
        page.bodyTitle,
        page.topicsTitle,
        ...(page.paragraphs ?? []),
        ...(page.topics ?? []).flatMap(item => [
          item.title,
          item.text,
          item.label,
        ]),
        ...careItems.flatMap(item => [
          item.label,
          item.title,
          item.text,
          ...item.points,
        ]),
        ...(location
          ? [
              location.summary,
              location.description,
              ...location.features.flatMap(item => [item.title, item.text]),
            ]
          : []),
        ...(environment
          ? [
              environment.heading,
              environment.intro,
              ...environment.topics.flatMap(item => [item.title, item.text]),
              environment.transit.heading,
              environment.transit.text,
              environment.transit.note,
            ]
          : []),
        ...(href === "/werken-bij"
          ? vacancies.flatMap(item => [
              item.title,
              item.summary,
              item.previewDescription,
              item.profile,
              ...item.focus,
              item.requirement,
              ...stageLevels,
              ...Object.values(stageDescriptions),
              "Stages",
              recruitmentContext,
              employmentNote,
            ])
          : []),
        ...(href === "/kennisplein"
          ? downloads.flatMap(item => [
              item.title,
              item.description,
              item.language,
              item.type,
            ])
          : []),
        extraKnowledgeSearchText[href],
        extraFindabilitySearchText[href],
        extraGuidanceSearchText[href],
        extraExperienceSearchText[href],
        extraLocationSearchText[href],
        extraProfessionalQualitySearchText[href],
        extraJourneySearchText[href],
        href === "/" ? extraHomepageSearchText : undefined,
        href === "/contact" ? extraContactSearchText : undefined,
      ]),
      href,
      kind: "page",
      audience: audienceRoutes[href] ?? "all",
    },
    join([
      page.title,
      page.heading,
      page.eyebrow,
      page.bodyTitle,
      page.topicsTitle,
      ...(page.topics ?? []).flatMap(item => [item.title, item.label]),
      ...careItems.flatMap(item => [item.title, item.label]),
      ...(location
        ? [
            location.name,
            location.city,
            ...location.features.map(item => item.title),
          ]
        : []),
    ]),
    location?.studioCount === 1
      ? "studio zelfstandige studio eigen badkamer toilet"
      : ""
  );

  // FAQ-resultaten verwijzen naar de pagina waar het volledige antwoord staat.
  const faqs = page.faq ?? [];
  faqs.forEach((faq, position) =>
    add(
      {
        id: `faq:${href}:${position + 1}`,
        title: faq.question,
        text: faq.answer,
        href,
        kind: "faq",
        audience: audienceRoutes[href] ?? "all",
      },
      audienceRoutes[href] ? page.eyebrow : ""
    )
  );
}

// De uitgebreide FAQ voor gemeenten en verwijzers staat in een eigen
// contentmodule. Voeg de bestaande vragen ook als afzonderlijke FAQ-hits toe,
// zodat de filter "Vind een antwoord" dezelfde dekking heeft als de pagina.
professionalsContent.faq.items.forEach((faq, position) =>
  add(
    {
      id: `faq:/voor-verwijzers:professionals:${position + 1}`,
      title: faq.question,
      text: faq.answer,
      href: "/voor-verwijzers",
      kind: "faq",
      audience: "verwijzers",
    },
    professionalsContent.faq.eyebrow
  )
);

// Supports an approved location missing from pages without omitting it or
// making up a new route, room fact or studio count.
for (const location of woonlocaties) {
  if (
    documents.some(
      item => item.hit.kind === "page" && item.hit.href === location.href
    )
  )
    continue;
  add(
    {
      id: `page:${location.href}`,
      title: `${location.name} · ${location.city}`,
      text: join([
        location.summary,
        location.description,
        ...location.features.flatMap(item => [item.title, item.text]),
      ]),
      href: location.href,
      kind: "page",
      audience: "all",
    },
    join([
      location.name,
      location.city,
      ...location.features.map(item => item.title),
    ]),
    location.studioCount === 1
      ? "studio zelfstandige studio eigen badkamer toilet"
      : ""
  );
}

export const index: SearchHit[] = documents.map(item => item.hit);
Object.freeze(index);

const fuse = new Fuse(documents, {
  keys: [
    { name: "title", weight: 5 },
    { name: "labels", weight: 4 },
    { name: "keywords", weight: 3 },
    { name: "text", weight: 1 },
  ],
  includeScore: true,
  threshold: 0.3,
  ignoreLocation: true,
  ignoreFieldNorm: true,
  // Role letters such as Jeugdwerker C/D still pass the exact-word gate below.
  minMatchCharLength: 1,
  useExtendedSearch: false,
});

// Search-only vocabulary. These alternatives never become displayed text or
// an answer; woonfeiten komen uitsluitend uit de bevestigde locatiesdata.
const synonymGroups = [
  ["studio", "studios"],
  ["kamer", "kamers"],
  ["aanmelden", "aanmelding", "inschrijven"],
  ["beschikbaar", "beschikbaarheid", "wachtlijst", "plek", "plaatsing"],
  ["kosten", "financiering", "betalen", "vergoeding"],
  ["ouders", "ouder", "naasten", "verzorgers"],
  ["verwijzers", "verwijzer", "professionals", "gemeenten"],
  ["presentie", "presentiebenadering"],
  ["mentor", "aanspreekpunt"],
  ["verandert", "gebeurt"],
  ["evaluatie", "evaluaties", "voortgang"],
  ["jeugdwerker", "jeugdzorgwerker"],
  ["vacature", "vacatures"],
  ["stage", "stages"],
  ["factsheet", "aanmeldfactsheet", "brochure"],
  ["document", "documenten", "download", "downloads", "pdf"],
];
const stopwords = new Set([
  "de",
  "het",
  "een",
  "en",
  "of",
  "van",
  "voor",
  "met",
  "bij",
  "in",
  "op",
  "om",
  "te",
  "tot",
  "naar",
  "is",
  "er",
  "wat",
  "hoe",
  "kan",
  "kun",
  "ik",
  "je",
  "jij",
  "u",
  "wij",
  "ons",
  "als",
  "dat",
  "die",
  "dit",
  "zijn",
  "word",
  "wordt",
  "worden",
  "mijn",
  "mij",
  "we",
  "ze",
  "jouw",
  "uw",
  "waar",
  "wanneer",
  "waarom",
  "welke",
  "welk",
  "heb",
  "heeft",
  "ben",
  "bent",
  "mag",
  "mogen",
  "kunnen",
  "wil",
  "willen",
  "meer",
  "iets",
  "over",
  "graag",
  "hoeveel",
  "jullie",
  "ligt",
  "gevestigd",
]);

function alternatives(token: string): string[] {
  return synonymGroups.find(group => group.includes(token)) ?? [token];
}

function fieldScore(field: string, term: string, weight: number): number {
  const words = field.split(" ");
  if (words.includes(term)) return weight;
  if (term.length >= 4 && words.some(word => word.startsWith(term)))
    return weight * 0.6;
  return 0;
}

function oneTypoAway(left: string, right: string): boolean {
  if (Math.abs(left.length - right.length) > 1) return false;
  let i = 0;
  while (i < left.length && left[i] === right[i]) i += 1;
  if (i === left.length) return right.length <= left.length + 1;
  if (left.length === right.length) {
    return (
      left.slice(i + 1) === right.slice(i + 1) ||
      (left[i] === right[i + 1] &&
        left[i + 1] === right[i] &&
        left.slice(i + 2) === right.slice(i + 2))
    );
  }
  return left.length > right.length
    ? left.slice(i + 1) === right.slice(i)
    : left.slice(i) === right.slice(i + 1);
}

function typoScore(field: string, term: string, weight: number): number {
  return field.split(" ").some(word => oneTypoAway(term, word))
    ? weight * 0.35
    : 0;
}

/**
 * Entirely synchronous and local. Empty, punctuation-only, >256-code-unit and
 * >12-meaningful-token input returns []; input is never persisted or echoed.
 * Every meaningful token must match (exact/prefix/synonym, or conservative
 * Fuse matching plus a one-edit/transpose gate for tokens >=5 characters).
 * No semantic AI.
 * A selected audience includes general information plus that audience, not
 * another audience's specifically worded answers. kind='faq' uses this same
 * index and returns the complete original approved answer, not a synthesis.
 * Render title/text with textContent or normal escaped framework interpolation;
 * this data API is not an HTML sanitizer and does not render any UI.
 */
export function search(
  query: string,
  audience: Audience = "all",
  kind: "all" | "faq" = "all"
): SearchHit[] {
  if (
    typeof query !== "string" ||
    query.length > 256 ||
    !["all", "jongeren", "ouders", "verwijzers"].includes(audience) ||
    !["all", "faq"].includes(kind)
  )
    return [];
  const normalized = normalize(query);
  const tokens = [
    ...new Set(
      normalized.split(" ").filter(token => token && !stopwords.has(token))
    ),
  ];
  if (!tokens.length || tokens.length > 12) return [];

  const scores = new Map<SearchDocument, number>();
  documents.forEach(doc => {
    if (
      (audience === "all" ||
        doc.hit.audience === "all" ||
        doc.hit.audience === audience) &&
      (kind === "all" || doc.hit.kind === "faq")
    )
      scores.set(doc, 0);
  });

  for (const token of tokens) {
    const matches = new Map<SearchDocument, number>();
    for (const term of alternatives(token)) {
      // Fuse is the actual retrieval engine; short/numeric terms additionally
      // require exact word/prefix evidence to avoid fuzzy age/room-count hits.
      for (const result of fuse.search(term)) {
        const doc = result.item;
        const lexical =
          fieldScore(doc.title, term, 24) +
          fieldScore(doc.labels, term, 18) +
          fieldScore(doc.keywords, term, 14) +
          fieldScore(doc.text, term, 4);
        const typo =
          !lexical && term.length >= 5 && !/\d/.test(term)
            ? typoScore(doc.title, term, 24) +
              typoScore(doc.labels, term, 18) +
              typoScore(doc.keywords, term, 14) +
              typoScore(doc.text, term, 4)
            : 0;
        if (!lexical && !typo) continue;
        const score = lexical + typo + (1 - (result.score ?? 1));
        matches.set(doc, Math.max(matches.get(doc) ?? 0, score));
      }
    }
    for (const [doc, score] of scores) {
      const match = matches.get(doc);
      if (match === undefined) scores.delete(doc);
      else scores.set(doc, score + match);
    }
    if (!scores.size) return [];
  }

  for (const [doc, score] of scores) {
    let boost = 0;
    if (doc.title === normalized) boost += 40;
    if (doc.hit.audience === audience && audience !== "all") boost += 40;
    // Alleen De Eik heeft een bevestigde zelfstandige studio met eigen sanitair;
    // De Linde is ook vindbaar op de drie bevestigde studio’s.
    if (tokens.some(token => token === "studio" || token === "studios")) {
      if (doc.hit.href === "/locaties/de-eik") boost += 100;
      else if (doc.hit.href === "/wonen-en-studios") boost += 10;
    }
    scores.set(doc, score + boost);
  }

  return [...scores]
    .sort((a, b) => b[1] - a[1] || a[0].hit.id.localeCompare(b[0].hit.id, "nl"))
    .map(([doc]) => ({ ...doc.hit }));
}

import React, { Suspense } from "react";
import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import Home from "./pages/Home";
import EmployeePortal from "./pages/EmployeePortal";
import StoryPage from "./pages/StoryPage";
import { CookieBanner } from "./components/site/CookieBanner";
import { pages, publicPaths, site, type Page } from "./content/site";
import { pageSchema } from "./content/page-schema";
import {
  isCanonicalProduction,
  robotsDirectives,
  type IndexingContext,
} from "@shared/indexing";

export interface RenderResult {
  body: string;
  head: string;
  path: string;
  status: 200 | 404;
}

const EMPLOYEE_PORTAL_PATH = "/medewerkers";
const EMPLOYEE_PORTAL_PART_PATHS = new Set([
  "/medewerkers/onderdelen/documenten",
  "/medewerkers/onderdelen/medicatie",
  "/medewerkers/onderdelen/opleidingen",
  "/medewerkers/onderdelen/mededelingen",
  "/medewerkers/onderdelen/contacten",
]);
function isEmployeePortalPath(pathname: string): boolean {
  return pathname === EMPLOYEE_PORTAL_PATH
    || EMPLOYEE_PORTAL_PART_PATHS.has(pathname)
    || pathname === "/medewerkers/wachtwoord-vergeten"
    || pathname.startsWith("/medewerkers/wachtwoord-reset/")
    || pathname.startsWith("/medewerkers/uitnodiging/");
}
const employeePortalMeta: Pick<Page, "title" | "description"> = {
  title: "Medewerkersportaal | Zorgkompas Groep",
  description: "Beveiligde toegang tot het medewerkersportaal van Zorgkompas Groep.",
};
function RouteLoading() {
  return (
    <main className="route-loading" role="status" aria-busy="true" aria-live="polite">
      <span className="route-loading-mark" aria-hidden="true" />
      <span>Pagina laden…</span>
    </main>
  );
}

/** Text and quoted-attribute escaping for the server-owned HTML head. */
export function escapeHtml(value: string): string {
  return value.replace(
    /[&<>"']/g,
    character =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]!
  );
}

/** JSON must not be able to close its script element. */
function jsonForHtml(value: unknown): string {
  return JSON.stringify(value).replace(
    /[<>&\u2028\u2029]/g,
    character => `\\u${character.charCodeAt(0).toString(16).padStart(4, "0")}`
  );
}

function absoluteUrl(pathname: string): string {
  // Always use the public content contract, never request Host / forwarded headers.
  return new URL(pathname, site.origin).href;
}

type SocialImage = { path: string; alt: string };

const defaultSocialImage: SocialImage = {
  path: "/official/zorgkompas-groep-logo.jpg",
  alt: "Zorgkompas Groep",
};

// Use only committed, public images that accurately represent the route; private and
// authenticated portal pages intentionally retain the neutral organization fallback.
const socialImages: Record<string, SocialImage> = {
  "/": { path: "/images/zorgkompas-home-hero-1600.webp", alt: "Zorgkompas Groep" },
  "/zorg-en-begeleiding": { path: "/images/heroes/zorg-en-begeleiding-hero.png", alt: "Wonen en ambulante begeleiding bij Zorgkompas" },
  "/24-uursbegeleiding": { path: "/images/heroes/24-uursbegeleiding-hero.png", alt: "Wonen met begeleiding voor jongeren" },
  "/ambulante-begeleiding": { path: "/images/heroes/ambulante-begeleiding-hero.png", alt: "Ambulante begeleiding voor jongeren" },
  "/wonen-en-studios": { path: "/images/heroes/kamers-studios-hero.png", alt: "Kamers en studio's binnen het woonaanbod" },
  "/over-ons": { path: "/images/heroes/over-zorgkompas-20261213.png", alt: "Over Zorgkompas Groep" },
  "/werkwijze": { path: "/images/heroes/over-zorgkompas-20261213.png", alt: "De werkwijze van Zorgkompas Groep" },
  "/voor-jongeren": { path: "/images/youth/jongeren-20261211-desktop.webp", alt: "Informatie voor jongeren" },
  "/voor-ouders": { path: "/images/parents/ouders-naasten-20261211-desktop.webp", alt: "Informatie voor ouders en naasten" },
  "/voor-verwijzers": { path: "/images/referrers/verwijzers-gemeenten-20261211-desktop.webp", alt: "Informatie voor verwijzers en gemeenten" },
  "/aanmelden": { path: "/images/heroes/aanmelden-20261213.jpeg", alt: "Aanmelden en eerste contact bij Zorgkompas" },
  "/locaties": { path: "/images/locations/de-linde/01-buitenaanzicht.webp", alt: "Woonlocatie De Linde in Babberich" },
  "/locaties/de-linde": { path: "/images/locations/de-linde/01-buitenaanzicht.webp", alt: "Woonlocatie De Linde in Babberich" },
  "/werken-bij": { path: "/images/heroes/vacatures-20261213.jpeg", alt: "Werken bij Zorgkompas Groep" },
  "/contact": { path: "/images/heroes/contact-20261213.jpeg", alt: "Contact met Zorgkompas Groep" },
  "/klachten": { path: "/images/heroes/klachten-20261213.jpeg", alt: "Vragen en klachten" },
  "/18-jaar-en-dan": { path: "/images/eighteen-hero-girl.webp", alt: "Ondersteuning rond 18 jaar" },
  "/kennisplein": { path: "/images/heroes/kennisplein-20261213.jpeg", alt: "Kennisplein van Zorgkompas Groep" },
  "/informatie-documenten": { path: "/images/heroes/kennisplein-20261213.jpeg", alt: "Informatie en documenten" },
  "/een-dag-bij-zorgkompas": { path: "/images/heroes/een-dag-bij-zorgkompas-hero-no-table.png", alt: "Een dag bij Zorgkompas" },
  "/ons-team": { path: "/images/heroes/ons-team-20261213.jpeg", alt: "Het team van Zorgkompas Groep" },
  "/kennisplein/categorie-1": { path: "/images/heroes/kennisplein/categorie-1-20261213.jpeg", alt: "Kennisplein categorie 1" },
  "/kennisplein/categorie-2": { path: "/images/heroes/kennisplein/categorie-2-20261213.jpeg", alt: "Kennisplein categorie 2" },
  "/kennisplein/categorie-3": { path: "/images/heroes/kennisplein/categorie-3-20261213.jpeg", alt: "Kennisplein categorie 3" },
  "/kennisplein/categorie-4": { path: "/images/heroes/kennisplein/categorie-4-20261213.jpeg", alt: "Kennisplein categorie 4" },
  "/kennisplein/categorie-5": { path: "/images/heroes/kennisplein/categorie-5-20261213.jpeg", alt: "Kennisplein categorie 5" },
  "/kennisplein/categorie-6": { path: "/images/heroes/kennisplein/categorie-6-20261213.jpeg", alt: "Kennisplein categorie 6" },
  "/kennisplein/categorie-7": { path: "/images/heroes/kennisplein/categorie-7-20261213.jpeg", alt: "Kennisplein categorie 7" },
  "/kennisplein/categorie-8": { path: "/images/heroes/kennisplein/categorie-8-20261213.jpeg", alt: "Kennisplein categorie 8" },
  "/kennisplein/wat-is-jeugdzorg": { path: "/images/heroes/kennisplein/categorie-1-20261213.jpeg", alt: "Uitleg over jeugdzorg" },
  "/kennisplein/wanneer-begeleiding-jongere": { path: "/images/heroes/kennisplein/categorie-3-20261213.jpeg", alt: "Begeleiding voor jongeren" },
  "/kennisplein/begeleid-wonen-jongeren": { path: "/images/heroes/kennisplein/categorie-4-20261213.jpeg", alt: "Begeleid wonen voor jongeren" },
  "/kennisplein/aanmelding-jeugdzorg": { path: "/images/heroes/kennisplein/categorie-6-20261213.jpeg", alt: "Aanmelding voor jeugdzorg" },
  "/kennisplein/jeugdhulp-of-jeugdzorg": { path: "/images/heroes/kennisplein/categorie-1-20261213.jpeg", alt: "Jeugdhulp en jeugdzorg" },
  "/kennisplein/begeleiding-18-tot-23-jaar": { path: "/images/heroes/kennisplein/categorie-3-20261213.jpeg", alt: "Begeleiding van 18 tot 23 jaar" },
};

function socialImageFor(pathname: string): SocialImage {
  return socialImages[pathname] ?? defaultSocialImage;
}

function organization() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${absoluteUrl("/")}#organization`,
    name: site.name,
    url: absoluteUrl("/"),
    sameAs: [site.linkedin],
    logo: absoluteUrl("/official/zorgkompas-groep-logo.jpg"),
    telephone: site.phone,
    email: site.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address,
      postalCode: site.postalCode,
      addressLocality: site.city,
      addressCountry: "NL",
    },
    identifier: [
      { "@type": "PropertyValue", propertyID: "KvK", value: site.kvk },
      { "@type": "PropertyValue", propertyID: "AGB", value: site.agb },
    ],
  };
}

export function render(
  requestPath: string,
  context: IndexingContext = {}
): RenderResult {
  const pathname = requestPath.split(/[?#]/, 1)[0] || "/";
  const isEmployeePortal = isEmployeePortalPath(pathname);
  const isStoryPage = pathname === "/mijn-verhaal";
  const known = Object.prototype.hasOwnProperty.call(pages, pathname) || isStoryPage;
  const resolvedPath = isEmployeePortal ? pathname : known ? pathname : "/404";
  const status = resolvedPath === "/404" ? 404 : 200;
  const meta = isEmployeePortal
    ? employeePortalMeta
    : pages[resolvedPath];
  if (!meta) throw new Error("The content contract must contain a /404 page");
  const keywords = isEmployeePortal ? undefined : pages[resolvedPath].keywords;

  const canonical = absoluteUrl(resolvedPath);
  const socialImage = isEmployeePortal ? defaultSocialImage : socialImageFor(resolvedPath);
  const image = absoluteUrl(socialImage.path);
  const robots = isEmployeePortal
    ? "noindex, nofollow"
    : robotsDirectives(site.origin, context, status);
  const head = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    ...(keywords?.length
      ? [`<meta name="keywords" content="${escapeHtml(keywords.join(", "))}" />`]
      : []),
    `<meta name="robots" content="${robots}" />`,
    `<link rel="canonical" href="${escapeHtml(canonical)}" />`,
    ...(isStoryPage
      ? ['<link rel="preload" as="image" href="/images/heroes/mijn-verhaal-hero.webp" type="image/webp" fetchpriority="high" />']
      : []),
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="nl_NL" />`,
    `<meta property="og:site_name" content="${escapeHtml(site.name)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(socialImage.alt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(socialImage.alt)}" />`,
    `<script type="application/ld+json" data-seo="organization">${jsonForHtml(organization())}</script>`,
    ...(status === 200 && !isEmployeePortal
      ? [
          `<script type="application/ld+json" data-seo="page">${jsonForHtml(pageSchema(resolvedPath))}</script>`,
        ]
      : []),
  ].join("\n    ");

  const body = renderToString(
    <Router ssrPath={resolvedPath}>
      <Suspense fallback={<RouteLoading />}>
        {isEmployeePortal ? <EmployeePortal /> : isStoryPage ? <StoryPage /> : <Home />}
        <CookieBanner />
      </Suspense>
    </Router>
  );
  if (!body.trim())
    throw new Error(`SSR returned no page content for ${resolvedPath}`);
  return { body, head, path: resolvedPath, status };
}

export function renderSitemap(): string {
  const urls = publicPaths.map(
    pathname => `  <url><loc>${escapeHtml(absoluteUrl(pathname))}</loc></url>`
  );
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`;
}

export function renderRobots(context: IndexingContext = {}): string {
  if (!isCanonicalProduction(site.origin, context))
    return "User-agent: *\nDisallow: /\n";
  return `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${absoluteUrl("/sitemap.xml")}\n`;
}

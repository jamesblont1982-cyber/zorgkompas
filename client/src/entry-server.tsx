import React, { Suspense } from "react";
import { renderToString } from "react-dom/server";
import { Router } from "wouter";
import Home from "./pages/Home";
import EmployeePortal from "./pages/EmployeePortal";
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

function organization() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${absoluteUrl("/")}#organization`,
    name: site.name,
    url: absoluteUrl("/"),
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
  const isEmployeePortal = pathname === EMPLOYEE_PORTAL_PATH || EMPLOYEE_PORTAL_PART_PATHS.has(pathname);
  const known = Object.prototype.hasOwnProperty.call(pages, pathname);
  const resolvedPath = isEmployeePortal ? pathname : known ? pathname : "/404";
  const status = resolvedPath === "/404" ? 404 : 200;
  const meta = isEmployeePortal ? employeePortalMeta : pages[resolvedPath];
  if (!meta) throw new Error("The content contract must contain a /404 page");
  const keywords = isEmployeePortal ? undefined : pages[resolvedPath].keywords;

  const canonical = absoluteUrl(resolvedPath);
  const image = absoluteUrl("/official/zorgkompas-groep-logo.jpg");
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
    `<meta property="og:type" content="website" />`,
    `<meta property="og:locale" content="nl_NL" />`,
    `<meta property="og:site_name" content="${escapeHtml(site.name)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(canonical)}" />`,
    `<meta property="og:image" content="${escapeHtml(image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(site.name)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(image)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHtml(site.name)}" />`,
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
        {isEmployeePortal ? <EmployeePortal /> : <Home />}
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

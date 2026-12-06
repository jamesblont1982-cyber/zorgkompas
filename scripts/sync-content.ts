import fs from "node:fs";
import path from "node:path";
import { pages, publicPaths } from "../client/src/content/site";

const root = path.resolve(import.meta.dirname, "..");
// Run pnpm build first: its SSR bundle removes browser-only CSS imports.
const { render } = await import(path.join(root, "dist/ssr.js"));
const manifest = {
  routes: publicPaths.map(route => ({
    path: route,
    title: pages[route].title,
  })),
};
if (
  new Set(manifest.routes.map(route => route.title)).size !== publicPaths.length
)
  throw new Error("Paginatitels zijn niet uniek");
fs.writeFileSync(
  path.join(root, "client/public/manus-routes.json"),
  JSON.stringify(manifest, null, 2) + "\n"
);
const metadata = publicPaths.map(route => ({
  path: route,
  title: pages[route].title,
  description: pages[route].description,
  heading: pages[route].heading,
}));
const out = path.join(root, "reports/doorontwikkeling-100");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(
  path.join(out, "pagina-metadata.json"),
  JSON.stringify(metadata, null, 2) + "\n"
);
const decode = (text: string) =>
  text
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
const texts = publicPaths.map(route => {
  const result = render(route);
  const main = result.body.match(/<main[\s\S]*?<\/main>/)?.[0];
  if (!main || result.status !== 200)
    throw new Error("Geen hoofdinhoud: " + route);
  const plain = decode(
    main
      .replace(/<script[\s\S]*?<\/script>/g, "")
      .replace(/<svg[\s\S]*?<\/svg>/g, "")
      .replace(/<\/(?:p|h[123]|li|section|div|article|summary|dt|dd)>/g, "\n\n")
      .replace(/<br\s*\/?\s*>/g, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/\n\s*\n(?:\s*\n)+/g, "\n\n")
      .replace(/[ \t]+$/gm, "")
      .trim()
  );
  return `## ${pages[route].eyebrow}\n\nRoute: ${route}\n\nTitel: ${pages[route].title}\n\nBeschrijving: ${pages[route].description}\n\n${plain}\n`;
});
fs.writeFileSync(
  path.join(out, "actuele-websiteteksten.md"),
  (
    "# Zorgkompas Groep — actuele website-inhoud in Preview\n\nAlle openbare hoofdinhoud na doorontwikkeling. Geen publicatie.\n\n" +
    texts.join("\n---\n\n")
  ).trimEnd() + "\n"
);
console.log(
  `Gesynchroniseerd: ${publicPaths.length} routes, unieke titels en actuele SSR-teksten.`
);

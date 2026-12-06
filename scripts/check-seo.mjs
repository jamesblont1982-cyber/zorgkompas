import assert from "node:assert/strict";

const target = process.argv[2];
if (!target) throw new Error("Usage: node scripts/check-seo.mjs <origin> [--canonical-production]");
const origin = new URL(target).origin;
const canonicalOrigin = "https://www.zorgkompasgroep.nl";
const indexable = process.argv.includes("--canonical-production");
assert.ok(!indexable || origin === canonicalOrigin, "Only the canonical production domain may be tested as indexable");
const agents = ["Mozilla/5.0", "Googlebot", "Twitterbot", "facebookexternalhit/1.1"];

function attribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}\\s*=\\s*["']([^"']*)["']`, "i"))?.[1];
}
function meta(html, key) {
  const matches = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map(match => match[0])
    .filter(tag => attribute(tag, "name") === key || attribute(tag, "property") === key);
  assert.equal(matches.length, 1, `Expected exactly one ${key} tag`);
  return attribute(matches[0], "content");
}
function canonical(html) {
  const matches = [...html.matchAll(/<link\b[^>]*>/gi)]
    .map(match => match[0]).filter(tag => attribute(tag, "rel") === "canonical");
  assert.equal(matches.length, 1, "Exactly one canonical URL");
  return attribute(matches[0], "href");
}
function text(value) {
  return value.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

const sitemapResponse = await fetch(`${origin}/sitemap.xml`);
assert.equal(sitemapResponse.status, 200);
assert.match(sitemapResponse.headers.get("content-type"), /application\/xml/);
const sitemap = await sitemapResponse.text();
const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.ok(locations.length > 1, "Sitemap must list real public routes");
assert.equal(new Set(locations).size, locations.length, "No duplicate sitemap routes");
assert.ok(!locations.some(url => new URL(url).pathname === "/404"));
const titles = new Set();
let pageChecks = 0;

for (const url of locations) {
  const parsed = new URL(url);
  assert.equal(parsed.origin, canonicalOrigin, "Sitemap uses the configured public domain");
  const route = parsed.pathname;
  for (const agent of agents) {
    const response = await fetch(`${origin}${route}`, { headers: { "User-Agent": agent } });
    assert.equal(response.status, 200, `${route} (${agent})`);
    assert.match(response.headers.get("content-type"), /text\/html/);
    const html = await response.text();
    const titleMatches = [...html.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)];
    assert.equal(titleMatches.length, 1, `${route}: one title`);
    const title = text(titleMatches[0][1]);
    assert.ok(title.length > 10, `${route}: descriptive title`);
    const h1s = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)];
    assert.equal(h1s.length, 1, `${route}: one meaningful H1 in initial HTML`);
    const h1 = text(h1s[0][1]);
    assert.ok(h1.length > 5, `${route}: meaningful H1`);
    assert.match(html, /<main\b/);
    assert.ok(!/<div\b[^>]*id=["']root["'][^>]*>\s*<\/div>/.test(html), `${route}: body is not an empty mount`);
    assert.match(html, /href="\/(?:contact|zorg-en-begeleiding)/);
    const description = meta(html, "description");
    assert.ok(description.length >= 50 && description.length <= 180, `${route}: useful description length`);
    assert.equal(canonical(html), url, `${route}: canonical`);
    assert.equal(meta(html, "og:url"), url);
    assert.equal(meta(html, "og:title"), titleMatches[0][1]);
    assert.equal(meta(html, "og:description"), description);
    assert.equal(meta(html, "twitter:title"), titleMatches[0][1]);
    assert.equal(meta(html, "twitter:description"), description);
    for (const key of ["og:image", "twitter:image"]) {
      assert.equal(meta(html, key), `${canonicalOrigin}/official/zorgkompas-groep-logo.jpg`);
    }
    assert.equal(meta(html, "robots"), indexable ? "index, follow" : "noindex, nofollow");
    if (!indexable) assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
    const schemaMatch = html.match(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/);
    assert.ok(schemaMatch, `${route}: Organization structured data`);
    const schema = JSON.parse(schemaMatch[1]);
    assert.equal(schema["@type"], "Organization");
    assert.equal(schema.address.streetAddress, "Dorpsstraat 86");
    assert.equal(schema.address.postalCode, "6909 AP");
    assert.equal(schema.address.addressLocality, "Babberich");
    assert.ok(schema.telephone && schema.email);
    assert.ok(schema.identifier.some(item => item.propertyID === "KvK" && item.value === "95320938"));
    assert.ok(schema.identifier.some(item => item.propertyID === "AGB" && item.value === "98108646"));
    assert.ok(!schema.openingHours && !schema.openingHoursSpecification && !schema.hasCredential);
    assert.match(html, /\/api\/platform\/config\.js/);
    if (agent === agents[0]) {
      assert.ok(!titles.has(title), `${route}: route-specific title`);
      titles.add(title);
    }
    pageChecks += 1;
  }
}

for (const route of ["/404", "/foo", "/bestaat-niet/onderwerp"]) {
  for (const agent of agents) {
    const response = await fetch(`${origin}${route}`, { headers: { "User-Agent": agent } });
    assert.equal(response.status, 404, `${route}: actual status 404`);
    const html = await response.text();
    assert.ok(meta(html, "robots").includes("noindex"));
    assert.ok(response.headers.get("x-robots-tag")?.includes("noindex"));
    assert.match(html, /<h1\b/);
  }
}
for (const route of ["/assets/missing.js", "/official/missing.jpg", "/missing.css", "/api/missing"]) {
  const response = await fetch(`${origin}${route}`);
  assert.equal(response.status, 404, `${route}: resource status 404`);
  assert.ok(!(await response.text()).includes('id="root"'), `${route}: no HTML-shell fallback`);
}
// Managed storage is intercepted by the gateway; an absent object can be 403.
const missingStorage = await fetch(`${origin}/manus-storage/public/missing`);
assert.ok([403, 404].includes(missingStorage.status), "Missing managed storage object is not served as a page");
assert.ok(!(await missingStorage.text()).includes('id="root"'));

let redirectChecks = 0;
for (const [legacy, canonicalPath] of Object.entries({
  "/onze-begeleiding": "/zorg-en-begeleiding",
  "/voor-ouders-en-verwijzers": "/voor-verwijzers",
  "/vacatures": "/werken-bij",
  "/klachtenregeling": "/klachten",
})) {
  for (const suffix of ["", "/?utm_source=legacy"]) {
    const response = await fetch(`${origin}${legacy}${suffix}`, { redirect: "manual" });
    assert.equal(response.status, 301, `${legacy}: permanent legacy redirect`);
    assert.equal(response.headers.get("location"), `${canonicalPath}${suffix.includes("?") ? "?utm_source=legacy" : ""}`);
    assert.ok(!locations.includes(`${canonicalOrigin}${legacy}`), "Redirect aliases are not sitemap pages");
    redirectChecks += 1;
  }
}
for (const url of [...locations, `${canonicalOrigin}/404`]) {
  const path = new URL(url).pathname;
  if (path === "/") continue;
  const response = await fetch(`${origin}${path}/?utm_source=slash`, { redirect: "manual" });
  assert.equal(response.status, 308, `${path}: canonical trailing-slash redirect`);
  assert.equal(response.headers.get("location"), `${path}?utm_source=slash`);
  redirectChecks += 1;
}
const unknownSlash = await fetch(`${origin}/foo/`, { redirect: "manual" });
assert.equal(unknownSlash.status, 404, "Unknown slash paths remain 404");
assert.equal(unknownSlash.headers.get("location"), null);

const robots = await fetch(`${origin}/robots.txt`);
assert.equal(robots.status, 200);
const robotsText = await robots.text();
assert.match(robotsText, /User-agent: \*/i);
if (indexable) {
  assert.match(robotsText, /Allow: \//);
  assert.match(robotsText, /Disallow: \/api\//);
  assert.ok(robotsText.includes(`Sitemap: ${canonicalOrigin}/sitemap.xml`));
} else {
  assert.match(robotsText, /^Disallow: \/\s*$/m);
  assert.doesNotMatch(robotsText, /^Allow:/m);
}
const logo = await fetch(`${origin}/official/zorgkompas-groep-logo.jpg`);
assert.equal(logo.status, 200);
assert.match(logo.headers.get("content-type"), /image\/jpeg/);
const config = await fetch(`${origin}/api/platform/config.js`);
assert.equal(config.status, 200);
assert.match(config.headers.get("content-type"), /javascript/);
const health = await fetch(`${origin}/api/health`);
assert.equal(health.status, 200);
assert.equal((await health.json()).status, "ok");
console.log(JSON.stringify({ target: origin, expectedIndexing: indexable ? "canonical-production" : "blocked-preview", publicRoutes: locations.length, crawlerPageChecks: pageChecks, notFoundChecks: 13, missingAssetChecks: 4, missingManagedStorageStatus: missingStorage.status, redirectChecks, organizationSchema: "passed", sitemap: "passed", robots: "passed", platformConfig: "passed", health: "passed", logo: "passed" }, null, 2));

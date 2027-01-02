import { describe, expect, it, vi } from "vitest";

// Isolate metadata/route resolution from presentation details; the HTTP smoke test
// separately exercises the actual Home component in development and production.
vi.mock("../client/src/pages/Home", async () => {
  const React = await import("react");
  const { useLocation } = await import("wouter");
  return {
    default: function TestPage() {
      const [pathname] = useLocation();
      return React.createElement("main", null, React.createElement("h1", null, pathname));
    },
  };
});

import { escapeHtml, render, renderRobots, renderSitemap } from "../client/src/entry-server";
import { pages, publicPaths, site } from "../client/src/content/site";

const production = { isProduction: true, requestOrigin: site.origin };

describe("public route SSR metadata", () => {
  it("includes the global cookie banner in the initial SSR markup", () => {
    const result = render("/", production);
    expect(result.body).toContain('class="zk-cookie-layer"');
    expect(result.body).toContain("Alles accepteren");
    expect(result.body).toContain("Voorkeuren instellen");
    expect(result.body).toContain("Alleen noodzakelijke cookies");
  });

  it.each(publicPaths)("uses the content contract and the server router for %s", pathname => {
    const result = render(pathname, production);
    expect(result.status).toBe(200);
    expect(result.path).toBe(pathname);
    expect(result.body).toContain(`<h1>${pathname}</h1>`);
    expect(result.head).toContain(`<title>${escapeHtml(pages[pathname].title)}</title>`);
    expect(result.head).toContain(`content="${escapeHtml(pages[pathname].description)}"`);
    expect(result.head).toContain(`href="${site.origin}${pathname}"`);
    expect(result.head).toContain(`property="og:url" content="${site.origin}${pathname}"`);
    expect(result.head).toContain("name=\"twitter:image\" content=\"https://");
    expect(result.head).toContain("name=\"twitter:image:alt\" content=\"");
    expect(result.head).not.toContain("noindex");
  });

  it.each([
    ["/", "/images/zorgkompas-home-hero-1600.webp"],
    ["/24-uursbegeleiding", "/images/heroes/24-uursbegeleiding-hero.png"],
    ["/ambulante-begeleiding", "/images/heroes/ambulante-begeleiding-hero.png"],
    ["/voor-jongeren", "/images/youth/jongeren-20261211-desktop.webp"],
    ["/voor-ouders", "/images/parents/ouders-naasten-20261211-desktop.webp"],
    ["/voor-verwijzers", "/images/referrers/verwijzers-gemeenten-20261211-desktop.webp"],
    ["/locaties/de-linde", "/images/locations/de-linde/01-buitenaanzicht.webp"],
  ])("uses a route-specific social image for %s", (pathname, imagePath) => {
    const result = render(pathname, production);
    expect(result.head).toContain(`property="og:image" content="${site.origin}${imagePath}"`);
    expect(result.head).toContain(`name="twitter:image" content="${site.origin}${imagePath}"`);
    expect(result.head).not.toContain(`property="og:image" content="${site.origin}/official/zorgkompas-groep-logo.jpg"`);
  });

  it.each(["/medewerkers", "/404", "/unknown-route"])("keeps the neutral logo fallback for %s", pathname => {
    const result = render(pathname, production);
    expect(result.head).toContain(`property="og:image" content="${site.origin}/official/zorgkompas-groep-logo.jpg"`);
    expect(result.head).toContain(`name="twitter:image" content="${site.origin}/official/zorgkompas-groep-logo.jpg"`);
  });

  it.each(publicPaths)("blocks Preview SSR by default without changing metadata or content for %s", pathname => {
    const result = render(pathname);
    expect(result.status).toBe(200);
    expect(result.body).toContain(`<h1>${pathname}</h1>`);
    expect(result.head).toContain('name="robots" content="noindex, nofollow"');
    expect(result.head).toContain(`href="${site.origin}${pathname}"`);
    expect(result.head.match(/name="robots"/g)).toHaveLength(1);
  });

  it.each([
    { isProduction: false, requestOrigin: site.origin },
    { isProduction: true, requestOrigin: "https://preview.manus.computer" },
    { isProduction: true, requestOrigin: "https://www.zorgkompasgroep.nl" },
  ])("blocks development and alternate host contexts: %j", context => {
    expect(render("/contact", context).head).toContain('content="noindex, nofollow"');
    expect(renderRobots(context)).toBe("User-agent: *\nDisallow: /\n");
  });

  it.each(["/404", "/foo", "/constructor", "/__proto__"])("resolves %s to a genuine noindex 404", pathname => {
    const result = render(pathname, production);
    expect(result.status).toBe(404);
    expect(result.path).toBe("/404");
    expect(result.body).toContain("<h1>/404</h1>");
    expect(result.head).toContain('name="robots" content="noindex, follow"');
    expect(result.head).toContain(`href="${site.origin}/404"`);
  });

  it("does not put query parameters or fragments in canonical URLs", () => {
    expect(render("/contact?utm_source=test#details").path).toBe("/contact");
    expect(render("/contact?utm_source=test#details").head).not.toContain("utm_source");
  });

  it("escapes both quoted attributes and title text", () => {
    const original = { ...pages["/contact"] };
    try {
      pages["/contact"].title = '<script>alert("x")</script> & \'test\'';
      pages["/contact"].description = 'Unsafe "attribute" <markup> & text';
      const result = render("/contact");
      expect(result.head).toContain("&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt; &amp; &#39;test&#39;");
      expect(result.head).toContain("Unsafe &quot;attribute&quot; &lt;markup&gt; &amp; text");
      expect(result.head).not.toContain('<script>alert("x")');
    } finally {
      pages["/contact"] = original;
    }
  });

  it("serializes Organization data safely without invented healthcare credentials or hours", () => {
    const originalName = site.name;
    try {
      site.name = "</script><script>unsafe()</script>\u2028\u2029";
      const head = render("/").head;
      const json = head.match(/data-seo="organization">([\s\S]*?)<\/script>/)?.[1];
      expect(json).toBeTruthy();
      expect(json).not.toContain("</script>");
      expect(json).toContain("\\u003c");
      const organization = JSON.parse(json!);
      expect(organization.name).toBe(site.name);
      expect(organization["@type"]).toBe("Organization");
      expect(organization.address).toMatchObject({ streetAddress: site.address, postalCode: site.postalCode, addressLocality: site.city, addressCountry: "NL" });
      expect(organization.identifier).toEqual([
        { "@type": "PropertyValue", propertyID: "KvK", value: "95320938" },
        { "@type": "PropertyValue", propertyID: "AGB", value: "98108646" },
      ]);
      expect(organization.sameAs).toEqual([site.linkedin]);
      expect(organization).not.toHaveProperty("openingHours");
      expect(organization).not.toHaveProperty("openingHoursSpecification");
      expect(organization).not.toHaveProperty("hasCredential");
      expect(organization).not.toHaveProperty("medicalSpecialty");
    } finally {
      site.name = originalName;
    }
  });

  it("publishes a homepage WebSite entity linked to the Organization", () => {
    const head = render("/", production).head;
    const json = head.match(/data-seo="page">([\s\S]*?)<\/script>/)?.[1];
    expect(json).toBeTruthy();
    const pageSchema = JSON.parse(json!);
    expect(pageSchema["@graph"]).toContainEqual(expect.objectContaining({
      "@type": "WebSite",
      "@id": `${site.origin}/#website`,
      url: `${site.origin}/`,
      publisher: { "@id": `${site.origin}/#organization` },
    }));
  });

  it("lists exactly the actual public routes in the sitemap and excludes 404", () => {
    const sitemap = renderSitemap();
    expect(sitemap.match(/<url>/g)).toHaveLength(publicPaths.length);
    for (const pathname of publicPaths) expect(sitemap).toContain(`<loc>${site.origin}${pathname}</loc>`);
    expect(sitemap).not.toContain("/404");
    expect(sitemap).not.toContain("<lastmod>");
    expect(renderRobots(production)).toContain(`Sitemap: ${site.origin}/sitemap.xml`);
    expect(renderRobots(production)).toContain("Disallow: /api/");
    expect(renderRobots(production)).toContain("Allow: /");
    expect(renderRobots()).toBe("User-agent: *\nDisallow: /\n");
  });
});

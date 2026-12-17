import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it, vi } from "vitest";
import Home from "../client/src/pages/Home";
import { rejectContactPost } from "./contactFallback";

function contactHtml() {
  return renderToStaticMarkup(
    createElement(Router, {
      ssrPath: "/contact",
      children: createElement(Home),
    })
  );
}

describe("contact form fail-closed fallback", () => {
  it("uses a fixed POST action and never the native GET default", () => {
    const form = contactHtml().match(
      /<form\b[^>]*id="contact-vraag"[^>]*>/
    )![0];
    expect(form).toContain('method="post"');
    expect(form).toContain('action="/contact"');
    expect(form).not.toContain("?");
  });

  it("disables every successful form control and the submit button during SSR", () => {
    const form = contactHtml().match(
      /<form\b[^>]*id="contact-vraag"[^>]*>[\s\S]*?<\/form>/
    )![0];
    const controls = form.match(/<(?:input|select|textarea|button)\b[^>]*>/g)!;
    expect(controls).toHaveLength(6);
    for (const control of controls) expect(control).toMatch(/\bdisabled=""/);
  });

  it("keeps a clear no-script explanation and existing direct contact routes", () => {
    const html = contactHtml();
    expect(html).toMatch(
      /<noscript>[\s\S]*JavaScript[\s\S]*Er is niets verstuurd\.[\s\S]*<\/noscript>/
    );
    expect(html).toContain('href="mailto:info@zorgkompasgroep.nl"');
    expect(html).toContain("E-mail voorbereiden");
    expect(html).toContain("geen dossier, BSN of medische informatie");
  });

  it("only enables controls after mounting without removing preventDefault", () => {
    const source = readFileSync(
      new URL("../client/src/components/site/Contact.tsx", import.meta.url),
      "utf8"
    );
    expect(source).toContain(
      "const [contactReady, setContactReady] = useState(false)"
    );
    expect(source).toMatch(
      /useEffect\(\(\) => \{\s*setContactReady\(true\);\s*\}, \[\]\)/
    );
    expect(source.match(/disabled=\{!contactReady\}/g)).toHaveLength(6);
    expect(source).toMatch(
      /const handleSubmit[\s\S]*?event\.preventDefault\(\)/
    );
  });

  it("rejects before global body parsers, OAuth and page handling", () => {
    const source = readFileSync(
      new URL("./_core/index.ts", import.meta.url),
      "utf8"
    );
    const route = source.indexOf('app.post("/contact", rejectContactPost)');
    expect(route).toBeGreaterThan(0);
    for (const middleware of [
      "app.use(express.json",
      "app.use(express.urlencoded",
      "registerOAuthRoutes(app)",
      "await setupVite(app, server)",
    ]) {
      expect(route).toBeLessThan(source.indexOf(middleware));
    }
  });

  it("returns an unambiguous 405 without reading any request property", () => {
    const request = new Proxy(
      {},
      {
        get() {
          throw new Error("Request content must not be read");
        },
      }
    );
    const response = {
      status: vi.fn(),
      set: vi.fn(),
      type: vi.fn(),
      send: vi.fn(),
    };
    for (const method of Object.values(response))
      method.mockReturnValue(response);
    rejectContactPost(request as never, response as never, vi.fn());
    expect(response.status).toHaveBeenCalledWith(405);
    expect(response.set).toHaveBeenCalledWith(
      expect.objectContaining({
        Allow: "GET, HEAD",
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
        "Referrer-Policy": "no-referrer",
      })
    );
    expect(response.type).toHaveBeenCalledWith("text/plain");
    expect(response.send).toHaveBeenCalledOnce();
    const message = response.send.mock.calls[0][0];
    expect(message).toContain("Er is niets verstuurd.");
    expect(message).toContain("geen formulierverzoeken in ontvangst");
    expect(message).toContain("info@zorgkompasgroep.nl");
  });
});

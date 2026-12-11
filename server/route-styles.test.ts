import { describe, expect, it } from "vitest";
import { applyRouteStyles } from "./_core/route-styles";

const shell = '<html><head><link rel="stylesheet" href="/assets/index-123.css"></head><body><div id="root"></div></body></html>';
const assets = ["Home-abc123.css", "EmployeePortal-def456.css", "Home-abc123.js", "AccessibilityTools-ghi.css"];

describe("route-CSS vóór de eerste SSR-paint", () => {
  it.each(["/", "/voor-verwijzers", "/18-jaar-en-dan", "/kennisplein/categorie-1", "/werken-bij?bron=menu#stages"])(
    "loads the public route stylesheet after base CSS for %s", path => {
      const html = applyRouteStyles(shell, path, assets);
      expect(html).toContain('<link rel="stylesheet" href="/assets/Home-abc123.css">');
      expect(html.indexOf("index-123.css")).toBeLessThan(html.indexOf("Home-abc123.css"));
      expect(html).not.toContain("EmployeePortal-def456.css");
      expect(html).not.toContain("AccessibilityTools-ghi.css");
      expect(html).toContain('<body><div id="root"></div></body>');
    }
  );

  it.each(["/medewerkers", "/medewerkers/onderdelen/documenten"])(
    "loads only the employee stylesheet for %s", path => {
      const html = applyRouteStyles(shell, path, assets);
      expect(html).toContain("EmployeePortal-def456.css");
      expect(html).not.toContain("Home-abc123.css");
    }
  );

  it("does not duplicate existing links and tolerates a build without route CSS", () => {
    const html = applyRouteStyles(shell, "/", assets);
    expect(applyRouteStyles(html, "/", assets)).toBe(html);
    expect(applyRouteStyles(shell, "/", [])).toBe(shell);
  });

  it("ignores paths, script files and characters that could inject markup", () => {
    expect(applyRouteStyles(shell, "/", ['../Home-123.css', 'Home-123.js', 'Home-"><script>.css'])).toBe(shell);
  });
});

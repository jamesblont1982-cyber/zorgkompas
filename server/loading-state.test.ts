import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const app = readFileSync("client/src/App.tsx", "utf8");
const css = readFileSync("client/src/index.css", "utf8");

describe("publieke route-laadweergave", () => {
  it("keeps the fallback branded, centered and accessible while a lazy page loads", () => {
    expect(app).toContain('className="route-loading"');
    expect(app).toContain('aria-busy="true"');
    expect(app).toContain('aria-live="polite"');
    expect(css).toContain(".route-loading {");
    expect(css).toContain("min-height: 100svh");
    expect(css).toContain("background: var(--cream)");
    expect(css).toContain(".route-loading-mark {");
    expect(css).toContain("prefers-reduced-motion: reduce");
  });
});

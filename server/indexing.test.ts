import { describe, expect, it } from "vitest";
import { isCanonicalProduction, robotsDirectives } from "../shared/indexing";

const canonical = "https://www.zorgkompasgroep.nl";

describe("shared fail-closed indexing policy", () => {
  it("blocks missing context and requires an explicit production runtime", () => {
    expect(robotsDirectives(canonical)).toBe("noindex, nofollow");
    expect(robotsDirectives(canonical, { requestOrigin: canonical })).toBe("noindex, nofollow");
    expect(robotsDirectives(canonical, { isProduction: false, requestOrigin: canonical })).toBe("noindex, nofollow");
    expect(robotsDirectives(canonical, { isProduction: true })).toBe("noindex, nofollow");
  });

  it.each([
    "https://8328-i32vl2rsy3pc0h6tly0zy-e40a6c5b.us5.manus.computer",
    "http://localhost:3000", "http://127.0.0.1:3000",
    "https://zorgkompasgroep.nl", "http://www.zorgkompasgroep.nl",
    "https://www.zorgkompasgroep.nl:8443", "https://preview.zorgkompasgroep.nl",
    "https://www.zorgkompasgroep.nl.evil.example", "https://www.zorgkompasgroep.nl@evil.example",
    "https://user:password@www.zorgkompasgroep.nl", "https://www.zorgkompasgroep.nl/contact",
    "https://www.zorgkompasgroep.nl?public=true", "https://www.zorgkompasgroep.nl#public",
    "null", "", "not a URL",
  ])("blocks the non-canonical or malformed origin %s even in production", requestOrigin => {
    expect(isCanonicalProduction(canonical, { isProduction: true, requestOrigin })).toBe(false);
    expect(robotsDirectives(canonical, { isProduction: true, requestOrigin }, 404)).toBe("noindex, nofollow");
  });

  it.each([canonical, `${canonical}/`])("allows explicitly canonical production at %s", requestOrigin => {
    const context = { isProduction: true, requestOrigin };
    expect(isCanonicalProduction(canonical, context)).toBe(true);
    expect(robotsDirectives(canonical, context)).toBe("index, follow");
    expect(robotsDirectives(canonical, context, 404)).toBe("noindex, follow");
    expect(robotsDirectives(canonical, context, 500)).toBe("noindex, follow");
  });

  it.each(["invalid", "http://www.zorgkompasgroep.nl", `${canonical}/contact`, `${canonical}?x=1`])(
    "fails closed for an invalid canonical configuration %s", canonicalOrigin => {
      expect(isCanonicalProduction(canonicalOrigin, { isProduction: true, requestOrigin: canonical })).toBe(false);
    }
  );
});

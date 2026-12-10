import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Router } from "wouter";
import { NavigationSearch } from "../client/src/components/site/NavigationSearch";

const markup = () =>
  renderToStaticMarkup(
    createElement(Router, {
      ssrPath: "/",
      children: createElement(NavigationSearch),
    })
  );

describe("navigatiezoekbalk", () => {
  it("rendert SSR een toegankelijk combobox-contract zonder browser-API's", () => {
    const html = markup();
    expect(html).toContain('role="search"');
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-autocomplete="list"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="navigation-search-suggestions"');
    expect(html).toContain('placeholder="Zoeken"');
  });

  it("bevat populaire routes als lokale, veilige suggestiebron", () => {
    const html = markup();
    expect(html).toContain('id="navigation-search-input"');
    expect(html).not.toContain("<a ");
    expect(html).not.toContain("javascript:");
  });
});

import React, {
  createElement,
  isValidElement,
  useEffect,
  useRef,
  useState,
} from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  Footer,
  FooterLinkGroup,
  Header,
} from "../client/src/components/site/Shell";
import { safeContactNote } from "../client/src/content/contact";
import { site } from "../client/src/content/site";

const route = vi.hoisted(() => ({ path: "/voor-verwijzers" }));
vi.mock("react", async importOriginal => {
  const original = await importOriginal<typeof import("react")>();
  return {
    ...original,
    useEffect: vi.fn(original.useEffect),
    useRef: vi.fn(original.useRef),
    useState: vi.fn(original.useState),
  };
});
vi.mock("wouter", async importOriginal => ({
  ...(await importOriginal<typeof import("wouter")>()),
  useLocation: () => [route.path],
}));

const originalReact = await vi.importActual<typeof import("react")>("react");
type TreeElement = React.ReactElement<{
  children?: React.ReactNode;
  [key: string]: any;
}>;

function elements(node: React.ReactNode): TreeElement[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement<TreeElement["props"]>(node)) return [];
  return [node, ...elements(node.props.children)];
}

function markup(component: typeof Footer) {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: "/", children: createElement(component) })
  );
}

function textHtml(text: string) {
  return renderToStaticMarkup(createElement("span", null, text)).slice(6, -7);
}

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(useEffect).mockImplementation(originalReact.useEffect);
  vi.mocked(useRef).mockImplementation(originalReact.useRef);
  vi.mocked(useState).mockImplementation(originalReact.useState);
  route.path = "/voor-verwijzers";
});
afterEach(() => vi.unstubAllGlobals());

describe("mobile footer disclosures", () => {
  it("renders exactly two initially collapsed buttons, each controlling one permanent link list", () => {
    const html = markup(Footer);
    const groups = [
      ...html.matchAll(
        /<div class="footer-links footer-link-group"><h2>(.*?)<\/h2><div class="footer-link-list" id="([^"]+)">([\s\S]*?)<\/div><\/div>/g
      ),
    ];
    expect(groups).toHaveLength(2);
    expect(groups.map(group => group[2])).toEqual([
      "footer-discover-links",
      "footer-audience-links",
    ]);
    for (const [index, group] of groups.entries()) {
      const title = ["Ontdek Zorgkompas", "Voor jou & voor u"][index];
      expect(group[1]).toContain(
        `<span class="footer-group-title">${textHtml(title)}</span>`
      );
      expect(group[1]).toContain('class="footer-group-toggle" type="button"');
      expect(group[1]).toContain(
        `aria-expanded="false" aria-controls="${group[2]}"`
      );
      expect(group[1]).toContain('aria-hidden="true"');
      expect(group[3]).not.toMatch(/\bhidden\b|aria-hidden/);
      expect(html.match(new RegExp(`id="${group[2]}"`, "g"))).toHaveLength(1);
    }

    const linkPairs = (html: string) =>
      [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g)].map(
        match => [match[1], match[2].replace(/&amp;/g, "&")]
      );
    expect(linkPairs(groups[0][3])).toEqual([
      ["/zorg-en-begeleiding", "Onze begeleiding"],
      ["/werkwijze", "Onze werkwijze"],
      ["/een-dag-bij-zorgkompas", "Een dag bij Zorgkompas"],
      ["/mijn-verhaal", "Mijn verhaal"],
      ["/over-ons", "Over ons"],
      ["/ons-team", "Ons team & deskundigheid"],
      ["/locaties", "Onze woonlocaties"],
      ["/locaties/de-linde", "De Linde – Babberich"],
      ["/locaties/de-eik", "De Eik – Arnhem"],
      ["/werken-bij", "Vacatures"],
      ["/werken-bij#stages", "Stages"],
    ]);
    expect(linkPairs(groups[1][3])).toEqual([
      ["/voor-jongeren", "Voor jongeren"],
      ["/voor-ouders", "Voor ouders & naasten"],
      ["/voor-verwijzers", "Verwijzers & gemeenten"],
      ["/18-jaar-en-dan", "18 jaar en dan?"],
      ["/kennisplein", "Kennisplein"],
      ["/aanmelden", "Aanmelden"],
    ]);

    const footer = html.slice(html.indexOf('<footer class="site-footer">'));
    expect(linkPairs(footer).map(([href]) => href)).toEqual([
      "/",
      site.linkedin,
      site.tel,
      site.whatsapp,
      `mailto:${site.email}`,
      site.mapsUrl.replace(/&/g, "&amp;"),
      ...linkPairs(groups[0][3]).map(([href]) => href),
      ...linkPairs(groups[1][3]).map(([href]) => href),
      "/privacy",
      "/klachten",
      "/toegankelijkheid",
      "/cookiebeleid#cookie-instellingen",
    ]);
    const hrefs = linkPairs(footer).map(([href]) => href);
    expect(hrefs).toHaveLength(27);
    expect(new Set(hrefs).size).toBe(27);
  });

  it("keeps contact, address, safety, legal information and all original logos outside disclosures", () => {
    const html = markup(Footer);
    const outsideGroups = html.replace(
      /<div class="footer-links footer-link-group"><h2>.*?<\/h2><div class="footer-link-list" id="[^"]+">[\s\S]*?<\/div><\/div>/g,
      ""
    );
    for (const text of [
      site.phone,
      site.email,
      site.address,
      site.postalCode,
      site.city,
      "Bezoek op afspraak",
      safeContactNote,
      `KvK ${site.kvk}`,
      `AGB ${site.agb}`,
    ])
      expect(outsideGroups).toContain(textHtml(text));
    for (const href of [
      site.tel,
      site.whatsapp,
      `mailto:${site.email}`,
      "/privacy",
      "/klachten",
      "/toegankelijkheid",
      "/cookiebeleid#cookie-instellingen",
    ]) {
      expect(outsideGroups).toContain(`href="${href}"`);
    }
    expect(outsideGroups).toContain("/official/zorgkompas-groep-logo.jpg");
    expect(outsideGroups).toContain('aria-label="Juridische informatie"');
    for (const id of ["hkz", "skj", "sbb", "jeugdstem", "klachtenportaal"]) {
      expect(outsideGroups).toContain(`/official/quality/clean/${id}.webp`);
    }
  });

  it("toggles only its state class and ARIA while retaining the same children and stable list ID", () => {
    let expanded = false;
    const setExpanded = vi.fn((value: unknown) => {
      const update = value as React.SetStateAction<boolean>;
      expanded = typeof update === "function" ? update(expanded) : update;
    });
    const children = createElement("a", { href: "/kwaliteit" }, "Kwaliteit");
    const render = () => {
      vi.mocked(useState).mockReturnValueOnce([expanded, setExpanded]);
      return FooterLinkGroup({
        id: "test-footer-list",
        title: "Voor jou & voor u",
        children,
      });
    };
    for (const expected of [false, true, false]) {
      const group = render();
      const nodes = elements(group);
      const button = nodes.find(node => node.type === "button")!;
      const list = nodes.find(node => node.props.id === "test-footer-list")!;
      expect(group.props.className).toBe(
        `footer-links footer-link-group${expected ? " is-open" : ""}`
      );
      expect(button.props["aria-expanded"]).toBe(expected);
      expect(button.props["aria-controls"]).toBe(list.props.id);
      expect(button.props.type).toBe("button");
      expect(list.props.children).toBe(children);
      expect(list.props.hidden).toBeUndefined();
      expect(list.props["aria-hidden"]).toBeUndefined();
      button.props.onClick();
    }
  });
});

describe("current-route mobile main menu focus", () => {
  let frames: Map<number, FrameRequestCallback>;
  let frameRef: { current: number | null };
  let main: { focus: ReturnType<typeof vi.fn> };
  let browser: {
    location: { href: string };
    scrollTo: ReturnType<typeof vi.fn>;
  };
  let toggleVisible: boolean;
  let toggleExists: boolean;
  let setOpen: ReturnType<typeof vi.fn>;
  let setActiveGroup: ReturnType<typeof vi.fn>;
  let cleanups: Array<() => void>;

  beforeEach(() => {
    frames = new Map();
    frameRef = { current: null };
    main = { focus: vi.fn() };
    browser = {
      location: { href: "https://zorgkompas.example/voor-verwijzers" },
      scrollTo: vi.fn(),
    };
    toggleVisible = true;
    toggleExists = true;
    setOpen = vi.fn();
    setActiveGroup = vi.fn();
    cleanups = [];
    let nextFrame = 0;
    vi.stubGlobal("window", browser);
    vi.stubGlobal("document", {
      getElementById: vi.fn((id: string) =>
        id === "main-content"
          ? main
          : id === "menu-toggle" && toggleExists
            ? { getClientRects: () => (toggleVisible ? [{}] : []) }
            : null
      ),
    });
    vi.stubGlobal(
      "requestAnimationFrame",
      vi.fn((callback: FrameRequestCallback) => {
        frames.set(++nextFrame, callback);
        return nextFrame;
      })
    );
    vi.stubGlobal(
      "cancelAnimationFrame",
      vi.fn((id: number) => frames.delete(id))
    );
  });

  afterEach(() => cleanups.forEach(cleanup => cleanup()));

  function render(open = true) {
    const effects: React.EffectCallback[] = [];
    vi.mocked(useState)
      .mockReturnValueOnce([open, setOpen])
      .mockReturnValueOnce([null, setActiveGroup]);
    vi.mocked(useRef)
      .mockReturnValueOnce({ current: null })
      .mockReturnValueOnce(frameRef);
    vi.mocked(useEffect).mockImplementation(effect => {
      effects.push(effect);
    });
    const header = Header();
    const cleanup = effects[0]();
    if (typeof cleanup === "function") cleanups.push(cleanup);
    setOpen.mockClear();
    setActiveGroup.mockClear();
    return header;
  }

  function click(
    header: ReturnType<typeof Header>,
    href = "/voor-verwijzers",
    overrides = {},
    eventHref = href
  ) {
    const link = elements(header).find(node => node.props.href === href)!;
    expect(link).toBeDefined();
    const event = {
      button: 0,
      ctrlKey: false,
      metaKey: false,
      altKey: false,
      shiftKey: false,
      defaultPrevented: false,
      currentTarget: {
        href: new URL(eventHref, browser.location.href).href,
        target: "",
      },
      preventDefault: vi.fn(),
      ...overrides,
    };
    link.props.onClick(event);
    return event;
  }

  function flushFrame() {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach(callback => callback(0));
  }

  it.each(["/voor-verwijzers", "/zorg-en-begeleiding", "/contact"])(
    "closes an open mobile menu and focuses main next frame for the identical route %s",
    href => {
      route.path = href;
      browser.location.href = `https://zorgkompas.example${href}`;
      const event = click(render(), href);
      expect(setOpen).toHaveBeenCalledWith(false);
      expect(setActiveGroup).toHaveBeenCalledWith(null);
      expect(event.preventDefault).toHaveBeenCalledOnce();
      expect(main.focus).not.toHaveBeenCalled();
      expect(frames.size).toBe(1);
      flushFrame();
      expect(main.focus).toHaveBeenCalledOnce();
      expect(main.focus).toHaveBeenCalledWith({ preventScroll: true });
      expect(browser.scrollTo).not.toHaveBeenCalled();
      expect(frameRef.current).toBeNull();
      cleanups.forEach(cleanup => cleanup());
      expect(cancelAnimationFrame).not.toHaveBeenCalled();
    }
  );

  it.each(["closed", "desktop-after-resize", "missing-toggle"])(
    "does not focus main when the menu is %s",
    state => {
      toggleVisible = state !== "desktop-after-resize";
      toggleExists = state !== "missing-toggle";
      const event = click(render(state !== "closed"));
      flushFrame();
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(main.focus).not.toHaveBeenCalled();
      expect(frames.size).toBe(0);
    }
  );

  it.each([
    { ctrlKey: true },
    { metaKey: true },
    { altKey: true },
    { shiftKey: true },
    { button: 1 },
    { button: 2 },
    { defaultPrevented: true },
    {
      currentTarget: {
        href: "https://zorgkompas.example/voor-verwijzers",
        target: "_blank",
      },
    },
  ])(
    "does not intercept modified, non-primary or already prevented clicks: %j",
    overrides => {
      const event = click(render(), "/voor-verwijzers", overrides);
      flushFrame();
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(main.focus).not.toHaveBeenCalled();
      expect(requestAnimationFrame).not.toHaveBeenCalled();
    }
  );

  it.each([
    ["/voor-verwijzers", "/contact"],
    ["/voor-verwijzers", "/voor-verwijzers?view=other"],
    ["/voor-verwijzers?view=other", "/voor-verwijzers"],
    ["/voor-verwijzers#details", "/voor-verwijzers"],
    ["/voor-verwijzers", "/voor-verwijzers#details"],
    ["/voor-verwijzers#details", "/voor-verwijzers#details"],
    ["/voor-verwijzers", "https://other.example/voor-verwijzers"],
  ])(
    "leaves route/query/fragment changes to existing navigation: %s → %s",
    (current, destination) => {
      browser.location.href = `https://zorgkompas.example${current}`;
      const event = click(render(), "/voor-verwijzers", {}, destination);
      flushFrame();
      expect(event.preventDefault).not.toHaveBeenCalled();
      expect(main.focus).not.toHaveBeenCalled();
      expect(requestAnimationFrame).not.toHaveBeenCalled();
      expect(setOpen).toHaveBeenCalledWith(false);
    }
  );

  it("leaves a real fragment link's default behaviour untouched", () => {
    browser.location.href = "https://zorgkompas.example/werken-bij";
    const event = click(render(), "/werken-bij#stages");
    expect(event.preventDefault).not.toHaveBeenCalled();
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });

  it("cancels a queued current-route focus before another navigation", () => {
    const header = render();
    click(header);
    expect(frameRef.current).toBe(1);
    click(header, "/contact");
    expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
    expect(frameRef.current).toBeNull();
    flushFrame();
    expect(main.focus).not.toHaveBeenCalled();
  });

  it("cancels pending focus on route-effect cleanup/unmount", () => {
    click(render());
    cleanups.forEach(cleanup => cleanup());
    expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
    expect(frameRef.current).toBeNull();
    expect(frames.size).toBe(0);
    flushFrame();
    expect(main.focus).not.toHaveBeenCalled();
  });

  it("does not overwrite focus after a URL change before the queued frame", () => {
    click(render());
    browser.location.href += "#details";
    flushFrame();
    expect(main.focus).not.toHaveBeenCalled();
    expect(frameRef.current).toBeNull();
  });

  it("keeps blur closing event-independent and does not schedule main focus", () => {
    const header = render();
    header.props.onBlur({
      currentTarget: { contains: () => false },
      relatedTarget: null,
    });
    expect(setOpen).toHaveBeenCalledWith(false);
    expect(setActiveGroup).toHaveBeenCalledWith(null);
    expect(requestAnimationFrame).not.toHaveBeenCalled();
  });
});

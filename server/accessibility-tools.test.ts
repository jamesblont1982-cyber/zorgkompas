import { readFileSync } from "node:fs";
import { createElement, Fragment } from "react";
import * as ReactHooks from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Router } from "wouter";
import { AccessibilityTools } from "../client/src/components/accessibility/AccessibilityTools";
import {
  editorialSelector,
  excludedEditorialSelector,
  localDutchVoices,
  mainEditorialText,
  Reader,
  splitText,
} from "../client/src/lib/speech-reader";

// Keep real SSR hooks by default; expose configurable exports for the one
// controlled client-effect lifecycle test below (Node, without a DOM engine).
vi.mock("react", async importOriginal => ({
  ...(await importOriginal<typeof import("react")>()),
}));

const localVoice = {
  name: "Nederlands lokaal",
  lang: "nl-NL",
  localService: true,
} as SpeechSynthesisVoice;
const remoteVoice = {
  name: "Nederlands online",
  lang: "nl-NL",
  localService: false,
} as SpeechSynthesisVoice;
const markup = (count = 1) =>
  renderToStaticMarkup(
    createElement(Router, {
      ssrPath: "/",
      children: createElement(
        Fragment,
        null,
        ...Array.from({ length: count }, (_, i) =>
          createElement(AccessibilityTools, { key: i, path: "/" })
        )
      ),
    })
  );

afterEach(() => vi.unstubAllGlobals());

describe("inline accessibility tools SSR", () => {
  it("renders deterministic closed panels without touching browser APIs or storage", () => {
    const browser = new Proxy(
      {},
      {
        get() {
          throw new Error("SSR must not access window");
        },
        has() {
          throw new Error("SSR must not inspect window");
        },
      }
    );
    vi.stubGlobal("window", browser);
    vi.stubGlobal("document", browser);
    const html = markup();
    expect(markup()).toBe(html);
    expect(html).toContain('class="site-tools"');
    expect(html).toMatch(
      /href="\/zoeken"[^>]*>[\s\S]*?lucide-search[\s\S]*?Zoeken<\/a>/
    );
    expect((html.match(/aria-expanded="false"/g) ?? []).length).toBe(2);
    expect((html.match(/hidden=""/g) ?? []).length).toBe(2);
    for (const label of [
      "Leesstand",
      "Lees voor",
      "Grotere tekst (125%)",
      "Ruimere regelafstand",
      "Hoog contrast",
      "Herstellen",
      "Start",
      "Pauzeren",
      "Hervatten",
      "Stop",
    ])
      expect(html).toContain(label);
    expect((html.match(/<input[^>]+type="checkbox"/g) ?? []).length).toBe(3);
    expect(html).not.toContain('checked=""');
    expect(html).toContain("worden niet opgeslagen");
    expect(html).toContain("geen garantie voor volledige toegankelijkheid");
    expect(html).toContain(
      "Beschikbaarheid en bediening hangen af van uw toestel en browser"
    );
    expect(html).toContain("wordt gecontroleerd");
    expect(html).not.toContain("is beschikbaar. Kies Start");
  });

  it("uses unique associated IDs even when two instances are rendered", () => {
    const html = markup(2);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    expect(new Set(ids).size).toBe(ids.length);
    expect((html.match(/role="region"/g) ?? []).length).toBe(4);
    for (const target of [
      ...html.matchAll(
        /(?:aria-controls|aria-labelledby|aria-describedby|for)="([^"]+)"/g
      ),
    ].map(match => match[1]))
      expect(ids).toContain(target);
  });

  it("starts with unavailable speech controls disabled and three speed options", () => {
    const html = markup();
    for (const label of ["Start", "Pauzeren", "Hervatten", "Stop"])
      expect(html).toMatch(
        new RegExp(`<button[^>]*disabled=""[^>]*>${label}</button>`)
      );
    expect(html).toContain('<option value="0.8">');
    expect(html).toContain('<option value="1" selected="">');
    expect(html).toContain('<option value="1.2">');
    expect(html).not.toMatch(/<audio|autoplay|<iframe/i);
  });

  it("keeps styles local, main text opt-in and the bar in normal wrapping flow", () => {
    const css = readFileSync(
      "client/src/components/accessibility/tools.css",
      "utf8"
    );
    const source = readFileSync(
      "client/src/components/accessibility/AccessibilityTools.tsx",
      "utf8"
    );
    expect(source).toContain('import "./tools.css"');
    expect(source).toContain('event.key !== "Escape"');
    expect(source).toContain("trigger.current?.focus()");
    expect(source).toContain(
      'engine.addEventListener("voiceschanged", loadVoices)'
    );
    expect(source).toContain(
      'engine.removeEventListener("voiceschanged", loadVoices)'
    );
    expect(source).toContain("return () => reader.current?.stop()");
    expect(source).toContain("}, [path])");
    expect(source).toContain("new MutationObserver");
    expect(source).toContain("childList: true, subtree: true");
    expect(source).toContain("observer?.disconnect()");
    expect(source).not.toMatch(
      /localStorage|sessionStorage|document\.cookie|fetch\(/
    );
    expect(css).toContain("min-height: 44px");
    expect(css).toContain("flex-wrap: wrap");
    expect(css).toContain("[data-zk-text]");
    expect(css).toContain("* 1.25");
    expect(css).not.toMatch(
      /position:\s*(fixed|absolute)|font-family:|(?:^|[;{])\s*width:\s*\d+px/
    );
    const rules = css.replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...rules.matchAll(/(?:^|\})\s*([^{}]+)\{/g)].map(match =>
      match[1].trim()
    );
    for (const selector of selectors.filter(
      selector => !selector.startsWith("@")
    )) {
      for (const part of selector.split(/,\s*\n/))
        expect(part.trim().replace(/\s+/g, " ")).toMatch(
          /^(?:\.site-tools|html\[data-zk-[^\n]+ main \[data-zk-text\])/
        );
    }
  });
});

describe("pure speech text and voice selection", () => {
  it("normalizes whitespace and bounds chunks without dropping words", () => {
    expect(splitText(" \n\t ")).toEqual([]);
    expect(splitText("  Eén\n twee   drie vier ", 9)).toEqual([
      "Eén twee",
      "drie vier",
    ]);
    const text = "a".repeat(435) + " laatste woord";
    const chunks = splitText(text);
    expect(chunks.every(chunk => chunk.length <= 200)).toBe(true);
    expect(chunks.join("").replace(/\s/g, "")).toBe(text.replace(/\s/g, ""));
  });

  it.each([0, -1, 1.5, NaN, Infinity])(
    "rejects invalid chunk bound %s instead of looping",
    max => {
      expect(() => splitText("tekst", max)).toThrow(RangeError);
    }
  );

  it("allows only explicitly local Dutch language voices, not remote fallback", () => {
    const belgian = { ...localVoice, lang: "nl-BE" } as SpeechSynthesisVoice;
    const generic = { ...localVoice, lang: "NL" } as SpeechSynthesisVoice;
    const english = { ...localVoice, lang: "en-NL" } as SpeechSynthesisVoice;
    const invalid = { ...localVoice, lang: "nld" } as SpeechSynthesisVoice;
    expect(
      localDutchVoices([
        remoteVoice,
        english,
        invalid,
        localVoice,
        belgian,
        generic,
      ])
    ).toEqual([localVoice, belgian, generic]);
  });
});

// Minimal DOM-method double: exercise ordered traversal without adding a DOM
// dependency or launching a browser. No form .value is ever read by the module.
function text(value: string) {
  return { nodeType: 3, textContent: value };
}
interface ElementDouble {
  nodeType: number;
  tagName: string;
  childNodes: unknown[];
  parent: ElementDouble | null;
  matches(selector: string): boolean;
  closest(selector: string): ElementDouble | null;
  readonly value: never;
}
function element(
  tag: string,
  children: unknown[] = [],
  excluded = false
): ElementDouble {
  const node: ElementDouble = {
    nodeType: 1,
    tagName: tag.toUpperCase(),
    childNodes: children,
    parent: null,
    matches(selector: string): boolean {
      if (selector === editorialSelector)
        return ["h1", "h2", "h3", "p", "li"].includes(tag);
      if (selector === excludedEditorialSelector)
        return (
          excluded ||
          [
            "form",
            "input",
            "textarea",
            "select",
            "nav",
            "button",
            "svg",
          ].includes(tag)
        );
      if (selector === "details:not([open])") return tag === "details-closed";
      throw new Error(`Unrecognized selector: ${selector}`);
    },
    closest(selector: string): ElementDouble | null {
      return this.matches(selector)
        ? this
        : (this.parent?.closest(selector) ?? null);
    },
    get value(): never {
      throw new Error("Form values must never be read");
    },
  };
  for (const child of children)
    if (child && typeof child === "object" && "parent" in child)
      child.parent = node;
  return node;
}
const asElement = (node: ReturnType<typeof element>) =>
  node as unknown as Element;

describe("safe editorial main extraction", () => {
  it("reads each nested li and p once, in order, preserving inline text", () => {
    const main = element("main", [
      text("Not editorial"),
      element("h1", [text("Zorg "), element("span", [text("met richting")])]),
      element("p", [
        text("Een "),
        element("strong", [text("veilige")]),
        text(" plek."),
      ]),
      element("ul", [
        element("li", [
          text("Ouder"),
          element("p", [text("Alinea")]),
          element("ul", [element("li", [text("Kind")])]),
          text("Einde"),
        ]),
      ]),
    ]);
    expect(mainEditorialText(asElement(main))).toBe(
      "Zorg met richting\n\nEen veilige plek.\n\nOuder\n\nAlinea\n\nKind\n\nEinde"
    );
  });

  it("excludes controls, nested controls, hidden/partner/tool content and form values", () => {
    const main = element("main", [
      element("h2", [text("Openbare uitleg")]),
      element("p", [
        text("Tekst "),
        element("button", [text("Niet lezen")]),
        element("input"),
        element("textarea", [text("Geen invoer")]),
        element("select", [text("Geen selectie")]),
        element("span", [text("voor iedereen.")]),
      ]),
      element("form", [
        element("p", [text("Geen formulierinhoud")]),
        element("input"),
      ]),
      element("nav", [element("li", [text("Geen navigatie")])]),
      element(
        "div",
        [element("p", [text("Geen verborgen of partnertekst")])],
        true
      ),
      element("details-closed", [element("p", [text("Nog niet open")])]),
      element("details", [element("p", [text("Wel open")])]),
    ]);
    expect(mainEditorialText(asElement(main))).toBe(
      "Openbare uitleg\n\nTekst voor iedereen.\n\nWel open"
    );
  });

  it("rejects absent, non-main or excluded containers", () => {
    expect(mainEditorialText(null)).toBe("");
    expect(
      mainEditorialText(
        asElement(element("div", [element("p", [text("Niet main")])]))
      )
    ).toBe("");
    expect(
      mainEditorialText(
        asElement(element("main", [element("p", [text("Verborgen")])], true))
      )
    ).toBe("");
  });
});

function setupReader() {
  const spoken: SpeechSynthesisUtterance[] = [];
  const engine = {
    paused: false,
    cancel: vi.fn(),
    speak: vi.fn((utterance: SpeechSynthesisUtterance) =>
      spoken.push(utterance)
    ),
    pause: vi.fn(() => {
      engine.paused = true;
    }),
    resume: vi.fn(() => {
      engine.paused = false;
    }),
  };
  const update = vi.fn();
  const factory = vi.fn(
    (text: string) =>
      ({
        text,
        onend: null,
        onerror: null,
      }) as unknown as SpeechSynthesisUtterance
  );
  const reader = new Reader(
    engine as unknown as SpeechSynthesis,
    factory,
    update
  );
  return { reader, engine, spoken, update, factory };
}
function end(utterance: SpeechSynthesisUtterance) {
  utterance.onend?.({} as SpeechSynthesisEvent);
}
function error(utterance: SpeechSynthesisUtterance) {
  utterance.onerror?.({} as SpeechSynthesisErrorEvent);
}

describe("local Reader state machine", () => {
  it("does not play automatically on construction or on idle pause/resume", () => {
    const { reader, engine } = setupReader();
    reader.pause();
    reader.resume();
    expect(reader.state).toBe("idle");
    expect(engine.speak).not.toHaveBeenCalled();
    expect(engine.pause).not.toHaveBeenCalled();
    expect(engine.resume).not.toHaveBeenCalled();
  });

  it.each([
    undefined,
    remoteVoice,
    { ...localVoice, lang: "en-GB" } as SpeechSynthesisVoice,
  ])("refuses a missing or inappropriate voice", voice => {
    const { reader, engine, factory, update } = setupReader();
    reader.start("Openbare tekst", voice, 1);
    expect(reader.state).toBe("error");
    expect(engine.speak).not.toHaveBeenCalled();
    expect(factory).not.toHaveBeenCalled();
    expect(update).toHaveBeenLastCalledWith(
      "error",
      expect.stringContaining("Geen lokale Nederlandse stem")
    );
  });

  it("keeps empty text silent and announces it", () => {
    const { reader, engine, update } = setupReader();
    reader.start("  ", localVoice, 1);
    expect(engine.speak).not.toHaveBeenCalled();
    expect(reader.state).toBe("idle");
    expect(update).toHaveBeenLastCalledWith(
      "idle",
      "Geen openbare hoofdtekst om voor te lezen."
    );
  });

  it.each([
    [0.8, 0.8],
    [1, 1],
    [1.2, 1.2],
    [0.1, 0.8],
    [8, 1.2],
    [NaN, 1],
  ])(
    "uses only the supplied local voice and bounds rate %s to %s",
    (rate, expected) => {
      const { reader, spoken } = setupReader();
      reader.start("Tekst", localVoice, rate);
      expect(spoken[0].voice).toBe(localVoice);
      expect(spoken[0].lang).toBe("nl-NL");
      expect(spoken[0].rate).toBe(expected);
    }
  );

  it("queues bounded chunks serially and finishes in idle", () => {
    const { reader, spoken, update } = setupReader();
    reader.start("woord ".repeat(100), localVoice, 1);
    expect(spoken).toHaveLength(1);
    expect(reader.state).toBe("speaking");
    for (let i = 0; i < spoken.length; i++) end(spoken[i]);
    expect(spoken.length).toBeGreaterThan(1);
    expect(spoken.every(utterance => utterance.text.length <= 200)).toBe(true);
    expect(reader.state).toBe("idle");
    expect(update).toHaveBeenLastCalledWith("idle", "Voorlezen afgerond.");
  });

  it("pauses and resumes, including a native end arriving at the pause boundary", () => {
    const { reader, engine, spoken } = setupReader();
    reader.start("woord ".repeat(100), localVoice, 1);
    reader.pause();
    expect(reader.state).toBe("paused");
    end(spoken[0]);
    expect(spoken).toHaveLength(1);
    reader.resume();
    expect(reader.state).toBe("speaking");
    expect(engine.pause).toHaveBeenCalledOnce();
    expect(engine.resume).toHaveBeenCalledOnce();
    expect(spoken).toHaveLength(2);
  });

  it("stops queued chunks and ignores stale end/error callbacks after navigation cleanup", () => {
    const { reader, engine, spoken, update } = setupReader();
    reader.start("woord ".repeat(100), localVoice, 1);
    const old = spoken[0];
    reader.stop();
    const calls = update.mock.calls.length;
    end(old);
    error(old);
    expect(spoken).toHaveLength(1);
    expect(update).toHaveBeenCalledTimes(calls);
    expect(reader.state).toBe("idle");
    expect(engine.cancel).toHaveBeenCalled();
  });

  it("restarts a previously paused native engine and prevents old text continuing", () => {
    const { reader, engine, spoken } = setupReader();
    reader.start("Eerste tekst", localVoice, 1);
    reader.pause();
    reader.stop();
    expect(engine.paused).toBe(true);
    reader.start("Nieuwe tekst", localVoice, 1.2);
    end(spoken[0]);
    error(spoken[0]);
    expect(engine.resume).toHaveBeenCalledOnce();
    expect(engine.paused).toBe(false);
    expect(spoken.map(utterance => utterance.text)).toEqual([
      "Eerste tekst",
      "Nieuwe tekst",
    ]);
    expect(reader.state).toBe("speaking");
  });

  it("reports native errors and never continues remaining chunks", () => {
    const { reader, spoken, update } = setupReader();
    reader.start("woord ".repeat(100), localVoice, 1);
    error(spoken[0]);
    end(spoken[0]);
    expect(reader.state).toBe("error");
    expect(spoken).toHaveLength(1);
    expect(update).toHaveBeenLastCalledWith(
      "error",
      expect.stringContaining("onderbroken")
    );
  });

  it("handles native speak exceptions and safe teardown even if cancel throws", () => {
    const { reader, engine, update } = setupReader();
    engine.speak.mockImplementation(() => {
      throw new Error("Unavailable engine");
    });
    engine.cancel.mockImplementation(() => {
      throw new Error("No engine");
    });
    expect(() => reader.start("Tekst", localVoice, 1)).not.toThrow();
    expect(reader.state).toBe("error");
    expect(update).toHaveBeenLastCalledWith(
      "error",
      expect.stringContaining("onderbroken")
    );
    expect(() => reader.stop()).not.toThrow();
    expect(reader.state).toBe("idle");
  });
});

describe("reading mode after dynamic main content updates", () => {
  afterEach(() => vi.restoreAllMocks());

  it("annotates newly inserted results, measures unscaled sizes and restores removed/current nodes", () => {
    const rootAttributes = new Map<string, string>();
    const root = {
      setAttribute: (name: string, value: string) =>
        rootAttributes.set(name, value),
      removeAttribute: (name: string) => rootAttributes.delete(name),
    };
    function paragraph(size: string) {
      const attributes = new Map<string, string>();
      const styles = new Map<string, string>();
      return Object.assign(element("p"), {
        size,
        attributes,
        styles,
        setAttribute: (name: string, value: string) =>
          attributes.set(name, value),
        removeAttribute: (name: string) => attributes.delete(name),
        style: {
          setProperty: (name: string, value: string) => styles.set(name, value),
          removeProperty: (name: string) => styles.delete(name),
        },
      });
    }
    const original = paragraph("16px");
    const result = paragraph("20px");
    const nodes = [original];
    const main = { querySelectorAll: vi.fn(() => nodes) };
    vi.stubGlobal("document", {
      documentElement: root,
      querySelector: () => main,
    });
    vi.stubGlobal("window", new EventTarget());
    vi.stubGlobal(
      "getComputedStyle",
      vi.fn((node: typeof original) => {
        // Every measurement must happen with the root enlargement disabled,
        // including when an enlarged parent already contains the new result.
        expect(rootAttributes.has("data-zk-large")).toBe(false);
        return { fontSize: node.size };
      })
    );
    const observe = vi.fn();
    const disconnect = vi.fn();
    let mutate: (() => void) | undefined;
    vi.stubGlobal(
      "MutationObserver",
      class {
        constructor(callback: () => void) {
          mutate = callback;
        }
        observe = observe;
        disconnect = disconnect;
      }
    );
    const effects: Array<() => void | (() => void)> = [];
    vi.spyOn(ReactHooks, "useEffect").mockImplementation(effect => {
      effects.push(effect);
    });
    vi.spyOn(ReactHooks, "useId").mockReturnValue("reading-effect-test");
    vi.spyOn(ReactHooks, "useRef").mockReturnValue({ current: null });
    vi.spyOn(ReactHooks, "useState")
      .mockReturnValueOnce([null, vi.fn()])
      .mockReturnValueOnce([true, vi.fn()])
      .mockReturnValueOnce([false, vi.fn()])
      .mockReturnValueOnce([false, vi.fn()])
      .mockReturnValueOnce(["checking", vi.fn()])
      .mockReturnValueOnce(["idle", vi.fn()])
      .mockReturnValueOnce(["", vi.fn()])
      .mockReturnValueOnce([1, vi.fn()]);

    AccessibilityTools({ path: "/zoeken" });
    const cleanup = effects[0]();
    try {
      expect(original.attributes.has("data-zk-text")).toBe(true);
      expect(original.styles.get("--zk-text-size")).toBe("16px");
      expect(rootAttributes.get("data-zk-large")).toBe("true");
      expect(observe).toHaveBeenCalledWith(main, {
        childList: true,
        subtree: true,
      });
      expect(observe.mock.calls[0][1]).not.toHaveProperty("attributes");
      expect(mutate).toBeTypeOf("function");
      nodes.push(result);
      mutate?.();
      expect(result.attributes.has("data-zk-text")).toBe(true);
      expect(result.styles.get("--zk-text-size")).toBe("20px");
      expect(original.styles.get("--zk-text-size")).toBe("16px");
      expect(rootAttributes.get("data-zk-large")).toBe("true");
      nodes.shift();
      mutate?.();
      expect(original.attributes.has("data-zk-text")).toBe(false);
      expect(original.styles.size).toBe(0);
    } finally {
      if (typeof cleanup === "function") cleanup();
    }
    expect(disconnect).toHaveBeenCalledOnce();
    expect(rootAttributes.size).toBe(0);
    expect(result.attributes.has("data-zk-text")).toBe(false);
    expect(result.styles.size).toBe(0);
  });
});

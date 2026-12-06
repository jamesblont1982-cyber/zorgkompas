import type { FocusEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Header } from "../client/src/components/site/Shell";
import { useRouteFocus } from "../client/src/components/site/useRouteFocus";

// Existing Vitest environment is Node: exercise the real hook/handler with
// controlled effect lifecycles and DOM method doubles, without a DOM dependency.
vi.mock("react", async importOriginal => ({
  ...(await importOriginal<typeof import("react")>()),
  useEffect: vi.fn(),
  useRef: vi.fn(),
  useState: vi.fn(),
}));
vi.mock("wouter", async importOriginal => ({
  ...(await importOriginal<typeof import("wouter")>()),
  useLocation: () => ["/"],
}));

function element(tabIndex = -1, explicitTabIndex?: string) {
  const attributes = new Map<string, string>();
  if (explicitTabIndex !== undefined)
    attributes.set("tabindex", explicitTabIndex);
  const listeners = new Map<string, () => void>();
  return {
    tabIndex,
    focus: vi.fn(),
    scrollIntoView: vi.fn(),
    hasAttribute: (name: string) => attributes.has(name),
    getAttribute: (name: string) => attributes.get(name) ?? null,
    setAttribute: (name: string, value: string) => attributes.set(name, value),
    removeAttribute: (name: string) => attributes.delete(name),
    addEventListener: (name: string, listener: () => void) =>
      listeners.set(name, listener),
    removeEventListener: (name: string) => listeners.delete(name),
    blur: () => listeners.get("blur")?.(),
  } as unknown as HTMLElement;
}

beforeEach(() => vi.resetAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("route focus and fragment navigation", () => {
  let runEffect: (() => void | (() => void)) | undefined;
  let cleanup: (() => void) | undefined;
  let previousPath: { current: string } | undefined;
  let frames: Map<number, FrameRequestCallback>;
  let browser: EventTarget & {
    location: { hash: string };
    scrollTo: ReturnType<typeof vi.fn>;
  };
  let targets: Map<string, HTMLElement>;
  let main: HTMLElement;

  function render(path: string) {
    useRouteFocus(path);
    cleanup?.();
    cleanup = runEffect?.() || undefined;
  }

  function flushFrame() {
    const pending = [...frames.values()];
    frames.clear();
    pending.forEach(callback => callback(0));
  }

  beforeEach(() => {
    runEffect = undefined;
    cleanup = undefined;
    previousPath = undefined;
    frames = new Map();
    main = element(-1, "-1");
    targets = new Map([["main-content", main]]);
    browser = Object.assign(new EventTarget(), {
      location: { hash: "" },
      scrollTo: vi.fn(),
    });
    let nextFrame = 0;
    vi.stubGlobal("window", browser);
    vi.stubGlobal("document", {
      getElementById: vi.fn((id: string) => targets.get(id) ?? null),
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
    vi.mocked(useRef).mockImplementation(initial => {
      previousPath ??= { current: initial as string };
      return previousPath;
    });
    vi.mocked(useEffect).mockImplementation(effect => {
      runEffect = effect;
    });
  });

  afterEach(() => cleanup?.());

  it("keeps initial focus untouched without a fragment while preserving top scrolling", () => {
    render("/");
    flushFrame();
    expect(browser.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "instant",
    });
    expect(main.focus).not.toHaveBeenCalled();
    // Includes React StrictMode's initial effect cleanup/setup replay.
    render("/");
    flushFrame();
    expect(main.focus).not.toHaveBeenCalled();
  });

  it("focuses the new main after a real path change without additional scrolling", () => {
    render("/");
    flushFrame();
    const nextMain = element(-1, "-1");
    targets.set("main-content", nextMain);
    render("/contact");
    expect(nextMain.focus).not.toHaveBeenCalled();
    flushFrame();
    expect(nextMain.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(nextMain.getAttribute("tabindex")).toBe("-1");
    expect(main.focus).not.toHaveBeenCalled();
  });

  it("decodes an initial fragment as an ID and temporarily makes its target focusable", () => {
    const heading = element();
    targets.set("zorg [é]", heading);
    browser.location.hash = "#zorg%20%5B%C3%A9%5D";
    render("/werkwijze");
    flushFrame();
    expect(heading.scrollIntoView).toHaveBeenCalledOnce();
    expect(heading.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(heading.getAttribute("tabindex")).toBe("-1");
    expect(main.focus).not.toHaveBeenCalled();
    expect(browser.scrollTo).not.toHaveBeenCalled();
    heading.blur();
    expect(heading.hasAttribute("tabindex")).toBe(false);
  });

  it("prefers a fragment on a new route and preserves an existing tabindex", () => {
    render("/");
    flushFrame();
    const heading = element(-1, "-1");
    targets.set("stages", heading);
    browser.location.hash = "#stages";
    render("/werken-bij");
    flushFrame();
    expect(heading.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(main.focus).not.toHaveBeenCalled();
    cleanup?.();
    expect(heading.getAttribute("tabindex")).toBe("-1");
  });

  it("handles same-page hashchanges without changing a naturally focusable target", () => {
    render("/");
    flushFrame();
    const link = element(0);
    targets.set("details", link);
    browser.location.hash = "#details";
    browser.dispatchEvent(new Event("hashchange"));
    flushFrame();
    expect(link.scrollIntoView).toHaveBeenCalledOnce();
    expect(link.focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(link.hasAttribute("tabindex")).toBe(false);
    expect(main.focus).not.toHaveBeenCalled();
  });

  it.each(["#%E0%A4%A", "#missing", "#"])(
    "does not crash or steal initial focus for invalid or missing fragment %s",
    hash => {
      browser.location.hash = hash;
      render("/");
      expect(flushFrame).not.toThrow();
      expect(main.focus).not.toHaveBeenCalled();
      render("/contact");
      expect(flushFrame).not.toThrow();
      expect(main.focus).toHaveBeenCalledWith({ preventScroll: true });
    }
  );

  it("cancels stale RAFs and removes hash listeners and temporary tabindex on cleanup", () => {
    render("/");
    render("/contact");
    expect(cancelAnimationFrame).toHaveBeenCalledWith(1);
    expect(frames.size).toBe(1);
    const heading = element();
    targets.set("details", heading);
    browser.location.hash = "#details";
    browser.dispatchEvent(new Event("hashchange"));
    expect(cancelAnimationFrame).toHaveBeenCalledWith(2);
    flushFrame();
    expect(heading.hasAttribute("tabindex")).toBe(true);
    browser.dispatchEvent(new Event("hashchange"));
    cleanup?.();
    expect(frames.size).toBe(0);
    expect(heading.hasAttribute("tabindex")).toBe(false);
    browser.dispatchEvent(new Event("hashchange"));
    expect(frames.size).toBe(0);
  });
});

describe("header disclosure focus leave", () => {
  it.each(["inside", "outside", "none"])(
    "keeps internal focus free and closes both menu states for %s focus",
    destination => {
      const setOpen = vi.fn();
      const setActiveGroup = vi.fn();
      vi.mocked(useState)
        .mockReturnValueOnce([true, setOpen])
        .mockReturnValueOnce(["begeleiding", setActiveGroup]);
      vi.mocked(useRef).mockReturnValue({ current: null });
      const header = Header();
      const relatedTarget = destination === "none" ? null : {};
      const focus = vi.fn();
      const preventDefault = vi.fn();
      header.props.onBlur({
        currentTarget: {
          contains: (target: unknown) =>
            destination === "inside" && target === relatedTarget,
        },
        relatedTarget,
        preventDefault,
        target: { focus },
      } as unknown as FocusEvent<HTMLElement>);
      if (destination === "inside") {
        expect(setOpen).not.toHaveBeenCalled();
        expect(setActiveGroup).not.toHaveBeenCalled();
      } else {
        expect(setOpen).toHaveBeenCalledWith(false);
        expect(setActiveGroup).toHaveBeenCalledWith(null);
      }
      expect(preventDefault).not.toHaveBeenCalled();
      expect(focus).not.toHaveBeenCalled();
    }
  );
});

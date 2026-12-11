import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { MouseEvent } from "react";
import { canNavigateInPlace, navigateWithinSite } from "../client/src/lib/site-navigation";
import { showPageLoadRecovery } from "../client/src/lib/page-load-recovery";

const navigate = vi.fn();
vi.mock("wouter", async original => ({
  ...(await original<typeof import("wouter")>()),
  useLocation: () => ["/werken-bij", navigate],
}));
import { SiteLink } from "../client/src/components/site/SiteLink";

function click(overrides: Record<string, unknown> = {}) {
  const event = { defaultPrevented: false, button: 0, ctrlKey: false, metaKey: false,
    altKey: false, shiftKey: false, currentTarget: { target: "", hasAttribute: () => false },
    preventDefault: vi.fn(function(this: { defaultPrevented: boolean }) { this.defaultPrevented = true; }), ...overrides };
  return event as unknown as MouseEvent<HTMLAnchorElement>;
}

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe("interne navigatie zonder herladen of tweede scroll-eigenaar", () => {
  let browser: EventTarget & { location: URL; scrollTo: ReturnType<typeof vi.fn> };
  beforeEach(() => {
    browser = Object.assign(new EventTarget(), { location: new URL("https://voorbeeld.test/werken-bij"), scrollTo: vi.fn() });
    vi.stubGlobal("window", browser);
  });

  it("preserves route/query/fragment and notifies the real hash listener for same-page anchors", () => {
    const hash = vi.fn();
    browser.addEventListener("hashchange", hash);
    navigateWithinSite("/werken-bij?bron=menu#stages", navigate);
    expect(navigate).toHaveBeenCalledWith("/werken-bij?bron=menu#stages");
    expect(hash).toHaveBeenCalledOnce();
    expect(browser.scrollTo).not.toHaveBeenCalled();
  });

  it("leaves normal route scrolling to the route-focus hook", () => {
    const hash = vi.fn();
    browser.addEventListener("hashchange", hash);
    navigateWithinSite("/contact", navigate);
    expect(navigate).toHaveBeenCalledWith("/contact");
    expect(hash).not.toHaveBeenCalled();
    expect(browser.scrollTo).not.toHaveBeenCalled();
  });

  it("handles the real fragment link click without browser document navigation", () => {
    const link = SiteLink({ href: "/werken-bij#stages", children: "Stages" });
    const event = click();
    link.props.onClick(event);
    expect(event.preventDefault).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith("/werken-bij#stages");
  });

  it.each([{ metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true },
    { button: 1 }, { defaultPrevented: true },
    { currentTarget: { target: "_blank", hasAttribute: () => false } },
    { currentTarget: { target: "", hasAttribute: (name: string) => name === "download" } }])(
    "preserves the native browser action for %j", override => {
      const event = click(override);
      expect(canNavigateInPlace(event)).toBe(false);
      SiteLink({ href: "/werken-bij#stages" }).props.onClick(event);
      expect(navigate).not.toHaveBeenCalled();
      expect(event.preventDefault).not.toHaveBeenCalled();
    }
  );

  it("respects an earlier caller handler and leaves ordinary links to Wouter", () => {
    const handled = click();
    SiteLink({ href: "/werken-bij#stages", onClick: event => event.preventDefault() }).props.onClick(handled);
    expect(navigate).not.toHaveBeenCalled();
    SiteLink({ href: "/contact" }).props.onClick(click());
    expect(navigate).not.toHaveBeenCalled();
  });
});

describe("herstel van mislukte bootstrap zonder SSR-inhoud te verwijderen", () => {
  it("keeps page content, shows one accessible notice and reloads only after user action", () => {
    const nodes = new Map<string, any>();
    const listeners = new Map<string, () => void>();
    const root = { textContent: "Bestaande zichtbare pagina", remove: vi.fn() };
    const loading = { remove: vi.fn() };
    nodes.set("root", root);
    nodes.set("initial-loading", loading);
    const body = { append: vi.fn((node: any) => nodes.set(node.id, node)) };
    const createElement = (tag: string) => ({ tag, id: "", className: "", textContent: "", type: "",
      attributes: new Map<string, string>(), children: [] as any[],
      setAttribute(name: string, value: string) { this.attributes.set(name, value); },
      addEventListener(name: string, fn: () => void) { listeners.set(name, fn); },
      append(...children: any[]) { this.children.push(...children); },
    });
    const reload = vi.fn();
    vi.stubGlobal("window", { location: { reload } });
    vi.stubGlobal("document", { getElementById: (id: string) => nodes.get(id), createElement, body });
    showPageLoadRecovery();
    showPageLoadRecovery();
    expect(root.textContent).toBe("Bestaande zichtbare pagina");
    expect(root.remove).not.toHaveBeenCalled();
    expect(loading.remove).toHaveBeenCalled();
    expect(body.append).toHaveBeenCalledOnce();
    expect(nodes.get("page-load-recovery").attributes.get("role")).toBe("alert");
    expect(nodes.get("page-load-recovery").children[1].textContent).toBe("Pagina opnieuw laden");
    expect(reload).not.toHaveBeenCalled();
    listeners.get("click")?.();
    expect(reload).toHaveBeenCalledOnce();
  });
});

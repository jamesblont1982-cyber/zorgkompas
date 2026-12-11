import type { MouseEvent } from "react";

type Navigate = (href: string) => void;

/** Leave new-tab, modified, download and already-handled clicks to the browser. */
export function canNavigateInPlace(event: MouseEvent<HTMLAnchorElement>) {
  const target = event.currentTarget;
  return !event.defaultPrevented && event.button === 0 &&
    !event.ctrlKey && !event.metaKey && !event.altKey && !event.shiftKey &&
    (!target.target || target.target === "_self") && !target.hasAttribute("download");
}

/** pushState does not emit hashchange. Let the existing route-focus hook own
 * scrolling after React commits, including same-page fragment navigation. */
export function navigateWithinSite(href: string, navigate: Navigate) {
  const destination = new URL(href, window.location.href);
  const samePath = destination.pathname === window.location.pathname;
  navigate(`${destination.pathname}${destination.search}${destination.hash}`);
  if (destination.hash || samePath) {
    window.dispatchEvent(new Event("hashchange"));
  }
}

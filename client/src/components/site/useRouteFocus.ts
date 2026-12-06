import { useEffect, useRef } from "react";

/** Preserve route scrolling while announcing client-side navigation through focus. */
export function useRouteFocus(path: string) {
  const previousPath = useRef(path);

  useEffect(() => {
    const pathChanged = previousPath.current !== path;
    previousPath.current = path;
    let frame: number | null = null;
    let restoreTabIndex: (() => void) | undefined;

    const focusTarget = (target: HTMLElement) => {
      restoreTabIndex?.();
      restoreTabIndex = undefined;
      if (!target.hasAttribute("tabindex") && target.tabIndex < 0) {
        target.setAttribute("tabindex", "-1");
        const restore = () => {
          target.removeEventListener("blur", restore);
          if (target.getAttribute("tabindex") === "-1") {
            target.removeAttribute("tabindex");
          }
        };
        target.addEventListener("blur", restore, { once: true });
        restoreTabIndex = restore;
      }
      target.focus({ preventScroll: true });
    };

    const schedule = (focusMain: boolean) => {
      if (frame !== null) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        frame = null;
        let target: HTMLElement | null = null;
        const hash = window.location.hash;
        if (hash.length > 1) {
          try {
            target = document.getElementById(decodeURIComponent(hash.slice(1)));
          } catch {
            // A malformed fragment must not interrupt navigation.
          }
        }
        if (target) {
          target.scrollIntoView();
          focusTarget(target);
        } else {
          window.scrollTo({ top: 0, behavior: "instant" });
          if (focusMain) {
            const main = document.getElementById("main-content");
            if (main) focusTarget(main);
          }
        }
      });
    };

    const onHashChange = () => schedule(false);
    window.addEventListener("hashchange", onHashChange);
    schedule(pathChanged);

    return () => {
      if (frame !== null) cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", onHashChange);
      restoreTabIndex?.();
    };
  }, [path]);
}

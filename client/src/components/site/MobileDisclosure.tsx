import React, { useEffect, useRef } from "react";
import "./MobileDisclosure.css";

type MobileDisclosureProps = {
  anchorId?: string;
  title: string;
  eyebrow?: string;
  children: React.ReactNode;
  className?: string;
};

/**
 * Native disclosure that starts open for SSR/hydration consistency. After mount,
 * mobile browsers may collapse it; desktop/tablet always keep it expanded.
 */
export function MobileDisclosure({
  anchorId,
  title,
  eyebrow,
  children,
  className = "",
}: MobileDisclosureProps) {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;

    const isMobile = () => window.matchMedia("(max-width: 640px)").matches;
    let previousMobile: boolean | undefined;
    const matchesHash = () => Boolean(anchorId && window.location.hash.slice(1) === anchorId);
    const sync = () => {
      const mobile = isMobile();
      if (mobile !== previousMobile) details.open = !mobile || matchesHash();
      previousMobile = mobile;
    };

    const openHashTarget = () => {
      if (matchesHash()) {
        details.open = true;
      }
    };

    const openFromLink = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest<HTMLAnchorElement>("a[href^='#']");
      if (link?.getAttribute("href")?.slice(1) === anchorId) {
        details.open = true;
      }
    };

    sync();
    window.addEventListener("resize", sync);
    window.addEventListener("hashchange", openHashTarget);
    document.addEventListener("click", openFromLink);
    return () => {
      window.removeEventListener("resize", sync);
      window.removeEventListener("hashchange", openHashTarget);
      document.removeEventListener("click", openFromLink);
    };
  }, [anchorId]);

  return (
    <details
      ref={detailsRef}
      className={`zk-mobile-disclosure ${className}`.trim()}
      data-mobile-disclosure-anchor={anchorId}
      open
    >
      <summary>
        <span className="zk-mobile-disclosure-summary-copy">
          {eyebrow && <span className="zk-mobile-disclosure-eyebrow">{eyebrow}</span>}
          <span className="zk-mobile-disclosure-title">{title}</span>
        </span>
        <span className="zk-mobile-disclosure-indicator" aria-hidden="true" />
      </summary>
      <div className="zk-mobile-disclosure-content">{children}</div>
    </details>
  );
}

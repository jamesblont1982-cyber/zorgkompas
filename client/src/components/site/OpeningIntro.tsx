import React, { useEffect } from "react";
import "./OpeningIntro.css";

const LOGO_SRC = "/official/zorgkompas-groep-logo.jpg";

export function OpeningIntro({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const reducedMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reducedMotion) {
      onComplete();
      return;
    }

    const timeout = window.setTimeout(onComplete, 1650);
    return () => window.clearTimeout(timeout);
  }, [onComplete]);

  return (
    <div className="opening-intro" aria-hidden="true">
      <div className="opening-intro__field">
        <span className="opening-intro__halo" />
        <span className="opening-intro__orbit opening-intro__orbit--outer" />
        <span className="opening-intro__orbit opening-intro__orbit--inner" />
        <span className="opening-intro__sweep" />
        <img
          className="opening-intro__logo"
          src={LOGO_SRC}
          width="982"
          height="549"
          alt=""
        />
      </div>
    </div>
  );
}

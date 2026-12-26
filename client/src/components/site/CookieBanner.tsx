import { Compass } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import "./CookieBanner.css";

export const COOKIE_CONSENT_STORAGE_KEY = "zorgkompas-cookie-consent-v2";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);

  useEffect(() => {
    try {
      setVisible(!window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
    } catch {
      // Toon de informatie alsnog wanneer opslag niet beschikbaar is.
      setVisible(true);
    }
  }, []);

  const dismiss = (consent: "accepted" | "declined") => {
    if (isDismissing) return;
    try {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, consent);
      window.dispatchEvent(
        new CustomEvent("zorgkompas-cookie-consent", { detail: consent })
      );
    } catch {
      // De banner mag ook zonder opslag sluiten.
    }
    setIsDismissing(true);
    window.setTimeout(() => setVisible(false), 420);
  };

  if (!visible) return null;

  return (
    <aside
      className={`zk-cookie-banner${isDismissing ? " is-dismissing" : ""}`}
      aria-label="Privacy en cookies"
    >
      <div className="zk-cookie-banner__inner">
        <span className="zk-cookie-banner__compass" aria-hidden="true">
          <Compass size={34} strokeWidth={1.7} />
        </span>
        <div className="zk-cookie-banner__copy">
          <strong>Privacy en cookies</strong>
          <p>
            Met uw toestemming gebruiken we Google Analytics om bezoek op deze
            website anoniem te meten. Zonder toestemming werkt de website gewoon
            door en wordt Google Analytics niet geladen.
          </p>
          <Link className="zk-cookie-banner__link" href="/privacy">
            Lees onze privacyverklaring
          </Link>
        </div>
        <div className="zk-cookie-banner__actions">
          <button
            className="zk-cookie-banner__button zk-cookie-banner__button--secondary"
            type="button"
            onClick={() => dismiss("declined")}
            disabled={isDismissing}
          >
            Weigeren
          </button>
          <button
            className="zk-cookie-banner__button"
            type="button"
            onClick={() => dismiss("accepted")}
            disabled={isDismissing}
          >
            Accepteren
          </button>
        </div>
      </div>
    </aside>
  );
}

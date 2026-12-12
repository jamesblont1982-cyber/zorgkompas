import { Compass } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import "./CookieBanner.css";

export const COOKIE_BANNER_STORAGE_KEY = "zorgkompas-cookie-notice-v1";

export function CookieBanner() {
  const [visible, setVisible] = useState(false);
  const [isDismissing, setIsDismissing] = useState(false);

  useEffect(() => {
    try {
      const storedConsent = window.localStorage.getItem(COOKIE_BANNER_STORAGE_KEY);
      const sessionConsent = window.sessionStorage.getItem(COOKIE_BANNER_STORAGE_KEY);

      // Bewaar ook een eerder gegeven keuze uit de oude sessie-opslag blijvend.
      if (storedConsent !== "understood" && sessionConsent === "understood") {
        window.localStorage.setItem(COOKIE_BANNER_STORAGE_KEY, "understood");
      }

      setVisible(storedConsent !== "understood" && sessionConsent !== "understood");
    } catch {
      // Toon de informatie alsnog wanneer opslag niet beschikbaar is.
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    if (isDismissing) return;
    try {
      window.localStorage.setItem(COOKIE_BANNER_STORAGE_KEY, "understood");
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
            Deze website gebruikt geen eigen marketingcookies. De lokale wegwijzer
            kan tijdelijk een chatsessie in uw browser bewaren. Het
            hostingplatform kan technische gegevens, foutmeldingen en
            bezoekersstatistieken verwerken.
          </p>
          <Link className="zk-cookie-banner__link" href="/privacy">
            Lees onze privacyverklaring
          </Link>
        </div>
        <button
          className="zk-cookie-banner__button"
          type="button"
          onClick={dismiss}
          disabled={isDismissing}
        >
          Begrepen
        </button>
      </div>
    </aside>
  );
}

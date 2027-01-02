import { type CSSProperties, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import "./SeasonalHolidayPopup.css";

export const NEW_YEAR_POPUP_WINDOW = {
  start: new Date("2026-12-31T00:00:00+01:00").getTime(),
  // Technical endpoint: 2 January 2027 00:00 CET includes all of 1 January.
  end: new Date("2027-01-02T00:00:00+01:00").getTime(),
} as const;

export function isNewYearPopupVisible(now = Date.now()): boolean {
  return now >= NEW_YEAR_POPUP_WINDOW.start && now < NEW_YEAR_POPUP_WINDOW.end;
}

const SESSION_KEY = "zorgkompas-new-year-popup-2027-seen";
const lightParticles = [
  "·", "✦", "·", "•", "✧", "·", "•", "✦", "·", "✧", "•", "·",
];

function hasBeenShownThisSession() {
  try {
    return window.sessionStorage.getItem(SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

function markAsShownThisSession() {
  try {
    window.sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    // The popup remains usable when sessionStorage is unavailable.
  }
}

export function SeasonalHolidayPopup() {
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const openPopup = () => {
      if (hasBeenShownThisSession() || !isNewYearPopupVisible()) return;

      markAsShownThisSession();
      setOpen(true);
      const remaining = NEW_YEAR_POPUP_WINDOW.end - Date.now();
      window.setTimeout(() => setOpen(false), Math.max(0, remaining));
    };

    const now = Date.now();
    if (now >= NEW_YEAR_POPUP_WINDOW.end || hasBeenShownThisSession()) return;

    if (now < NEW_YEAR_POPUP_WINDOW.start) {
      const startTimer = window.setTimeout(
        openPopup,
        NEW_YEAR_POPUP_WINDOW.start - now,
      );
      return () => window.clearTimeout(startTimer);
    }

    openPopup();
  }, []);

  useEffect(() => {
    if (!open) return;

    closeButtonRef.current?.focus();
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [open]);

  if (!open) return null;

  return (
    <div className="seasonal-holiday-popup" role="presentation">
      <div className="seasonal-holiday-particles" aria-hidden="true">
        {lightParticles.map((particle, index) => (
          <span key={index} style={{ "--particle-index": index } as CSSProperties}>
            {particle}
          </span>
        ))}
      </div>
      <div className="seasonal-holiday-firework seasonal-holiday-firework--left" aria-hidden="true" />
      <div className="seasonal-holiday-firework seasonal-holiday-firework--right" aria-hidden="true" />
      <div
        className="seasonal-holiday-backdrop"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <section
        className="seasonal-holiday-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="seasonal-holiday-title"
        aria-describedby="seasonal-holiday-message"
      >
        <button
          ref={closeButtonRef}
          type="button"
          className="seasonal-holiday-close"
          aria-label="Nieuwjaarsbericht sluiten"
          onClick={() => setOpen(false)}
        >
          <X size={20} aria-hidden="true" />
        </button>

        <div className="seasonal-holiday-brand">ZORGKOMPAS GROEP</div>
        <div className="seasonal-holiday-compass" aria-hidden="true">
          <span className="seasonal-holiday-compass-ring" />
          <span className="seasonal-holiday-compass-direction seasonal-holiday-compass-direction--north">N</span>
          <span className="seasonal-holiday-compass-direction seasonal-holiday-compass-direction--east">O</span>
          <span className="seasonal-holiday-compass-direction seasonal-holiday-compass-direction--south">Z</span>
          <span className="seasonal-holiday-compass-direction seasonal-holiday-compass-direction--west">W</span>
          <span className="seasonal-holiday-compass-needle" />
        </div>
        <div className="seasonal-holiday-year" aria-hidden="true">
          <span>✦</span>
          <strong>2027</strong>
          <span>✦</span>
        </div>

        <h2 id="seasonal-holiday-title">Welkom 2027!</h2>
        <p className="seasonal-holiday-lead">
          Samen koers zetten naar een mooi nieuw jaar.
        </p>
        <p id="seasonal-holiday-message" className="seasonal-holiday-message">
          Wij wensen iedereen een liefdevol, gezond en gelukkig nieuwjaar!
        </p>
        <p className="seasonal-holiday-signoff">Team Zorgkompas Groep</p>

        <button
          type="button"
          className="seasonal-holiday-continue"
          onClick={() => setOpen(false)}
        >
          Verder naar de website
        </button>
      </section>
    </div>
  );
}

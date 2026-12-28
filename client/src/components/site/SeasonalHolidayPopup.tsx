import { type CSSProperties, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import "./SeasonalHolidayPopup.css";

const SESSION_KEY = "zorgkompas-new-year-popup-2026-seen";
const START_TIME = new Date("2026-12-31T00:00:00+01:00").getTime();
const END_TIME = new Date("2027-01-02T00:00:00+01:00").getTime();
const snowflakes = [
  "·", "•", "·", "•", "·", "•", "·", "•", "·",
  "•", "·", "•", "·", "•", "·", "•", "·", "•",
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
    // The popup still remains usable when sessionStorage is unavailable.
  }
}

export function SeasonalHolidayPopup() {
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const openPopup = () => {
      if (hasBeenShownThisSession()) return;

      markAsShownThisSession();
      setOpen(true);

      const remaining = END_TIME - Date.now();
      window.setTimeout(() => setOpen(false), Math.max(0, remaining));
    };

    const now = Date.now();
    if (now >= END_TIME || hasBeenShownThisSession()) return;
    if (now < START_TIME) {
      const startTimer = window.setTimeout(openPopup, START_TIME - now);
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
      <div className="seasonal-holiday-snow" aria-hidden="true">
        {snowflakes.map((flake, index) => (
          <span key={index} style={{ "--snow-index": index } as CSSProperties}>
            {flake}
          </span>
        ))}
      </div>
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
          aria-label="Feestdagenbericht sluiten"
          onClick={() => setOpen(false)}
        >
          <X size={20} aria-hidden="true" />
        </button>
        <div className="seasonal-holiday-logo" aria-hidden="true">
          <img
            src="/official/zorgkompas-groep-logo-transparent.webp"
            width="148"
            height="83"
            alt=""
          />
        </div>
        <div className="seasonal-holiday-new-year" aria-hidden="true">
          <span>✦</span>
          <strong>2027</strong>
          <span>✦</span>
        </div>
        <h2 id="seasonal-holiday-title">Een mooie jaarwisseling</h2>
        <p id="seasonal-holiday-message">
          We wensen je een fijne jaarwisseling en een goed begin van het nieuwe jaar.
        </p>
        <button
          type="button"
          className="seasonal-holiday-continue"
          onClick={() => setOpen(false)}
        >
          Verder naar Zorgkompas
        </button>
      </section>
    </div>
  );
}

import React, { useEffect, useId, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { BookOpen, ChevronDown, Search, Volume2 } from "lucide-react";
import { Link } from "wouter";
import {
  editorialSelector,
  excludedEditorialSelector,
  localDutchVoices,
  mainEditorialText,
  Reader,
  type SpeechState,
} from "../../lib/speech-reader";
import { EmergencyContactButton } from "../site/Shell";
import "./tools.css";

type Panel = "reading" | "speech" | null;
type Availability = "checking" | "unsupported" | "no-voice" | "ready";

/** Insert once, between the shared header and main. Preferences live in memory. */
export function AccessibilityTools({ path }: { path: string }) {
  const id = useId();
  const [panel, setPanel] = useState<Panel>(null);
  const [large, setLarge] = useState(false);
  const [spacious, setSpacious] = useState(false);
  const [contrast, setContrast] = useState(false);
  const [availability, setAvailability] = useState<Availability>("checking");
  const [speechState, setSpeechState] = useState<SpeechState>("idle");
  const [speechMessage, setSpeechMessage] = useState("");
  const [rate, setRate] = useState(1);
  const readingButton = useRef<HTMLButtonElement>(null);
  const speechButton = useRef<HTMLButtonElement>(null);
  const reader = useRef<Reader | null>(null);
  const voices = useRef<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    const text = Array.from(
      document
        .querySelector("main")
        ?.querySelectorAll<HTMLElement>(editorialSelector) ?? []
    ).filter(element => !element.closest(excludedEditorialSelector));
    const attributes = [
      "data-zk-large",
      "data-zk-spacious",
      "data-zk-contrast",
    ];
    for (const element of text) element.setAttribute("data-zk-text", "");

    // Capture each original responsive size, not 125% of an already enlarged
    // parent. This also avoids multiplying nested li/p sizes a second time.
    const measure = () => {
      root.removeAttribute("data-zk-large");
      if (large) {
        const sizes = text.map(element => getComputedStyle(element).fontSize);
        text.forEach((element, index) =>
          element.style.setProperty("--zk-text-size", sizes[index])
        );
        root.setAttribute("data-zk-large", "true");
      }
    };
    measure();
    if (spacious) root.setAttribute("data-zk-spacious", "true");
    if (contrast) root.setAttribute("data-zk-contrast", "true");
    let frame: number | undefined;
    const resize = () => {
      if (frame !== undefined) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    if (large) window.addEventListener("resize", resize);
    const main = document.querySelector("main");
    const observer =
      main && typeof MutationObserver !== "undefined"
        ? new MutationObserver(() => {
            const updated = Array.from(
              main.querySelectorAll<HTMLElement>(editorialSelector)
            ).filter(element => !element.closest(excludedEditorialSelector));
            for (const old of text) {
              if (!updated.includes(old)) {
                old.removeAttribute("data-zk-text");
                old.style.removeProperty("--zk-text-size");
              }
            }
            text.splice(0, text.length, ...updated);
            for (const element of text)
              element.setAttribute("data-zk-text", "");
            measure();
          })
        : null;
    // Observe content, not our own attributes/styles, to avoid feedback loops.
    if (main) observer?.observe(main, { childList: true, subtree: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      if (frame !== undefined) cancelAnimationFrame(frame);
      for (const attribute of attributes) root.removeAttribute(attribute);
      for (const element of text) {
        element.removeAttribute("data-zk-text");
        element.style.removeProperty("--zk-text-size");
      }
    };
  }, [large, spacious, contrast, path]);

  useEffect(() => {
    // No access to speech APIs during SSR or the initial hydration render.
    if (
      !("speechSynthesis" in window) ||
      !("SpeechSynthesisUtterance" in window)
    ) {
      setAvailability("unsupported");
      return;
    }
    const engine = window.speechSynthesis;
    let mounted = true;
    const instance = new Reader(
      engine,
      text => new window.SpeechSynthesisUtterance(text),
      (state, message) => {
        if (mounted) {
          setSpeechState(state);
          setSpeechMessage(message);
        }
      }
    );
    reader.current = instance;
    const loadVoices = () => {
      try {
        voices.current = localDutchVoices(engine.getVoices());
        if (
          !voices.current.length &&
          (instance.state === "speaking" || instance.state === "paused")
        )
          instance.stop();
        setAvailability(voices.current.length ? "ready" : "no-voice");
      } catch {
        voices.current = [];
        instance.stop();
        setAvailability("unsupported");
      }
    };
    engine.addEventListener("voiceschanged", loadVoices);
    const stop = () => instance.stop();
    window.addEventListener("pagehide", stop);
    window.addEventListener("hashchange", stop);
    loadVoices();
    return () => {
      mounted = false;
      engine.removeEventListener("voiceschanged", loadVoices);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("hashchange", stop);
      instance.stop();
      reader.current = null;
      voices.current = [];
    };
  }, []);

  useEffect(() => {
    setPanel(null);
    return () => reader.current?.stop();
  }, [path]);

  const message =
    availability === "checking"
      ? "Beschikbaarheid van een lokale Nederlandse toestelstem wordt gecontroleerd."
      : availability === "unsupported"
        ? "Voorlezen is in deze browser niet beschikbaar. De tekst blijft leesbaar."
        : availability === "no-voice"
          ? "Geen lokale Nederlandse toestelstem gevonden. Voorlezen blijft uit. Controleer eventueel de spraakinstellingen van uw toestel."
          : speechMessage ||
            "Een lokale Nederlandse toestelstem is beschikbaar. Kies Start om te luisteren.";
  const active = speechState === "speaking" || speechState === "paused";

  function escape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== "Escape" || !panel) return;
    event.preventDefault();
    event.stopPropagation();
    const trigger = panel === "reading" ? readingButton : speechButton;
    setPanel(null);
    trigger.current?.focus();
  }

  function resetReading() {
    setLarge(false);
    setSpacious(false);
    setContrast(false);
  }

  function startReading() {
    reader.current?.start(
      mainEditorialText(document.querySelector("main")),
      voices.current[0],
      rate
    );
  }

  return (
    <aside
      className="site-tools"
      aria-label="Hulpmiddelen voor deze website"
      onKeyDown={escape}
    >
      <div className="container site-tools-inner">
        <div className="site-tools-bar">
          <Link href="/zoeken" className="site-tools-link">
            <Search size={17} aria-hidden="true" />
            Zoeken
          </Link>
          {path === "/" && (
            <EmergencyContactButton className="emergency-contact-control--tools" />
          )}
          <div className="site-tools-actions">
            <button
              type="button"
              ref={readingButton}
              id={`${id}-reading-trigger`}
              aria-expanded={panel === "reading"}
              aria-controls={`${id}-reading-panel`}
              onClick={() => setPanel(panel === "reading" ? null : "reading")}
            >
              <BookOpen size={17} aria-hidden="true" />
              Leesstand
              <ChevronDown size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              ref={speechButton}
              id={`${id}-speech-trigger`}
              aria-expanded={panel === "speech"}
              aria-controls={`${id}-speech-panel`}
              onClick={() => setPanel(panel === "speech" ? null : "speech")}
            >
              <Volume2 size={17} aria-hidden="true" />
              Lees voor
              {active && (
                <span className="site-tools-state">
                  {speechState === "paused" ? "(pauze)" : "(actief)"}
                </span>
              )}
              <ChevronDown size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
        <div
          className="site-tools-panel"
          id={`${id}-reading-panel`}
          role="region"
          aria-labelledby={`${id}-reading-trigger`}
          hidden={panel !== "reading"}
        >
          <fieldset>
            <legend>Leesinstellingen voor de hoofdtekst</legend>
            <div className="site-tools-options">
              <label htmlFor={`${id}-large`}>
                <input
                  id={`${id}-large`}
                  type="checkbox"
                  checked={large}
                  onChange={event => setLarge(event.target.checked)}
                />
                Grotere tekst (125%)
              </label>
              <label htmlFor={`${id}-spacious`}>
                <input
                  id={`${id}-spacious`}
                  type="checkbox"
                  checked={spacious}
                  onChange={event => setSpacious(event.target.checked)}
                />
                Ruimere regelafstand
              </label>
              <label htmlFor={`${id}-contrast`}>
                <input
                  id={`${id}-contrast`}
                  type="checkbox"
                  checked={contrast}
                  onChange={event => setContrast(event.target.checked)}
                />
                Hoog contrast
              </label>
              <button type="button" onClick={resetReading}>
                Herstellen
              </button>
            </div>
          </fieldset>
          <p className="site-tools-help">
            Instellingen gelden tot herladen en worden niet opgeslagen. Logo’s
            en het lettertype blijven gelijk. Deze leeshulp is geen garantie
            voor volledige toegankelijkheid.
          </p>
        </div>
        <div
          className="site-tools-panel"
          id={`${id}-speech-panel`}
          role="region"
          aria-labelledby={`${id}-speech-trigger`}
          hidden={panel !== "speech"}
        >
          <div className="site-tools-options">
            <button
              type="button"
              onClick={startReading}
              disabled={availability !== "ready" || active}
            >
              Start
            </button>
            <button
              type="button"
              onClick={() => reader.current?.pause()}
              disabled={speechState !== "speaking"}
            >
              Pauzeren
            </button>
            <button
              type="button"
              onClick={() => reader.current?.resume()}
              disabled={speechState !== "paused"}
            >
              Hervatten
            </button>
            <button
              type="button"
              onClick={() => reader.current?.stop()}
              disabled={!active}
            >
              Stop
            </button>
            <label htmlFor={`${id}-rate`}>
              Snelheid
              <select
                id={`${id}-rate`}
                value={rate}
                onChange={event => setRate(Number(event.target.value))}
                disabled={active}
                aria-describedby={`${id}-rate-help`}
              >
                <option value={0.8}>Rustig (0,8×)</option>
                <option value={1}>Normaal (1×)</option>
                <option value={1.2}>Sneller (1,2×)</option>
              </select>
            </label>
          </div>
          <p id={`${id}-rate-help`} className="site-tools-help">
            Kies de snelheid vóór Start.
          </p>
          <p
            className="site-tools-status"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {message}
          </p>
          <p className="site-tools-help">
            Alleen openbare hoofdtekst, geen formulierinvoer. Voorlezen gebruikt
            uitsluitend een als lokaal gemelde Nederlandse toestelstem, zonder
            externe stemfallback. Beschikbaarheid en bediening hangen af van uw
            toestel en browser; er klinkt niets automatisch. Instellingen gelden
            tot herladen.
          </p>
        </div>
      </div>
    </aside>
  );
}

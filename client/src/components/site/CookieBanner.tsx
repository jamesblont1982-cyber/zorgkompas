import { Check, Compass, ShieldCheck, X } from "lucide-react";
import React from "react";
import { useEffect, useState } from "react";
import { Link } from "wouter";
import {
  COOKIE_CONSENT_EVENT,
  OPEN_COOKIE_SETTINGS_EVENT,
  type CookiePreferences,
  defaultCookiePreferences,
  normalizeCookiePreferences,
  openCookieSettings,
  persistCookiePreferences,
  readCookiePreferences,
} from "./cookieConsent";
import "./CookieBanner.css";

export { COOKIE_CONSENT_STORAGE_KEY } from "./cookieConsent";

function PreferenceRow({ id, title, description, checked, disabled = false, onChange }: {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}) {
  return (
    <label className={`zk-cookie-preference${disabled ? " is-disabled" : ""}`} htmlFor={id}>
      <span className="zk-cookie-preference__copy"><strong>{title}</strong><span>{description}</span></span>
      <input id={id} type="checkbox" checked={checked} disabled={disabled} onChange={event => onChange?.(event.target.checked)} />
      <span className="zk-cookie-preference__indicator" aria-hidden="true">{checked && <Check size={15} strokeWidth={3} />}</span>
    </label>
  );
}

export function CookieBanner() {
  const [preferences, setPreferences] = useState<CookiePreferences | null>(null);
  const [isPreferencesOpen, setIsPreferencesOpen] = useState(false);
  const [draft, setDraft] = useState<CookiePreferences>(defaultCookiePreferences);
  const [isDismissing, setIsDismissing] = useState(false);

  useEffect(() => {
    const current = readCookiePreferences();
    setPreferences(current);
    if (current) setDraft(current);
    const openSettings = () => {
      const latest = readCookiePreferences() ?? defaultCookiePreferences();
      setDraft(latest);
      setIsPreferencesOpen(true);
    };
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, openSettings);
  }, []);

  useEffect(() => {
    const handleConsent = (event: Event) => {
      const next = normalizeCookiePreferences((event as CustomEvent).detail);
      if (next) setPreferences(next);
    };
    window.addEventListener(COOKIE_CONSENT_EVENT, handleConsent);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, handleConsent);
  }, []);

  const save = (next: CookiePreferences) => {
    if (isDismissing) return;
    persistCookiePreferences(next);
    setPreferences(next);
    setDraft(next);
    setIsDismissing(true);
    window.setTimeout(() => { setIsDismissing(false); setIsPreferencesOpen(false); }, 240);
  };

  if (preferences && !isPreferencesOpen) return null;
  const hasStoredChoice = Boolean(preferences);

  return (
    <div className={`zk-cookie-layer${isDismissing ? " is-dismissing" : ""}`}>
      <aside className={`zk-cookie-banner${isPreferencesOpen ? " is-preferences" : ""}`} role={isPreferencesOpen ? "dialog" : undefined} aria-modal={isPreferencesOpen ? "true" : undefined} aria-labelledby="zk-cookie-title" aria-describedby="zk-cookie-description">
        <div className="zk-cookie-banner__header">
          <span className="zk-cookie-banner__compass" aria-hidden="true"><Compass size={27} strokeWidth={1.8} /></span>
          <div><p className="zk-cookie-banner__eyebrow">Zorgkompas Groep</p><h2 id="zk-cookie-title">{hasStoredChoice ? "Cookie-instellingen" : "Privacy en cookies"}</h2></div>
          {isPreferencesOpen && <button className="zk-cookie-banner__close" type="button" aria-label="Cookie-instellingen sluiten" onClick={() => setIsPreferencesOpen(false)}><X size={20} aria-hidden="true" /></button>}
        </div>
        {!isPreferencesOpen ? (
          <>
            <p id="zk-cookie-description" className="zk-cookie-banner__description">Noodzakelijke cookies zorgen dat de website werkt. Met uw toestemming gebruiken we Google Analytics 4 om bezoeken geanonimiseerd te meten. U kunt uw keuze later altijd aanpassen.</p>
            <div className="zk-cookie-banner__actions" role="group" aria-label="Cookiekeuze">
              <button type="button" className="zk-cookie-banner__button zk-cookie-banner__button--primary" onClick={() => save({ necessary: true, analytics: true, marketing: true })}>Alles accepteren</button>
              <button type="button" className="zk-cookie-banner__button zk-cookie-banner__button--outline" onClick={() => setIsPreferencesOpen(true)}>Voorkeuren instellen</button>
              <button type="button" className="zk-cookie-banner__button zk-cookie-banner__button--quiet" onClick={() => save({ necessary: true, analytics: false, marketing: false })}>Alleen noodzakelijke cookies</button>
            </div>
            <Link className="zk-cookie-banner__policy" href="/cookiebeleid">Lees meer over cookies en privacy</Link>
          </>
        ) : (
          <>
            <p id="zk-cookie-description" className="zk-cookie-banner__description">Kies per categorie welke cookies en vergelijkbare technieken u toestaat. Noodzakelijke cookies zijn altijd actief omdat ze nodig zijn voor basisfuncties.</p>
            <div className="zk-cookie-preferences" aria-label="Cookiecategorieën">
              <PreferenceRow id="cookie-necessary" title="Noodzakelijke cookies" description="Nodig voor navigatie, beveiliging en het onthouden van deze keuze." checked disabled />
              <PreferenceRow id="cookie-analytics" title="Analytische cookies" description="Google Analytics 4 meet geanonimiseerde bezoeken en paginaweergaven." checked={draft.analytics} onChange={analytics => setDraft(current => ({ ...current, analytics }))} />
              <PreferenceRow id="cookie-marketing" title="Marketingcookies" description="Momenteel gebruikt Zorgkompas Groep geen marketingcookies of advertentietrackers." checked={draft.marketing} onChange={marketing => setDraft(current => ({ ...current, marketing }))} />
            </div>
            <div className="zk-cookie-banner__actions zk-cookie-banner__actions--preferences"><button type="button" className="zk-cookie-banner__button zk-cookie-banner__button--primary" onClick={() => save(draft)}>Keuze opslaan</button><button type="button" className="zk-cookie-banner__button zk-cookie-banner__button--quiet" onClick={() => setIsPreferencesOpen(false)}>Annuleren</button></div>
            <p className="zk-cookie-banner__note"><ShieldCheck size={15} aria-hidden="true" /> Uw keuze wordt lokaal in deze browser opgeslagen.</p>
          </>
        )}
      </aside>
    </div>
  );
}

export function CookieSettingsLink() {
  return <a href="/cookiebeleid#cookie-instellingen" className="zk-cookie-settings-link" onClick={event => { event.preventDefault(); openCookieSettings(); }}>Cookie-instellingen</a>;
}

import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import {
  COOKIE_CONSENT_EVENT,
  type CookiePreferences,
  readCookiePreferences,
} from "./cookieConsent";

const MEASUREMENT_ID = "G-52C320LNBE";
const SCRIPT_ID = "zorgkompas-google-analytics";
type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function clearAnalyticsRuntime() {
  document.getElementById(SCRIPT_ID)?.remove();
  ["_ga", "_gid", "_gat", `_ga_${MEASUREMENT_ID.replace("G-", "")}`].forEach(name => {
    document.cookie = `${name}=; Max-Age=0; path=/; SameSite=Lax`;
  });
  delete window.gtag;
  delete window.dataLayer;
}

function loadAnalytics(onReady: () => void) {
  if (window.gtag) {
    onReady();
    return;
  }
  window.dataLayer = window.dataLayer || [];
  window.gtag = (...args: unknown[]) => window.dataLayer?.push(args);
  window.gtag("js", new Date());
  window.gtag("config", MEASUREMENT_ID, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  const script = document.createElement("script");
  script.id = SCRIPT_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  script.onerror = () => undefined;
  document.head.appendChild(script);
  onReady();
}

export function GoogleAnalytics() {
  const [location] = useLocation();
  const [preferences, setPreferences] = useState<CookiePreferences | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    setPreferences(readCookiePreferences());
    const handleConsent = (event: Event) => {
      const next = (event as CustomEvent<CookiePreferences>).detail;
      setPreferences(next);
      if (!next?.analytics) {
        initialized.current = false;
        clearAnalyticsRuntime();
      }
    };
    window.addEventListener(COOKIE_CONSENT_EVENT, handleConsent);
    return () => window.removeEventListener(COOKIE_CONSENT_EVENT, handleConsent);
  }, []);

  useEffect(() => {
    if (!preferences?.analytics) return;
    loadAnalytics(() => {
      if (!window.gtag) return;
      initialized.current = true;
      window.gtag("event", "page_view", {
        page_path: location,
        page_location: window.location.href,
        page_title: document.title,
      });
    });
  }, [preferences?.analytics, location]);

  return null;
}

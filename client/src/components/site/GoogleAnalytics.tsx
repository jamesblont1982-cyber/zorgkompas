import { useEffect, useRef, useState } from "react";
import { useLocation } from "wouter";
import { COOKIE_CONSENT_STORAGE_KEY } from "./CookieBanner";

const MEASUREMENT_ID = "G-52C320LNBE";
const SCRIPT_ID = "zorgkompas-google-analytics";

type Gtag = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

function loadAnalytics(onReady: () => void) {
  if (window.gtag) {
    onReady();
    return;
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = (...args: unknown[]) => {
    window.dataLayer?.push(args);
  };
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
  script.onload = onReady;
  script.onerror = () => undefined;
  document.head.appendChild(script);
}

export function GoogleAnalytics() {
  const [location] = useLocation();
  const [consent, setConsent] = useState<string | null>(null);
  const initialized = useRef(false);

  useEffect(() => {
    try {
      setConsent(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY));
    } catch {
      setConsent("declined");
    }

    const handleConsent = (event: Event) => {
      const detail = (event as CustomEvent<string>).detail;
      setConsent(detail);
    };
    window.addEventListener("zorgkompas-cookie-consent", handleConsent);
    return () =>
      window.removeEventListener("zorgkompas-cookie-consent", handleConsent);
  }, []);

  useEffect(() => {
    if (consent !== "accepted") return;

    loadAnalytics(() => {
      if (!window.gtag) return;
      if (!initialized.current) initialized.current = true;
      window.gtag("event", "page_view", {
        page_path: location,
        page_location: window.location.href,
        page_title: document.title,
      });
    });
  }, [consent, location]);

  return null;
}

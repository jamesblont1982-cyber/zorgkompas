export const COOKIE_CONSENT_STORAGE_KEY = "zorgkompas-cookie-consent-v3";
export const LEGACY_COOKIE_CONSENT_STORAGE_KEY = "zorgkompas-cookie-consent-v2";
export const COOKIE_CONSENT_EVENT = "zorgkompas-cookie-consent";
export const OPEN_COOKIE_SETTINGS_EVENT = "zorgkompas-open-cookie-settings";

export type CookiePreferences = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
};

export const defaultCookiePreferences = (): CookiePreferences => ({
  necessary: true,
  analytics: false,
  marketing: false,
});

export function normalizeCookiePreferences(value: unknown): CookiePreferences | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<CookiePreferences>;
  if (candidate.necessary !== true) return null;
  return {
    necessary: true,
    analytics: candidate.analytics === true,
    marketing: candidate.marketing === true,
  };
}

export function readCookiePreferences(): CookiePreferences | null {
  try {
    const current = window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY);
    if (current) {
      const parsed = normalizeCookiePreferences(JSON.parse(current));
      if (parsed) return parsed;
    }

    // Preserve the explicit choice made with the previous GA4 banner during migration.
    const legacy = window.localStorage.getItem(LEGACY_COOKIE_CONSENT_STORAGE_KEY);
    if (legacy === "accepted" || legacy === "declined") {
      return {
        necessary: true,
        analytics: legacy === "accepted",
        marketing: false,
      };
    }
  } catch {
    return null;
  }
  return null;
}

export function persistCookiePreferences(preferences: CookiePreferences) {
  try {
    window.localStorage.setItem(
      COOKIE_CONSENT_STORAGE_KEY,
      JSON.stringify(preferences)
    );
    window.localStorage.removeItem(LEGACY_COOKIE_CONSENT_STORAGE_KEY);
  } catch {
    // The UI and runtime still work when browser storage is unavailable.
  }
  window.dispatchEvent(
    new CustomEvent(COOKIE_CONSENT_EVENT, { detail: preferences })
  );
}

export function openCookieSettings() {
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}

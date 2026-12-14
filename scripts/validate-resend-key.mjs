#!/usr/bin/env node

/**
 * Valideert de Resend API-key vóór productie-start.
 * Print nooit de key, de Authorization-header of de responsebody.
 */

const isMock = process.env.NODE_ENV !== "production" && process.env.RESEND_MOCK === "true";
const key = process.env.RESEND_API_KEY?.trim() ?? "";

if (isMock) {
  console.log("Resend-validatie overgeslagen: lokale mockmodus is actief.");
  process.exit(0);
}

if (!key) {
  console.error("Resend-validatie mislukt: RESEND_API_KEY ontbreekt.");
  process.exit(1);
}

if (!key.startsWith("re_") || key.length < 20) {
  console.error("Resend-validatie mislukt: RESEND_API_KEY heeft geen geldig formaat.");
  process.exit(1);
}

try {
  const response = await fetch("https://api.resend.com/domains", {
    method: "GET",
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(10_000),
  });

  if (response.ok) {
    console.log("Resend-validatie geslaagd: API-key wordt geaccepteerd.");
    process.exit(0);
  }

  if (response.status === 401) {
    console.error("Resend-validatie mislukt: API-key is ongeldig of ingetrokken (HTTP 401).");
  } else if (response.status === 403) {
    console.error("Resend-validatie mislukt: API-key heeft onvoldoende rechten (HTTP 403).");
  } else if (response.status === 429) {
    console.error("Resend-validatie mislukt: Resend rate limit bereikt (HTTP 429).");
  } else {
    console.error(`Resend-validatie mislukt: Resend gaf HTTP ${response.status}.`);
  }
  process.exit(1);
} catch (error) {
  const message = error instanceof Error && error.name === "TimeoutError"
    ? "time-out bij verbinding met Resend"
    : "verbinding met Resend mislukt";
  console.error(`Resend-validatie mislukt: ${message}.`);
  process.exit(1);
}

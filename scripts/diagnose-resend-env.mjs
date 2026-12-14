#!/usr/bin/env node

/**
 * Veilige runtimecontrole voor Resend-configuratie.
 * Dit script print nooit environment-waarden, tokens of tokenlengtes.
 */

const hasValue = name => typeof process.env[name] === "string" && process.env[name].trim().length > 0;

function classifyResendKey() {
  const value = process.env.RESEND_API_KEY?.trim() ?? "";
  if (!value) return "missing";
  if (!value.startsWith("re_")) return "unexpected-prefix";
  if (value.length < 20) return "too-short";
  return "resend-shaped";
}

function classifyEmail() {
  const value = process.env.RESEND_FROM_EMAIL?.trim() ?? "";
  if (!value) return "missing-uses-application-fallback";
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "email-shaped" : "invalid-format";
}

function classifyUrl(name) {
  const raw = process.env[name]?.trim().replace(/^['"]|['"]$/g, "") ?? "";
  const value = raw && !/^https?:\/\//i.test(raw) && /^[^\s/]+\.[^\s/]+/.test(raw) ? `https://${raw}` : raw;
  if (!value) return "missing-uses-request-origin";
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? "https-url" : "non-https-url";
  } catch {
    return "invalid-url";
  }
}

const report = {
  runtime: {
    node: process.version,
    environment: process.env.NODE_ENV || "not-set",
  },
  resend: {
    apiKey: classifyResendKey(),
    apiKeyPresent: hasValue("RESEND_API_KEY"),
    fromEmail: classifyEmail(),
    fromEmailPresent: hasValue("RESEND_FROM_EMAIL"),
  },
  invitationLinks: {
    publicUrl: classifyUrl("APP_PUBLIC_URL"),
    publicUrlPresent: hasValue("APP_PUBLIC_URL"),
  },
  database: {
    urlPresent: hasValue("DATABASE_URL"),
  },
};

console.log(JSON.stringify(report, null, 2));

const failures = [];
if (report.resend.apiKey !== "resend-shaped") failures.push("RESEND_API_KEY");
if (report.resend.fromEmail === "invalid-format") failures.push("RESEND_FROM_EMAIL");
if (report.invitationLinks.publicUrl === "invalid-url") failures.push("APP_PUBLIC_URL (app gebruikt request-origin fallback)");
if (!report.database.urlPresent) failures.push("DATABASE_URL");

if (failures.length > 0) {
  console.error(`Diagnose: aandacht vereist bij ${failures.join(", ")}.`);
  process.exitCode = 1;
} else {
  console.error("Diagnose: environmentconfiguratie heeft het verwachte niet-geheime formaat.");
}

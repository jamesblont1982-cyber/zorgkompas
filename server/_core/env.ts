// Platform values are read at use time. See the Webdev service/authentication skills.
export const ENV = {
  get appId() { return process.env.MANUS_PROJECT_ID ?? ""; },
  get cookieSecret() { return process.env.MANUS_JWT_SECRET ?? ""; },
  get databaseUrl() { return process.env.DATABASE_URL ?? ""; },
  get oAuthServerUrl() { return process.env.MANUS_OAUTH_API_URL ?? ""; },
  // Preserve the legacy hint when supplied; otherwise roles remain application data.
  get ownerOpenId() { return process.env.OWNER_OPEN_ID ?? ""; },
  get isProduction() { return process.env.NODE_ENV === "production"; },
  get forgeApiUrl() { return process.env.MANUS_API_URL ?? ""; },
  get forgeApiKey() { return process.env.MANUS_API_KEY ?? ""; },
  get resendFromEmail() { return process.env.RESEND_FROM_EMAIL?.trim() || "info@zorgkompasgroep.nl"; },
  get resendApiBaseUrl() {
    if (this.isProduction) return "https://api.resend.com";
    return process.env.RESEND_API_BASE_URL?.trim().replace(/\/$/, "") || "https://api.resend.com";
  },
  get resendMock() { return process.env.NODE_ENV !== "production" && process.env.RESEND_MOCK === "true"; },
  get publicUrl() {
    const raw = process.env.APP_PUBLIC_URL?.trim().replace(/^['"]|['"]$/g, "");
    const candidate = raw && !/^https?:\/\//i.test(raw) && /^[^\s/]+\.[^\s/]+/.test(raw) ? `https://${raw}` : raw;
    if (!candidate) return "";
    try {
      const url = new URL(candidate);
      if (url.protocol !== "https:" && url.protocol !== "http:") return "";
      return candidate.replace(/\/$/, "");
    } catch {
      return "";
    }
  },
  get m365TenantId() { return process.env.M365_TENANT_ID?.trim() || ""; },
  get m365ClientId() { return process.env.M365_CLIENT_ID?.trim() || ""; },
  get m365ClientSecret() { return process.env.M365_CLIENT_SECRET?.trim() || ""; },
  get m365RedirectUri() { return process.env.M365_REDIRECT_URI?.trim() || ""; },
  get m365TokenEncryptionKey() { return process.env.M365_TOKEN_ENCRYPTION_KEY?.trim() || ""; },
};

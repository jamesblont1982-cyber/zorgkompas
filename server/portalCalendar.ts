const REQUIRED_LEGACY_CONFIGURATION = [
  "M365_TENANT_ID",
  "M365_CLIENT_ID",
  "M365_CLIENT_SECRET",
  "M365_CALENDAR_ENABLED",
  "M365_CALENDAR_PERMISSION",
  "M365_CALENDAR_USER_MAPPING",
] as const;

export type PortalCalendarStatus = {
  status: "not-configured" | "ready";
  mode: "demo" | "live";
  graphConfigurationPresent: boolean;
  missingConfiguration: string[];
  message: string;
};

/**
 * Legacy status contract retained for older portal clients. Calendar data is
 * no longer loaded here: the active portal route delegates to the personal
 * M365 service, which only permits Graph /me paths.
 */
export function getPortalCalendarStatus(): PortalCalendarStatus {
  const missingConfiguration = REQUIRED_LEGACY_CONFIGURATION.filter(name => !process.env[name]?.trim());
  const permissionConfigured = process.env.M365_CALENDAR_PERMISSION?.trim() === "Calendars.Read";
  if (!permissionConfigured && !missingConfiguration.includes("M365_CALENDAR_PERMISSION")) {
    missingConfiguration.push("M365_CALENDAR_PERMISSION");
  }
  const enabled = process.env.M365_CALENDAR_ENABLED?.trim().toLowerCase() === "true";
  if (!enabled && !missingConfiguration.includes("M365_CALENDAR_ENABLED")) {
    missingConfiguration.push("M365_CALENDAR_ENABLED");
  }

  return {
    status: "not-configured",
    mode: "demo",
    graphConfigurationPresent: false,
    missingConfiguration: [...missingConfiguration],
    message: "Gebruik de persoonlijke Microsoft 365-koppeling voor Outlook-agenda.",
  };
}

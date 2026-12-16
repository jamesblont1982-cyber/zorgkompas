import { getPortalCalendarMailbox } from "./db";

const CALENDAR_TIMEOUT_MS = 8_000;
const CALENDAR_CACHE_TTL_MS = 5 * 60 * 1000;
const CALENDAR_PERMISSION = "Calendars.Read";

const REQUIRED_CALENDAR_CONFIGURATION = [
  "M365_TENANT_ID",
  "M365_CLIENT_ID",
  "M365_CLIENT_SECRET",
  "M365_CALENDAR_ENABLED",
  "M365_CALENDAR_PERMISSION",
  "M365_CALENDAR_USER_MAPPING",
] as const;

type GraphEvent = {
  id?: string;
  subject?: string | null;
  isAllDay?: boolean;
  start?: { dateTime?: string; timeZone?: string };
  end?: { dateTime?: string; timeZone?: string };
  location?: { displayName?: string | null };
};

type GraphCalendarResponse = { value?: GraphEvent[] };

type PortalCalendarEvent = {
  id: string;
  dateKey: string;
  title: string;
  start: string;
  end: string;
  isAllDay: boolean;
  location: string | null;
};

export type PortalCalendarStatus = {
  status: "not-configured" | "ready";
  mode: "demo" | "live";
  graphConfigurationPresent: boolean;
  missingConfiguration: string[];
  message: string;
};

export type PortalCalendarView = PortalCalendarStatus & {
  events: PortalCalendarEvent[];
};

const calendarCache = new Map<number, { expiresAt: number; key: string; value: PortalCalendarView }>();

function hasValue(name: string) {
  return Boolean(process.env[name]?.trim());
}

function getMissingConfiguration() {
  return REQUIRED_CALENDAR_CONFIGURATION.filter(name => !hasValue(name));
}

export function getPortalCalendarStatus(): PortalCalendarStatus {
  const missingConfiguration = getMissingConfiguration();
  const permissionConfigured = process.env.M365_CALENDAR_PERMISSION?.trim() === CALENDAR_PERMISSION;
  if (!permissionConfigured && !missingConfiguration.includes("M365_CALENDAR_PERMISSION")) {
    missingConfiguration.push("M365_CALENDAR_PERMISSION");
  }
  const enabled = process.env.M365_CALENDAR_ENABLED?.trim().toLowerCase() === "true";
  if (!enabled && !missingConfiguration.includes("M365_CALENDAR_ENABLED")) {
    missingConfiguration.push("M365_CALENDAR_ENABLED");
  }
  const graphConfigurationPresent = missingConfiguration.length === 0;

  return {
    status: graphConfigurationPresent ? "ready" : "not-configured",
    mode: graphConfigurationPresent ? "live" : "demo",
    graphConfigurationPresent,
    missingConfiguration: [...missingConfiguration],
    message: graphConfigurationPresent
      ? "Outlook Calendar is geconfigureerd; afspraken worden server-side gelezen."
      : "Outlook Calendar is nog niet geconfigureerd. De tijdelijke demo-agenda blijft actief.",
  };
}

function isoDateKey(value: string) {
  return value.slice(0, 10);
}

function normalizeEvent(event: GraphEvent, index: number): PortalCalendarEvent | null {
  const start = event.start?.dateTime?.trim();
  const end = event.end?.dateTime?.trim();
  if (!start || !end) return null;
  return {
    id: event.id?.trim() || `graph-event-${index}`,
    dateKey: isoDateKey(start),
    title: event.subject?.trim() || "Afspraak",
    start,
    end,
    isAllDay: Boolean(event.isAllDay),
    location: event.location?.displayName?.trim() || null,
  };
}

async function getGraphAccessToken() {
  const tenantId = process.env.M365_TENANT_ID?.trim();
  const clientId = process.env.M365_CLIENT_ID?.trim();
  const clientSecret = process.env.M365_CLIENT_SECRET;
  if (!tenantId || !clientId || !clientSecret) throw new Error("Graph-configuratie ontbreekt");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CALENDAR_TIMEOUT_MS);
  try {
    const response = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(tenantId)}/oauth2/v2.0/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
      body: new URLSearchParams({
        client_id: clientId,
        client_secret: clientSecret,
        scope: "https://graph.microsoft.com/.default",
        grant_type: "client_credentials",
      }),
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Graph token status ${response.status}`);
    const payload = await response.json() as { access_token?: string };
    if (!payload.access_token) throw new Error("Graph-token ontbreekt");
    return payload.access_token;
  } finally {
    clearTimeout(timeout);
  }
}

async function fetchGraphCalendarView(mailbox: string, startDateTime: string, endDateTime: string) {
  const token = await getGraphAccessToken();
  const url = new URL(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(mailbox)}/calendarView`);
  url.searchParams.set("startDateTime", startDateTime);
  url.searchParams.set("endDateTime", endDateTime);
  url.searchParams.set("$top", "100");
  url.searchParams.set("$select", "id,subject,start,end,isAllDay,location");

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CALENDAR_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        Prefer: 'outlook.timezone="Europe/Amsterdam"',
      },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`Graph calendar status ${response.status}`);
    const payload = await response.json() as GraphCalendarResponse;
    return (payload.value ?? []).map(normalizeEvent).filter((event): event is PortalCalendarEvent => Boolean(event));
  } finally {
    clearTimeout(timeout);
  }
}

export async function getPortalCalendarView(userId: number, startDateTime: string, endDateTime: string): Promise<PortalCalendarView> {
  const status = getPortalCalendarStatus();
  if (status.status !== "ready") return { ...status, events: [] };

  const cacheKey = `${userId}:${startDateTime}:${endDateTime}`;
  const cached = calendarCache.get(userId);
  if (cached && cached.expiresAt > Date.now() && cached.key === cacheKey) return cached.value;

  const mapping = process.env.M365_CALENDAR_USER_MAPPING?.trim();
  const staff = await getPortalCalendarMailbox(userId);
  const mailbox = mapping === "accountIdentifier" ? staff?.accountIdentifier?.trim() : mapping === "businessEmail" ? staff?.businessEmail?.trim() : null;
  if (!mailbox || staff?.status !== "active") {
    return { ...status, mode: "demo", events: [], message: "Voor dit actieve medewerkersaccount is nog geen veilige Outlook-mailboxmapping beschikbaar." };
  }

  try {
    const events = await fetchGraphCalendarView(mailbox, startDateTime, endDateTime);
    const value: PortalCalendarView = { ...status, events, message: "Outlook Calendar-afspraken geladen." };
    calendarCache.set(userId, { expiresAt: Date.now() + CALENDAR_CACHE_TTL_MS, key: cacheKey, value });
    return value;
  } catch {
    return { ...status, mode: "demo", events: [], message: "Outlook Calendar kon tijdelijk niet worden geladen. De tijdelijke demo-agenda blijft actief." };
  }
}

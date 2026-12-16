import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TrpcContext } from "./_core/context";

const listM365Calendar = vi.fn();

vi.mock("./m365Service", async importOriginal => {
  const actual = await importOriginal<typeof import("./m365Service")>();
  return { ...actual, listM365Calendar };
});

const { appRouter } = await import("./routers");
const { getPortalCalendarStatus } = await import("./portalCalendar");

function createContext(user: TrpcContext["user"]): TrpcContext {
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => undefined } as unknown as TrpcContext["res"],
  };
}

function adminUser(): NonNullable<TrpcContext["user"]> {
  const now = new Date("2026-12-16T00:00:00.000Z");
  return {
    id: 920001,
    openId: "portal-calendar-admin-test",
    email: "calendar-admin@example.com",
    name: "Calendar testbeheerder",
    loginMethod: "test",
    role: "admin",
    createdAt: now,
    updatedAt: now,
    lastSignedIn: now,
  };
}

describe("portal calendar boundary", () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("keeps the legacy status endpoint free of secrets", () => {
    const status = getPortalCalendarStatus();

    expect(status).toHaveProperty("graphConfigurationPresent");
    expect(status).toHaveProperty("missingConfiguration");
    expect(status).not.toHaveProperty("accessToken");
    expect(status).not.toHaveProperty("clientSecret");
  });

  it("protects the calendar status endpoint with the portal guard", async () => {
    await expect(
      appRouter.createCaller(createContext(null)).portal.calendarStatus(),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("uses the personal M365 calendar service for the legacy view contract", async () => {
    listM365Calendar.mockResolvedValue({ value: [{
      id: "event-1",
      subject: "Teamoverleg",
      isAllDay: false,
      start: { dateTime: "2026-12-16T09:00:00.0000000", timeZone: "Europe/Amsterdam" },
      end: { dateTime: "2026-12-16T10:00:00.0000000", timeZone: "Europe/Amsterdam" },
      location: { displayName: "Babberich" },
      bodyPreview: "Vertrouwelijke inhoud",
    }] });

    const result = await appRouter.createCaller(createContext(adminUser())).portal.calendarView({
      startDateTime: "2026-12-16T00:00:00+01:00",
      endDateTime: "2026-12-17T00:00:00+01:00",
    });

    expect(listM365Calendar).toHaveBeenCalledWith(920001, "2026-12-16T00:00:00+01:00", "2026-12-17T00:00:00+01:00");
    expect(result).toMatchObject({ status: "ready", mode: "live" });
    expect(result.events).toEqual([{
      id: "event-1",
      dateKey: "2026-12-16",
      title: "Teamoverleg",
      start: "2026-12-16T09:00:00.0000000",
      end: "2026-12-16T10:00:00.0000000",
      isAllDay: false,
      location: "Babberich",
    }]);
    expect(result.events[0]).not.toHaveProperty("bodyPreview");
  });

  it("rejects calendar windows longer than 31 days", async () => {
    await expect(
      appRouter.createCaller(createContext(adminUser())).portal.calendarView({
        startDateTime: "2026-12-01T00:00:00+01:00",
        endDateTime: "2027-01-02T00:00:00+01:00",
      }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });
});

import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

/** MANUS_API_KEY must be identical across preview/live and workers. Rotation invalidates sessions. */
export function pseudonym(secret: string, domain: string, value: string): string {
  if (!secret) throw new Error("Assistant signing unavailable");
  return createHmac("sha256", secret).update(`zorgkompas-assistant:v1:${domain}\0${value}`).digest("hex");
}

export function createSessionToken(secret: string, now = Date.now()): string {
  const payload = `v1.${randomBytes(24).toString("base64url")}.${now + SESSION_TTL_MS}`;
  return `${payload}.${pseudonym(secret, "session-signature", payload)}`;
}

export function verifySessionToken(token: string, secret: string, now = Date.now()): string | null {
  if (!secret || token.length > 300) return null;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "v1" || !/^[A-Za-z0-9_-]{32}$/.test(parts[1]) || !/^\d{13}$/.test(parts[2]) || !/^[a-f0-9]{64}$/.test(parts[3])) return null;
  const expires = Number(parts[2]);
  if (expires <= now || expires > now + SESSION_TTL_MS) return null;
  const expected = pseudonym(secret, "session-signature", parts.slice(0, 3).join("."));
  if (!timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(parts[3], "hex"))) return null;
  return parts[1];
}

/** Bounded transient admission guard, not the durable paid-call quota. Never evict active keys. */
export class SessionAdmission {
  private entries = new Map<string, { count: number; expires: number }>();
  private total = { count: 0, expires: 0 };
  allow(networkHash: string, now = Date.now()): boolean {
    for (const [key, entry] of this.entries) if (entry.expires <= now) this.entries.delete(key);
    if (this.total.expires <= now) this.total = { count: 0, expires: now + 3600000 };
    const entry = this.entries.get(networkHash) ?? { count: 0, expires: now + 3600000 };
    if (entry.count >= 30 || this.total.count >= 500 || (!this.entries.has(networkHash) && this.entries.size >= 2048)) return false;
    entry.count++; this.total.count++;
    this.entries.set(networkHash, entry);
    return true;
  }
}

import { afterEach, describe, expect, it } from "vitest";
import { decryptM365Value, encryptM365Value, equalSecret, sha256 } from "./m365Crypto";
import { isPersonalM365GraphPath } from "./m365Service";

describe("Microsoft 365 security boundaries", () => {
  const originalKey = process.env.M365_TOKEN_ENCRYPTION_KEY;

  afterEach(() => {
    if (originalKey === undefined) delete process.env.M365_TOKEN_ENCRYPTION_KEY;
    else process.env.M365_TOKEN_ENCRYPTION_KEY = originalKey;
  });

  it("encrypts and decrypts the cache without storing plaintext", () => {
    process.env.M365_TOKEN_ENCRYPTION_KEY = "test-only-key-that-is-not-a-production-secret";
    const plaintext = JSON.stringify({ refreshToken: "never-log-this", account: "employee@example.test" });
    const encrypted = encryptM365Value(plaintext);
    expect(encrypted.ciphertext).not.toContain("never-log-this");
    expect(encrypted.ciphertext).not.toContain("employee@example.test");
    expect(decryptM365Value(encrypted)).toBe(plaintext);
  });

  it("rejects decryption when the ciphertext is tampered with", () => {
    process.env.M365_TOKEN_ENCRYPTION_KEY = "test-only-key-that-is-not-a-production-secret";
    const encrypted = encryptM365Value("private token cache");
    expect(() => decryptM365Value({ ...encrypted, ciphertext: `${encrypted.ciphertext}x` })).toThrow();
  });

  it("uses a deterministic state digest and timing-safe equality contract", () => {
    expect(sha256("state")).toHaveLength(64);
    expect(equalSecret(sha256("state"), sha256("state"))).toBe(true);
    expect(equalSecret(sha256("state"), sha256("other"))).toBe(false);
  });

  it("allows only personal /me Graph routes", () => {
    expect(isPersonalM365GraphPath("/me/messages")).toBe(true);
    expect(isPersonalM365GraphPath("/me/calendarView")).toBe(true);
    expect(isPersonalM365GraphPath("/users/another-user/messages")).toBe(false);
    expect(isPersonalM365GraphPath("/me/../users/another-user/messages")).toBe(false);
  });
});

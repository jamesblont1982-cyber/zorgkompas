import { createCipheriv, createDecipheriv, createHash, randomBytes, timingSafeEqual } from "node:crypto";

function getKey() {
  const configured = process.env.M365_TOKEN_ENCRYPTION_KEY?.trim();
  if (!configured) throw new Error("M365_TOKEN_ENCRYPTION_KEY is not configured");
  return createHash("sha256").update(configured, "utf8").digest();
}

export type EncryptedValue = {
  ciphertext: string;
  iv: string;
  authTag: string;
};

export function encryptM365Value(value: string): EncryptedValue {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(value, "utf8"), cipher.final()]);
  return {
    ciphertext: ciphertext.toString("base64url"),
    iv: iv.toString("base64url"),
    authTag: cipher.getAuthTag().toString("base64url"),
  };
}

export function decryptM365Value(value: EncryptedValue): string {
  const decipher = createDecipheriv("aes-256-gcm", getKey(), Buffer.from(value.iv, "base64url"));
  decipher.setAuthTag(Buffer.from(value.authTag, "base64url"));
  return Buffer.concat([
    decipher.update(Buffer.from(value.ciphertext, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

export function sha256(value: string) {
  return createHash("sha256").update(value, "utf8").digest("hex");
}

export function randomOpaqueValue(bytes = 32) {
  return randomBytes(bytes).toString("base64url");
}

export function equalSecret(left: string, right: string) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

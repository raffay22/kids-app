import { createHash, createHmac, timingSafeEqual } from "crypto";

export const ADMIN_PIN_COOKIE_NAME = "admin_pin_verified";
export const ADMIN_PIN_TTL_SECONDS = 8 * 60 * 60; // 8 hours

function sha256Digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function getSigningSecret(expectedPin: string): Buffer {
  const serverSalt = process.env.SUPABASE_SERVICE_ROLE_KEY || "growva-admin-pin-cookie";
  return sha256Digest(`${expectedPin}:${serverSalt}`);
}

export function verifyPinMatch(candidatePin: string, expectedPin: string): boolean {
  if (!expectedPin) return false;
  return timingSafeEqual(sha256Digest(candidatePin), sha256Digest(expectedPin));
}

export function signAdminPinCookie(
  userId: string,
  expectedPin: string,
  ttlSeconds = ADMIN_PIN_TTL_SECONDS,
): string {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${userId}.${exp}`;
  const sig = createHmac("sha256", getSigningSecret(expectedPin))
    .update(payload, "utf8")
    .digest("base64url");
  return `${payload}.${sig}`;
}

export function verifyAdminPinCookie(
  cookieValue: string | undefined,
  userId: string,
  expectedPin: string,
): boolean {
  if (!cookieValue || !userId || !expectedPin) return false;
  const parts = cookieValue.split(".");
  if (parts.length !== 3) return false;

  const [cookieUserId, expRaw, sig] = parts;
  if (!cookieUserId || !expRaw || !sig) return false;
  if (cookieUserId !== userId) return false;

  const exp = Number(expRaw);
  if (!Number.isFinite(exp) || exp <= Math.floor(Date.now() / 1000)) {
    return false;
  }

  const payload = `${cookieUserId}.${expRaw}`;
  const expectedSig = createHmac("sha256", getSigningSecret(expectedPin))
    .update(payload, "utf8")
    .digest("base64url");

  return timingSafeEqual(sha256Digest(sig), sha256Digest(expectedSig));
}

export function getAdminPinCookieOptions(maxAge = ADMIN_PIN_TTL_SECONDS) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/admin",
    maxAge,
  };
}

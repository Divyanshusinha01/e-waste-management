export const SITE_GATE_COOKIE = "ewaste_site_gate";

export function getAdminPassword() {
  return process.env.ADMIN_PASSWORD || "changeme";
}

export function getSiteGateSecret() {
  return process.env.SITE_GATE_SECRET || process.env.ADMIN_PASSWORD || "dev-secret";
}

async function sha256Hex(value: string) {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function createGateToken(password: string) {
  return sha256Hex(`${password}:${getSiteGateSecret()}`);
}

export async function isValidGateToken(token: string | undefined) {
  if (!token) return false;
  const expected = await createGateToken(getAdminPassword());
  return token === expected;
}

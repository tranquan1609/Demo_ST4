import { getToken } from "./api";

export function getJwtPayload() {
  const t = getToken();
  if (!t || typeof window === "undefined") return null;
  try {
    const part = t.split(".")[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    const json = atob(padded);
    return JSON.parse(json);
  } catch {
    return null;
  }
}

export function getRole() {
  return getJwtPayload()?.role ?? null;
}

export function isAdmin() {
  return getRole() === "ADMIN";
}

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000/api";

function emitAuthChanged() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("auth-changed"));
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  if (!token) localStorage.removeItem("token");
  else localStorage.setItem("token", token);
  emitAuthChanged();
}

function buildUrl(path, query) {
  let url = `${API_BASE}${path}`;
  if (query && typeof query === "object") {
    const p = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v != null && v !== "") p.set(k, String(v));
    });
    const s = p.toString();
    if (s) url += `?${s}`;
  }
  return url;
}

export async function api(path, { method = "GET", body, auth = false, query } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && getToken()) headers.Authorization = `Bearer ${getToken()}`;
  const res = await fetch(buildUrl(path, query), {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.message || "Request failed");
    err.status = res.status;
    err.body = data;
    throw err;
  }
  return data;
}

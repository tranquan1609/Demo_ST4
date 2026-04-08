/**
 * Turn a stored model path or absolute URL into a fetchable URL for the browser (cross-origin API + /uploads).
 */
export function resolveModelUrl(url) {
  if (!url) return null;
  if (/^https?:\/\//i.test(url)) return url;
  const base = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:3000/api";
  const origin = base.replace(/\/api\/?$/, "");
  return `${origin}${url.startsWith("/") ? url : `/${url}`}`;
}

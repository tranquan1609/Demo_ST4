export function formatMoney(v) {
  if (v == null || v === "") return "—";
  const n = Number(v);
  if (Number.isNaN(n)) return String(v);
  return new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND", maximumFractionDigits: 0 }).format(n);
}

export function formatDate(d) {
  if (!d) return "—";
  const x = new Date(d);
  if (Number.isNaN(x.getTime())) return String(d);
  return x.toLocaleDateString("vi-VN", { year: "numeric", month: "short", day: "numeric" });
}

export function idStr(v) {
  if (v == null) return "";
  return typeof v === "bigint" ? v.toString() : String(v);
}

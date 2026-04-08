"use client";

const styles = {
  PENDING: "bg-amber-100 text-amber-900 ring-amber-200",
  CONFIRMED: "bg-emerald-100 text-emerald-900 ring-emerald-200",
  COMPLETED: "bg-sky-100 text-sky-900 ring-sky-200",
  CANCELLED: "bg-rose-100 text-rose-900 ring-rose-200",
};

const labels = {
  PENDING: "Chờ xử lý",
  CONFIRMED: "Đã xác nhận",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
};

export default function AdminBookingStatusBadge({ status }) {
  const s = String(status || "").toUpperCase();
  const cls = styles[s] || "bg-slate-100 text-slate-700 ring-slate-200";
  const label = labels[s] || s || "—";
  return (
    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ring-1 ${cls}`}>{label}</span>
  );
}

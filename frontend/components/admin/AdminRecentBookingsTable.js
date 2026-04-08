"use client";

import Link from "next/link";
import { formatMoney } from "../../lib/format";
import AdminBookingStatusBadge from "./AdminBookingStatusBadge";

export default function AdminRecentBookingsTable({ rows, loading }) {
  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    );
  }

  if (!rows?.length) {
    return <p className="p-8 text-center text-sm text-slate-500">Chưa có booking nào.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs font-bold uppercase tracking-wide text-slate-500">
            <th className="px-4 py-3">Mã</th>
            <th className="px-4 py-3">Khách hàng</th>
            <th className="px-4 py-3">Tour</th>
            <th className="px-4 py-3">Trạng thái</th>
            <th className="px-4 py-3">Ngày tạo</th>
            <th className="px-4 py-3 text-right">Thành tiền</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((r) => (
            <tr key={r.id} className="transition hover:bg-slate-50/80">
              <td className="px-4 py-3 font-mono text-xs">
                <Link href={`/admin/bookings/${r.id}`} className="font-semibold text-brand-600 hover:underline">
                  #{r.id}
                </Link>
              </td>
              <td className="px-4 py-3 font-medium text-slate-800">{r.customer}</td>
              <td className="px-4 py-3 text-slate-600">{r.tourName}</td>
              <td className="px-4 py-3">
                <AdminBookingStatusBadge status={r.status} />
              </td>
              <td className="px-4 py-3 text-slate-600">
                {r.createdAt ? new Date(r.createdAt).toLocaleString("vi-VN") : "—"}
              </td>
              <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatMoney(r.finalPrice)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

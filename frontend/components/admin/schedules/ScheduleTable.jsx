"use client";

import Button from "../../ui/Button";
import Alert from "../../ui/Alert";

export default function ScheduleTable({ rows, loading, onEdit, onDelete, actionLoadingId }) {
  if (loading) return <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded bg-slate-100" />)}</div>;
  if (!rows?.length) return <div className="p-6"><Alert type="info">Chưa có lịch khởi hành.</Alert></div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[940px] text-left text-sm">
        <thead>
          <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <th className="px-3 py-2">ID</th>
            <th className="px-3 py-2">Tour</th>
            <th className="px-3 py-2">Ngày bắt đầu</th>
            <th className="px-3 py-2">Ngày kết thúc</th>
            <th className="px-3 py-2">Số chỗ</th>
            <th className="px-3 py-2">Ghi chú</th>
            <th className="px-3 py-2 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => {
            const id = String(r.id);
            const busy = actionLoadingId === id;
            return (
              <tr key={id} className="hover:bg-slate-50">
                <td className="px-3 py-2 font-mono text-xs">#{id}</td>
                <td className="px-3 py-2 font-semibold">{r.tour?.name || "—"}</td>
                <td className="px-3 py-2">{r.startDate ? new Date(r.startDate).toLocaleDateString("vi-VN") : "—"}</td>
                <td className="px-3 py-2">{r.endDate ? new Date(r.endDate).toLocaleDateString("vi-VN") : "—"}</td>
                <td className="px-3 py-2">{r.slots}</td>
                <td className="px-3 py-2 max-w-[240px]"><p className="line-clamp-1">{r.note || "—"}</p></td>
                <td className="px-3 py-2 text-right">
                  <div className="inline-flex gap-2">
                    <Button variant="secondary" className="px-3 py-1.5" onClick={() => onEdit(r)} disabled={busy}>Sửa</Button>
                    <Button variant="danger" className="px-3 py-1.5" onClick={() => onDelete(r)} loading={busy}>Xóa</Button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

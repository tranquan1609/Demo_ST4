"use client";

import Button from "../../ui/Button";
import Alert from "../../ui/Alert";

export default function TourTable({ rows, loading, onEdit, onDelete, actionLoadingId }) {
  if (loading) return <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded bg-slate-100" />)}</div>;
  if (!rows?.length) return <div className="p-6"><Alert type="info">Chưa có tour nào.</Alert></div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead>
          <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <th className="px-3 py-2">ID</th>
            <th className="px-3 py-2">Tên</th>
            <th className="px-3 py-2">Địa điểm</th>
            <th className="px-3 py-2">Giá</th>
            <th className="px-3 py-2">Phạm vi</th>
            <th className="px-3 py-2">Hiển thị</th>
            <th className="px-3 py-2 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => {
            const id = String(r.id);
            const busy = actionLoadingId === id;
            const scopeLabel = r.scope === "DOMESTIC" ? "Trong nước" : r.scope === "INTERNATIONAL" ? "Quốc tế" : "—";
            return (
              <tr key={id} className="hover:bg-slate-50">
                <td className="px-3 py-2 font-mono text-xs">#{id}</td>
                <td className="px-3 py-2 font-semibold">{r.name}</td>
                <td className="px-3 py-2">{r.location?.name || "—"}</td>
                <td className="px-3 py-2">{Number(r.price || 0).toLocaleString("vi-VN")}</td>
                <td className="px-3 py-2">{scopeLabel}</td>
                <td className="px-3 py-2">{r.active ? "Có" : "Không"}</td>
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

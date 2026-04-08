"use client";

import Button from "../../ui/Button";
import Alert from "../../ui/Alert";

function imageUrl(v) {
  const s = String(v || "").trim();
  return /^https?:\/\//i.test(s) ? s : null;
}

export default function GiftTable({ rows, loading, onEdit, onDelete, actionLoadingId }) {
  if (loading) return <div className="space-y-2 p-4">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 animate-pulse rounded bg-slate-100" />)}</div>;
  if (!rows?.length) return <div className="p-6"><Alert type="info">Chưa có quà nào.</Alert></div>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead>
          <tr className="border-b bg-slate-50 text-xs uppercase text-slate-500">
            <th className="px-3 py-2">ID</th>
            <th className="px-3 py-2">Tên</th>
            <th className="px-3 py-2">Điểm</th>
            <th className="px-3 py-2">Tồn kho</th>
            <th className="px-3 py-2">Ảnh</th>
            <th className="px-3 py-2">Hiển thị</th>
            <th className="px-3 py-2 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {rows.map((r) => {
            const id = String(r.id);
            const busy = actionLoadingId === id;
            const url = imageUrl(r.imageUrl);
            return (
              <tr key={id} className="hover:bg-slate-50">
                <td className="px-3 py-2 font-mono text-xs">#{id}</td>
                <td className="px-3 py-2 font-semibold">{r.name}</td>
                <td className="px-3 py-2">{r.pointsCost}</td>
                <td className="px-3 py-2">{r.stock}</td>
                <td className="px-3 py-2">{url ? <img src={url} alt={r.name} className="h-12 w-20 rounded border object-cover" loading="lazy" /> : <span className="text-xs text-slate-400">Không có ảnh</span>}</td>
                <td className="px-3 py-2">{r.active ? "Có" : "Không"}</td>
                <td className="px-3 py-2 text-right">
                  <div className="inline-flex gap-2">
                    <Button variant="secondary" className="px-3 py-1.5" onClick={() => onEdit(r)} disabled={busy}>Sửa</Button>
                    <Button variant="danger" className="px-3 py-1.5" onClick={() => onDelete(r)} loading={busy}>Ngừng bán</Button>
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

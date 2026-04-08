"use client";

import Button from "../../ui/Button";
import Alert from "../../ui/Alert";

function preview(url) {
  const v = String(url || "").trim();
  if (!v) return null;
  return /^https?:\/\//i.test(v) ? v : null;
}

export default function LocationTable({
  rows,
  loading,
  onEdit,
  onDelete,
  actionLoadingId,
}) {
  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    );
  }

  if (!rows?.length) {
    return (
      <div className="p-6">
        <Alert type="info" title="Chưa có địa điểm">
          Hãy thêm địa điểm mới bằng form phía trên.
        </Alert>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[920px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
            <th className="px-4 py-3">ID</th>
            <th className="px-4 py-3">Tên</th>
            <th className="px-4 py-3">Mô tả</th>
            <th className="px-4 py-3">Ảnh</th>
            <th className="px-4 py-3 text-right">Thao tác</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => {
            const id = String(row.id);
            const imageUrl = preview(row.image);
            const busy = actionLoadingId === id;
            return (
              <tr key={id} className="hover:bg-slate-50/70">
                <td className="px-4 py-3 font-mono text-xs text-slate-600">#{id}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{row.name || "—"}</td>
                <td className="max-w-[360px] px-4 py-3 text-slate-600">
                  <p className="line-clamp-2">{row.description || "—"}</p>
                </td>
                <td className="px-4 py-3">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={row.name || "location"}
                      className="h-14 w-24 rounded-lg border border-slate-200 object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">Không có ảnh</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      className="px-3 py-1.5"
                      onClick={() => onEdit(row)}
                      disabled={busy}
                    >
                      Sửa
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      className="px-3 py-1.5"
                      onClick={() => onDelete(row)}
                      loading={busy}
                    >
                      Xóa
                    </Button>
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


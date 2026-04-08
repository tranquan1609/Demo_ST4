"use client";

import Button from "../../ui/Button";
import Alert from "../../ui/Alert";

export default function CrudTable({
  columns,
  data,
  getRowId = (row) => row.id,
  loading,
  emptyTitle = "Không có dữ liệu",
  emptyMessage = "Không có bản ghi để hiển thị.",
  onEdit,
  onDelete,
  actionLoadingId,
  editLabel = "Sửa",
  deleteLabel = "Xóa",
}) {
  if (loading) {
    return (
      <div className="space-y-2 p-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 animate-pulse rounded-lg bg-slate-100" />
        ))}
      </div>
    );
  }

  if (!data?.length) {
    return (
      <div className="p-6">
        <Alert type="info" title={emptyTitle}>
          {emptyMessage}
        </Alert>
      </div>
    );
  }

  const hasActions = !!onEdit || !!onDelete;

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase tracking-wide text-slate-500">
            {columns.map((c) => (
              <th key={c.key} className={`px-4 py-3 ${c.headerClassName || ""}`}>
                {c.header}
              </th>
            ))}
            {hasActions ? <th className="px-4 py-3 text-right">Thao tác</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.map((row) => {
            const id = String(getRowId(row));
            const busy = actionLoadingId === id;
            return (
              <tr key={id} className="transition hover:bg-slate-50/70">
                {columns.map((c) => (
                  <td key={c.key} className={`px-4 py-3 ${c.cellClassName || ""}`}>
                    {c.render ? c.render(row) : row[c.key]}
                  </td>
                ))}
                {hasActions ? (
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-2">
                      {onEdit ? (
                        <Button
                          type="button"
                          variant="secondary"
                          className="px-3 py-1.5"
                          onClick={() => onEdit(row)}
                          disabled={busy}
                        >
                          {editLabel}
                        </Button>
                      ) : null}
                      {onDelete ? (
                        <Button
                          type="button"
                          variant="danger"
                          className="px-3 py-1.5"
                          onClick={() => onDelete(row)}
                          loading={busy}
                        >
                          {deleteLabel}
                        </Button>
                      ) : null}
                    </div>
                  </td>
                ) : null}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

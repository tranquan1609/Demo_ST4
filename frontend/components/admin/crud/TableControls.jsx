"use client";

import Input from "../../ui/Input";

export default function TableControls({
  search,
  onSearchChange,
  searchPlaceholder = "Tìm kiếm...",
  status,
  onStatusChange,
  statusOptions = [],
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [10, 20, 50],
}) {
  return (
    <div className="grid gap-3 rounded-xl border border-slate-200 bg-white p-4 md:grid-cols-3">
      <Input
        id="search"
        label="Tìm kiếm"
        placeholder={searchPlaceholder}
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
        className="mb-0"
      />

      {onStatusChange ? (
        <div>
          <label htmlFor="status-filter" className="mb-1 block text-sm font-medium text-slate-700">
            Trạng thái
          </label>
          <select
            id="status-filter"
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
          >
            <option value="">Tất cả</option>
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      ) : (
        <div />
      )}

      <div>
        <label htmlFor="page-size" className="mb-1 block text-sm font-medium text-slate-700">
          Số dòng / trang
        </label>
        <select
          id="page-size"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
          className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
        >
          {pageSizeOptions.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

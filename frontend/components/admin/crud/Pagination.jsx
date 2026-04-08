"use client";

import Button from "../../ui/Button";

export default function Pagination({ page, totalPages, totalItems, onPageChange }) {
  const safeTotalPages = Math.max(1, Number(totalPages) || 1);
  const safePage = Math.min(safeTotalPages, Math.max(1, Number(page) || 1));

  return (
    <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-slate-500">
        Trang {safePage} / {safeTotalPages}
        {Number.isFinite(totalItems) ? ` • ${totalItems} mục` : ""}
      </p>
      <div className="inline-flex gap-2">
        <Button
          type="button"
          variant="secondary"
          className="px-3 py-1.5"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
        >
          Trước
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="px-3 py-1.5"
          disabled={safePage >= safeTotalPages}
          onClick={() => onPageChange(safePage + 1)}
        >
          Sau
        </Button>
      </div>
    </div>
  );
}

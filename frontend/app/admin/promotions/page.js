"use client";

import { useEffect, useMemo, useState } from "react";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";
import Spinner from "../../../components/ui/Spinner";
import ConfirmModal from "../../../components/admin/ConfirmModal";
import PromotionForm from "../../../components/admin/promotions/PromotionForm";
import CrudTable from "../../../components/admin/crud/CrudTable";
import TableControls from "../../../components/admin/crud/TableControls";
import Pagination from "../../../components/admin/crud/Pagination";
import { useToast } from "../../../components/ToastProvider";
import { useDebouncedValue } from "../../../lib/useDebouncedValue";
import {
  createAdminPromotion,
  deleteAdminPromotion,
  getAdminPromotions,
  updateAdminPromotion,
} from "../../../services/api";

const EMPTY = {
  code: "",
  discountType: "PERCENT",
  discountValue: "",
  maxDiscountAmount: "",
  minOrderAmount: "",
  maxUsages: "",
  active: true,
  appliesToAllTours: true,
  expiryDate: "",
};

function toDateInput(v) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export default function AdminPromotionsPage() {
  const showToast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deletingRow, setDeletingRow] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  async function loadAll() {
    setLoading(true); setError("");
    try {
      const p = await getAdminPromotions();
      setRows(Array.isArray(p) ? p : []);
    } catch (e) {
      setError(e.message || "Không tải được khuyến mãi");
      setRows([]);
    } finally { setLoading(false); }
  }
  useEffect(() => { loadAll(); }, []);
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, pageSize]);

  const isEdit = !!editing;
  const change = (f, v) => setFormData((p) => ({ ...p, [f]: v }));

  function startEdit(r) {
    setEditing(r);
    setFormData({
      code: r.code || "",
      discountType: r.discountType || "PERCENT",
      discountValue: r.discountValue != null ? String(r.discountValue) : "",
      maxDiscountAmount: r.maxDiscountAmount != null ? String(r.maxDiscountAmount) : "",
      minOrderAmount: r.minOrderAmount != null ? String(r.minOrderAmount) : "",
      maxUsages: r.maxUsages != null ? String(r.maxUsages) : "",
      active: !!r.active,
      appliesToAllTours: !!r.appliesToAllTours,
      expiryDate: toDateInput(r.expiryDate),
    });
  }
  function cancelEdit() { setEditing(null); setFormData(EMPTY); }

  async function submit(e) {
    e.preventDefault();
    if (!formData.code.trim() && !isEdit) {
      showToast("error", "Mã khuyến mãi là bắt buộc");
      return;
    }
    setSubmitting(true);
    try {
      if (isEdit) {
        await updateAdminPromotion(editing.id, {
          active: !!formData.active,
          appliesToAllTours: !!formData.appliesToAllTours,
          maxUsages: formData.maxUsages === "" ? null : Number(formData.maxUsages),
          minOrderAmount: formData.minOrderAmount === "" ? null : Number(formData.minOrderAmount),
          maxDiscountAmount: formData.maxDiscountAmount === "" ? null : Number(formData.maxDiscountAmount),
          expiryDate: formData.expiryDate || undefined,
        });
        showToast("success", "Cập nhật khuyến mãi thành công");
      } else {
        await createAdminPromotion({
          code: formData.code.trim(),
          discountType: formData.discountType,
          discountValue: Number(formData.discountValue),
          maxDiscountAmount: formData.maxDiscountAmount === "" ? null : Number(formData.maxDiscountAmount),
          minOrderAmount: formData.minOrderAmount === "" ? null : Number(formData.minOrderAmount),
          maxUsages: formData.maxUsages === "" ? null : Number(formData.maxUsages),
          active: !!formData.active,
          appliesToAllTours: !!formData.appliesToAllTours,
          expiryDate: formData.expiryDate,
        });
        showToast("success", "Thêm khuyến mãi thành công");
      }
      cancelEdit();
      await loadAll();
    } catch (e2) {
      showToast("error", e2.message || "Lưu khuyến mãi thất bại");
    } finally { setSubmitting(false); }
  }

  async function confirmDelete() {
    if (!deletingRow) return;
    setDeleting(true);
    try {
      const res = await deleteAdminPromotion(deletingRow.id);
      if (res?.message) showToast("success", res.message);
      else showToast("success", "Xóa khuyến mãi thành công");
      setDeletingRow(null);
      await loadAll();
    } catch (e) {
      showToast("error", e.message || "Xóa khuyến mãi thất bại");
    } finally { setDeleting(false); }
  }

  const actionLoadingId = useMemo(() => deleting && deletingRow ? String(deletingRow.id) : null, [deleting, deletingRow]);
  const filteredRows = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return rows.filter((r) => {
      const matchSearch = !q || [r.code, r.discountType].some((v) => String(v || "").toLowerCase().includes(q));
      const matchStatus = !statusFilter || (statusFilter === "ACTIVE" ? !!r.active : !r.active);
      return matchSearch && matchStatus;
    });
  }, [rows, debouncedSearch, statusFilter]);
  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);
  function discountTypeVi(t) {
    const u = String(t || "").toUpperCase();
    if (u === "PERCENT") return "Phần trăm";
    if (u === "FIXED_AMOUNT") return "Số tiền cố định";
    return t || "—";
  }

  const columns = [
    { key: "id", header: "ID", cellClassName: "font-mono text-xs", render: (r) => `#${r.id}` },
    { key: "code", header: "Mã", cellClassName: "font-semibold", render: (r) => r.code },
    { key: "discountType", header: "Loại", render: (r) => discountTypeVi(r.discountType) },
    { key: "discountValue", header: "Giá trị", render: (r) => Number(r.discountValue || 0).toLocaleString("vi-VN") },
    { key: "expiryDate", header: "Hết hạn", render: (r) => (r.expiryDate ? new Date(r.expiryDate).toLocaleDateString("vi-VN") : "—") },
    { key: "active", header: "Hiệu lực", render: (r) => (r.active ? "Có" : "Không") },
  ];

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900">Quản lý khuyến mãi</h1>
        <p className="mt-1 text-sm text-slate-600">Tạo và chỉnh sửa mã giảm giá qua API quản trị.</p>
      </div>
      <PromotionForm formData={formData} onChange={change} onSubmit={submit} loading={submitting} isEdit={isEdit} onCancel={cancelEdit} />
      <Card title="Danh sách khuyến mãi" subtitle="Quản lý mã giảm giá">
        {error ? <Alert type="error">{error}</Alert> : null}
        {loading ? (
          <Spinner label="Đang tải khuyến mãi..." />
        ) : (
          <>
            <TableControls
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Tìm theo mã hoặc loại giảm giá..."
              status={statusFilter}
              onStatusChange={setStatusFilter}
              statusOptions={[
                { value: "ACTIVE", label: "Đang hiệu lực" },
                { value: "INACTIVE", label: "Không hiệu lực" },
              ]}
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
            />
            <div className="mt-4">
              <CrudTable
                columns={columns}
                data={pagedRows}
                getRowId={(r) => r.id}
                onEdit={startEdit}
                onDelete={setDeletingRow}
                actionLoadingId={actionLoadingId}
                emptyTitle="Không có khuyến mãi"
                emptyMessage="Không tìm thấy dữ liệu phù hợp."
              />
              <Pagination page={safePage} totalPages={totalPages} totalItems={totalItems} onPageChange={setPage} />
            </div>
          </>
        )}
      </Card>
      <ConfirmModal open={!!deletingRow} title="Xóa khuyến mãi" message={`Bạn chắc chắn muốn xóa mã "${deletingRow?.code || ""}"?`} loading={deleting} onConfirm={confirmDelete} onCancel={() => !deleting && setDeletingRow(null)} />
    </div>
  );
}


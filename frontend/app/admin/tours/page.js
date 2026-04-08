"use client";

import { useEffect, useMemo, useState } from "react";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";
import Spinner from "../../../components/ui/Spinner";
import ConfirmModal from "../../../components/admin/ConfirmModal";
import TourForm from "../../../components/admin/tours/TourForm";
import CrudTable from "../../../components/admin/crud/CrudTable";
import TableControls from "../../../components/admin/crud/TableControls";
import Pagination from "../../../components/admin/crud/Pagination";
import { useToast } from "../../../components/ToastProvider";
import { useDebouncedValue } from "../../../lib/useDebouncedValue";
import {
  createAdminTour,
  deleteAdminTour,
  getAdminLocations,
  getAdminTours,
  updateAdminTour,
} from "../../../services/api";

const EMPTY = {
  name: "",
  description: "",
  price: "",
  locationId: "",
  coverImage: "",
  model3dUrl: "",
  durationDays: "",
  active: true,
  scope: "DOMESTIC",
};

export default function AdminToursPage() {
  const showToast = useToast();
  const [rows, setRows] = useState([]);
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(null);

  const [deletingRow, setDeletingRow] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [tours, locs] = await Promise.all([getAdminTours(), getAdminLocations()]);
      setRows(Array.isArray(tours) ? tours : []);
      setLocations(Array.isArray(locs) ? locs : []);
    } catch (e) {
      setError(e.message || "Không tải được dữ liệu");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, statusFilter, pageSize]);

  const isEdit = !!editing;

  function change(field, value) { setFormData((p) => ({ ...p, [field]: value })); }

  function startEdit(row) {
    setEditing(row);
    setFormData({
      name: row.name || "",
      description: row.description || "",
      price: row.price != null ? String(row.price) : "",
      locationId: row.locationId != null ? String(row.locationId) : "",
      coverImage: row.coverImage || "",
      model3dUrl: row.model3dUrl || "",
      durationDays: row.durationDays != null ? String(row.durationDays) : "",
      active: !!row.active,
      scope: row.scope || "DOMESTIC",
    });
  }

  function cancelEdit() { setEditing(null); setFormData(EMPTY); }

  async function submit(e) {
    e.preventDefault();
    if (!formData.name.trim() || !formData.locationId || !formData.price) {
      showToast("error", "Điền đủ tên, địa điểm, giá");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: Number(formData.price),
        locationId: formData.locationId,
        coverImage: formData.coverImage.trim() || null,
        durationDays: formData.durationDays ? Number(formData.durationDays) : null,
        active: !!formData.active,
        scope: formData.scope,
      };
      if (isEdit) {
        await updateAdminTour(editing.id, payload);
        showToast("success", "Cập nhật tour thành công");
      } else {
        await createAdminTour(payload);
        showToast("success", "Thêm tour thành công");
      }
      cancelEdit();
      await loadAll();
    } catch (e2) {
      showToast("error", e2.message || "Lưu tour thất bại");
    } finally {
      setSubmitting(false);
    }
  }

  async function confirmDelete() {
    if (!deletingRow) return;
    setDeleting(true);
    try {
      const res = await deleteAdminTour(deletingRow.id);
      if (res?.message) showToast("success", res.message);
      else showToast("success", "Xóa tour thành công");
      setDeletingRow(null);
      await loadAll();
    } catch (e) {
      showToast("error", e.message || "Xóa tour thất bại");
    } finally { setDeleting(false); }
  }

  const actionLoadingId = useMemo(() => deleting && deletingRow ? String(deletingRow.id) : null, [deleting, deletingRow]);
  const filteredRows = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    return rows.filter((r) => {
      const matchesSearch = !q || [r.name, r.description, r.location?.name].some((v) => String(v || "").toLowerCase().includes(q));
      const matchesStatus = !statusFilter || (statusFilter === "ACTIVE" ? !!r.active : !r.active);
      return matchesSearch && matchesStatus;
    });
  }, [rows, debouncedSearch, statusFilter]);
  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);
  const columns = useMemo(
    () => [
      { key: "id", header: "ID", cellClassName: "font-mono text-xs", render: (r) => `#${r.id}` },
      { key: "name", header: "Tên", cellClassName: "font-semibold", render: (r) => r.name || "—" },
      { key: "location", header: "Địa điểm", render: (r) => r.location?.name || "—" },
      {
        key: "price",
        header: "Giá",
        render: (r) => Number(r.price || 0).toLocaleString("vi-VN"),
      },
      {
        key: "scope",
        header: "Phạm vi",
        render: (r) => (r.scope === "DOMESTIC" ? "Trong nước" : r.scope === "INTERNATIONAL" ? "Quốc tế" : r.scope || "—"),
      },
      { key: "active", header: "Hiển thị", render: (r) => (r.active ? "Có" : "Không") },
    ],
    [],
  );

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900">Quản lý tour</h1>
        <p className="mt-1 text-sm text-slate-600">Tạo và chỉnh sửa tour qua API quản trị.</p>
      </div>
      <TourForm
        formData={formData}
        onChange={change}
        onSubmit={submit}
        loading={submitting}
        isEdit={isEdit}
        onCancel={cancelEdit}
        locations={locations}
        tourId={editing?.id ?? null}
        onCoverUploaded={(url) => {
          setFormData((p) => ({ ...p, coverImage: url }));
          setEditing((e) => (e ? { ...e, coverImage: url } : e));
          loadAll();
        }}
        onModel3dUploaded={(url) => {
          setFormData((p) => ({ ...p, model3dUrl: url }));
          setEditing((e) => (e ? { ...e, model3dUrl: url } : e));
          loadAll();
        }}
      />
      <Card title="Danh sách tour" subtitle="Quản lý tour hiện có">
        {error ? <Alert type="error">{error}</Alert> : null}
        {loading ? (
          <Spinner label="Đang tải tour…" />
        ) : (
          <>
            <TableControls
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Tìm theo tên tour, mô tả, địa điểm..."
              status={statusFilter}
              onStatusChange={setStatusFilter}
              statusOptions={[
                { value: "ACTIVE", label: "Đang bật" },
                { value: "INACTIVE", label: "Đang tắt" },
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
                emptyTitle="Không có tour"
                emptyMessage="Không tìm thấy dữ liệu phù hợp."
              />
              <Pagination page={safePage} totalPages={totalPages} totalItems={totalItems} onPageChange={setPage} />
            </div>
          </>
        )}
      </Card>
      <ConfirmModal
        open={!!deletingRow}
        title="Xóa tour"
        message={`Bạn chắc chắn muốn xóa "${deletingRow?.name || "tour này"}"?`}
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeletingRow(null)}
      />
    </div>
  );
}


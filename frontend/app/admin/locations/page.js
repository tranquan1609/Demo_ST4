"use client";

import { useEffect, useMemo, useState } from "react";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";
import Spinner from "../../../components/ui/Spinner";
import ConfirmModal from "../../../components/admin/ConfirmModal";
import LocationForm from "../../../components/admin/locations/LocationForm";
import CrudTable from "../../../components/admin/crud/CrudTable";
import TableControls from "../../../components/admin/crud/TableControls";
import Pagination from "../../../components/admin/crud/Pagination";
import { useToast } from "../../../components/ToastProvider";
import {
  createAdminLocation,
  deleteAdminLocation,
  getAdminLocations,
  updateAdminLocation,
} from "../../../services/api";
import { useDebouncedValue } from "../../../lib/useDebouncedValue";

const EMPTY_FORM = { name: "", description: "", image: "" };

export default function AdminLocationsPage() {
  const showToast = useToast();

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const [editing, setEditing] = useState(null);
  const isEditMode = !!editing;

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [deletingRow, setDeletingRow] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadLocations() {
    setLoading(true);
    setError("");
    try {
      const data = await getAdminLocations();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || "Không tải được danh sách địa điểm");
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLocations();
  }, []);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, pageSize]);

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setFormErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function startEdit(row) {
    setEditing(row);
    setFormData({
      name: row.name || "",
      description: row.description || "",
      image: row.image || "",
    });
  }

  function cancelEdit() {
    setEditing(null);
    setFormData(EMPTY_FORM);
    setFormErrors({});
  }

  function validateLocationForm(values) {
    const errors = {};
    if (!String(values.name || "").trim()) {
      errors.name = "Tên địa điểm là bắt buộc.";
    }
    const description = String(values.description || "").trim();
    if (description && description.length < 10) {
      errors.description = "Mô tả tối thiểu 10 ký tự.";
    }
    const image = String(values.image || "").trim();
    if (image) {
      try {
        // eslint-disable-next-line no-new
        new URL(image);
      } catch {
        errors.image = "URL ảnh không hợp lệ.";
      }
    }
    return errors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = validateLocationForm(formData);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        image: formData.image.trim() || null,
      };

      if (isEditMode) {
        await updateAdminLocation(editing.id, payload);
        showToast("success", "Cập nhật địa điểm thành công");
      } else {
        await createAdminLocation(payload);
        showToast("success", "Thêm địa điểm thành công");
      }

      setFormData(EMPTY_FORM);
      setEditing(null);
      setFormErrors({});
      await loadLocations();
    } catch (e2) {
      showToast("error", e2.message || "Lưu địa điểm thất bại");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deletingRow) return;
    setDeleting(true);
    try {
      await deleteAdminLocation(deletingRow.id);
      showToast("success", "Xóa địa điểm thành công");
      setDeletingRow(null);
      await loadLocations();
    } catch (e) {
      showToast("error", e.message || "Xóa địa điểm thất bại");
    } finally {
      setDeleting(false);
    }
  }

  const actionLoadingId = useMemo(() => {
    if (deleting && deletingRow) return String(deletingRow.id);
    return null;
  }, [deleting, deletingRow]);

  const filteredRows = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.name, r.description].some((v) => String(v || "").toLowerCase().includes(q)),
    );
  }, [rows, debouncedSearch]);

  const totalItems = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

  const columns = useMemo(
    () => [
      {
        key: "id",
        header: "ID",
        cellClassName: "font-mono text-xs text-slate-600",
        render: (row) => `#${row.id}`,
      },
      {
        key: "name",
        header: "Tên",
        cellClassName: "font-semibold text-slate-900",
        render: (row) => row.name || "—",
      },
      {
        key: "description",
        header: "Mô tả",
        cellClassName: "max-w-[360px] text-slate-600",
        render: (row) => <p className="line-clamp-2">{row.description || "—"}</p>,
      },
      {
        key: "image",
        header: "Ảnh",
        render: (row) => {
          const value = String(row.image || "").trim();
          const valid = /^https?:\/\//i.test(value);
          if (!valid) return <span className="text-xs text-slate-400">Không có ảnh</span>;
          return (
            <img
              src={value}
              alt={row.name || "location"}
              className="h-14 w-24 rounded-lg border border-slate-200 object-cover"
              loading="lazy"
            />
          );
        },
      },
    ],
    [],
  );

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900">Địa điểm</h1>
        <p className="mt-1 text-sm text-slate-600">Thêm, sửa và xóa địa điểm qua API quản trị.</p>
      </div>

      <LocationForm
        mode={isEditMode ? "edit" : "create"}
        formData={formData}
        onChange={handleChange}
        onSubmit={handleSubmit}
        onCancel={cancelEdit}
        loading={submitting}
        errors={formErrors}
      />

      <Card title="Danh sách địa điểm" subtitle="Quản lý dữ liệu địa điểm hiện có">
        {error ? <Alert type="error">{error}</Alert> : null}
        {loading ? (
          <Spinner label="Đang tải địa điểm..." />
        ) : (
          <>
            <TableControls
              search={search}
              onSearchChange={setSearch}
              searchPlaceholder="Tìm theo tên hoặc mô tả..."
              pageSize={pageSize}
              onPageSizeChange={setPageSize}
            />
            <div className="mt-4">
              <CrudTable
                columns={columns}
                data={pagedRows}
                getRowId={(row) => row.id}
                onEdit={startEdit}
                onDelete={setDeletingRow}
                actionLoadingId={actionLoadingId}
                emptyTitle="Không có địa điểm"
                emptyMessage="Không tìm thấy dữ liệu phù hợp."
              />
              <Pagination
                page={safePage}
                totalPages={totalPages}
                totalItems={totalItems}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </Card>

      <ConfirmModal
        open={!!deletingRow}
        title="Xóa địa điểm"
        message={`Bạn có chắc muốn xóa "${deletingRow?.name || "địa điểm này"}"? Hành động này không thể hoàn tác.`}
        confirmLabel="Xóa"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !deleting && setDeletingRow(null)}
      />
    </div>
  );
}


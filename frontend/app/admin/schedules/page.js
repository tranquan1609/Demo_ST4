"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";
import Spinner from "../../../components/ui/Spinner";
import ConfirmModal from "../../../components/admin/ConfirmModal";
import ScheduleForm from "../../../components/admin/schedules/ScheduleForm";
import ScheduleTable from "../../../components/admin/schedules/ScheduleTable";
import { useToast } from "../../../components/ToastProvider";
import {
  createAdminSchedule,
  deleteAdminSchedule,
  getAdminSchedules,
  getAdminTours,
  updateAdminSchedule,
} from "../../../services/api";

const EMPTY = { tourId: "", startDate: "", endDate: "", slots: "", note: "" };

function toDateInput(v) {
  if (!v) return "";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

export default function AdminSchedulesPage() {
  const showToast = useToast();
  const [rows, setRows] = useState([]);
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deletingRow, setDeletingRow] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadAll() {
    setLoading(true);
    setError("");
    try {
      const [s, t] = await Promise.all([getAdminSchedules(), getAdminTours()]);
      setRows(Array.isArray(s) ? s : []);
      setTours(Array.isArray(t) ? t : []);
    } catch (e) {
      setError(e.message || "Không tải được dữ liệu");
      setRows([]);
    } finally { setLoading(false); }
  }
  useEffect(() => { loadAll(); }, []);

  const isEdit = !!editing;
  const change = (field, value) => setFormData((p) => ({ ...p, [field]: value }));

  function startEdit(r) {
    setEditing(r);
    setFormData({
      tourId: r.tourId != null ? String(r.tourId) : "",
      startDate: toDateInput(r.startDate),
      endDate: toDateInput(r.endDate),
      slots: r.slots != null ? String(r.slots) : "",
      note: r.note || "",
    });
  }
  function cancelEdit() { setEditing(null); setFormData(EMPTY); }

  async function submit(e) {
    e.preventDefault();
    if (!formData.tourId || !formData.startDate || !formData.endDate || formData.slots === "") {
      showToast("error", "Vui lòng nhập đầy đủ thông tin");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        tourId: formData.tourId,
        startDate: formData.startDate,
        endDate: formData.endDate,
        slots: Number(formData.slots),
        note: formData.note.trim() || null,
      };
      if (isEdit) {
        await updateAdminSchedule(editing.id, payload);
        showToast("success", "Cập nhật lịch thành công");
      } else {
        await createAdminSchedule(payload);
        showToast("success", "Thêm lịch thành công");
      }
      cancelEdit();
      await loadAll();
    } catch (e2) {
      showToast("error", e2.message || "Lưu lịch thất bại");
    } finally { setSubmitting(false); }
  }

  async function confirmDelete() {
    if (!deletingRow) return;
    setDeleting(true);
    try {
      await deleteAdminSchedule(deletingRow.id);
      showToast("success", "Xóa lịch thành công");
      setDeletingRow(null);
      await loadAll();
    } catch (e) {
      showToast("error", e.message || "Xóa lịch thất bại");
    } finally { setDeleting(false); }
  }

  const actionLoadingId = useMemo(() => deleting && deletingRow ? String(deletingRow.id) : null, [deleting, deletingRow]);

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900">Lịch khởi hành</h1>
        <p className="mt-1 text-sm text-slate-600">
          Các <strong>đợt khởi hành</strong> để khách chọn khi đặt tour — khác với{" "}
          <Link href="/admin/tour-itineraries" className="font-semibold text-brand-600 hover:underline">
            lịch trình theo ngày
          </Link>
          .
        </p>
      </div>
      <ScheduleForm formData={formData} onChange={change} onSubmit={submit} loading={submitting} isEdit={isEdit} onCancel={cancelEdit} tours={tours} />
      <Card title="Danh sách lịch" subtitle="Theo dõi ngày khởi hành, số chỗ và ghi chú">
        {error ? <Alert type="error">{error}</Alert> : null}
        {loading ? <Spinner label="Đang tải lịch…" /> : <ScheduleTable rows={rows} loading={false} onEdit={startEdit} onDelete={setDeletingRow} actionLoadingId={actionLoadingId} />}
      </Card>
      <ConfirmModal open={!!deletingRow} title="Xóa lịch" message={`Bạn có chắc muốn xóa lịch #${deletingRow?.id || ""}?`} loading={deleting} onConfirm={confirmDelete} onCancel={() => !deleting && setDeletingRow(null)} />
    </div>
  );
}

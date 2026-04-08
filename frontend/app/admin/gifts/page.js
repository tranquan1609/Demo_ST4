"use client";

import { useEffect, useMemo, useState } from "react";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";
import Spinner from "../../../components/ui/Spinner";
import ConfirmModal from "../../../components/admin/ConfirmModal";
import GiftForm from "../../../components/admin/gifts/GiftForm";
import GiftTable from "../../../components/admin/gifts/GiftTable";
import { useToast } from "../../../components/ToastProvider";
import {
  createAdminGift,
  deleteAdminGift,
  getAdminGifts,
  updateAdminGift,
} from "../../../services/api";

const EMPTY = { name: "", description: "", pointsCost: "", stock: "", imageUrl: "", active: true };

export default function AdminGiftsPage() {
  const showToast = useToast();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deletingRow, setDeletingRow] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function loadAll() {
    setLoading(true); setError("");
    try {
      const g = await getAdminGifts();
      setRows(Array.isArray(g) ? g : []);
    } catch (e) {
      setError(e.message || "Không tải được danh sách quà");
      setRows([]);
    } finally { setLoading(false); }
  }
  useEffect(() => { loadAll(); }, []);

  const isEdit = !!editing;
  const change = (f, v) => setFormData((p) => ({ ...p, [f]: v }));

  function startEdit(r) {
    setEditing(r);
    setFormData({
      name: r.name || "",
      description: r.description || "",
      pointsCost: r.pointsCost != null ? String(r.pointsCost) : "",
      stock: r.stock != null ? String(r.stock) : "",
      imageUrl: r.imageUrl || "",
      active: !!r.active,
    });
  }
  function cancelEdit() { setEditing(null); setFormData(EMPTY); }

  async function submit(e) {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast("error", "Tên quà là bắt buộc");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        pointsCost: Number(formData.pointsCost || 0),
        stock: Number(formData.stock || 0),
        imageUrl: formData.imageUrl.trim() || null,
        active: !!formData.active,
      };
      if (isEdit) {
        await updateAdminGift(editing.id, payload);
        showToast("success", "Cập nhật quà thành công");
      } else {
        await createAdminGift(payload);
        showToast("success", "Thêm quà thành công");
      }
      cancelEdit();
      await loadAll();
    } catch (e2) {
      showToast("error", e2.message || "Lưu quà thất bại");
    } finally { setSubmitting(false); }
  }

  async function confirmDelete() {
    if (!deletingRow) return;
    setDeleting(true);
    try {
      await deleteAdminGift(deletingRow.id);
      showToast("success", "Đã ngừng hiển thị quà thành công");
      setDeletingRow(null);
      await loadAll();
    } catch (e) {
      showToast("error", e.message || "Thao tác thất bại");
    } finally { setDeleting(false); }
  }

  const actionLoadingId = useMemo(() => deleting && deletingRow ? String(deletingRow.id) : null, [deleting, deletingRow]);

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900">Quà đổi điểm</h1>
        <p className="mt-1 text-sm text-slate-600">Quản lý quà tích điểm qua API quản trị.</p>
      </div>
      <GiftForm formData={formData} onChange={change} onSubmit={submit} loading={submitting} isEdit={isEdit} onCancel={cancelEdit} />
      <Card title="Danh sách quà" subtitle="Nút Ngừng bán gọi API deactivate theo cấu hình backend hiện tại.">
        {error ? <Alert type="error">{error}</Alert> : null}
        {loading ? <Spinner label="Đang tải quà…" /> : <GiftTable rows={rows} loading={false} onEdit={startEdit} onDelete={setDeletingRow} actionLoadingId={actionLoadingId} />}
      </Card>
      <ConfirmModal
        open={!!deletingRow}
        title="Ngừng hiển thị quà"
        message={`Bạn có chắc muốn ngừng hiển thị "${deletingRow?.name || "quà này"}"?`}
        confirmLabel="Ngừng hiển thị"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeletingRow(null)}
      />
    </div>
  );
}

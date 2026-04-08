"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import Card from "../../../../../components/ui/Card";
import Button from "../../../../../components/ui/Button";
import Alert from "../../../../../components/ui/Alert";
import Spinner from "../../../../../components/ui/Spinner";
import { Label } from "../../../../../components/ui/Input";
import ConfirmModal from "../../../../../components/admin/ConfirmModal";
import { useToast } from "../../../../../components/ToastProvider";
import {
  addAdminTourItineraryDay,
  deleteAdminTourItineraryDay,
  getAdminTourItinerary,
  getAdminTours,
  updateAdminTourItineraryDay,
} from "../../../../../services/api";

const ADD_EMPTY = { dayNumber: "", title: "", content: "" };

function ItineraryDayEditor({ tourId, day, onSaved, onDeleteRequest }) {
  const showToast = useToast();
  const [dayNumber, setDayNumber] = useState(String(day.dayNumber ?? ""));
  const [title, setTitle] = useState(day.title || "");
  const [content, setContent] = useState(day.content || "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDayNumber(String(day.dayNumber ?? ""));
    setTitle(day.title || "");
    setContent(day.content || "");
  }, [day]);

  async function handleUpdate(e) {
    e.preventDefault();
    const n = Number(dayNumber);
    if (!Number.isFinite(n) || n < 1) {
      showToast("error", "Ngày thứ phải là số ≥ 1");
      return;
    }
    if (!String(title).trim()) {
      showToast("error", "Nhập tiêu đề");
      return;
    }
    setSaving(true);
    try {
      await updateAdminTourItineraryDay(tourId, day.id, {
        dayNumber: n,
        title: String(title).trim(),
        content: String(content).trim() || null,
      });
      showToast("success", "Đã cập nhật ngày " + n);
      await onSaved();
    } catch (err) {
      showToast("error", err.message || "Cập nhật thất bại");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleUpdate} className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
      <div className="grid gap-3 sm:grid-cols-12">
        <div className="sm:col-span-2">
          <Label htmlFor={`day-${day.id}-num`}>Ngày thứ</Label>
          <input
            id={`day-${day.id}-num`}
            type="number"
            min={1}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            value={dayNumber}
            onChange={(e) => setDayNumber(e.target.value)}
          />
        </div>
        <div className="sm:col-span-10">
          <Label htmlFor={`day-${day.id}-title`}>Tiêu đề</Label>
          <input
            id={`day-${day.id}-title`}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            placeholder="VD: Khám phá phố cổ"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
      </div>
      <div>
        <Label htmlFor={`day-${day.id}-content`}>Nội dung</Label>
        <textarea
          id={`day-${day.id}-content`}
          rows={5}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          placeholder="Các hoạt động trong ngày…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="submit" loading={saving}>
          Cập nhật
        </Button>
        <Button type="button" variant="danger" onClick={() => onDeleteRequest(day)}>
          Xóa ngày
        </Button>
      </div>
    </form>
  );
}

export default function AdminTourItineraryPage({ params }) {
  const tourId = params.id;
  const showToast = useToast();
  const [tourName, setTourName] = useState("");
  const [days, setDays] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addForm, setAddForm] = useState(ADD_EMPTY);
  const [adding, setAdding] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const reload = useCallback(async () => {
    setError("");
    try {
      const [itineraryRows, tours] = await Promise.all([getAdminTourItinerary(tourId), getAdminTours()]);
      const list = Array.isArray(itineraryRows) ? itineraryRows : [];
      setDays(list);
      const t = (Array.isArray(tours) ? tours : []).find((x) => String(x.id) === String(tourId));
      setTourName(t?.name || "");
    } catch (e) {
      setError(e.message || "Không tải được lịch trình");
      setDays([]);
    }
  }, [tourId]);

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      await reload();
      if (!c) setLoading(false);
    })();
    return () => {
      c = true;
    };
  }, [reload]);

  function changeAdd(field, value) {
    setAddForm((p) => ({ ...p, [field]: value }));
  }

  async function handleAdd(e) {
    e.preventDefault();
    const n = Number(addForm.dayNumber);
    if (!Number.isFinite(n) || n < 1) {
      showToast("error", "Ngày thứ phải là số ≥ 1");
      return;
    }
    if (!String(addForm.title).trim()) {
      showToast("error", "Nhập tiêu đề");
      return;
    }
    setAdding(true);
    try {
      await addAdminTourItineraryDay(tourId, {
        dayNumber: n,
        title: String(addForm.title).trim(),
        content: String(addForm.content).trim() || null,
      });
      showToast("success", "Đã thêm ngày " + n);
      setAddForm(ADD_EMPTY);
      await reload();
    } catch (err) {
      showToast("error", err.message || "Thêm thất bại");
    } finally {
      setAdding(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteAdminTourItineraryDay(tourId, deleteTarget.id);
      showToast("success", "Đã xóa ngày " + deleteTarget.dayNumber);
      setDeleteTarget(null);
      await reload();
    } catch (err) {
      showToast("error", err.message || "Xóa thất bại");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) return <Spinner label="Đang tải lịch trình…" />;

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <Link href="/admin/tour-itineraries" className="text-sm font-medium text-brand-600 hover:underline">
          ← Quay lại danh sách lịch trình tour
        </Link>
        <h1 className="mt-3 text-2xl font-black text-slate-900">
          Lịch trình tour{tourName ? `: ${tourName}` : ` · #${tourId}`}
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Mỗi tour có lịch trình riêng (theo ngày). Khác với{" "}
          <Link href="/admin/schedules" className="font-semibold text-brand-600 hover:underline">
            lịch khởi hành
          </Link>{" "}
          (đợt bán vé).
        </p>
      </div>

      {error ? <Alert type="error">{error}</Alert> : null}

      <Card title="Thêm ngày lịch trình" subtitle="Ngày thứ, tiêu đề và nội dung chi tiết cho tour này">
        <form onSubmit={handleAdd} className="grid gap-4">
          <div className="grid gap-4 sm:grid-cols-12">
            <div className="sm:col-span-2">
              <Label htmlFor="add-day">Ngày thứ</Label>
              <input
                id="add-day"
                type="number"
                min={1}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                placeholder="1"
                value={addForm.dayNumber}
                onChange={(e) => changeAdd("dayNumber", e.target.value)}
              />
            </div>
            <div className="sm:col-span-10">
              <Label htmlFor="add-title">Tiêu đề</Label>
              <input
                id="add-title"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
                placeholder="VD: Khám phá phố cổ"
                value={addForm.title}
                onChange={(e) => changeAdd("title", e.target.value)}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="add-content">Nội dung</Label>
            <textarea
              id="add-content"
              rows={4}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
              placeholder="Các hoạt động trong ngày…"
              value={addForm.content}
              onChange={(e) => changeAdd("content", e.target.value)}
            />
          </div>
          <div>
            <Button type="submit" loading={adding}>
              Thêm lịch trình
            </Button>
          </div>
        </form>
      </Card>

      <Card title="Danh sách lịch trình" subtitle={`Tour #${tourId} — ${days.length} ngày`}>
        {days.length === 0 ? (
          <p className="py-6 text-center text-slate-500">Chưa có ngày nào. Thêm ngày đầu tiên ở trên.</p>
        ) : (
          <ul className="space-y-5">
            {days.map((d) => (
              <li key={String(d.id)}>
                <ItineraryDayEditor tourId={tourId} day={d} onSaved={reload} onDeleteRequest={setDeleteTarget} />
              </li>
            ))}
          </ul>
        )}
      </Card>

      <ConfirmModal
        open={!!deleteTarget}
        title="Xóa ngày lịch trình"
        message={
          deleteTarget
            ? `Xóa ngày thứ ${deleteTarget.dayNumber}: "${deleteTarget.title || ""}"?`
            : ""
        }
        confirmLabel="Xóa"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => !deleting && setDeleteTarget(null)}
      />
    </div>
  );
}

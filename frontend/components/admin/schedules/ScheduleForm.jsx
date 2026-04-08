"use client";

import Card from "../../ui/Card";
import Button from "../../ui/Button";
import Input, { Label } from "../../ui/Input";

export default function ScheduleForm({ formData, onChange, onSubmit, loading, isEdit, onCancel, tours }) {
  return (
    <Card
      title={isEdit ? "Cập nhật lịch khởi hành" : "Thêm lịch khởi hành"}
      subtitle="Tạo và chỉnh sửa lịch qua API /api/admin/schedules"
      className="mb-6"
    >
      <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
        <div>
          <Label htmlFor="tourId">Tour</Label>
          <select id="tourId" value={formData.tourId} onChange={(e) => onChange("tourId", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" required>
            <option value="">Chọn tour</option>
            {tours.map((t) => <option key={String(t.id)} value={String(t.id)}>{t.name}</option>)}
          </select>
        </div>
        <Input id="slots" label="Số chỗ" type="number" min="0" value={formData.slots} onChange={(e) => onChange("slots", e.target.value)} required />
        <Input id="startDate" label="Ngày bắt đầu" type="date" value={formData.startDate} onChange={(e) => onChange("startDate", e.target.value)} required />
        <Input id="endDate" label="Ngày kết thúc" type="date" value={formData.endDate} onChange={(e) => onChange("endDate", e.target.value)} required />
        <div className="md:col-span-2">
          <Label htmlFor="note">Ghi chú</Label>
          <textarea id="note" rows={2} value={formData.note} onChange={(e) => onChange("note", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
        </div>
        <div className="md:col-span-2 flex gap-2">
          <Button type="submit" loading={loading}>{isEdit ? "Lưu thay đổi" : "Thêm lịch"}</Button>
          {isEdit ? <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>Hủy</Button> : null}
        </div>
      </form>
    </Card>
  );
}

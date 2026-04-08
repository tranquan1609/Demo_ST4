"use client";

import Card from "../../ui/Card";
import Button from "../../ui/Button";
import Input, { Label } from "../../ui/Input";

export default function GiftForm({ formData, onChange, onSubmit, loading, isEdit, onCancel }) {
  return (
    <Card
      title={isEdit ? "Cập nhật quà" : "Thêm quà mới"}
      subtitle="Quản lý quà đổi điểm qua API /api/admin/gifts"
      className="mb-6"
    >
      <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
        <Input id="name" label="Tên quà" value={formData.name} onChange={(e) => onChange("name", e.target.value)} required />
        <Input id="pointsCost" label="Điểm đổi" type="number" min="0" value={formData.pointsCost} onChange={(e) => onChange("pointsCost", e.target.value)} required />
        <Input id="stock" label="Tồn kho" type="number" min="0" value={formData.stock} onChange={(e) => onChange("stock", e.target.value)} required />
        <Input id="imageUrl" label="URL hình ảnh" value={formData.imageUrl} onChange={(e) => onChange("imageUrl", e.target.value)} />
        <div className="md:col-span-2">
          <Label htmlFor="description">Mô tả</Label>
          <textarea id="description" rows={3} value={formData.description} onChange={(e) => onChange("description", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
        </div>
        <div className="md:col-span-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!formData.active} onChange={(e) => onChange("active", e.target.checked)} />
            Đang hiển thị
          </label>
        </div>
        <div className="md:col-span-2 flex gap-2">
          <Button type="submit" loading={loading}>{isEdit ? "Lưu thay đổi" : "Thêm quà"}</Button>
          {isEdit ? <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>Hủy</Button> : null}
        </div>
      </form>
    </Card>
  );
}

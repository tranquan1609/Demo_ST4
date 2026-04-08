"use client";

import Card from "../../ui/Card";
import Button from "../../ui/Button";
import Input, { Label } from "../../ui/Input";

export default function PromotionForm({ formData, onChange, onSubmit, loading, isEdit, onCancel }) {
  return (
    <Card
      title={isEdit ? "Cập nhật khuyến mãi" : "Thêm khuyến mãi"}
      subtitle="Tạo và chỉnh sửa mã giảm giá qua API /api/admin/promotions"
      className="mb-6"
    >
      <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
        <Input id="code" label="Mã" value={formData.code} onChange={(e) => onChange("code", e.target.value)} required disabled={isEdit} />
        <div>
          <Label htmlFor="discountType">Loại giảm giá</Label>
          <select id="discountType" value={formData.discountType} onChange={(e) => onChange("discountType", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" disabled={isEdit}>
            <option value="PERCENT">Phần trăm (%)</option>
            <option value="FIXED_AMOUNT">Số tiền cố định</option>
          </select>
        </div>
        <Input id="discountValue" label="Giá trị giảm" type="number" min="0" value={formData.discountValue} onChange={(e) => onChange("discountValue", e.target.value)} required disabled={isEdit} />
        <Input id="maxUsages" label="Giới hạn lượt dùng" type="number" min="0" value={formData.maxUsages} onChange={(e) => onChange("maxUsages", e.target.value)} />
        <Input id="minOrderAmount" label="Đơn tối thiểu (VND)" type="number" min="0" value={formData.minOrderAmount} onChange={(e) => onChange("minOrderAmount", e.target.value)} />
        <Input id="maxDiscountAmount" label="Giảm tối đa (VND)" type="number" min="0" value={formData.maxDiscountAmount} onChange={(e) => onChange("maxDiscountAmount", e.target.value)} />
        <Input id="expiryDate" label="Ngày hết hạn" type="date" value={formData.expiryDate} onChange={(e) => onChange("expiryDate", e.target.value)} required={!isEdit} />
        <div className="grid grid-cols-2 gap-2">
          <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={!!formData.active} onChange={(e) => onChange("active", e.target.checked)} /> Đang hiệu lực</label>
          <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" checked={!!formData.appliesToAllTours} onChange={(e) => onChange("appliesToAllTours", e.target.checked)} /> Áp dụng mọi tour</label>
        </div>
        <div className="md:col-span-2 flex gap-2">
          <Button type="submit" loading={loading}>{isEdit ? "Lưu thay đổi" : "Thêm khuyến mãi"}</Button>
          {isEdit ? <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>Hủy</Button> : null}
        </div>
      </form>
    </Card>
  );
}

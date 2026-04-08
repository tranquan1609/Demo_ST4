"use client";

import Card from "../../ui/Card";
import Button from "../../ui/Button";
import Input, { Label } from "../../ui/Input";

export default function LocationForm({
  mode = "create",
  formData,
  onChange,
  onSubmit,
  onCancel,
  loading,
  errors = {},
}) {
  const isEdit = mode === "edit";

  return (
    <Card
      title={isEdit ? "Cập nhật địa điểm" : "Thêm địa điểm mới"}
      subtitle={
        isEdit
          ? "Chỉnh sửa thông tin địa điểm hiện có."
          : "Tạo địa điểm bằng API POST /api/admin/locations."
      }
      className="mb-6"
    >
      <form onSubmit={onSubmit} className="space-y-3">
        <Input
          id="name"
          label="Tên địa điểm"
          placeholder="Ví dụ: Đà Lạt"
          value={formData.name}
          onChange={(e) => onChange("name", e.target.value)}
          error={errors.name}
          required
        />

        <div>
          <Label htmlFor="description">Mô tả</Label>
          <textarea
            id="description"
            rows={4}
            placeholder="Mô tả ngắn về địa điểm..."
            value={formData.description}
            onChange={(e) => onChange("description", e.target.value)}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
              errors.description ? "border-red-400" : "border-slate-300"
            }`}
          />
          {errors.description ? <p className="mt-1 text-sm text-red-600">{errors.description}</p> : null}
        </div>

        <Input
          id="image"
          label="URL ảnh"
          placeholder="https://..."
          value={formData.image}
          onChange={(e) => onChange("image", e.target.value)}
          error={errors.image}
        />

        <div className="flex flex-wrap gap-2 pt-2">
          <Button type="submit" loading={loading}>
            {isEdit ? "Lưu thay đổi" : "Thêm địa điểm"}
          </Button>
          {isEdit ? (
            <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>
              Hủy
            </Button>
          ) : null}
        </div>
      </form>
    </Card>
  );
}


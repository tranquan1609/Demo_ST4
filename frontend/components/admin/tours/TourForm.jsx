"use client";

import { useRef, useState } from "react";
import Card from "../../ui/Card";
import Button from "../../ui/Button";
import Input, { Label } from "../../ui/Input";
import { useToast } from "../../ToastProvider";
import { resolveModelUrl } from "../../../lib/resolveModelUrl";
import { uploadAdminTourCover, uploadAdminTourCoverDraft, uploadAdminTourModel3d } from "../../../services/api";

export default function TourForm({
  formData,
  onChange,
  onSubmit,
  loading,
  isEdit,
  onCancel,
  locations,
  tourId = null,
  onModel3dUploaded,
  onCoverUploaded,
}) {
  const showToast = useToast();
  const fileRef = useRef(null);
  const coverRef = useRef(null);
  const [uploading3d, setUploading3d] = useState(false);
  const [uploadingCover, setUploadingCover] = useState(false);

  async function handleGlbUpload() {
    const input = fileRef.current;
    const file = input?.files?.[0];
    if (!tourId) {
      showToast("error", "Lưu tour trước, sau đó sửa tour để tải GLB");
      return;
    }
    if (!file) {
      showToast("error", "Chọn file .glb");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".glb")) {
      showToast("error", "Chỉ chấp nhận file .glb");
      return;
    }
    setUploading3d(true);
    try {
      const data = await uploadAdminTourModel3d(tourId, file);
      if (data?.model3dUrl) onModel3dUploaded?.(data.model3dUrl);
      showToast("success", "Đã tải lên model 3D");
      if (input) input.value = "";
    } catch (e) {
      showToast("error", e.message || "Tải lên thất bại");
    } finally {
      setUploading3d(false);
    }
  }

  async function handleCoverUpload() {
    const input = coverRef.current;
    const file = input?.files?.[0];
    if (!file) {
      showToast("error", "Chọn ảnh");
      return;
    }
    if (!/\.(jpe?g|png|webp|gif)$/i.test(file.name)) {
      showToast("error", "Chỉ chấp nhận JPG, PNG, WebP hoặc GIF");
      return;
    }
    setUploadingCover(true);
    try {
      const data = tourId ? await uploadAdminTourCover(tourId, file) : await uploadAdminTourCoverDraft(file);
      const url = data.coverImageUrl;
      if (url) onCoverUploaded?.(url);
      showToast("success", tourId ? "Đã cập nhật ảnh bìa" : "Đã tải ảnh — nhấn Thêm tour / Lưu để lưu tour");
      if (input) input.value = "";
    } catch (e) {
      showToast("error", e.message || "Tải ảnh thất bại");
    } finally {
      setUploadingCover(false);
    }
  }

  const coverPreviewSrc = formData.coverImage ? resolveModelUrl(formData.coverImage) : null;

  return (
    <Card
      title={isEdit ? "Cập nhật tour" : "Thêm tour mới"}
      subtitle="Tạo và chỉnh sửa tour qua API /api/admin/tours"
      className="mb-6"
    >
      <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
        <Input id="name" label="Tên tour" value={formData.name} onChange={(e) => onChange("name", e.target.value)} required />
        <div>
          <Label htmlFor="locationId">Địa điểm</Label>
          <select id="locationId" value={formData.locationId} onChange={(e) => onChange("locationId", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" required>
            <option value="">Chọn địa điểm</option>
            {locations.map((l) => <option key={String(l.id)} value={String(l.id)}>{l.name}</option>)}
          </select>
        </div>
        <Input id="price" label="Giá (VND)" type="number" min="0" value={formData.price} onChange={(e) => onChange("price", e.target.value)} required />
        <Input id="durationDays" label="Số ngày" type="number" min="1" value={formData.durationDays} onChange={(e) => onChange("durationDays", e.target.value)} />
        <div>
          <Label htmlFor="scope">Phạm vi</Label>
          <select id="scope" value={formData.scope} onChange={(e) => onChange("scope", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm">
            <option value="DOMESTIC">Trong nước</option>
            <option value="INTERNATIONAL">Quốc tế</option>
          </select>
        </div>
        <div className="flex items-end">
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" checked={!!formData.active} onChange={(e) => onChange("active", e.target.checked)} />
            Kích hoạt
          </label>
        </div>
        <div className="md:col-span-2 rounded-lg border border-slate-200 bg-slate-50/80 p-4">
          <Label>Ảnh bìa (JPG, PNG, WebP, GIF — tối đa 5MB)</Label>
          <p className="mt-1 text-xs text-slate-500">
            {tourId
              ? "Ảnh được lưu ngay trên tour."
              : "Tải ảnh trước, sau đó nhấn Thêm tour để gắn ảnh vào tour mới."}
          </p>
          {coverPreviewSrc ? (
            <img src={coverPreviewSrc} alt="" className="mt-3 max-h-44 w-auto rounded-lg border border-slate-200 object-contain" />
          ) : (
            <p className="mt-2 text-xs text-slate-500">Chưa chọn ảnh.</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              ref={coverRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
              disabled={uploadingCover}
              className="max-w-full text-sm file:mr-2 file:rounded file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            <Button type="button" variant="secondary" loading={uploadingCover} onClick={handleCoverUpload}>
              Tải lên ảnh bìa
            </Button>
          </div>
        </div>
        <div className="md:col-span-2 rounded-lg border border-slate-200 bg-slate-50/80 p-4">
          <Label>Model 3D (.glb, tối đa 50MB)</Label>
          <p className="mt-1 text-xs text-slate-500">POST /api/admin/tours/:id/model3d — chỉ khi đang sửa tour đã có ID.</p>
          {formData.model3dUrl ? (
            <p className="mt-2 break-all text-xs text-slate-700">{formData.model3dUrl}</p>
          ) : (
            <p className="mt-2 text-xs text-slate-500">Chưa có file GLB.</p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".glb,model/gltf-binary"
              disabled={!tourId || uploading3d}
              className="max-w-full text-sm file:mr-2 file:rounded file:border-0 file:bg-brand-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white"
            />
            <Button type="button" variant="secondary" loading={uploading3d} disabled={!tourId} onClick={handleGlbUpload}>
              Tải lên GLB
            </Button>
          </div>
        </div>
        <div className="md:col-span-2">
          <Label htmlFor="description">Mô tả</Label>
          <textarea id="description" rows={3} value={formData.description} onChange={(e) => onChange("description", e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm" />
        </div>
        <div className="md:col-span-2 flex gap-2">
          <Button type="submit" loading={loading}>{isEdit ? "Lưu thay đổi" : "Thêm tour"}</Button>
          {isEdit ? <Button type="button" variant="secondary" onClick={onCancel} disabled={loading}>Hủy</Button> : null}
        </div>
      </form>
    </Card>
  );
}

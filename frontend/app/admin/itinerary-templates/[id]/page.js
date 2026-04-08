import Link from "next/link";
import Card from "../../../../components/ui/Card";

export default function AdminItineraryTemplateDetailPage({ params }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Itinerary template #{params.id}</h1>
        <Link href="/admin/itinerary-templates" className="text-sm text-brand-600 hover:underline">
          ← Danh sách
        </Link>
      </div>
      <Card title="Quản lý ngày" subtitle="POST /api/admin/itinerary-templates/:id/import (theo backend)">
        <p className="text-sm text-slate-600">
          Trang này giữ chỗ cho import/chỉnh sửa chi tiết. Dùng API hoặc bổ sung form upload khi cần parity Excel đầy đủ.
        </p>
      </Card>
    </div>
  );
}

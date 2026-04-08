"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";
import Spinner from "../../../components/ui/Spinner";
import Button from "../../../components/ui/Button";
import { Label } from "../../../components/ui/Input";
import { getAdminTours } from "../../../services/api";

export default function AdminTourItinerariesHubPage() {
  const router = useRouter();
  const [tours, setTours] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedTourId, setSelectedTourId] = useState("");

  async function loadTours() {
    setLoading(true);
    setError("");
    try {
      const t = await getAdminTours();
      const list = Array.isArray(t) ? t : [];
      setTours(list);
    } catch (e) {
      setError(e.message || "Không tải được danh sách tour");
      setTours([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTours();
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return tours;
    return tours.filter((t) => {
      const name = String(t.name || "").toLowerCase();
      const loc = String(t.location?.name || "").toLowerCase();
      const id = String(t.id || "");
      return name.includes(q) || loc.includes(q) || id.includes(q);
    });
  }, [tours, search]);

  function openSelectedItinerary() {
    if (!selectedTourId) return;
    router.push(`/admin/tours/${selectedTourId}/itinerary`);
  }

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900">Lịch trình tour</h1>
        <p className="mt-1 text-sm text-slate-600">
          Chương trình chi tiết <strong>theo từng ngày</strong> (tiêu đề, nội dung từng ngày). Đây là chức năng{" "}
          <strong>khác</strong> với{" "}
          <Link href="/admin/schedules" className="font-semibold text-brand-600 hover:underline">
            lịch khởi hành
          </Link>{" "}
          (các đợt khởi hành: ngày bắt đầu–kết thúc, số chỗ đặt).
        </p>
        <p className="mt-2 text-sm text-slate-600">
          Tour <strong>mới tạo</strong> vẫn vào đây được: chọn tour bên dưới rồi mở trang lịch trình — có thể{" "}
          <strong>thêm ngày đầu tiên</strong> ngay cả khi chưa có ngày nào.
        </p>
      </div>

      <Card
        title="Chọn tour"
        subtitle="Dropdown + nút mở trang thêm/sửa lịch trình theo ngày (API /api/admin/tours/:id/itinerary)"
      >
        {error ? <Alert type="error">{error}</Alert> : null}
        {loading ? (
          <Spinner label="Đang tải tour…" />
        ) : tours.length === 0 ? (
          <div className="space-y-3 py-4 text-center">
            <p className="text-slate-600">Chưa có tour trong hệ thống.</p>
            <Link href="/admin/tours" className="text-sm font-semibold text-brand-600 hover:underline">
              → Tạo tour tại Quản lý tour
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
              <div className="min-w-[min(100%,280px)] flex-1">
                <Label htmlFor="pick-tour">Tour</Label>
                <select
                  id="pick-tour"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                  value={selectedTourId}
                  onChange={(e) => setSelectedTourId(e.target.value)}
                >
                  <option value="">— Chọn tour để thêm / sửa lịch trình —</option>
                  {tours.map((t) => (
                    <option key={String(t.id)} value={String(t.id)}>
                      #{t.id} · {t.name || "—"}
                      {t.location?.name ? ` · ${t.location.name}` : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button type="button" disabled={!selectedTourId} onClick={openSelectedItinerary}>
                  Mở lịch trình tour
                </Button>
                <Button type="button" variant="secondary" onClick={() => loadTours()}>
                  Làm mới danh sách
                </Button>
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Vừa tạo tour ở tab khác? Bấm <strong>Làm mới danh sách</strong> để thấy tour mới.
            </p>
          </div>
        )}
      </Card>

      {!loading && tours.length > 0 ? (
        <Card title="Danh sách nhanh" subtitle="Tìm theo tên, địa điểm hoặc ID — mỗi dòng: Thêm / sửa lịch trình" className="mt-6">
          <div className="mb-4">
            <Label htmlFor="search-tour">Tìm tour</Label>
            <input
              id="search-tour"
              className="mt-1 w-full max-w-md rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Tên tour, địa điểm, hoặc mã #..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {filtered.length === 0 ? (
            <p className="py-4 text-center text-slate-500">Không có tour khớp bộ lọc.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <li key={String(t.id)} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900">
                      <span className="font-mono text-xs text-slate-500">#{t.id}</span> {t.name || "—"}
                    </p>
                    <p className="text-sm text-slate-500">{t.location?.name || "—"}</p>
                  </div>
                  <Link
                    href={`/admin/tours/${t.id}/itinerary`}
                    className="shrink-0 rounded-lg bg-brand-600 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Thêm / sửa lịch trình
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
      ) : null}
    </div>
  );
}

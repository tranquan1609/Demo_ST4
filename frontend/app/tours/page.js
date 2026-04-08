"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { getTours } from "../../services/api";
import { formatMoney } from "../../lib/format";
import { resolveModelUrl } from "../../lib/resolveModelUrl";
import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import Alert from "../../components/ui/Alert";
import { Label } from "../../components/ui/Input";

const CATEGORY_OPTIONS = [
  { value: "", label: "— Tất cả danh mục —" },
  { value: "BEACH", label: "Biển" },
  { value: "MOUNTAIN", label: "Núi" },
  { value: "CITY", label: "Thành phố" },
  { value: "ADVENTURE", label: "Phiêu lưu" },
  { value: "CAMPING", label: "Cắm trại" },
  { value: "CHECKIN", label: "Check-in" },
  { value: "COUPLE", label: "Cặp đôi" },
  { value: "CULINARY", label: "Ẩm thực" },
  { value: "CULTURE", label: "Văn hóa" },
  { value: "ECO", label: "Sinh thái" },
  { value: "ENTERTAINMENT", label: "Giải trí" },
  { value: "FAMILY", label: "Gia đình" },
  { value: "LUXURY_RESORT", label: "Resort cao cấp" },
];

const CATEGORY_BADGE = {
  BEACH: "Biển",
  MOUNTAIN: "Núi",
  CITY: "Thành phố",
  ADVENTURE: "Phiêu lưu",
  CAMPING: "Cắm trại",
  CHECKIN: "Check-in",
  COUPLE: "Cặp đôi",
  CULINARY: "Ẩm thực",
  CULTURE: "Văn hóa",
  ECO: "Sinh thái",
  ENTERTAINMENT: "Giải trí",
  FAMILY: "Gia đình",
  LUXURY_RESORT: "Resort",
};

function TourCard({ tour }) {
  const imgSrc = tour.coverImage ? resolveModelUrl(tour.coverImage) : null;
  const cats = tour.categories || [];
  const showHot =
    (tour.reviewCount >= 5 && tour.avgRating != null && Number(tour.avgRating) >= 4.2) ||
    Number(tour.reviewCount) >= 12;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] w-full bg-slate-200">
        {imgSrc ? (
          <Image
            src={imgSrc}
            alt=""
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400">
            <svg className="h-12 w-12 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
            <span className="text-xs font-medium">Chưa có ảnh bìa</span>
          </div>
        )}
        <div className="absolute bottom-0 left-0 right-0 flex flex-wrap gap-1.5 bg-gradient-to-t from-black/55 to-transparent px-3 pb-3 pt-8">
          {tour.location?.name ? (
            <span className="rounded-md bg-white/95 px-2 py-0.5 text-xs font-semibold text-slate-800 shadow-sm">
              {tour.location.name}
            </span>
          ) : null}
          {cats.slice(0, 2).map((c) => (
            <span
              key={c.category}
              className="rounded-md bg-amber-400/95 px-2 py-0.5 text-xs font-semibold text-amber-950 shadow-sm"
            >
              {CATEGORY_BADGE[c.category] || c.category}
            </span>
          ))}
          {showHot ? (
            <span className="rounded-md bg-rose-500 px-2 py-0.5 text-xs font-bold text-white shadow-sm">Hot</span>
          ) : null}
        </div>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug text-slate-900">{tour.name}</h2>
        {tour.description ? (
          <p className="mt-2 line-clamp-2 text-sm text-slate-600">{tour.description}</p>
        ) : null}
        <p className="mt-3 text-xl font-bold text-red-600">{formatMoney(tour.price)}</p>
        <div className="mt-4 flex flex-1 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-end">
          <Link
            href={`/tours/${tour.id}`}
            className="inline-flex flex-1 items-center justify-center rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700"
          >
            Xem thêm
          </Link>
          <Link
            href={`/tours/${tour.id}/gallery`}
            className="inline-flex flex-1 items-center justify-center rounded-lg border-2 border-slate-200 bg-white px-3 py-2 text-center text-sm font-semibold text-slate-700 transition hover:border-brand-400 hover:text-brand-700"
          >
            Gallery
          </Link>
          <Link
            href={`/booking/tour/${tour.id}`}
            className="inline-flex flex-[1.2] items-center justify-center rounded-lg bg-brand-600 px-3 py-2 text-center text-sm font-bold text-white shadow-sm transition hover:bg-brand-700"
          >
            Đặt tour
          </Link>
        </div>
      </div>
    </article>
  );
}

export default function ToursPage() {
  const searchParams = useSearchParams();
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [needs, setNeeds] = useState("");
  const [scope, setScope] = useState("");
  const [category, setCategory] = useState("");
  const [pageSize, setPageSize] = useState(8);
  const [filtersReady, setFiltersReady] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setNeeds(searchParams.get("needs") || "");
    setScope(searchParams.get("scope") || "");
    setCategory(searchParams.get("category") || "");
    const ps = Number(searchParams.get("pageSize") || 8);
    setPageSize([8, 12, 24].includes(ps) ? ps : 8);
    setFiltersReady(true);
  }, [searchParams]);

  useEffect(() => {
    if (!filtersReady) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const r = await getTours({
          q: q.trim() || undefined,
          needs: needs.trim() || undefined,
          scope: scope || undefined,
          category: category || undefined,
          page: 1,
          pageSize,
        });
        if (!cancelled) {
          setItems(r.items || []);
          setTotal(r.total ?? 0);
        }
      } catch (e) {
        if (!cancelled) {
          setError(e.message);
          setItems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [q, needs, scope, category, pageSize, filtersReady]);

  const guests = searchParams.get("guests");
  const from = searchParams.get("from");

  function clearFilters() {
    setQ("");
    setNeeds("");
    setScope("");
    setCategory("");
    setPageSize(8);
  }

  const hasActiveFilters = useMemo(
    () => !!(q.trim() || needs.trim() || scope || category || pageSize !== 8),
    [q, needs, scope, category, pageSize],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Danh sách tour đang mở bán</h1>
        <p className="mt-1 text-slate-600">
          Lọc theo tên, điểm đến, mô tả nhu cầu, phạm vi và danh mục — xem ảnh bìa và đặt tour nhanh.
        </p>
        {(scope || category || guests || from) && (
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            {scope === "DOMESTIC" ? (
              <span className="rounded-full bg-emerald-100 px-2 py-1 font-medium text-emerald-800">Trong nước</span>
            ) : null}
            {scope === "INTERNATIONAL" ? (
              <span className="rounded-full bg-violet-100 px-2 py-1 font-medium text-violet-800">Quốc tế</span>
            ) : null}
            {category ? (
              <span className="rounded-full bg-amber-100 px-2 py-1 font-medium text-amber-900">Danh mục: {category}</span>
            ) : null}
            {from ? <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">Ngày: {from}</span> : null}
            {guests ? <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-700">Khách: {guests}</span> : null}
          </div>
        )}
      </div>

      <Card padding={false} className="overflow-hidden shadow-md">
        <div className="border-b border-slate-100 p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="q">Tìm theo tên / điểm đến</Label>
              <input
                id="q"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                placeholder="Ví dụ: Đà Nẵng, Hạ Long"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="needs">Tìm theo mô tả nhu cầu</Label>
              <input
                id="needs"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                placeholder="Ví dụ: biển, đi gia đình"
                value={needs}
                onChange={(e) => setNeeds(e.target.value)}
              />
            </div>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Label htmlFor="scope">Phạm vi</Label>
              <select
                id="scope"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                value={scope}
                onChange={(e) => setScope(e.target.value)}
              >
                <option value="">— Tất cả phạm vi —</option>
                <option value="DOMESTIC">Tour trong nước</option>
                <option value="INTERNATIONAL">Tour quốc tế</option>
              </select>
            </div>
            <div>
              <Label htmlFor="category">Danh mục</Label>
              <select
                id="category"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORY_OPTIONS.map((o) => (
                  <option key={o.value || "all"} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="pageSize">Số tour mỗi trang</Label>
              <select
                id="pageSize"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
                value={String(pageSize)}
                onChange={(e) => setPageSize(Number(e.target.value))}
              >
                <option value="8">8</option>
                <option value="12">12</option>
                <option value="24">24</option>
              </select>
            </div>
            <div className="flex items-end gap-2 lg:col-span-1">
              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
                className="w-full rounded-lg border-2 border-brand-600 bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Xóa bộ lọc
              </button>
            </div>
          </div>
        </div>

        {!loading && !error ? (
          <div className="border-b border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-5">
            <p className="text-sm text-slate-700">
              Tổng số tour phù hợp: <span className="text-base font-bold text-slate-900">{total}</span>
              {items.length < total ? (
                <span className="text-slate-500"> — hiển thị {items.length} trên trang này</span>
              ) : null}
            </p>
          </div>
        ) : null}

        {loading ? (
          <Spinner label="Đang tải tour…" />
        ) : error ? (
          <div className="p-6">
            <Alert type="error">{error}</Alert>
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-slate-500">Không có tour phù hợp.</div>
        ) : (
          <div className="grid gap-6 p-4 sm:grid-cols-2 sm:p-6 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((t) => (
              <TourCard key={String(t.id)} tour={t} />
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}

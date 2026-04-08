"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getTours } from "../../services/api";
import TourCard from "./TourCard";
import TourGridSkeleton from "./TourGridSkeleton";

export default function FeaturedToursSection() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const r = await getTours({ page: 1, pageSize: 8 });
        if (!cancelled) setItems(r.items || []);
      } catch (e) {
        if (!cancelled) {
          setError(e.message || "Không tải được tour");
          setItems([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="animate-fade-up flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="text-3xl font-black text-slate-900">Tour nổi bật</h2>
          <p className="mt-2 max-w-xl text-slate-600">Được tải trực tiếp từ API — cập nhật theo dữ liệu thật.</p>
        </div>
        <Link href="/tours" className="text-sm font-bold text-brand-600 hover:text-brand-700">
          Xem tất cả →
        </Link>
      </div>

      <div className="mt-10">
        {loading ? (
          <TourGridSkeleton count={8} />
        ) : error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-center text-red-700">{error}</p>
        ) : items.length === 0 ? (
          <p className="text-center text-slate-500">Chưa có tour nào. Hãy thêm dữ liệu trong hệ thống.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((t) => (
              <TourCard key={String(t.id)} tour={t} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

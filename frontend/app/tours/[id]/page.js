"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api } from "../../../lib/api";
import { formatDate, formatMoney, idStr } from "../../../lib/format";
import Spinner from "../../../components/ui/Spinner";
import Alert from "../../../components/ui/Alert";
import StarRating from "../../../components/home/StarRating";

const HERO_FALLBACK =
  "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=1600&q=80";

/** Gợi ý hiển thị khi chưa có trường riêng trên DB — nội dung thực tế theo hợp đồng tour. */
const DEFAULT_INCLUDED = [
  "Khách sạn theo chương trình",
  "Xe đưa đón",
  "HDV chuyên nghiệp",
  "Vé tham quan theo lịch trình",
  "Một số bữa ăn theo mô tả tour",
];

const DEFAULT_EXCLUDED = [
  "Chi phí cá nhân",
  "Đồ uống ngoài bữa ăn",
  "Visa (nếu có)",
  "Tip cho HDV và tài xế (tùy ý)",
];

function isHttpUrl(s) {
  return typeof s === "string" && /^https?:\/\//i.test(s.trim());
}

function IconPin({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
}

function IconUsers({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
    </svg>
  );
}

function IconCalendar({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function IconPhoto({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
  );
}

function IconCheckList({ className }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  );
}

export default function TourDetailPage({ params }) {
  const router = useRouter();
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [scheduleId, setScheduleId] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [promoCode, setPromoCode] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      try {
        const t = await api(`/tours/${params.id}`);
        if (!c) {
          setTour(t);
          const sched = [...(t.schedules || [])].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
          if (sched.length) setScheduleId(idStr(sched[0].id));
        }
      } catch (e) {
        if (!c) setError(e.message);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [params.id]);

  const schedules = useMemo(() => {
    if (!tour?.schedules?.length) return [];
    return [...tour.schedules].sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  }, [tour]);

  const galleryUrls = useMemo(() => {
    if (!tour) return [];
    const urls = [];
    if (isHttpUrl(tour.coverImage)) urls.push(tour.coverImage.trim());
    for (const im of tour.images || []) {
      if (isHttpUrl(im.imageUrl)) urls.push(im.imageUrl.trim());
    }
    return [...new Set(urls)];
  }, [tour]);

  const heroSrc = galleryUrls[0] || HERO_FALLBACK;
  const heroIsUnsplash = heroSrc.includes("images.unsplash.com");
  const thumbUrls = galleryUrls.slice(0, 6);

  const priceNum = tour ? Number(tour.price) : 0;
  const totalEstimate = priceNum * Math.max(1, Number(partySize) || 1);
  const avgRating = tour?.avgRating != null ? Number(tour.avgRating) : 0;
  const reviewCount = tour?.reviewCount ?? (tour?.reviews?.length || 0);
  const bookedGuests = tour?.bookedGuests ?? 0;

  function continueBooking() {
    if (!scheduleId) return;
    const q = new URLSearchParams({
      scheduleId,
      partySize: String(Math.max(1, Number(partySize) || 1)),
    });
    if (promoCode.trim()) q.set("promoCode", promoCode.trim());
    router.push(`/booking/tour/${params.id}/promo?${q.toString()}`);
  }

  if (loading) return <Spinner label="Đang tải chi tiết tour…" />;
  if (error || !tour) {
    return (
      <Alert type="error" title="Không tải được tour">
        {error || "Không tìm thấy"}{" "}
        <Link href="/tours" className="font-medium text-brand-600 underline">
          Về danh sách tour
        </Link>
      </Alert>
    );
  }

  return (
    <div className="pb-16">
      <Link
        href="/tours"
        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-brand-600"
      >
        <span aria-hidden>←</span>
        Quay lại danh sách tour
      </Link>

      {/* Hero */}
      <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md">
        <div className="relative aspect-[21/9] min-h-[200px] w-full bg-slate-100 sm:min-h-[280px]">
          {heroIsUnsplash ? (
            <Image src={heroSrc} alt="" fill className="object-cover" sizes="100vw" priority />
          ) : (
            <img src={heroSrc} alt="" className="h-full w-full object-cover" />
          )}
        </div>
        <div className="p-5 sm:p-8">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">{tour.name}</h1>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-slate-600">
                <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                  <IconPin className="h-4 w-4 shrink-0 text-brand-600" />
                  {tour.location?.name || "—"}
                </span>
              </div>
              <div className="mt-4 flex flex-wrap items-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <StarRating value={avgRating} count={reviewCount} hideCount />
                  <span className="text-slate-700">
                    <span className="font-semibold tabular-nums">{avgRating.toFixed(1)}</span>
                    <span className="text-slate-500">
                      {" "}
                      ({reviewCount} đánh giá)
                    </span>
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <IconUsers className="h-4 w-4 text-brand-600" />
                  <span>
                    <span className="font-semibold text-slate-800">{bookedGuests}</span> khách đã đặt
                  </span>
                </span>
              </div>
            </div>
            <div className="shrink-0 text-left lg:text-right">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Giá từ</p>
              <p className="text-2xl font-black text-red-600 sm:text-3xl">{formatMoney(tour.price)}</p>
              <p className="text-sm text-slate-500">/ khách</p>
            </div>
          </div>
          {tour.description ? (
            <p className="mt-6 border-t border-slate-100 pt-6 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">
              {tour.description}
            </p>
          ) : null}
        </div>
      </section>

      <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:gap-10">
        {/* Cột trái */}
        <div className="space-y-8 lg:col-span-8">
          {/* Gallery */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <IconPhoto className="h-5 w-5 text-brand-600" />
              Gallery ảnh
            </h2>
            {thumbUrls.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">Chưa có ảnh trong thư viện.</p>
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {thumbUrls.map((url) => (
                  <div key={url} className="relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100">
                    <img src={url} alt="" className="h-full w-full object-cover" loading="lazy" />
                  </div>
                ))}
              </div>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href={`/tours/${params.id}/preview`}
                className="inline-flex items-center justify-center rounded-xl border-2 border-brand-600 bg-white px-4 py-2.5 text-sm font-semibold text-brand-600 transition hover:bg-brand-50"
              >
                Xem trước địa điểm
              </Link>
              <Link
                href={`/tours/${params.id}/gallery`}
                className="inline-flex items-center justify-center rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700"
              >
                Xem gallery đầy đủ
              </Link>
            </div>
          </div>

          {/* Lịch trình */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <IconCalendar className="h-5 w-5 text-brand-600" />
              Lịch trình chi tiết theo ngày
            </h2>
            {(tour.itineraryDays || []).length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                Lịch trình chi tiết sẽ được cập nhật. Vui lòng liên hệ tư vấn để biết thêm.
              </p>
            ) : (
              <ul className="mt-6 space-y-4">
                {tour.itineraryDays.map((day) => (
                  <li
                    key={idStr(day.id)}
                    className="rounded-xl border border-slate-100 bg-slate-50/80 p-4 sm:p-5"
                  >
                    <span className="inline-block rounded-lg bg-brand-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      Ngày {day.dayNumber}
                    </span>
                    <h3 className="mt-2 font-bold text-slate-900">{day.title}</h3>
                    {day.content ? (
                      <p className="mt-2 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap">{day.content}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Bao gồm / không */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <IconCheckList className="h-5 w-5 text-brand-600" />
              Bao gồm / Không bao gồm
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Thông tin tham khảo; chi tiết theo xác nhận chương trình và hợp đồng tour.
            </p>
            <div className="mt-6 grid gap-8 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-emerald-800">Bao gồm</h3>
                <ul className="mt-3 list-inside list-disc space-y-2 text-sm text-slate-700">
                  {DEFAULT_INCLUDED.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wide text-rose-800">Không bao gồm</h3>
                <ul className="mt-3 list-inside list-disc space-y-2 text-sm text-slate-700">
                  {DEFAULT_EXCLUDED.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Đánh giá */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-lg font-bold text-slate-900">Đánh giá từ khách</h2>
              <Link
                href={`/tours/${params.id}/reviews/new`}
                className="text-sm font-semibold text-brand-600 hover:underline"
              >
                Viết đánh giá
              </Link>
            </div>
            {(tour.reviews || []).length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">Chưa có đánh giá.</p>
            ) : (
              <ul className="mt-4 space-y-4">
                {tour.reviews.slice(0, 5).map((r) => (
                  <li key={idStr(r.id)} className="rounded-xl border border-slate-100 bg-slate-50/60 p-4 text-sm">
                    <div className="font-semibold text-slate-800">{r.user?.username || "Khách"}</div>
                    <div className="mt-1 text-amber-600">★ {r.rating}/5</div>
                    <p className="mt-2 text-slate-700">{r.comment || "—"}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Sidebar đặt nhanh */}
        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-md sm:p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <IconCalendar className="h-5 w-5 text-brand-600" />
              Đặt tour nhanh
            </h2>
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="sched" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Chọn lịch khởi hành
                </label>
                <select
                  id="sched"
                  value={scheduleId}
                  onChange={(e) => setScheduleId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
                >
                  {schedules.length === 0 ? (
                    <option value="">Chưa có lịch</option>
                  ) : (
                    schedules.map((s) => (
                      <option key={idStr(s.id)} value={idStr(s.id)}>
                        {formatDate(s.startDate)} — {formatDate(s.endDate)} · còn {s.slots} chỗ
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label htmlFor="party" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Số người
                </label>
                <input
                  id="party"
                  type="number"
                  min={1}
                  value={partySize}
                  onChange={(e) => setPartySize(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
                />
              </div>
              <div>
                <label htmlFor="promo" className="mb-1.5 block text-sm font-medium text-slate-700">
                  Mã ưu đãi (tùy chọn)
                </label>
                <input
                  id="promo"
                  type="text"
                  placeholder="Nhập mã nếu có"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
                />
              </div>
            </div>
            <div className="mt-6 border-t border-slate-100 pt-5">
              <p className="text-sm text-slate-600">
                Tổng tạm tính:{" "}
                <span className="text-lg font-black text-slate-900">{formatMoney(totalEstimate)}</span>
              </p>
              <p className="mt-1 text-xs text-slate-500">Chưa gồm khuyến mãi — áp dụng ở bước tiếp theo.</p>
            </div>
            <button
              type="button"
              disabled={!scheduleId || schedules.length === 0}
              onClick={continueBooking}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <IconCalendar className="h-4 w-4" />
              Tiếp tục đặt tour
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}

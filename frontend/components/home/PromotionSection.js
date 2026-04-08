"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getPromotions } from "../../services/api";

function useCountdown(targetDate) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const end = targetDate?.getTime() ?? now + 86400000;
  const diff = Math.max(0, end - now);
  const d = Math.floor(diff / 86400000);
  const h = Math.floor((diff % 86400000) / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  return { d, h, m, s, ended: diff <= 0 };
}

export default function PromotionSection() {
  /** Tránh lỗi hydration: Date.now() khác nhau giữa SSR và trình duyệt → chỉ hiển thị đếm ngược sau khi mount. */
  const [mounted, setMounted] = useState(false);
  const [target, setTarget] = useState(() => {
    const t = new Date();
    t.setHours(t.getHours() + 48);
    return t;
  });
  const [title, setTitle] = useState("Ưu đãi mùa du lịch");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await getPromotions();
        if (cancelled || !list?.length) return;
        const first = list[0];
        setTitle(first.code ? `Mã ${first.code}` : "Khuyến mãi hot");
        if (first.expiryDate) setTarget(new Date(first.expiryDate));
      } catch {
        /* keep default countdown */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const { d, h, m, s, ended } = useCountdown(target);
  const showD = mounted ? d : 0;
  const showH = mounted ? h : 0;
  const showM = mounted ? m : 0;
  const showS = mounted ? s : 0;
  const showEnded = mounted && ended;

  return (
    <section className="relative mx-4 overflow-hidden rounded-3xl bg-gradient-to-br from-rose-600 via-orange-500 to-amber-400 px-6 py-12 text-white shadow-2xl sm:mx-auto sm:max-w-7xl sm:px-10">
      <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-black/10 blur-2xl" />

      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-black uppercase tracking-wider backdrop-blur">
              HOT
            </span>
            <span className="rounded-full bg-black/20 px-3 py-1 text-xs font-bold">Giảm đến 20%</span>
          </div>
          <h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl">{title}</h2>
          <p className="mt-2 max-w-md text-white/90">
            Đặt tour sớm — áp dụng mã khuyến mãi khi thanh toán. Xem chi tiết mã tại trang khuyến mãi.
          </p>
          <Link
            href="/promotions"
            className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-bold text-orange-600 shadow-lg transition hover:bg-amber-50"
          >
            Xem khuyến mãi
          </Link>
        </div>

        <div className="rounded-2xl bg-black/20 p-6 backdrop-blur-md">
          <p className="text-center text-sm font-semibold uppercase tracking-widest text-white/80">
            Kết thúc sau
          </p>
          <div className="mt-4 grid grid-cols-4 gap-3 text-center">
            {[
              { v: showEnded ? 0 : showD, l: "Ngày" },
              { v: showEnded ? 0 : showH, l: "Giờ" },
              { v: showEnded ? 0 : showM, l: "Phút" },
              { v: showEnded ? 0 : showS, l: "Giây" },
            ].map((x) => (
              <div key={x.l} className="rounded-xl bg-white/15 px-2 py-3">
                <div className="text-2xl font-black tabular-nums">{String(x.v).padStart(2, "0")}</div>
                <div className="text-xs font-medium text-white/75">{x.l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

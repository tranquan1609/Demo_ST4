"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import Image from "next/image";

const BG =
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=2400&q=80";

export default function HeroSection() {
  const router = useRouter();
  const [destination, setDestination] = useState("");
  const [date, setDate] = useState("");
  const [people, setPeople] = useState(2);

  function handleSearch(e) {
    e.preventDefault();
    const q = new URLSearchParams();
    if (destination.trim()) q.set("q", destination.trim());
    if (date) q.set("from", date);
    if (people > 0) q.set("guests", String(people));
    const qs = q.toString();
    router.push(qs ? `/tours?${qs}` : "/tours");
  }

  return (
    <section className="relative min-h-[100svh] w-full overflow-hidden">
      <Image
        src={BG}
        alt=""
        fill
        priority
        className="object-cover"
        sizes="100vw"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/55 via-slate-900/45 to-slate-900/75" />

      <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-5xl flex-col items-center justify-center px-4 pb-16 pt-28 text-center sm:px-6">
        <p className="animate-fade-up mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-amber-300/95">
          Đặt tour an toàn · Giá minh bạch
        </p>
        <h1 className="animate-fade-up animation-delay-100 text-4xl font-black leading-tight text-white drop-shadow-md sm:text-5xl md:text-6xl">
          Khám phá thế giới
          <span className="block text-amber-300">cùng bạn</span>
        </h1>
        <p className="animate-fade-up animation-delay-200 mt-4 max-w-xl text-lg text-white/90">
          Tìm điểm đến, chọn ngày khởi hành và số khách — kết nối trực tiếp với hệ thống tour của chúng tôi.
        </p>

        <form
          onSubmit={handleSearch}
          className="animate-fade-up animation-delay-300 mt-10 w-full max-w-4xl rounded-2xl bg-white/95 p-4 shadow-2xl ring-1 ring-white/20 backdrop-blur sm:p-6"
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block text-left">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Điểm đến</span>
              <input
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="Ví dụ: Đà Nẵng, Tokyo…"
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
              />
            </label>
            <label className="block text-left">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Ngày đi</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
              />
            </label>
            <label className="block text-left">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">Số khách</span>
              <input
                type="number"
                min={1}
                max={50}
                value={people}
                onChange={(e) => setPeople(Number(e.target.value) || 1)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/25"
              />
            </label>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 py-3 text-sm font-bold text-white shadow-lg transition hover:from-amber-400 hover:to-orange-500"
              >
                Tìm kiếm
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}

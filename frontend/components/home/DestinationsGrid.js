"use client";

import Link from "next/link";
import Image from "next/image";

const items = [
  {
    label: "Hà Nội",
    href: "/tours?q=Hà+Nội",
    src: "https://images.unsplash.com/photo-1599708153386-62bf3f7d5c10?w=800&q=80",
  },
  {
    label: "Hồ Chí Minh",
    href: "/tours?q=Hồ+Chí+Minh",
    src: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&q=80",
  },
  {
    label: "Nhật Bản",
    href: "/tours?scope=INTERNATIONAL&q=Nhật",
    src: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800&q=80",
  },
  {
    label: "Hàn Quốc",
    href: "/tours?scope=INTERNATIONAL&q=Hàn",
    src: "https://images.unsplash.com/photo-1517154421773-0529f29ea451?w=800&q=80",
  },
];

export default function DestinationsGrid() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="animate-fade-up text-center">
        <h2 className="text-3xl font-black text-slate-900">Điểm đến thịnh hành</h2>
        <p className="mx-auto mt-2 max-w-2xl text-slate-600">Chạm để xem tour gợi ý theo khu vực.</p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((d) => (
          <Link
            key={d.label}
            href={d.href}
            className="group relative aspect-[4/5] overflow-hidden rounded-2xl shadow-lg ring-1 ring-slate-200/60"
          >
            <Image src={d.src} alt={d.label} fill className="object-cover transition duration-500 group-hover:scale-110" sizes="25vw" />
            <div className="absolute inset-0 bg-slate-900/0 transition duration-300 group-hover:bg-slate-900/40" />
            <div className="absolute inset-0 flex items-end justify-center p-6 opacity-0 transition duration-300 group-hover:opacity-100">
              <span className="rounded-full bg-white/95 px-4 py-2 text-sm font-bold text-slate-900 shadow">
                {d.label}
              </span>
            </div>
            <div className="absolute bottom-4 left-4 right-4 text-lg font-bold text-white drop-shadow-md transition group-hover:opacity-0">
              {d.label}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

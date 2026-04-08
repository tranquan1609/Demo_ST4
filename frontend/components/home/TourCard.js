"use client";

import Link from "next/link";
import Image from "next/image";
import { formatMoney, idStr } from "../../lib/format";
import StarRating from "./StarRating";

const PLACEHOLDER = "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80";

function isHttpUrl(s) {
  return typeof s === "string" && /^https?:\/\//i.test(s.trim());
}

export default function TourCard({ tour }) {
  const id = idStr(tour.id);
  const raw = tour.coverImage;
  const img = isHttpUrl(raw) ? raw.trim() : PLACEHOLDER;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/tours/${id}`} className="relative block aspect-[16/10] overflow-hidden bg-slate-100">
        <Image
          src={img}
          alt={tour.name || "Tour"}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width:768px) 100vw, 33vw"
        />
        <div className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-bold text-brand-700 shadow">
          Nổi bật
        </div>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 min-h-[2.5rem] text-base font-bold text-slate-900">{tour.name}</h3>
        <p className="mt-1 line-clamp-1 text-sm text-slate-500">{tour.location?.name || "—"}</p>
        <div className="mt-2">
          <StarRating value={tour.avgRating} count={tour.reviewCount} />
        </div>
        <p className="mt-3 text-xl font-extrabold text-orange-500">{formatMoney(tour.price)}</p>
        <div className="mt-auto pt-4">
          <Link
            href={`/tours/${id}`}
            className="block w-full rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 py-2.5 text-center text-sm font-semibold text-white shadow transition hover:from-brand-500 hover:to-indigo-500"
          >
            Xem chi tiết
          </Link>
        </div>
      </div>
    </article>
  );
}

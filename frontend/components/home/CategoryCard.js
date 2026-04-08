"use client";

import Link from "next/link";
import Image from "next/image";

const defaultImages = {
  BEACH: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
  MOUNTAIN: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=600&q=80",
  CITY: "https://images.unsplash.com/photo-1477959858617-67f85cf4f290?w=600&q=80",
  INTERNATIONAL: "https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=600&q=80",
};

export default function CategoryCard({ title, subtitle, href, imageKey = "BEACH" }) {
  const src = defaultImages[imageKey] || defaultImages.BEACH;

  return (
    <Link
      href={href}
      className="group relative block overflow-hidden rounded-2xl shadow-md ring-1 ring-slate-200/60 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
    >
      <div className="relative aspect-[4/3] w-full">
        <Image src={src} alt="" fill className="object-cover transition duration-500 group-hover:scale-110" sizes="(max-width:768px) 100vw, 25vw" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/80 via-slate-900/20 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
          <h3 className="text-lg font-bold">{title}</h3>
          {subtitle ? <p className="mt-1 text-sm text-white/85">{subtitle}</p> : null}
        </div>
      </div>
    </Link>
  );
}

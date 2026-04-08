"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import StarRating from "./StarRating";

const reviews = [
  {
    name: "Lan Phương",
    text: "Đặt tour Đà Nẵng rất nhanh, thanh toán rõ ràng. Hỗ trợ nhiệt tình qua hotline.",
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Lan",
  },
  {
    name: "Tuấn Kiệt",
    text: "Giao diện dễ dùng, khuyến mãi áp dụng đúng như mô tả. Sẽ quay lại cho chuyến nước ngoài.",
    rating: 5,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Tuan",
  },
  {
    name: "Mai Chi",
    text: "Tour thành phố giá hợp lý, lịch khởi hành cập nhật realtime trên web.",
    rating: 4,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Mai",
  },
  {
    name: "Hữu Tài",
    text: "Pass market tiện khi đổi lịch. Tổng thể trải nghiệm tốt.",
    rating: 4,
    avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Tai",
  },
];

export default function ReviewsCarousel() {
  const [i, setI] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setI((x) => (x + 1) % reviews.length), 6000);
    return () => clearInterval(t);
  }, []);

  const r = reviews[i];

  return (
    <section className="bg-slate-100/80 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-black text-slate-900">Khách hàng nói gì</h2>
          <p className="mt-2 text-slate-600">Phản hồi minh họa — luôn lắng nghe để cải thiện dịch vụ.</p>
        </div>

        <div className="mx-auto mt-10 max-w-2xl">
          <div
            key={i}
            className="animate-fade-up rounded-3xl bg-white p-8 shadow-lg ring-1 ring-slate-200/80"
          >
            <div className="flex items-center gap-4">
              <div className="relative h-14 w-14 overflow-hidden rounded-full bg-slate-100 ring-2 ring-amber-200">
                <Image src={r.avatar} alt="" fill className="object-cover" unoptimized />
              </div>
              <div>
                <p className="font-bold text-slate-900">{r.name}</p>
                <StarRating value={r.rating} hideCount />
              </div>
            </div>
            <p className="mt-6 text-lg leading-relaxed text-slate-700">&ldquo;{r.text}&rdquo;</p>
          </div>

          <div className="mt-6 flex justify-center gap-2">
            {reviews.map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Slide ${idx + 1}`}
                onClick={() => setI(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === i ? "w-8 bg-brand-600" : "w-2.5 bg-slate-300 hover:bg-slate-400"
                }`}
              />
            ))}
          </div>
          <div className="mt-4 flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setI((x) => (x - 1 + reviews.length) % reviews.length)}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white"
            >
              ← Trước
            </button>
            <button
              type="button"
              onClick={() => setI((x) => (x + 1) % reviews.length)}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-white"
            >
              Sau →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

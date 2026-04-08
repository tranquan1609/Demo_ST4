"use client";

import CategoryCard from "./CategoryCard";

export default function CategoriesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="animate-fade-up text-center">
        <h2 className="text-3xl font-black text-slate-900">Danh mục phổ biến</h2>
        <p className="mx-auto mt-2 max-w-2xl text-slate-600">Chọn phong cách chuyến đi phù hợp với bạn.</p>
      </div>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <CategoryCard title="Tour biển" subtitle="Nghỉ dưỡng & bãi cát" href="/tours?category=BEACH" imageKey="BEACH" />
        <CategoryCard title="Tour núi" subtitle="Săn mây & trekking" href="/tours?category=MOUNTAIN" imageKey="MOUNTAIN" />
        <CategoryCard title="Tour thành phố" subtitle="Văn hóa & ẩm thực" href="/tours?category=CITY" imageKey="CITY" />
        <CategoryCard title="Tour quốc tế" subtitle="Khám phá xuyên biên giới" href="/tours?scope=INTERNATIONAL" imageKey="INTERNATIONAL" />
      </div>
    </section>
  );
}

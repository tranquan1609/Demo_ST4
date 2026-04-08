"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useToast } from "../components/ToastProvider";
import HeroSection from "../components/home/HeroSection";
import CategoriesSection from "../components/home/CategoriesSection";
import FeaturedToursSection from "../components/home/FeaturedToursSection";
import PromotionSection from "../components/home/PromotionSection";
import DestinationsGrid from "../components/home/DestinationsGrid";
import ReviewsCarousel from "../components/home/ReviewsCarousel";
import HomeFooter from "../components/home/HomeFooter";

export default function HomeContent() {
  const searchParams = useSearchParams();
  const showToast = useToast();
  const shown = useRef(false);

  useEffect(() => {
    if (shown.current) return;
    if (searchParams.get("forbidden") === "admin") {
      showToast("error", "Bạn không có quyền truy cập trang quản trị.");
      shown.current = true;
    }
  }, [searchParams, showToast]);

  return (
    <div className="bg-white">
      <HeroSection />
      <CategoriesSection />
      <FeaturedToursSection />
      <div className="py-4">
        <PromotionSection />
      </div>
      <DestinationsGrid />
      <ReviewsCarousel />
      <HomeFooter />
    </div>
  );
}

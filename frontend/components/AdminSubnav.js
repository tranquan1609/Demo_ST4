"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Tổng quan" },
  { href: "/admin/bookings", label: "Đặt tour" },
  { href: "/admin/rewards", label: "Đổi thưởng" },
  { href: "/admin/gifts", label: "Quà" },
  { href: "/admin/promotions", label: "Khuyến mãi" },
  { href: "/admin/locations", label: "Địa điểm" },
  { href: "/admin/tours", label: "Tour" },
  { href: "/admin/schedules", label: "Lịch khởi hành" },
  { href: "/admin/tour-itineraries", label: "Lịch trình tour" },
  { href: "/admin/itinerary-templates", label: "Mẫu hành trình" },
  { href: "/admin/reports", label: "Báo cáo" },
];

export default function AdminSubnav() {
  const pathname = usePathname();
  return (
    <nav className="mb-6 flex flex-wrap gap-2 border-b border-slate-200 pb-4">
      {links.map((l) => {
        const active =
          pathname === l.href ||
          (l.href === "/admin/tour-itineraries" && /^\/admin\/tours\/[^/]+\/itinerary/.test(pathname || ""));
        return (
          <Link
            key={l.href}
            href={l.href}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
              active ? "bg-brand-600 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}

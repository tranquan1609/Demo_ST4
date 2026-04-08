"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import RequireAuth from "../../components/RequireAuth";

const tabs = [
  { href: "/me/bookings", label: "Đặt chỗ" },
  { href: "/me/rewards", label: "Đổi thưởng" },
  { href: "/me/profile", label: "Hồ sơ" },
  { href: "/me/password", label: "Mật khẩu" },
];

export default function MeLayoutClient({ children }) {
  const pathname = usePathname();
  return (
    <RequireAuth>
      <nav className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Link
            key={t.href}
            href={t.href}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              pathname === t.href || pathname?.startsWith(`${t.href}/`)
                ? "bg-brand-600 text-white"
                : "bg-white text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
      {children}
    </RequireAuth>
  );
}

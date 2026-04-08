"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { getToken, setToken } from "../lib/api";
import { isAdmin } from "../lib/auth";

const navPublic = [
  { href: "/tours", label: "Tour" },
  { href: "/promotions", label: "Khuyến mãi" },
  { href: "/pass-market", label: "Khu pass vé" },
  { href: "/contact", label: "Liên hệ" },
];

const navUser = [
  { href: "/me/bookings", label: "Đặt chỗ của tôi" },
  { href: "/me/rewards", label: "Đổi thưởng" },
  { href: "/me/profile", label: "Hồ sơ" },
];

export default function SiteHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const [authed, setAuthed] = useState(false);
  const [admin, setAdmin] = useState(false);

  const refresh = useCallback(() => {
    setAuthed(!!getToken());
    setAdmin(isAdmin());
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener("auth-changed", refresh);
    return () => window.removeEventListener("auth-changed", refresh);
  }, [refresh]);

  function logout() {
    setToken(null);
    refresh();
    router.push("/");
  }

  const linkCls = (href) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${
      pathname === href || (href !== "/" && pathname?.startsWith(href))
        ? "bg-brand-600 text-white"
        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="text-lg font-bold text-brand-700">
            VietTravel Booking
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navPublic.map((n) => (
              <Link key={n.href} href={n.href} className={linkCls(n.href)}>
                {n.label}
              </Link>
            ))}
            {authed &&
              navUser.map((n) => (
                <Link key={n.href} href={n.href} className={linkCls(n.href)}>
                  {n.label}
                </Link>
              ))}
            {admin && (
              <Link href="/admin" className={linkCls("/admin")}>
                Quản trị
              </Link>
            )}
          </nav>
        </div>
        <div className="flex items-center gap-2">
          {!authed ? (
            <>
              <Link
                href="/auth/login"
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Đăng nhập
              </Link>
              <Link
                href="/auth/register"
                className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700"
              >
                Đăng ký
              </Link>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                Đăng xuất
              </button>
            </>
          )}
        </div>
      </div>
      <nav className="flex flex-wrap gap-1 border-t border-slate-100 px-4 py-2 md:hidden">
        {navPublic.map((n) => (
          <Link key={n.href} href={n.href} className={linkCls(n.href)}>
            {n.label}
          </Link>
        ))}
        {authed &&
          navUser.map((n) => (
            <Link key={n.href} href={n.href} className={linkCls(n.href)}>
              {n.label}
            </Link>
          ))}
        {admin && (
          <Link href="/admin" className={linkCls("/admin")}>
            Quản trị
          </Link>
        )}
      </nav>
    </header>
  );
}

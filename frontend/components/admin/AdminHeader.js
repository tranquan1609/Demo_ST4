"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { setToken } from "../../lib/api";
import { getProfile } from "../../services/api";
import { ADMIN_NAV } from "./AdminNavLinks";

function linkActive(pathname, href) {
  if (href === "/admin") return pathname === "/admin";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function AdminHeader({ onMenuClick }) {
  const router = useRouter();
  const pathname = usePathname();
  const [profile, setProfile] = useState(null);
  const [navOpen, setNavOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const navRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const p = await getProfile();
        if (!c) setProfile(p);
      } catch {
        if (!c) setProfile(null);
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  useEffect(() => {
    function onDoc(e) {
      if (navRef.current && !navRef.current.contains(e.target)) setNavOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    }
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    router.push("/auth/login?next=/admin");
  }, [router]);

  const initials = (profile?.username || profile?.email || "A").slice(0, 2).toUpperCase();
  const displayName = profile?.fullName || profile?.username || profile?.email || "Admin";

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-4 border-b border-slate-200 bg-white/95 px-4 shadow-sm backdrop-blur md:px-6">
      <button
        type="button"
        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Mở menu"
        onClick={onMenuClick}
      >
        <span className="block h-0.5 w-5 bg-current" />
        <span className="mt-1 block h-0.5 w-5 bg-current" />
        <span className="mt-1 block h-0.5 w-5 bg-current" />
      </button>

      <Link href="/admin" className="hidden font-bold text-slate-900 sm:block">
        VietTravel Booking
      </Link>

      <div className="relative" ref={navRef}>
        <button
          type="button"
          onClick={() => setNavOpen((o) => !o)}
          className="hidden rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 md:inline-flex md:items-center md:gap-2"
        >
          Danh mục quản trị
          <span className="text-slate-400">▾</span>
        </button>
        {navOpen ? (
          <div className="absolute left-0 top-full z-50 mt-1 max-h-[70vh] w-64 overflow-auto rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
            {ADMIN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`block px-4 py-2 text-sm font-medium ${
                  linkActive(pathname, item.href) ? "bg-brand-50 text-brand-800" : "text-slate-700 hover:bg-slate-50"
                }`}
                onClick={() => setNavOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>

      <div className="ml-auto flex items-center gap-3">
        <a href="tel:1900123456" className="hidden text-sm font-semibold text-slate-600 hover:text-brand-600 md:block">
          <span className="block text-[10px] font-normal uppercase text-slate-400">Hotline</span>
          1900 123 456
        </a>

        <div className="relative" ref={userRef}>
          <button
            type="button"
            onClick={() => setUserOpen((o) => !o)}
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 py-1 pl-1 pr-3 transition hover:border-slate-300"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-brand-500 to-indigo-600 text-xs font-bold text-white">
              {initials}
            </span>
            <span className="hidden max-w-[120px] truncate text-sm font-semibold text-slate-800 sm:block">
              {displayName}
            </span>
            <span className="text-slate-400">▾</span>
          </button>
          {userOpen ? (
            <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-xl border border-slate-200 bg-white py-2 shadow-xl">
              <Link href="/admin" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setUserOpen(false)}>
                Dashboard
              </Link>
              <Link href="/me/profile" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setUserOpen(false)}>
                Hồ sơ
              </Link>
              <button
                type="button"
                className="w-full px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
                onClick={() => {
                  setUserOpen(false);
                  logout();
                }}
              >
                Đăng xuất
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}

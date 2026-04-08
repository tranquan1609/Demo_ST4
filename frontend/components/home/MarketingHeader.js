"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getToken, setToken } from "../../lib/api";
import { getProfile } from "../../services/api";
import { isAdmin } from "../../lib/auth";

const centerNav = [
  { href: "/", label: "Trang chủ", match: (p) => p === "/" },
  { href: "/tours?scope=DOMESTIC", label: "Tour trong nước", match: (p, s) => p === "/tours" && s.get("scope") === "DOMESTIC" },
  { href: "/tours?scope=INTERNATIONAL", label: "Tour quốc tế", match: (p, s) => p === "/tours" && s.get("scope") === "INTERNATIONAL" },
  { href: "/promotions", label: "Khuyến mãi", match: (p) => p === "/promotions" },
  {
    href: "/pass-market",
    label: "Khu pass vé",
    match: (p) => p === "/pass-market" || (typeof p === "string" && p.startsWith("/pass-market/")),
  },
  { href: "/contact", label: "Liên hệ", match: (p) => p === "/contact" },
];

const navUser = [
  { href: "/me/profile", label: "Hồ sơ" },
  { href: "/me/bookings", label: "Đơn của tôi" },
  { href: "/me/rewards", label: "Đổi quà" },
];

function ChevronDown({ className = "h-4 w-4", open }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="currentColor"
      aria-hidden
      className={`${className} shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
    >
      <path
        fillRule="evenodd"
        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
        clipRule="evenodd"
      />
    </svg>
  );
}

function NavLink({ href, label, active, light }) {
  return (
    <Link
      href={href}
      className={`group relative py-1 text-sm font-medium transition-colors ${
        light ? (active ? "text-white" : "text-white/85 hover:text-white") : active ? "text-brand-600" : "text-slate-700 hover:text-brand-600"
      }`}
    >
      {label}
      <span
        className={`absolute bottom-0 left-0 h-0.5 w-0 rounded-full transition-all duration-300 ease-out group-hover:w-full ${
          light ? "bg-white" : "bg-brand-600"
        } ${active ? "w-full" : ""}`}
      />
    </Link>
  );
}

export default function MarketingHeader() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const sp = searchParams ?? new URLSearchParams();

  const isHome = pathname === "/";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [userLabel, setUserLabel] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef(null);

  const solid = scrolled || !isHome;
  const avatarLetter = (userLabel || "T").trim().charAt(0).toUpperCase() || "T";

  const refresh = useCallback(() => {
    const t = !!getToken();
    setAuthed(t);
    setAdmin(isAdmin());
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener("auth-changed", refresh);
    return () => window.removeEventListener("auth-changed", refresh);
  }, [refresh]);

  useEffect(() => {
    if (!authed) {
      setUserLabel("");
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const p = await getProfile();
        if (!cancelled) setUserLabel(p?.username || p?.email || "Tài khoản");
      } catch {
        if (!cancelled) setUserLabel("Tài khoản");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authed]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!userMenuOpen) return;
    function onDocMouseDown(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    }
    function onKey(e) {
      if (e.key === "Escape") setUserMenuOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDocMouseDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [userMenuOpen]);

  function logout() {
    setUserMenuOpen(false);
    setToken(null);
    refresh();
    router.push("/");
  }

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 transition-all duration-300 ${
        solid ? "border-b border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <Link
          href="/"
          className={`flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight ${
            solid ? "text-brand-700" : "text-white drop-shadow-sm"
          }`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 text-sm font-black text-white shadow-lg">
            T
          </span>
          <span className="hidden sm:inline">VietTravel Booking</span>
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 lg:flex">
          {centerNav.map((n) => (
            <NavLink
              key={n.href}
              href={n.href}
              label={n.label}
              light={!solid}
              active={n.match(pathname, sp)}
            />
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="tel:1900123456"
            className={`hidden text-sm font-semibold md:block ${
              solid ? "text-slate-600 hover:text-brand-600" : "text-white/95 hover:text-white"
            }`}
          >
            <span className="block text-xs font-normal opacity-80">Hotline</span>
            1900 123 456
          </a>

          {!authed ? (
            <>
              <Link
                href="/auth/login"
                className={`rounded-full px-3 py-2 text-sm font-semibold transition ${
                  solid
                    ? "text-slate-700 hover:bg-slate-100"
                    : "text-white hover:bg-white/15"
                }`}
              >
                Đăng nhập
              </Link>
              <Link
                href="/auth/register"
                className="rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-2 text-sm font-semibold text-white shadow-md transition hover:from-amber-400 hover:to-orange-400"
              >
                Đăng ký
              </Link>
            </>
          ) : (
            <div className="relative flex items-center" ref={userMenuRef}>
              <button
                type="button"
                id="user-menu-button"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen((o) => !o)}
                className={`flex max-w-[220px] items-center gap-2 rounded-xl py-1.5 pl-1 pr-2 transition sm:max-w-none sm:pr-3 ${
                  solid ? "text-slate-800 hover:bg-slate-100" : "text-white hover:bg-white/10"
                }`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                    solid ? "bg-sky-600 text-white" : "bg-white text-sky-700 shadow-sm"
                  }`}
                  aria-hidden
                >
                  {avatarLetter}
                </span>
                <span className="hidden min-w-0 truncate text-left text-sm font-semibold sm:block" title={userLabel}>
                  {userLabel || "Tài khoản"}
                </span>
                <ChevronDown open={userMenuOpen} className={`h-4 w-4 shrink-0 ${solid ? "text-slate-500" : "text-white/90"}`} />
              </button>

              {userMenuOpen ? (
                <div
                  role="menu"
                  aria-labelledby="user-menu-button"
                  className="absolute right-0 top-full z-[60] mt-2 w-56 overflow-hidden rounded-xl border border-slate-200/80 bg-white py-1 shadow-lg shadow-slate-200/60"
                >
                  <Link
                    role="menuitem"
                    href="/me/profile"
                    className="block px-4 py-2.5 text-sm text-slate-800 hover:bg-slate-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Hồ sơ
                  </Link>
                  <Link
                    role="menuitem"
                    href="/me/bookings"
                    className="block px-4 py-2.5 text-sm text-slate-800 hover:bg-slate-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Đơn của tôi
                  </Link>
                  <Link
                    role="menuitem"
                    href="/me/rewards"
                    className="block px-4 py-2.5 text-sm text-slate-800 hover:bg-slate-50"
                    onClick={() => setUserMenuOpen(false)}
                  >
                    Đổi quà
                  </Link>
                  {admin ? (
                    <Link
                      role="menuitem"
                      href="/admin"
                      className="block px-4 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-50"
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Quản trị
                    </Link>
                  ) : null}
                  <div className="my-1 border-t border-slate-100" role="separator" />
                  <button
                    type="button"
                    role="menuitem"
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-800 hover:bg-slate-50"
                    onClick={logout}
                  >
                    Đăng xuất
                  </button>
                </div>
              ) : null}
            </div>
          )}

          <button
            type="button"
            className="rounded-lg p-2 lg:hidden"
            aria-label="Menu"
            onClick={() => setMobileOpen((o) => !o)}
          >
            <span className={`block h-0.5 w-6 ${solid ? "bg-slate-800" : "bg-white"}`} />
            <span className={`mt-1.5 block h-0.5 w-6 ${solid ? "bg-slate-800" : "bg-white"}`} />
            <span className={`mt-1.5 block h-0.5 w-6 ${solid ? "bg-slate-800" : "bg-white"}`} />
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div
          className={`border-t px-4 py-4 lg:hidden ${
            solid ? "border-slate-100 bg-white" : "border-white/10 bg-slate-900/90 backdrop-blur"
          }`}
        >
          <nav className="flex flex-col gap-3">
            {centerNav.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={solid ? "text-slate-800" : "text-white"}
              >
                {n.label}
              </Link>
            ))}
            {authed &&
              navUser.map((n) => (
                <Link key={n.href} href={n.href} className={solid ? "text-slate-800" : "text-white"}>
                  {n.label}
                </Link>
              ))}
            <a href="tel:1900123456" className={solid ? "font-semibold text-brand-600" : "text-amber-300"}>
              Hotline 1900 123 456
            </a>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { useToast } from "../ToastProvider";
import { subscribeNewsletter } from "../../services/api";

export default function HomeFooter() {
  const showToast = useToast();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setSending(true);
    try {
      await subscribeNewsletter(email);
      showToast("success", "Đã đăng ký nhận tin — cảm ơn bạn!");
      setEmail("");
    } catch (err) {
      showToast("error", err.message || "Gửi thất bại");
    } finally {
      setSending(false);
    }
  }

  return (
    <footer className="border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 text-white">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 text-sm font-black">
                T
              </span>
              <span className="text-lg font-bold">VietTravel Booking</span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-400">
              Nền tảng đặt tour kết nối trực tiếp với hệ thống quản lý — minh bạch giá, an toàn thanh toán.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Khám phá</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link href="/tours" className="hover:text-white">
                  Tất cả tour
                </Link>
              </li>
              <li>
                <Link href="/tours?scope=DOMESTIC" className="hover:text-white">
                  Trong nước
                </Link>
              </li>
              <li>
                <Link href="/tours?scope=INTERNATIONAL" className="hover:text-white">
                  Quốc tế
                </Link>
              </li>
              <li>
                <Link href="/pass-market" className="hover:text-white">
                  Pass Market
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Liên hệ</h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a href="tel:1900123456" className="hover:text-white">
                  Hotline: 1900 123 456
                </a>
              </li>
              <li>
                <a href="mailto:support@travelviet.local" className="hover:text-white">
                  support@travelviet.local
                </a>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Form liên hệ
                </Link>
              </li>
            </ul>
            <div className="mt-4 flex gap-3">
              {["fb", "ig", "yt"].map((s) => (
                <span
                  key={s}
                  className="flex h-9 w-9 cursor-default items-center justify-center rounded-full bg-slate-800 text-xs font-bold text-slate-400"
                  title={s}
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">Bản tin</h3>
            <p className="mt-4 text-sm text-slate-400">Nhận ưu đãi qua API newsletter.</p>
            <form onSubmit={onSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email của bạn"
                className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
              <button
                type="submit"
                disabled={sending}
                className="rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow disabled:opacity-60"
              >
                {sending ? "…" : "Đăng ký"}
              </button>
            </form>
          </div>
        </div>
        <p className="mt-12 border-t border-slate-800 pt-8 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} VietTravel Booking — kết nối API.
        </p>
      </div>
    </footer>
  );
}

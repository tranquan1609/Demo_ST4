"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAdminDashboard } from "../../services/api";
import { formatMoney } from "../../lib/format";
import { useToast } from "../../components/ToastProvider";
import AdminStatCard from "../../components/admin/AdminStatCard";
import AdminRecentBookingsTable from "../../components/admin/AdminRecentBookingsTable";
import DashboardCharts from "../../components/admin/DashboardCharts";
import AdminDashboardSkeleton from "../../components/admin/AdminDashboardSkeleton";
import Alert from "../../components/ui/Alert";

const QUICK_ACTIONS = [
  {
    href: "/admin/locations",
    title: "Quản lý địa điểm",
    desc: "Thêm/sửa địa điểm, hình ảnh mô tả.",
  },
  {
    href: "/admin/tours",
    title: "Quản lý tour",
    desc: "Tạo tour, giá, phạm vi trong/ngoài nước.",
  },
  {
    href: "/admin/schedules",
    title: "Lịch khởi hành",
    desc: "Các đợt tour: ngày bắt đầu–kết thúc, số chỗ, ghi chú.",
  },
  {
    href: "/admin/tour-itineraries",
    title: "Lịch trình tour",
    desc: "Chương trình theo ngày (Ngày 1, 2…) — khác lịch khởi hành.",
  },
  {
    href: "/admin/bookings",
    title: "Quản lý đặt tour",
    desc: "Theo dõi đặt chỗ, cập nhật trạng thái.",
  },
  {
    href: "/admin/promotions",
    title: "Khuyến mãi",
    desc: "Mã giảm giá, thời hạn, giới hạn lượt.",
  },
  {
    href: "/admin/rewards",
    title: "Đổi quà",
    desc: "Duyệt yêu cầu đổi thưởng của khách.",
  },
];

function IconBook() {
  return (
    <svg className="h-6 w-6 text-brand-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
      <path strokeLinecap="round" d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
    </svg>
  );
}

export default function AdminPage() {
  const showToast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      setError("");
      try {
        const r = await getAdminDashboard();
        if (!c) setData(r);
      } catch (e) {
        if (!c) {
          setError(e.message || "Không tải được dashboard");
          setData(null);
          showToast("error", e.message || "API dashboard lỗi");
        }
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  const stats = data?.stats;

  if (loading) {
    return (
      <div className="p-4 md:p-6">
        <div className="mb-8 h-10 w-64 animate-pulse rounded-lg bg-slate-200" />
        <AdminDashboardSkeleton />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <div className="mb-8">
        <h1 className="text-2xl font-black text-slate-900">Bảng điều khiển</h1>
        <p className="mt-1 text-slate-600">Tổng quan hệ thống — dữ liệu từ API `/api/admin/dashboard`.</p>
      </div>

      {error ? (
        <div className="mb-6">
          <Alert type="error">{error}</Alert>
        </div>
      ) : null}

      {stats ? (
        <section className="mb-10">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">Thống kê</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <AdminStatCard
              title="Tổng booking"
              value={stats.totalBookings}
              accent="brand"
              icon={<IconBook />}
            />
            <AdminStatCard title="Đã xác nhận" value={stats.confirmed} accent="emerald" />
            <AdminStatCard title="Hoàn thành" value={stats.completed} accent="slate" />
            <AdminStatCard title="Đã hủy" value={stats.cancelled} accent="rose" />
            <AdminStatCard title="Tổng người dùng" value={stats.users} accent="violet" />
            <AdminStatCard title="Tổng tour" value={stats.tours} accent="slate" />
          </div>
          <div className="mt-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wide text-slate-500">Tổng doanh thu đã thanh toán</p>
              <p className="mt-1 text-2xl font-black text-emerald-600">{formatMoney(stats.totalRevenuePaid)}</p>
            </div>
          </div>
        </section>
      ) : null}

      <section className="mb-10">
        <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">Thao tác nhanh</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACTIONS.map((a) => (
            <div
              key={a.href}
              className="group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-md"
            >
              <h3 className="font-bold text-slate-900">{a.title}</h3>
              <p className="mt-2 text-sm text-slate-600">{a.desc}</p>
              <Link
                href={a.href}
                className="mt-4 inline-flex rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition group-hover:bg-brand-600"
              >
                Mở quản lý
              </Link>
            </div>
          ))}
        </div>
      </section>

      {data ? (
        <section className="mb-10">
          <h2 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-500">Biểu đồ</h2>
          <DashboardCharts revenueByMonth={data.revenueByMonth} bookingStatusChart={data.bookingStatusChart} />
        </section>
      ) : null}

      <section className="mb-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wide text-slate-500">Booking gần đây</h2>
            <p className="text-xs text-slate-500">10 bản ghi mới nhất từ dashboard API.</p>
          </div>
          <Link href="/admin/bookings" className="text-sm font-bold text-brand-600 hover:underline">
            Xem tất cả →
          </Link>
        </div>
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <AdminRecentBookingsTable rows={data?.recentBookings} loading={false} />
        </div>
      </section>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";
import { formatDate, formatMoney, idStr } from "../../../../lib/format";
import Card from "../../../../components/ui/Card";
import Spinner from "../../../../components/ui/Spinner";
import Alert from "../../../../components/ui/Alert";
import Button from "../../../../components/ui/Button";
import { Select } from "../../../../components/ui/Input";
import { useToast } from "../../../../components/ToastProvider";

export default function AdminBookingDetailPage({ params }) {
  const showToast = useToast();
  const id = params.id;
  const [b, setB] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [cancelReason, setCancelReason] = useState("USER");

  async function load() {
    setLoading(true);
    try {
      const d = await api(`/admin/bookings/${id}`, { auth: true });
      setB(d);
    } catch {
      setB(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [id]);

  async function setStatus(status) {
    setBusy(true);
    try {
      await api(`/admin/bookings/${id}/status`, {
        method: "PATCH",
        auth: true,
        body: { status, cancelReason: status === "CANCELLED" ? cancelReason : undefined },
      });
      showToast("success", "Đã cập nhật trạng thái");
      await load();
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner />;
  if (!b)
    return (
      <Alert type="error">
        Không tìm thấy booking.{" "}
        <Link href="/admin/bookings" className="underline">
          Quay lại
        </Link>
      </Alert>
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Booking #{idStr(b.id)}</h1>
        <Link href="/admin/bookings" className="text-sm text-brand-600 hover:underline">
          ← Danh sách
        </Link>
      </div>

      <Card title="Thông tin" subtitle={b.status}>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Khách</dt>
            <dd>
              {b.user?.username} ({b.user?.email})
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Tour</dt>
            <dd>{b.schedule?.tour?.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Lịch</dt>
            <dd>
              {formatDate(b.schedule?.startDate)} — {formatDate(b.schedule?.endDate)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Giá</dt>
            <dd>
              {formatMoney(b.totalPrice)} - {formatMoney(b.discountAmount)} ={" "}
              <span className="font-semibold text-brand-700">{formatMoney(b.finalPrice)}</span>
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Thanh toán</dt>
            <dd>
              {b.payment?.status} {b.payment?.transactionRef ? `· ${b.payment.transactionRef}` : ""}
            </dd>
          </div>
        </dl>
      </Card>

      <Card title="Thao tác admin">
        <div className="mb-4 max-w-md">
          <Select
            id="reason"
            label="Lý do hoàn (khi hủy)"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
          >
            <option value="USER">USER</option>
            <option value="SYSTEM_COMPANY">SYSTEM_COMPANY (hoàn 100%)</option>
            <option value="WEATHER">WEATHER (hoàn 100%)</option>
          </Select>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" loading={busy} onClick={() => setStatus("CONFIRMED")}>
            CONFIRMED
          </Button>
          <Button type="button" variant="secondary" loading={busy} onClick={() => setStatus("COMPLETED")}>
            COMPLETED
          </Button>
          <Button type="button" variant="danger" loading={busy} onClick={() => setStatus("CANCELLED")}>
            CANCELLED
          </Button>
        </div>
      </Card>
    </div>
  );
}

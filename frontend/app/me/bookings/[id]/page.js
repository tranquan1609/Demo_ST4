"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";
import { formatDate, formatMoney, idStr } from "../../../../lib/format";
import Card from "../../../../components/ui/Card";
import Spinner from "../../../../components/ui/Spinner";
import Alert from "../../../../components/ui/Alert";
import Button from "../../../../components/ui/Button";
import { useToast } from "../../../../components/ToastProvider";

export default function BookingDetailPage({ params }) {
  const showToast = useToast();
  const [b, setB] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    try {
      const d = await api(`/me/bookings/${params.id}`, { auth: true });
      setB(d);
      setError("");
    } catch (e) {
      setError(e.message);
      setB(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [params.id]);

  async function cancel() {
    setBusy(true);
    try {
      await api(`/me/bookings/${params.id}/cancel`, { method: "POST", auth: true });
      showToast("success", "Đã gửi yêu cầu huỷ. Admin sẽ xử lý.");
      await load();
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner label="Đang tải…" />;
  if (error || !b)
    return (
      <Alert type="error">
        {error || "Không tìm thấy đơn"}{" "}
        <Link href="/me/bookings" className="underline">
          Quay lại
        </Link>
      </Alert>
    );

  const canPay = b.status === "PENDING" && b.payment?.status === "PENDING";
  const canCancel = b.status === "PENDING" || b.status === "CONFIRMED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Đơn #{idStr(b.id)}</h1>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium">{b.status}</span>
      </div>

      <Card title="Tour & lịch">
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Tour</dt>
            <dd className="font-medium">{b.schedule?.tour?.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Khởi hành</dt>
            <dd>
              {formatDate(b.schedule?.startDate)} — {formatDate(b.schedule?.endDate)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Số khách</dt>
            <dd>{b.partySize}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Tổng / Giảm / Thanh toán</dt>
            <dd>
              {formatMoney(b.totalPrice)} / {formatMoney(b.discountAmount)} /{" "}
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

      <div className="flex flex-wrap gap-3">
        {canPay ? (
          <Link
            href={`/booking/payment/${b.id}`}
            className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Thanh toán
          </Link>
        ) : null}
        <Link
          href={`/me/bookings/${b.id}/ticket`}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium hover:bg-slate-50"
        >
          Vé & Pass Market
        </Link>
        {canCancel ? (
          <Button type="button" variant="secondary" loading={busy} onClick={cancel}>
            Yêu cầu huỷ đơn
          </Button>
        ) : null}
        <Link href="/me/bookings" className="self-center text-sm text-slate-600 hover:underline">
          ← Danh sách đơn
        </Link>
      </div>
    </div>
  );
}

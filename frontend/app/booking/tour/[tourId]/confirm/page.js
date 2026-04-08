"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api } from "../../../../../lib/api";
import { formatDate, formatMoney, idStr } from "../../../../../lib/format";
import Card from "../../../../../components/ui/Card";
import Spinner from "../../../../../components/ui/Spinner";
import Alert from "../../../../../components/ui/Alert";
import Button from "../../../../../components/ui/Button";
import Input from "../../../../../components/ui/Input";
import { useToast } from "../../../../../components/ToastProvider";

export default function BookingConfirmPage({ params }) {
  const router = useRouter();
  const showToast = useToast();
  const search = useSearchParams();
  const tourId = params.tourId;
  const scheduleId = search.get("scheduleId");
  const partySize = Math.max(1, Number(search.get("partySize") || 1));
  const promoCode = search.get("promoCode") || "";

  const [tour, setTour] = useState(null);
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      if (!scheduleId) return;
      setLoading(true);
      try {
        const t = await api(`/tours/${tourId}`);
        if (!c) setTour(t);
      } catch (e) {
        if (!c) setError(e.message);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [tourId, scheduleId]);

  const schedule = useMemo(() => {
    if (!tour?.schedules) return null;
    return tour.schedules.find((s) => idStr(s.id) === String(scheduleId));
  }, [tour, scheduleId]);

  const totalPrice = tour ? Number(tour.price) * partySize : 0;
  /* Client-side estimate only; server recomputes with promo rules */
  const discountHint = promoCode ? "Mã sẽ được kiểm tra khi gửi đơn." : "Không áp dụng mã.";

  async function submit(e) {
    e.preventDefault();
    if (!scheduleId) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await api(`/bookings/tour/${tourId}/submit`, {
        method: "POST",
        auth: true,
        body: {
          scheduleId,
          partySize,
          promoCode: promoCode || undefined,
          note: note || undefined,
        },
      });
      const bid = res.booking?.id;
      showToast("success", "Tạo đơn thành công. Chuyển sang thanh toán.");
      router.push(`/booking/payment/${bid}`);
    } catch (err) {
      setError(err.message);
      showToast("error", err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (!scheduleId) {
    return (
      <Alert type="error">
        Thiếu scheduleId.{" "}
        <Link className="underline" href={`/booking/tour/${tourId}/promo`}>
          Quay lại
        </Link>
      </Alert>
    );
  }
  if (loading) return <Spinner />;
  if (error && !tour) return <Alert type="error">{error}</Alert>;
  if (!schedule)
    return (
      <Alert type="error">
        Lịch không hợp lệ.{" "}
        <Link className="underline" href={`/booking/tour/${tourId}`}>
          Chọn lại
        </Link>
      </Alert>
    );

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Xác nhận đặt tour</h1>
      <Card title={tour.name}>
        <dl className="grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Lịch</dt>
            <dd className="font-medium">
              {formatDate(schedule.startDate)} — {formatDate(schedule.endDate)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500">Số khách</dt>
            <dd className="font-medium">{partySize}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Chỗ còn</dt>
            <dd className="font-medium">{schedule.slots}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Mã KM</dt>
            <dd className="font-medium">{promoCode || "—"}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-slate-500">Tạm tính (chưa trừ KM)</dt>
            <dd className="text-lg font-semibold text-brand-700">{formatMoney(totalPrice)}</dd>
            <p className="text-xs text-slate-500">{discountHint}</p>
          </div>
        </dl>
        <form onSubmit={submit} className="mt-6 space-y-4">
          {error ? <Alert type="error">{error}</Alert> : null}
          <Input
            id="note"
            label="Ghi chú (tuỳ chọn)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <div className="flex flex-wrap gap-3">
            <Button type="submit" loading={submitting}>
              Gửi đơn & thanh toán
            </Button>
            <Link
              href={`/booking/tour/${tourId}/promo?scheduleId=${scheduleId}&partySize=${partySize}`}
              className="self-center text-sm text-slate-600 hover:underline"
            >
              ← Sửa mã / số khách
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

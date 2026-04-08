"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../../../../lib/api";
import { formatMoney } from "../../../../../lib/format";
import Card from "../../../../../components/ui/Card";
import Spinner from "../../../../../components/ui/Spinner";
import Alert from "../../../../../components/ui/Alert";
import Button from "../../../../../components/ui/Button";
import Input from "../../../../../components/ui/Input";

export default function BookingPromoPage({ params }) {
  const router = useRouter();
  const search = useSearchParams();
  const scheduleId = search.get("scheduleId");
  const tourId = params.tourId;
  const [tour, setTour] = useState(null);
  const [partySize, setPartySize] = useState(() => {
    const p = search.get("partySize");
    return p ? Math.max(1, Number(p) || 1) : 1;
  });
  const [promoCode, setPromoCode] = useState(() => search.get("promoCode") || "");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const p = search.get("partySize");
    if (p) setPartySize(Math.max(1, Number(p) || 1));
    const pr = search.get("promoCode");
    if (pr != null) setPromoCode(pr);
  }, [search]);

  useEffect(() => {
    if (!scheduleId) setError("Thiếu scheduleId. Quay lại bước chọn lịch.");
  }, [scheduleId]);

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

  if (!scheduleId) {
    return (
      <Alert type="error" title="Thiếu thông tin">
        <Link href={`/booking/tour/${tourId}`} className="text-brand-600 underline">
          ← Chọn lịch
        </Link>
      </Alert>
    );
  }
  if (loading) return <Spinner />;
  if (error && !tour)
    return (
      <Alert type="error">
        {error}{" "}
        <Link href={`/booking/tour/${tourId}`} className="underline">
          Quay lại
        </Link>
      </Alert>
    );

  function next() {
    const q = new URLSearchParams({
      scheduleId,
      partySize: String(Math.max(1, Number(partySize) || 1)),
    });
    if (promoCode.trim()) q.set("promoCode", promoCode.trim());
    router.push(`/booking/tour/${tourId}/confirm?${q.toString()}`);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Mã khuyến mãi & số khách</h1>
      <Card title={tour?.name} subtitle={`Giá gốc: ${formatMoney(tour?.price)} / khách`}>
        <Input
          id="party"
          label="Số khách"
          type="number"
          min={1}
          value={partySize}
          onChange={(e) => setPartySize(e.target.value)}
        />
        <Input
          id="promo"
          label="Mã khuyến mãi (tuỳ chọn)"
          placeholder="Để trống nếu không dùng"
          value={promoCode}
          onChange={(e) => setPromoCode(e.target.value)}
        />
        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={next}>
            Xem xác nhận & tổng tiền
          </Button>
          <Link
            href={`/booking/tour/${tourId}`}
            className="self-center text-sm text-slate-600 hover:text-slate-900"
          >
            ← Đổi lịch
          </Link>
        </div>
      </Card>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";
import { formatDate, formatMoney, idStr } from "../../../../lib/format";
import Card from "../../../../components/ui/Card";
import Spinner from "../../../../components/ui/Spinner";
import Alert from "../../../../components/ui/Alert";
import Button from "../../../../components/ui/Button";

export default function BookingSelectSchedulePage({ params }) {
  const router = useRouter();
  const tourId = params.tourId;
  const [tour, setTour] = useState(null);
  const [pick, setPick] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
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
  }, [tourId]);

  if (loading) return <Spinner label="Đang tải tour…" />;
  if (error || !tour)
    return (
      <Alert type="error" title="Không mở được bước đặt tour">
        {error || "Tour không tồn tại"}{" "}
        <Link href="/tours" className="font-medium text-brand-600 underline">
          Về danh sách
        </Link>
      </Alert>
    );

  const schedules = [...(tour.schedules || [])].sort(
    (a, b) => new Date(a.startDate) - new Date(b.startDate),
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Chọn lịch</h1>
        <p className="text-slate-600">
          {tour.name} — <span className="font-semibold text-brand-700">{formatMoney(tour.price)}</span> / khách
        </p>
      </div>

      <Card title="Lịch còn chỗ" subtitle="Chọn một lịch để tiếp tục nhập mã khuyến mãi.">
        {schedules.length === 0 ? (
          <p className="text-slate-500">Không có lịch.</p>
        ) : (
          <ul className="space-y-2">
            {schedules.map((s) => (
              <li key={idStr(s.id)}>
                <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 p-3 hover:bg-slate-50">
                  <input
                    type="radio"
                    name="schedule"
                    value={idStr(s.id)}
                    checked={pick === idStr(s.id)}
                    onChange={() => setPick(idStr(s.id))}
                    className="h-4 w-4 text-brand-600"
                  />
                  <div className="flex-1 text-sm">
                    <div className="font-medium text-slate-900">
                      {formatDate(s.startDate)} → {formatDate(s.endDate)}
                    </div>
                    <div className="text-slate-600">Còn {s.slots} chỗ</div>
                  </div>
                </label>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-4">
          <Button
            type="button"
            disabled={!pick}
            onClick={() =>
              pick && router.push(`/booking/tour/${tourId}/promo?scheduleId=${encodeURIComponent(pick)}`)
            }
          >
            Tiếp theo: mã khuyến mãi
          </Button>
        </div>
      </Card>
    </div>
  );
}

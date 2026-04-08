"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";
import { formatMoney, idStr } from "../../../../lib/format";
import Card from "../../../../components/ui/Card";
import Spinner from "../../../../components/ui/Spinner";
import Alert from "../../../../components/ui/Alert";
import Button from "../../../../components/ui/Button";

export default function PaymentPage({ params }) {
  const router = useRouter();
  const bookingId = params.bookingId;
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      try {
        const d = await api(`/me/bookings/${bookingId}`, { auth: true });
        if (!c) setData(d);
      } catch (e) {
        if (!c) setError(e.message);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [bookingId]);

  if (loading) return <Spinner label="Đang tải thông tin thanh toán…" />;
  if (error || !data)
    return (
      <Alert type="error" title="Không mở được trang thanh toán">
        {error || "Không tìm thấy booking"}{" "}
        <Link href="/me/bookings" className="underline">
          Về đơn của tôi
        </Link>
      </Alert>
    );

  const booking = data;
  const payment = booking?.payment;
  const badStatus = booking?.status !== "PENDING";

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Thanh toán</h1>
      <Card title={`Đơn #${idStr(booking?.id)}`} subtitle={booking?.status}>
        {badStatus ? (
          <Alert type="warning">
            Đơn không ở trạng thái chờ thanh toán.{" "}
            <Link href={`/me/bookings/${bookingId}`} className="font-medium underline">
              Xem chi tiết
            </Link>
          </Alert>
        ) : (
          <>
            <p className="text-sm text-slate-600">
              Số tiền: <span className="font-semibold text-brand-700">{formatMoney(payment?.amount)}</span>
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Mã giao dịch (dán vào bước xác nhận):{" "}
              <code className="rounded bg-slate-100 px-2 py-1 text-slate-900">{payment?.transactionRef || "—"}</code>
            </p>
            <div className="mt-4">
              <Button type="button" onClick={() => router.push(`/booking/payment/${bookingId}/confirm`)}>
                Xác nhận đã chuyển khoản
              </Button>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}

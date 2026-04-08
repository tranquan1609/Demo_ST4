"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api } from "../../../../../lib/api";
import { idStr } from "../../../../../lib/format";
import Card from "../../../../../components/ui/Card";
import Spinner from "../../../../../components/ui/Spinner";
import Alert from "../../../../../components/ui/Alert";
import Button from "../../../../../components/ui/Button";
import Input from "../../../../../components/ui/Input";
import { useToast } from "../../../../../components/ToastProvider";

export default function PaymentConfirmPage({ params }) {
  const router = useRouter();
  const showToast = useToast();
  const bookingId = params.bookingId;
  const [code, setCode] = useState("");
  const [refDefault, setRefDefault] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const booking = await api(`/me/bookings/${bookingId}`, { auth: true });
        const ref = booking?.payment?.transactionRef;
        if (!c && ref) {
          setRefDefault(ref);
          setCode(ref);
        }
      } catch {
        /* ignore — user can paste manually */
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [bookingId]);

  async function submit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api(`/payments/${bookingId}/confirm`, {
        method: "POST",
        auth: true,
        body: { paymentCode: code.trim() },
      });
      showToast("success", "Thanh toán thành công");
      router.push("/me/bookings");
    } catch (err) {
      setError(err.message);
      showToast("error", err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Xác nhận thanh toán</h1>
      <Card title={`Booking #${idStr(bookingId)}`} subtitle="Nhập đúng mã giao dịch (transaction ref).">
        {loading ? <Spinner className="h-6 w-6" /> : null}
        <form onSubmit={submit} className="space-y-4">
          {error ? <Alert type="error">{error}</Alert> : null}
          <Input
            id="code"
            label="Mã thanh toán"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={refDefault || "MOMO-..."}
            required
          />
          <p className="text-xs text-slate-500">
            API trả lỗi dạng: <code>codeInvalid</code>, <code>paidOrCancelled</code>, <code>alreadyPaid</code>… trong
            thông báo.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" loading={submitting}>
              Xác nhận
            </Button>
            <Link href={`/booking/payment/${bookingId}`} className="self-center text-sm text-slate-600 hover:underline">
              ← Quay lại
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

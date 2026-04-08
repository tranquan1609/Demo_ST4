"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { formatDate, formatMoney, idStr } from "../../../lib/format";
import Card from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import Alert from "../../../components/ui/Alert";

const statusTone = {
  PENDING: "bg-amber-100 text-amber-900",
  CONFIRMED: "bg-emerald-100 text-emerald-900",
  CANCELLED: "bg-slate-200 text-slate-800",
  COMPLETED: "bg-indigo-100 text-indigo-900",
};

export default function MyBookingsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      try {
        const list = await api("/bookings/me", { auth: true });
        if (!c) setRows(Array.isArray(list) ? list : []);
      } catch (e) {
        if (!c) setError(e.message);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, []);

  if (loading) return <Spinner label="Đang tải đơn đặt…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Đơn đặt của tôi</h1>
        <p className="text-slate-600">Theo dõi trạng thái, thanh toán và vé.</p>
      </div>
      {error ? <Alert type="error">{error}</Alert> : null}
      {rows.length === 0 && !error ? (
        <Card>
          <p className="text-slate-600">Chưa có đơn.</p>
          <Link href="/tours" className="mt-2 inline-block text-sm font-medium text-brand-600 hover:underline">
            Đặt tour ngay
          </Link>
        </Card>
      ) : (
        <ul className="space-y-3">
          {rows.map((b) => (
            <li key={idStr(b.id)}>
              <Card className="transition hover:shadow-md" padding>
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900">Đơn #{idStr(b.id)}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusTone[b.status] || "bg-slate-100"}`}
                      >
                        {b.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{b.schedule?.tour?.name}</p>
                    <p className="text-sm text-slate-500">
                      {formatDate(b.schedule?.startDate)} — {formatMoney(b.finalPrice)}
                    </p>
                  </div>
                  <Link
                    href={`/me/bookings/${b.id}`}
                    className="shrink-0 rounded-lg bg-brand-600 px-4 py-2 text-center text-sm font-medium text-white hover:bg-brand-700"
                  >
                    Chi tiết
                  </Link>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

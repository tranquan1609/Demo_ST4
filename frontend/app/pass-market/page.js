"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { formatMoney, idStr } from "../../lib/format";
import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import Alert from "../../components/ui/Alert";

export default function PassMarketPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const r = await api("/pass-market");
        if (!c) setRows(Array.isArray(r) ? r : []);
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

  if (loading) return <Spinner label="Đang tải Pass Market…" />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Pass Market</h1>
        <p className="text-slate-600">Vé thứ cấp — thanh toán bằng ví nội bộ.</p>
      </div>
      {error ? <Alert type="error">{error}</Alert> : null}
      {rows.length === 0 && !error ? (
        <Card>Chưa có tin đăng bán.</Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {rows.map((x) => (
            <li key={idStr(x.id)}>
              <Card
                title={formatMoney(x.listPrice)}
                subtitle={`Người bán: ${x.seller?.username || "—"}`}
              >
                <p className="text-sm text-slate-600">
                  {x.booking?.schedule?.tour?.name || "Tour"} · Khởi hành:{" "}
                  {x.booking?.schedule?.startDate
                    ? new Date(x.booking.schedule.startDate).toLocaleDateString("vi-VN")
                    : "—"}
                </p>
                <Link
                  href={`/pass-market/${x.id}`}
                  className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline"
                >
                  Xem chi tiết →
                </Link>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

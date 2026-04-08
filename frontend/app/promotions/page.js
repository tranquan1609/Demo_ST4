"use client";

import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { formatDate, formatMoney } from "../../lib/format";
import Card from "../../components/ui/Card";
import Spinner from "../../components/ui/Spinner";
import Alert from "../../components/ui/Alert";

export default function PromotionsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const r = await api("/promotions");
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

  if (loading) return <Spinner label="Đang tải khuyến mãi…" />;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Khuyến mãi</h1>
      {error ? <Alert type="error">{error}</Alert> : null}
      {rows.length === 0 && !error ? (
        <Card>Hiện không có mã khuyến mãi hiệu lực.</Card>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {rows.map((p) => (
            <li key={String(p.id)}>
              <Card title={p.code} subtitle={`Hết hạn: ${formatDate(p.expiryDate)}`}>
                <p className="text-sm text-slate-600">
                  Loại: {p.discountType} · Giá trị:{" "}
                  {p.discountType === "PERCENT" ? `${p.discountValue}%` : formatMoney(p.discountValue)}
                </p>
                {p.minOrderAmount ? (
                  <p className="mt-1 text-sm text-slate-500">Đơn tối thiểu: {formatMoney(p.minOrderAmount)}</p>
                ) : null}
                {p.maxDiscountAmount ? (
                  <p className="text-sm text-slate-500">Tối đa giảm: {formatMoney(p.maxDiscountAmount)}</p>
                ) : null}
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { formatDate, formatMoney, idStr } from "../../../lib/format";
import Card from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import { useToast } from "../../../components/ToastProvider";

export default function PassMarketDetailPage({ params }) {
  const showToast = useToast();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const d = await api(`/pass-market/${params.id}`);
        if (!c) setItem(d);
      } catch {
        if (!c) setItem(null);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [params.id]);

  async function buy() {
    setBuying(true);
    try {
      await api(`/pass-market/${params.id}/buy`, { method: "POST", auth: true });
      showToast("success", "Mua thành công");
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setBuying(false);
    }
  }

  if (loading) return <Spinner />;
  if (!item)
    return (
      <Alert type="error">
        Không tìm thấy tin.{" "}
        <Link href="/pass-market" className="underline">
          Về danh sách
        </Link>
      </Alert>
    );

  const b = item.booking;
  const tour = b?.schedule?.tour;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Chi tiết listing #{idStr(item.id)}</h1>
      <Card title={formatMoney(item.listPrice)} subtitle={`Trạng thái: ${item.status}`}>
        <dl className="space-y-2 text-sm">
          <div>
            <dt className="text-slate-500">Người bán</dt>
            <dd className="font-medium">{item.seller?.username}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Tour</dt>
            <dd>{tour?.name}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Lịch</dt>
            <dd>
              {formatDate(b?.schedule?.startDate)} — {formatDate(b?.schedule?.endDate)}
            </dd>
          </div>
        </dl>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button type="button" loading={buying} onClick={buy} disabled={item.status !== "LISTED"}>
            Mua (trừ ví)
          </Button>
          <Link href="/pass-market" className="self-center text-sm text-slate-600 hover:underline">
            ← Danh sách
          </Link>
        </div>
        {item.status !== "LISTED" ? (
          <p className="mt-3 text-sm text-amber-800">Tin không còn ở trạng thái LISTED.</p>
        ) : null}
      </Card>
    </div>
  );
}

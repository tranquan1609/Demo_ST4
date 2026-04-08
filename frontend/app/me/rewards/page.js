"use client";

import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { idStr } from "../../../lib/format";
import Card from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { useToast } from "../../../components/ToastProvider";

function rewardStatusVi(s) {
  const u = String(s || "").toUpperCase();
  if (u === "PENDING") return "Chờ xử lý";
  if (u === "COMPLETED") return "Hoàn tất";
  if (u === "CANCELLED") return "Đã hủy";
  return s || "—";
}

export default function RewardsPage() {
  const showToast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [noteByGift, setNoteByGift] = useState({});
  const [busyId, setBusyId] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const r = await api("/rewards", { auth: true });
      setData(r);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function redeem(giftId) {
    setBusyId(idStr(giftId));
    try {
      await api("/rewards/redeem", {
        method: "POST",
        auth: true,
        body: { giftId, deliveryNote: noteByGift[idStr(giftId)] || undefined },
      });
      showToast("success", "Đổi quà thành công");
      await load();
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setBusyId(null);
    }
  }

  if (loading) return <Spinner />;
  if (!data?.me) return <Alert type="error">Không tải được dữ liệu đổi thưởng.</Alert>;

  const gifts = data.gifts || [];
  const redemptions = data.redemptions || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Đổi thưởng</h1>
        <p className="text-slate-600">
          Điểm hiện có: <span className="font-semibold text-brand-700">{data.me.points}</span>
        </p>
      </div>

      <Card title="Quà có thể đổi" subtitle={`${gifts.length} quà đang mở`}>
        {gifts.length === 0 ? (
          <p className="text-slate-500">Hiện không có quà.</p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {gifts.map((g) => (
              <li key={idStr(g.id)} className="rounded-xl border border-slate-200 p-4">
                <h3 className="font-semibold text-slate-900">{g.name}</h3>
                <p className="mt-1 text-sm text-slate-600 line-clamp-3">{g.description || "—"}</p>
                <p className="mt-2 text-sm font-medium text-brand-700">
                  {g.pointsCost} điểm · Còn {g.stock}
                </p>
                <Input
                  id={`note-${idStr(g.id)}`}
                  label="Ghi chú giao hàng (tuỳ chọn)"
                  value={noteByGift[idStr(g.id)] || ""}
                  onChange={(e) =>
                    setNoteByGift((prev) => ({ ...prev, [idStr(g.id)]: e.target.value }))
                  }
                />
                <Button
                  type="button"
                  loading={busyId === idStr(g.id)}
                  disabled={g.stock <= 0 || data.me.points < g.pointsCost}
                  onClick={() => redeem(g.id)}
                >
                  Đổi quà
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Lịch sử đổi" subtitle={`${redemptions.length} bản ghi`}>
        {redemptions.length === 0 ? (
          <p className="text-slate-500">Chưa có.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {redemptions.map((r) => (
              <li key={idStr(r.id)} className="py-3 text-sm">
                <div className="font-medium">{r.gift?.name}</div>
                <div className="text-slate-600">
                  {rewardStatusVi(r.status)} · {r.pointsSpent} điểm
                </div>
                {r.deliveryNote ? <div className="text-slate-500">Ghi chú: {r.deliveryNote}</div> : null}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

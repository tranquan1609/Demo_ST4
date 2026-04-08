"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../../../lib/api";
import { formatMoney, idStr } from "../../../../../lib/format";
import Card from "../../../../../components/ui/Card";
import Spinner from "../../../../../components/ui/Spinner";
import Alert from "../../../../../components/ui/Alert";
import Button from "../../../../../components/ui/Button";
import Input from "../../../../../components/ui/Input";
import { useToast } from "../../../../../components/ToastProvider";

export default function TicketPage({ params }) {
  const showToast = useToast();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ listPrice: "", passQuantity: 1 });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  async function load() {
    setLoading(true);
    try {
      setData(await api(`/me/bookings/${params.id}/ticket`, { auth: true }));
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [params.id]);

  async function list() {
    setBusy(true);
    try {
      await api(`/me/bookings/${params.id}/ticket/list`, {
        method: "POST",
        auth: true,
        body: { listPrice: form.listPrice, passQuantity: Number(form.passQuantity) || 1 },
      });
      showToast("success", "Đã đăng bán vé");
      await load();
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setBusy(false);
    }
  }

  async function unlist() {
    setBusy(true);
    try {
      await api(`/me/bookings/${params.id}/ticket/unlist`, { method: "POST", auth: true });
      showToast("success", "Đã gỡ tin");
      await load();
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Spinner />;

  const { booking, pass, listing } = data || {};

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Vé · Pass</h1>
      {!data ? (
        <Alert type="error">
          Không tải được dữ liệu.{" "}
          <Link href={`/me/bookings/${params.id}`} className="underline">
            Quay lại đơn
          </Link>
        </Alert>
      ) : (
        <>
          <Card title={`Đơn #${idStr(booking?.id)}`} subtitle={booking?.status}>
            <p className="text-sm text-slate-600">
              Pass code:{" "}
              <code className="rounded bg-slate-100 px-2 py-0.5">{pass?.passCode || "—"}</code>
            </p>
            <p className="mt-2 text-sm text-slate-600">
              Listing: {listing ? `${listing.status} · ${formatMoney(listing.listPrice)}` : "Không có tin đang bán"}
            </p>
          </Card>

          {booking?.status === "CONFIRMED" ? (
            <Card title="Đăng bán trên Pass Market" subtitle="Giá & số vé phải tuân rule backend (tối đa ~70% phần tương ứng).">
              <Input
                id="price"
                label="Giá niêm yết"
                type="number"
                min={0}
                step="0.01"
                value={form.listPrice}
                onChange={(e) => setForm({ ...form, listPrice: e.target.value })}
              />
              <Input
                id="qty"
                label="Số vé / chỗ bán"
                type="number"
                min={1}
                max={booking.partySize}
                value={form.passQuantity}
                onChange={(e) => setForm({ ...form, passQuantity: e.target.value })}
              />
              <div className="flex flex-wrap gap-3">
                <Button type="button" loading={busy} onClick={list}>
                  Đăng bán
                </Button>
                <Button type="button" variant="secondary" loading={busy} onClick={unlist}>
                  Gỡ tin
                </Button>
              </div>
            </Card>
          ) : (
            <Alert type="info">Chỉ đơn CONFIRMED mới đăng bán vé.</Alert>
          )}
          <Link href={`/me/bookings/${params.id}`} className="text-sm text-brand-600 hover:underline">
            ← Chi tiết đơn
          </Link>
        </>
      )}
    </div>
  );
}

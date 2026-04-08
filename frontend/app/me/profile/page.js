"use client";

import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { formatMoney } from "../../../lib/format";
import Card from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import { useToast } from "../../../components/ToastProvider";

export default function ProfilePage() {
  const showToast = useToast();
  const [data, setData] = useState(null);
  const [form, setForm] = useState({ fullName: "", phone: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const u = await api("/me/profile", { auth: true });
        if (!c) {
          setData(u);
          setForm({ fullName: u.fullName || "", phone: u.phone || "" });
        }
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

  async function save(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api("/me/profile", { method: "PATCH", auth: true, body: form });
      showToast("success", "Đã cập nhật hồ sơ");
      const u = await api("/me/profile", { auth: true });
      setData(u);
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <Spinner />;
  if (error && !data) return <Alert type="error">{error}</Alert>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Hồ sơ</h1>
      <Card title="Tài khoản" subtitle={data?.username}>
        <dl className="mb-6 grid gap-2 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-slate-500">Email</dt>
            <dd className="font-medium">{data?.email}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Vai trò</dt>
            <dd>{data?.role}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Điểm thưởng</dt>
            <dd className="font-semibold text-brand-700">{data?.points ?? 0}</dd>
          </div>
          <div>
            <dt className="text-slate-500">Ví</dt>
            <dd>{formatMoney(data?.walletBalance)}</dd>
          </div>
        </dl>
        <form onSubmit={save} className="border-t border-slate-100 pt-6">
          <Input
            id="fullName"
            label="Họ tên"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
          <Input
            id="phone"
            label="Điện thoại"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Button type="submit" loading={saving}>
            Lưu
          </Button>
        </form>
      </Card>
    </div>
  );
}

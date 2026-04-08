"use client";

import { useState } from "react";
import { api } from "../../../lib/api";
import Card from "../../../components/ui/Card";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Alert from "../../../components/ui/Alert";
import { useToast } from "../../../components/ToastProvider";

export default function PasswordPage() {
  const showToast = useToast();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/me/password", {
        method: "POST",
        auth: true,
        body: { currentPassword: form.currentPassword, newPassword: form.newPassword },
      });
      showToast("success", "Đã đổi mật khẩu");
      setForm({ currentPassword: "", newPassword: "" });
    } catch (e) {
      setError(e.message);
      showToast("error", e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Đổi mật khẩu</h1>
      <Card title="Bảo mật">
        <form onSubmit={submit}>
          {error ? (
            <div className="mb-4">
              <Alert type="error">{error}</Alert>
            </div>
          ) : null}
          <Input
            id="cur"
            label="Mật khẩu hiện tại"
            type="password"
            autoComplete="current-password"
            value={form.currentPassword}
            onChange={(e) => setForm({ ...form, currentPassword: e.target.value })}
            required
          />
          <Input
            id="next"
            label="Mật khẩu mới"
            type="password"
            autoComplete="new-password"
            value={form.newPassword}
            onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
            required
          />
          <Button type="submit" loading={loading}>
            Cập nhật
          </Button>
        </form>
      </Card>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../../lib/api";
import { useToast } from "../../../../components/ToastProvider";
import Button from "../../../../components/ui/Button";
import Input from "../../../../components/ui/Input";
import Card from "../../../../components/ui/Card";
import Alert from "../../../../components/ui/Alert";

export default function ConfirmPage() {
  const router = useRouter();
  const showToast = useToast();
  const [form, setForm] = useState({ email: "", code: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/auth/register/confirm", { method: "POST", body: form });
      showToast("success", "Email đã xác minh. Bạn có thể đăng nhập.");
      router.push("/auth/login");
    } catch (err) {
      setError(err.message);
      showToast("error", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card title="Xác minh email" subtitle="Nhập email và mã 6 số đã gửi.">
        <form onSubmit={submit}>
          {error ? (
            <div className="mb-4">
              <Alert type="error">{error}</Alert>
            </div>
          ) : null}
          <Input
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            id="code"
            label="Mã xác minh"
            inputMode="numeric"
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value })}
            required
          />
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Xác nhận
            </Button>
            <Link href="/auth/resend-verification" className="self-center text-sm text-brand-600 hover:underline">
              Gửi lại mã
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "../../../lib/api";
import { useToast } from "../../../components/ToastProvider";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";

export default function ResendVerificationPage() {
  const showToast = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [hint, setHint] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setHint("");
    setLoading(true);
    try {
      const res = await api("/auth/resend-verification", { method: "POST", body: { email } });
      const code = res.data?.verificationCode;
      setHint(
        code ? `Mã mới (dev): ${code}` : "Nếu email hợp lệ và đang chờ xác minh, mã đã được cấp lại.",
      );
      showToast("success", "Đã xử lý yêu cầu gửi lại mã");
    } catch (err) {
      setError(err.message);
      showToast("error", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card title="Gửi lại mã xác minh" subtitle="Dùng email đã đăng ký.">
        <form onSubmit={submit}>
          {error ? (
            <div className="mb-4">
              <Alert type="error">{error}</Alert>
            </div>
          ) : null}
          {hint ? (
            <div className="mb-4">
              <Alert type="info">{hint}</Alert>
            </div>
          ) : null}
          <Input
            id="email"
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Gửi lại mã
            </Button>
            <Link href="/auth/login" className="self-center text-sm text-brand-600 hover:underline">
              Về đăng nhập
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "../../../lib/api";
import { useToast } from "../../../components/ToastProvider";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";

export default function RegisterPage() {
  const showToast = useToast();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);
    try {
      const res = await api("/auth/register", { method: "POST", body: form });
      const code = res.data?.verificationCode;
      setSuccess(
        code
          ? `Mã xác minh (môi trường dev): ${code}. Hãy dùng tại trang xác nhận email.`
          : "Đăng ký thành công. Kiểm tra email để lấy mã xác minh.",
      );
      showToast("success", "Đăng ký thành công");
    } catch (err) {
      setError(err.message || "Đăng ký thất bại");
      showToast("error", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card title="Đăng ký" subtitle="Tạo tài khoản và xác minh email.">
        <form onSubmit={submit}>
          {error ? (
            <div className="mb-4">
              <Alert type="error">{error}</Alert>
            </div>
          ) : null}
          {success ? (
            <div className="mb-4">
              <Alert type="success">{success}</Alert>
            </div>
          ) : null}
          <Input
            id="username"
            label="Tên đăng nhập"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />
          <Input
            id="email"
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
          />
          <Input
            id="password"
            label="Mật khẩu"
            type="password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Đăng ký
            </Button>
            <Link href="/auth/register/confirm" className="text-sm text-brand-600 hover:underline">
              Đã có mã? Xác minh email
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

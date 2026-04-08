"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { api, setToken } from "../../../lib/api";
import { useToast } from "../../../components/ToastProvider";
import Button from "../../../components/ui/Button";
import Input from "../../../components/ui/Input";
import Card from "../../../components/ui/Card";
import Alert from "../../../components/ui/Alert";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const showToast = useToast();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await api("/auth/login", { method: "POST", body: form });
      const token = res.data?.token;
      if (!token) throw new Error("Không nhận được token");
      setToken(token);
      showToast("success", "Đăng nhập thành công");
      const next = searchParams.get("next");
      router.push(next && next.startsWith("/") ? next : "/me/bookings");
    } catch (err) {
      setError(err.message || "Đăng nhập thất bại");
      showToast("error", err.message || "Đăng nhập thất bại");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <Card title="Đăng nhập" subtitle="Sử dụng tài khoản đã kích hoạt email.">
        <form onSubmit={submit} className="space-y-1">
          {error ? (
            <div className="mb-4">
              <Alert type="error">{error}</Alert>
            </div>
          ) : null}
          <Input
            id="username"
            label="Tên đăng nhập"
            autoComplete="username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            required
          />
          <Input
            id="password"
            label="Mật khẩu"
            type="password"
            autoComplete="current-password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <div className="flex flex-wrap gap-3 pt-2">
            <Button type="submit" loading={loading}>
              Đăng nhập
            </Button>
            <Link href="/auth/register" className="self-center text-sm text-brand-600 hover:underline">
              Chưa có tài khoản?
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

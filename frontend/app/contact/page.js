"use client";

import { useState } from "react";
import { api } from "../../lib/api";
import Card from "../../components/ui/Card";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Alert from "../../components/ui/Alert";
import { useToast } from "../../components/ToastProvider";

export default function ContactPage() {
  const showToast = useToast();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState("");

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setDone("");
    try {
      await api("/newsletter", { method: "POST", body: { email } });
      setDone("Cảm ơn bạn đã đăng ký nhận tin.");
      showToast("success", "Đã gửi");
      setEmail("");
    } catch (err) {
      showToast("error", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Liên hệ & Newsletter</h1>
        <p className="text-slate-600">Đăng ký email nhận thông tin (stub backend giống Spring).</p>
      </div>
      <Card title="Đăng ký nhận tin">
        {done ? (
          <Alert type="success">{done}</Alert>
        ) : (
          <form onSubmit={submit}>
            <Input
              id="email"
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" loading={loading}>
              Gửi
            </Button>
          </form>
        )}
      </Card>
    </div>
  );
}

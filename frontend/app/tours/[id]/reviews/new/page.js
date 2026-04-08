"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "../../../../../lib/api";
import Card from "../../../../../components/ui/Card";
import Button from "../../../../../components/ui/Button";
import Input from "../../../../../components/ui/Input";
import Alert from "../../../../../components/ui/Alert";
import { useToast } from "../../../../../components/ToastProvider";

export default function ReviewFormPage({ params }) {
  const router = useRouter();
  const showToast = useToast();
  const [form, setForm] = useState({ rating: 5, comment: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await api(`/tours/${params.id}/reviews`, {
        method: "POST",
        auth: true,
        body: { rating: Number(form.rating), comment: form.comment || undefined },
      });
      showToast("success", "Đã lưu đánh giá");
      router.push(`/tours/${params.id}`);
    } catch (err) {
      setError(err.message);
      showToast("error", err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Viết đánh giá</h1>
      <Card title="Tour" subtitle={`ID ${params.id}`}>
        <form onSubmit={submit}>
          {error ? (
            <div className="mb-4">
              <Alert type="error">{error}</Alert>
            </div>
          ) : null}
          <Input
            id="rating"
            label="Điểm (1–5)"
            type="number"
            min={1}
            max={5}
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
            required
          />
          <div className="mb-4">
            <label htmlFor="comment" className="mb-1 block text-sm font-medium text-slate-700">
              Nhận xét
            </label>
            <textarea
              id="comment"
              rows={4}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30"
              value={form.comment}
              onChange={(e) => setForm({ ...form, comment: e.target.value })}
            />
          </div>
          <div className="flex flex-wrap gap-3">
            <Button type="submit" loading={loading}>
              Gửi
            </Button>
            <Link href={`/tours/${params.id}`} className="self-center text-sm text-slate-600 hover:underline">
              Huỷ
            </Link>
          </div>
        </form>
      </Card>
    </div>
  );
}

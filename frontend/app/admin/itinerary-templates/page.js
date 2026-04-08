"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { idStr } from "../../../lib/format";
import Card from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";

export default function AdminItineraryTemplatesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/admin/itinerary-templates", { auth: true })
      .then(setRows)
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <Spinner />;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Mẫu hành trình</h1>
      <Card title="Danh sách mẫu" subtitle="Dữ liệu từ API quản trị (import Excel/JSON tùy cấu hình backend).">
        <ul className="divide-y divide-slate-100">
          {(Array.isArray(rows) ? rows : []).map((t) => (
            <li key={idStr(t.id)} className="flex flex-wrap items-center justify-between gap-2 py-3">
              <span className="font-medium">{t.name}</span>
              <Link href={`/admin/itinerary-templates/${t.id}`} className="text-sm text-brand-600 hover:underline">
                Chi tiết →
              </Link>
            </li>
          ))}
        </ul>
        <pre className="mt-4 max-h-64 overflow-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
          {JSON.stringify(rows, null, 2)}
        </pre>
      </Card>
    </div>
  );
}

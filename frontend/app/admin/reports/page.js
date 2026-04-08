"use client";

import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import AdminDataView from "../../../components/AdminDataView";
import Spinner from "../../../components/ui/Spinner";

export default function AdminReportsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api("/admin/reports", { auth: true })
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);
  if (loading) return <Spinner />;
  return <AdminDataView title="Báo cáo chi tiết" subtitle="Dữ liệu từ GET /api/admin/reports" data={data} />;
}

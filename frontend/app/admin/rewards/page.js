"use client";

import { useEffect, useState } from "react";
import { api } from "../../../lib/api";
import { idStr } from "../../../lib/format";
import Card from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import Alert from "../../../components/ui/Alert";
import Button from "../../../components/ui/Button";
import { Select } from "../../../components/ui/Input";
import { useToast } from "../../../components/ToastProvider";

export default function AdminRewardsPage() {
  const showToast = useToast();
  const [status, setStatus] = useState("");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);

  async function load() {
    setLoading(true);
    try {
      const r = await api("/admin/rewards", { auth: true, query: { status: status || undefined } });
      setItems(r.items || []);
    } catch {
      setItems([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [status]);

  async function update(id, next) {
    setBusy(idStr(id));
    try {
      await api(`/admin/rewards/${id}/status`, { method: "PATCH", auth: true, body: { status: next } });
      showToast("success", "Đã cập nhật");
      await load();
    } catch (e) {
      showToast("error", e.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Duyệt đổi quà</h1>

      <Card title="Lọc">
        <Select id="st" label="Trạng thái" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Tất cả</option>
          <option value="PENDING">Chờ xử lý</option>
          <option value="COMPLETED">Hoàn tất</option>
          <option value="CANCELLED">Đã hủy</option>
        </Select>
      </Card>

      {loading ? <Spinner /> : null}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">ID</th>
              <th className="px-4 py-3 font-medium">Khách hàng</th>
              <th className="px-4 py-3 font-medium">Quà</th>
              <th className="px-4 py-3 font-medium">Điểm</th>
              <th className="px-4 py-3 font-medium">Trạng thái</th>
              <th className="px-4 py-3 font-medium">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.map((r) => (
              <tr key={idStr(r.id)}>
                <td className="px-4 py-3 font-mono text-xs">{idStr(r.id)}</td>
                <td className="px-4 py-3">{r.user?.username}</td>
                <td className="px-4 py-3">{r.gift?.name}</td>
                <td className="px-4 py-3">{r.pointsSpent}</td>
                <td className="px-4 py-3">
                  {r.status === "PENDING" ? "Chờ xử lý" : r.status === "COMPLETED" ? "Hoàn tất" : r.status === "CANCELLED" ? "Đã hủy" : r.status}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="secondary"
                      className="!px-2 !py-1 text-xs"
                      loading={busy === idStr(r.id)}
                      disabled={r.status === "COMPLETED"}
                      onClick={() => update(r.id, "COMPLETED")}
                    >
                      Hoàn tất
                    </Button>
                    <Button
                      type="button"
                      variant="danger"
                      className="!px-2 !py-1 text-xs"
                      loading={busy === idStr(r.id)}
                      disabled={r.status === "CANCELLED"}
                      onClick={() => update(r.id, "CANCELLED")}
                    >
                      Hủy và hoàn điểm
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!loading && items.length === 0 ? <Alert type="info">Không có yêu cầu đổi quà.</Alert> : null}
    </div>
  );
}

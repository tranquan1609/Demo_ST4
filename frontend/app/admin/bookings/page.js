"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getAdminBookings } from "../../../services/api";
import { formatDate, formatMoney, idStr } from "../../../lib/format";
import Card from "../../../components/ui/Card";
import Spinner from "../../../components/ui/Spinner";
import Alert from "../../../components/ui/Alert";
import CrudTable from "../../../components/admin/crud/CrudTable";
import TableControls from "../../../components/admin/crud/TableControls";
import Pagination from "../../../components/admin/crud/Pagination";
import { useDebouncedValue } from "../../../lib/useDebouncedValue";
import AdminBookingStatusBadge from "../../../components/admin/AdminBookingStatusBadge";

export default function AdminBookingsPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search, 300);
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(10);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let c = false;
    (async () => {
      setLoading(true);
      try {
        const r = await getAdminBookings({
          status: status || undefined,
          search: debouncedSearch || undefined,
          page,
          size,
          sortBy: "createdAt",
          sortDir: "desc",
        });
        if (!c) setData(r);
        setError("");
      } catch (e) {
        if (!c) {
          setError(e.message);
          setData(null);
        }
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [status, page, size, debouncedSearch]);

  useEffect(() => {
    setPage(1);
  }, [status, size, debouncedSearch]);

  const items = data?.items || [];
  const pg = data?.pagination;
  const filteredItems = items.filter((b) => {
    const q = debouncedSearch.trim().toLowerCase();
    if (!q) return true;
    return [b.user?.username, b.user?.fullName, b.schedule?.tour?.name, idStr(b.id)]
      .some((v) => String(v || "").toLowerCase().includes(q));
  });
  const columns = [
    { key: "id", header: "ID", cellClassName: "font-mono text-xs", render: (b) => idStr(b.id) },
    { key: "user", header: "Khách hàng", render: (b) => b.user?.fullName || b.user?.username || "—" },
    { key: "tour", header: "Tour", render: (b) => b.schedule?.tour?.name || "—" },
    { key: "date", header: "Ngày khởi hành", render: (b) => formatDate(b.schedule?.startDate) },
    {
      key: "status",
      header: "Trạng thái",
      render: (b) => <AdminBookingStatusBadge status={b.status} />,
    },
    { key: "price", header: "Giá", render: (b) => formatMoney(b.finalPrice) },
    {
      key: "detail",
      header: "Chi tiết",
      cellClassName: "text-right",
      render: (b) => (
        <Link href={`/admin/bookings/${b.id}`} className="font-medium text-brand-600 hover:underline">
          Chi tiết
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Quản lý đặt tour</h1>
        <p className="text-slate-600">Tìm kiếm, lọc trạng thái và phân trang qua API quản trị.</p>
      </div>

      <Card title="Bộ lọc">
        <TableControls
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder="Tìm theo mã đặt, khách hàng, tour..."
          status={status}
          onStatusChange={setStatus}
          statusOptions={[
            { value: "PENDING", label: "Chờ xử lý" },
            { value: "CONFIRMED", label: "Đã xác nhận" },
            { value: "CANCELLED", label: "Đã hủy" },
            { value: "COMPLETED", label: "Hoàn thành" },
          ]}
          pageSize={size}
          onPageSizeChange={setSize}
        />
      </Card>

      {loading ? <Spinner /> : null}
      {error ? <Alert type="error">{error}</Alert> : null}

      {!loading && !error ? (
        <>
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <CrudTable
              columns={columns}
              data={filteredItems}
              getRowId={(b) => idStr(b.id)}
              emptyTitle="Không có đơn đặt"
              emptyMessage="Không tìm thấy dữ liệu phù hợp."
            />
          </div>
          <Pagination
            page={pg?.page || page}
            totalPages={pg?.totalPages || 1}
            totalItems={pg?.total || filteredItems.length}
            onPageChange={setPage}
          />
        </>
      ) : null}
    </div>
  );
}

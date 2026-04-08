"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";
import Card from "../../../../components/ui/Card";
import Spinner from "../../../../components/ui/Spinner";
import Alert from "../../../../components/ui/Alert";

export default function TourGalleryPage({ params }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const d = await api(`/tours/${params.id}/gallery`);
        if (!c) setData(d);
      } catch {
        if (!c) setData(null);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [params.id]);

  if (loading) return <Spinner />;
  if (!data?.tour) return <Alert type="error">Không tải được thư viện ảnh.</Alert>;

  const images = data.images || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">{data.tour.name}</h1>
        <Link href={`/tours/${params.id}`} className="text-sm text-brand-600 hover:underline">
          ← Chi tiết tour
        </Link>
      </div>
      {data.tour.coverImage ? (
        <Card title="Ảnh bìa">
          <div className="relative aspect-video w-full max-w-3xl overflow-hidden rounded-lg bg-slate-100">
            <img src={data.tour.coverImage} alt="" className="h-full w-full object-cover" />
          </div>
        </Card>
      ) : null}
      <Card title={`Thư viện (${images.length})`}>
        {images.length === 0 ? (
          <p className="text-slate-500">Chưa có ảnh.</p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {images.map((im) => (
              <li key={String(im.id)} className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
                <img src={im.imageUrl} alt="" className="aspect-square w-full object-cover" />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

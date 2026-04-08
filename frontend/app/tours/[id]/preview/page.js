"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "../../../../lib/api";
import { resolveModelUrl } from "../../../../lib/resolveModelUrl";
import Card from "../../../../components/ui/Card";
import Spinner from "../../../../components/ui/Spinner";
import Alert from "../../../../components/ui/Alert";

const GlbViewer = dynamic(() => import("../../../../components/tours/GlbViewer"), {
  ssr: false,
  loading: () => <Spinner label="Đang tải viewer 3D…" />,
});

export default function TourPreviewPage({ params }) {
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let c = false;
    (async () => {
      try {
        const d = await api(`/tours/${params.id}/preview`);
        if (!c) setTour(d);
      } catch {
        if (!c) setTour(null);
      } finally {
        if (!c) setLoading(false);
      }
    })();
    return () => {
      c = true;
    };
  }, [params.id]);

  if (loading) return <Spinner />;
  if (!tour) return <Alert type="error">Không tải được preview.</Alert>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold text-slate-900">Preview · {tour.name}</h1>
        <Link href={`/tours/${params.id}`} className="text-sm text-brand-600 hover:underline">
          ← Chi tiết
        </Link>
      </div>
      <Card title="3D / Media">
        {tour.model3dUrl ? (
          <div className="space-y-3">
            {tour.model3dPoster ? (
              <img src={tour.model3dPoster} alt="" className="max-h-64 rounded-lg object-contain" />
            ) : null}
            <GlbViewer url={resolveModelUrl(tour.model3dUrl)} />
            <a
              href={resolveModelUrl(tour.model3dUrl) || tour.model3dUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex text-sm font-semibold text-brand-600 hover:underline"
            >
              Tải / mở file GLB →
            </a>
          </div>
        ) : (
          <p className="text-slate-500">Chưa cấu hình model 3D.</p>
        )}
        {tour.coverImage ? (
          <div className="mt-4">
            <p className="mb-2 text-sm font-medium text-slate-700">Ảnh bìa</p>
            <img src={tour.coverImage} alt="" className="max-h-72 rounded-lg object-cover" />
          </div>
        ) : null}
      </Card>
    </div>
  );
}

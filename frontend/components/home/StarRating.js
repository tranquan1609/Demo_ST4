"use client";

export default function StarRating({ value = 0, count = 0, hideCount = false }) {
  const v = Math.min(5, Math.max(0, Number(value) || 0));
  const full = Math.round(v);
  const empty = 5 - full;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex text-amber-400" aria-label={`${v.toFixed(1)} sao`}>
        {Array.from({ length: full }).map((_, i) => (
          <span key={`f${i}`}>★</span>
        ))}
        {Array.from({ length: empty }).map((_, i) => (
          <span key={`e${i}`} className="text-slate-200">
            ★
          </span>
        ))}
      </div>
      {!hideCount ? (
        count > 0 ? (
          <span className="text-xs text-slate-500">({count})</span>
        ) : (
          <span className="text-xs text-slate-400">Chưa có đánh giá</span>
        )
      ) : null}
    </div>
  );
}

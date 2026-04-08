export default function Spinner({ className = "h-8 w-8", label }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-12 text-slate-500" role="status" aria-label={label || "Loading"}>
      <div
        className={`animate-spin rounded-full border-2 border-slate-200 border-t-brand-600 ${className}`}
      />
      {label ? <p className="text-sm">{label}</p> : null}
    </div>
  );
}

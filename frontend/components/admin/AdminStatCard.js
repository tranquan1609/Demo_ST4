"use client";

export default function AdminStatCard({ title, value, subtitle, icon, accent = "brand" }) {
  const accents = {
    brand: "from-brand-500/15 to-indigo-500/10 ring-brand-200/80 text-brand-700",
    emerald: "from-emerald-500/15 to-teal-500/10 ring-emerald-200/80 text-emerald-700",
    amber: "from-amber-500/15 to-orange-500/10 ring-amber-200/80 text-amber-800",
    violet: "from-violet-500/15 to-purple-500/10 ring-violet-200/80 text-violet-800",
    rose: "from-rose-500/15 to-pink-500/10 ring-rose-200/80 text-rose-800",
    slate: "from-slate-500/10 to-slate-400/10 ring-slate-200 text-slate-800",
  };
  const cls = accents[accent] || accents.brand;

  return (
    <div
      className={`rounded-2xl bg-gradient-to-br p-5 shadow-md ring-1 transition hover:-translate-y-0.5 hover:shadow-lg ${cls}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-black tabular-nums text-slate-900">{value}</p>
          {subtitle ? <p className="mt-1 text-xs text-slate-600">{subtitle}</p> : null}
        </div>
        {icon ? <div className="rounded-xl bg-white/80 p-2.5 shadow-sm ring-1 ring-slate-200/60">{icon}</div> : null}
      </div>
    </div>
  );
}

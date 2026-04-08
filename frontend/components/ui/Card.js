export default function Card({ title, subtitle, children, className = "", padding = true }) {
  return (
    <section
      className={`rounded-xl border border-slate-200/80 bg-white shadow-sm ${padding ? "p-5" : ""} ${className}`}
    >
      {(title || subtitle) && (
        <header className="mb-4 border-b border-slate-100 pb-3">
          {title ? <h2 className="text-lg font-semibold text-slate-900">{title}</h2> : null}
          {subtitle ? <p className="mt-1 text-sm text-slate-500">{subtitle}</p> : null}
        </header>
      )}
      {children}
    </section>
  );
}

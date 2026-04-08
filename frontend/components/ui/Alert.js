export default function Alert({ type = "info", children, title }) {
  const styles = {
    info: "border-slate-200 bg-slate-50 text-slate-800",
    success: "border-emerald-200 bg-emerald-50 text-emerald-900",
    error: "border-red-200 bg-red-50 text-red-900",
    warning: "border-amber-200 bg-amber-50 text-amber-900",
  };
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${styles[type] || styles.info}`} role="alert">
      {title ? <p className="font-medium">{title}</p> : null}
      <div className={title ? "mt-1" : ""}>{children}</div>
    </div>
  );
}

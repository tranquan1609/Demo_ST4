export function Label({ children, htmlFor, className = "" }) {
  return (
    <label htmlFor={htmlFor} className={`mb-1 block text-sm font-medium text-slate-700 ${className}`}>
      {children}
    </label>
  );
}

export default function Input({ id, label, error, className = "", ...props }) {
  return (
    <div className="mb-4">
      {label ? <Label htmlFor={id}>{label}</Label> : null}
      <input
        id={id}
        className={`w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
          error ? "border-red-400" : "border-slate-300"
        } ${className}`}
        {...props}
      />
      {error ? <p className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

export function Select({ id, label, error, children, className = "", ...props }) {
  return (
    <div className="mb-4">
      {label ? <Label htmlFor={id}>{label}</Label> : null}
      <select
        id={id}
        className={`w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/30 ${
          error ? "border-red-400" : "border-slate-300"
        } ${className}`}
        {...props}
      >
        {children}
      </select>
      {error ? <p className="mt-1 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}

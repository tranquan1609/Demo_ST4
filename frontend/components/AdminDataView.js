import Card from "./ui/Card";

export default function AdminDataView({ title, subtitle, data }) {
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        {subtitle ? <p className="text-slate-600">{subtitle}</p> : null}
      </div>
      <Card title="Dữ liệu API" subtitle="Giao diện quản trị đầy đủ có thể bổ sung sau">
        <pre className="max-h-[min(70vh,560px)] overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
          {JSON.stringify(data, null, 2)}
        </pre>
      </Card>
    </div>
  );
}

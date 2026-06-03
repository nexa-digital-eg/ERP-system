export function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <div className="card rounded-3xl p-6">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-3 text-3xl font-black text-slate-950">{value}</p>
      <p className="mt-2 text-sm text-slate-500">{note}</p>
    </div>
  );
}

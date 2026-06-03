const styles: Record<string, string> = {
  ready: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  planned: "bg-amber-50 text-amber-700 ring-amber-100",
  "needs-review": "bg-sky-50 text-sky-700 ring-sky-100",
  active: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  "on-hold": "bg-amber-50 text-amber-700 ring-amber-100",
  paid: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-sky-50 text-sky-700 ring-sky-100",
  overdue: "bg-rose-50 text-rose-700 ring-rose-100",
  failed: "bg-rose-50 text-rose-700 ring-rose-100",
  synced: "bg-emerald-50 text-emerald-700 ring-emerald-100",
};

export function StatusPill({ value }: { value: string }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold capitalize ring-1 ${styles[value] ?? styles.ready}`}>
      {value.replace("-", " ")}
    </span>
  );
}

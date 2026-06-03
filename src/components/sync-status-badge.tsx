import { syncService } from "@/lib/neon-sync";

const statusStyles = {
  synced: "bg-emerald-50 text-emerald-700 ring-emerald-100",
  pending: "bg-amber-50 text-amber-700 ring-amber-100",
  failed: "bg-rose-50 text-rose-700 ring-rose-100",
};

const labels = {
  synced: "Synced",
  pending: "Pending Sync",
  failed: "Sync Failed",
};

export function SyncStatusBadge() {
  const sync = syncService.status();

  return (
    <div className="rounded-3xl border border-slate-200 bg-white p-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-bold text-slate-900">Offline sync</p>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${statusStyles[sync.status]}`}>
          {labels[sync.status]}
        </span>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {sync.pendingCount} pending · {sync.failedCount} failed
      </p>
      {sync.lastError ? <p className="mt-2 text-xs text-rose-600">{sync.lastError}</p> : null}
    </div>
  );
}

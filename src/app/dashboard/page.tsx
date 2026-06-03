import { AppShell } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { StatusPill } from "@/components/status-pill";
import { dashboardService } from "@/lib/services";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function DashboardPage() {
  const overview = dashboardService.overview();

  return (
    <AppShell>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-brand-600">Operations overview</p>
        <h1 className="text-4xl font-black text-slate-950">ERP Dashboard</h1>
        <p className="max-w-3xl text-slate-600">Monitor key business modules and expose the same data through mobile-friendly API endpoints.</p>
      </div>

      <section className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Revenue" value={currency.format(overview.summary.revenue)} note="Current month pipeline" />
        <StatCard label="Open invoices" value={`${overview.summary.openInvoices}`} note="Awaiting collection" />
        <StatCard label="Inventory alerts" value={`${overview.summary.inventoryAlerts}`} note="Below reorder point" />
        <StatCard label="Active customers" value={`${overview.summary.activeCustomers}`} note="Healthy accounts" />
        <StatCard label="Sync status" value={overview.sync.status === "synced" ? "Synced" : overview.sync.status === "pending" ? "Pending Sync" : "Sync Failed"} note={`${overview.sync.pendingCount} pending · ${overview.sync.failedCount} failed`} />
      </section>

      <section className="mt-8 grid gap-6 xl:grid-cols-3">
        <div className="card rounded-3xl p-6 xl:col-span-2">
          <h2 className="text-xl font-black text-slate-950">Module readiness</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {overview.modules.map((module) => (
              <div key={module.name} className="rounded-2xl border border-slate-100 p-4">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-slate-900">{module.name}</p>
                  <StatusPill value={module.status} />
                </div>
                <p className="mt-2 text-sm text-slate-500">{module.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="card rounded-3xl p-6">
          <h2 className="text-xl font-black text-slate-950">Needs attention</h2>
          <div className="mt-5 space-y-4">
            {overview.alerts.lowStockProducts.map((product) => (
              <div key={product.sku} className="rounded-2xl bg-amber-50 p-4 text-amber-900">
                <p className="font-bold">{product.name}</p>
                <p className="text-sm">Only {product.quantity} units left. Reorder point is {product.reorderPoint}.</p>
              </div>
            ))}
            <div className="rounded-2xl bg-rose-50 p-4 text-rose-900">
              <p className="font-bold">Overdue invoice</p>
              <p className="text-sm">{overview.alerts.overdueInvoices.at(0)?.id ?? "No invoice"} needs collection follow-up.</p>
            </div>
          </div>
        </div>
      </section>
    </AppShell>
  );
}

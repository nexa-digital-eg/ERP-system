import { AppShell } from "@/components/app-shell";
import { productService } from "@/lib/services";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function InventoryPage() {
  const products = productService.list();

  return (
    <AppShell>
      <h1 className="text-4xl font-black text-slate-950">Inventory</h1>
      <p className="mt-2 text-slate-600">Track product quantities, pricing, and reorder thresholds.</p>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {products.map((product) => {
          const lowStock = product.quantity <= product.reorderPoint;
          return (
            <article key={product.sku} className="card rounded-3xl p-6">
              <p className="text-sm font-bold text-brand-700">{product.sku}</p>
              <h2 className="mt-2 text-xl font-black text-slate-950">{product.name}</h2>
              <p className="mt-4 text-3xl font-black text-slate-900">{product.quantity}</p>
              <p className="text-sm text-slate-500">units in stock</p>
              <div className={`mt-5 rounded-2xl p-4 text-sm ${lowStock ? "bg-amber-50 text-amber-900" : "bg-emerald-50 text-emerald-900"}`}>
                {lowStock ? "Reorder required" : "Stock level is healthy"} · {currency.format(product.price)} each · Sync: {product.syncStatus}
              </div>
            </article>
          );
        })}
      </div>
    </AppShell>
  );
}

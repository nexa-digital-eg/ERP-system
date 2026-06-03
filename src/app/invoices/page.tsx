import { AppShell } from "@/components/app-shell";
import { StatusPill } from "@/components/status-pill";
import { invoiceService } from "@/lib/services";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function InvoicesPage() {
  const invoices = invoiceService.list();

  return (
    <AppShell>
      <h1 className="text-4xl font-black text-slate-950">Invoices</h1>
      <p className="mt-2 text-slate-600">Finance starter screen for receivables and collection status.</p>
      <div className="card mt-8 overflow-hidden rounded-3xl">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="px-5 py-4">Invoice</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Issued</th>
              <th className="px-5 py-4">Amount</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Sync</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((invoice) => (
              <tr key={invoice.id}>
                <td className="px-5 py-4 font-bold text-slate-700">{invoice.id}</td>
                <td className="px-5 py-4 text-slate-950">{invoice.customer}</td>
                <td className="px-5 py-4 text-slate-500">{invoice.issuedAt}</td>
                <td className="px-5 py-4 text-slate-700">{currency.format(invoice.amount)}</td>
                <td className="px-5 py-4"><StatusPill value={invoice.status} /></td>
                <td className="px-5 py-4"><StatusPill value={invoice.syncStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}

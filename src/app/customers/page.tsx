import { AppShell } from "@/components/app-shell";
import { StatusPill } from "@/components/status-pill";
import { customerService } from "@/lib/services";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function CustomersPage() {
  const customers = customerService.list();

  return (
    <AppShell>
      <h1 className="text-4xl font-black text-slate-950">Customers</h1>
      <p className="mt-2 text-slate-600">A starter CRM table for account balances and status tracking.</p>
      <div className="card mt-8 overflow-hidden rounded-3xl">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-100 text-slate-600">
            <tr>
              <th className="px-5 py-4">ID</th>
              <th className="px-5 py-4">Customer</th>
              <th className="px-5 py-4">Email</th>
              <th className="px-5 py-4">Balance</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Sync</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td className="px-5 py-4 font-bold text-slate-700">{customer.id}</td>
                <td className="px-5 py-4 text-slate-950">{customer.name}</td>
                <td className="px-5 py-4 text-slate-500">{customer.email}</td>
                <td className="px-5 py-4 text-slate-700">{currency.format(customer.balance)}</td>
                <td className="px-5 py-4"><StatusPill value={customer.status} /></td>
                <td className="px-5 py-4"><StatusPill value={customer.syncStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { SyncStatusBadge } from "@/components/sync-status-badge";

const navigation = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/customers", label: "Customers" },
  { href: "/inventory", label: "Inventory" },
  { href: "/invoices", label: "Invoices" },
  { href: "/settings", label: "Settings" },
];

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-72 border-r border-slate-200 bg-white px-6 py-8 lg:block">
        <Link href="/" className="text-2xl font-black text-brand-700">
          ERP System
        </Link>
        <p className="mt-2 text-sm text-slate-500">Full-stack operations hub</p>
        <nav className="mt-10 space-y-2">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-2xl px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-700"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="absolute bottom-8 left-6 right-6 space-y-3">
          <SyncStatusBadge />
          <div className="rounded-3xl bg-slate-900 p-5 text-white">
            <p className="text-sm font-bold">Mobile API</p>
            <p className="mt-2 text-xs text-slate-300">Use /api/mobile/v1 for app integrations.</p>
          </div>
        </div>
      </aside>
      <main className="lg:pl-72">
        <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8">{children}</div>
      </main>
    </div>
  );
}

import Link from "next/link";
import { erpModules } from "@/lib/mock-data";
import { StatusPill } from "@/components/status-pill";

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,#dff2ff,transparent_38%),#f6f8fb] px-5 py-10">
      <section className="mx-auto max-w-6xl rounded-[2rem] bg-white/80 p-8 shadow-2xl shadow-slate-200 ring-1 ring-white backdrop-blur md:p-12">
        <div className="max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-brand-600">Next.js Full-stack ERP</p>
          <h1 className="mt-5 text-4xl font-black tracking-tight text-slate-950 md:text-6xl">
            Manage finance, inventory, customers, and mobile integrations from one system.
          </h1>
          <p className="mt-6 text-lg leading-8 text-slate-600">
            This scaffold gives the ERP project a production-oriented foundation with App Router pages,
            reusable UI components, typed mock data, and JSON API endpoints for mobile clients.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/dashboard" className="rounded-2xl bg-brand-600 px-5 py-3 font-bold text-white shadow-lg shadow-brand-100 hover:bg-brand-700">
              Open dashboard
            </Link>
            <Link href="/api/mobile/v1/health" className="rounded-2xl border border-slate-200 bg-white px-5 py-3 font-bold text-slate-700 hover:bg-slate-50">
              Check API health
            </Link>
          </div>
        </div>
        <div className="mt-12 grid gap-4 md:grid-cols-2">
          {erpModules.map((module) => (
            <Link key={module.name} href={module.href} className="rounded-3xl border border-slate-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-xl">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-xl font-black text-slate-950">{module.name}</h2>
                <StatusPill value={module.status} />
              </div>
              <p className="mt-4 text-sm leading-6 text-slate-600">{module.description}</p>
              <p className="mt-5 text-sm font-bold text-brand-700">{module.metrics}</p>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}

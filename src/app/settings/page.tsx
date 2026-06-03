import { AppShell } from "@/components/app-shell";

export default function SettingsPage() {
  return (
    <AppShell>
      <h1 className="text-4xl font-black text-slate-950">Settings & roadmap</h1>
      <p className="mt-2 max-w-3xl text-slate-600">
        Use this area next for authentication, role-based access control, company settings, tax rules, and integration tokens.
      </p>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {[
          "Authentication and user roles",
          "Database schema and migrations",
          "Audit logs and approval workflows",
          "Mobile token lifecycle management",
        ].map((item) => (
          <div key={item} className="card rounded-3xl p-6 font-bold text-slate-800">{item}</div>
        ))}
      </div>
    </AppShell>
  );
}

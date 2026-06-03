import { syncedMetadata } from "@/lib/offline-record";
import type { Customer, ErpModule, Invoice, Product, User } from "@/types/erp";

export const erpModules: ErpModule[] = [
  {
    name: "Finance",
    description: "Track receivables, payables, cash flow, and invoices.",
    href: "/invoices",
    status: "ready",
    metrics: "$128.4K revenue",
  },
  {
    name: "Inventory",
    description: "Manage SKUs, stock levels, reorder points, and valuation.",
    href: "/inventory",
    status: "ready",
    metrics: "1,248 units",
  },
  {
    name: "CRM",
    description: "Centralize customers, balances, communication, and account health.",
    href: "/customers",
    status: "ready",
    metrics: "86 active customers",
  },
  {
    name: "HR & Payroll",
    description: "Employee records, attendance, salary rules, and approvals.",
    href: "/settings",
    status: "planned",
    metrics: "Next milestone",
  },
];

export const seedUsers: User[] = [
  {
    id: "USR-ADMIN",
    name: "ERP Admin",
    email: "admin@erp.local",
    passwordHash: "3eb3fe66b31e3b4d10fa70b5cad49c7112294af6ae4e476a1c405155d45aa121",
    roles: ["admin", "finance", "inventory", "sales"],
  },
];

export const seedCustomers: Customer[] = [
  { id: "CUS-1001", name: "Nile Trading Co.", email: "finance@nile.example", balance: 12400, status: "active", ...syncedMetadata("customer", "customer-seed-1001") },
  { id: "CUS-1002", name: "Delta Supplies", email: "accounts@delta.example", balance: 0, status: "active", ...syncedMetadata("customer", "customer-seed-1002") },
  { id: "CUS-1003", name: "Cairo Retail Group", email: "ops@cairoretail.example", balance: 5300, status: "on-hold", ...syncedMetadata("customer", "customer-seed-1003") },
];

export const seedProducts: Product[] = [
  { sku: "INV-001", name: "Thermal Receipt Printer", quantity: 42, reorderPoint: 10, price: 185, ...syncedMetadata("product", "product-seed-inv-001") },
  { sku: "INV-002", name: "Barcode Scanner", quantity: 17, reorderPoint: 8, price: 95, ...syncedMetadata("product", "product-seed-inv-002") },
  { sku: "INV-003", name: "POS Cash Drawer", quantity: 5, reorderPoint: 6, price: 120, ...syncedMetadata("product", "product-seed-inv-003") },
];

export const seedInvoices: Invoice[] = [
  {
    id: "INV-2026-001",
    customer: "Nile Trading Co.",
    amount: 18400,
    status: "paid",
    issuedAt: "2026-06-01",
    lines: [{ productSku: "INV-001", description: "Thermal Receipt Printer", quantity: 40, unitPrice: 460 }],
    ...syncedMetadata("invoice", "invoice-seed-2026-001"),
  },
  {
    id: "INV-2026-002",
    customer: "Delta Supplies",
    amount: 7600,
    status: "pending",
    issuedAt: "2026-06-02",
    lines: [{ productSku: "INV-002", description: "Barcode Scanner", quantity: 80, unitPrice: 95 }],
    ...syncedMetadata("invoice", "invoice-seed-2026-002"),
  },
  {
    id: "INV-2026-003",
    customer: "Cairo Retail Group",
    amount: 5300,
    status: "overdue",
    issuedAt: "2026-05-20",
    lines: [{ productSku: "INV-003", description: "POS Cash Drawer", quantity: 44, unitPrice: 120.45 }],
    ...syncedMetadata("invoice", "invoice-seed-2026-003"),
  },
];


export const customers = seedCustomers;
export const products = seedProducts;
export const invoices = seedInvoices;

export const dashboardSummary = {
  revenue: seedInvoices.reduce((sum, invoice) => sum + invoice.amount, 0),
  openInvoices: seedInvoices.filter((invoice) => invoice.status !== "paid").length,
  inventoryAlerts: seedProducts.filter((product) => product.quantity <= product.reorderPoint).length,
  activeCustomers: seedCustomers.filter((customer) => customer.status === "active").length,
};

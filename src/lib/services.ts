import { nextId } from "@/lib/ids";
import { erpModules } from "@/lib/mock-data";
import { localDatabase } from "@/lib/local-sqlite";
import { createClientRecordId, nowIso, withSyncStatus } from "@/lib/offline-record";
import { scheduleSyncIfConfigured, syncService } from "@/lib/neon-sync";
import type { CreateCustomerInput, CreateInvoiceInput, CreateProductInput, Customer, Invoice, Product, UpdateCustomerInput, UpdateProductInput } from "@/types/erp";

function nextInvoiceId() {
  const year = new Date().getUTCFullYear();
  const highest = localDatabase.invoices.list().reduce((max, invoice) => {
    const numeric = Number(invoice.id.split("-").at(-1));
    return Number.isFinite(numeric) && numeric > max ? numeric : max;
  }, 0);

  return `INV-${year}-${String(highest + 1).padStart(3, "0")}`;
}

export function dashboardSummary() {
  const invoices = localDatabase.invoices.list();
  const products = localDatabase.products.list();
  const customers = localDatabase.customers.list();
  const revenue = invoices.reduce((sum, invoice) => sum + invoice.amount, 0);
  const openInvoices = invoices.filter((invoice) => invoice.status !== "paid").length;
  const inventoryAlerts = products.filter((product) => product.quantity <= product.reorderPoint).length;
  const activeCustomers = customers.filter((customer) => customer.status === "active").length;

  return { revenue, openInvoices, inventoryAlerts, activeCustomers };
}

export const dashboardService = {
  overview() {
    const products = localDatabase.products.list();
    const invoices = localDatabase.invoices.list();

    return {
      summary: dashboardSummary(),
      modules: erpModules,
      sync: syncService.status(),
      storage: {
        driver: localDatabase.driver(),
        sqlitePath: localDatabase.path(),
      },
      alerts: {
        lowStockProducts: products.filter((product) => product.quantity <= product.reorderPoint),
        overdueInvoices: invoices.filter((invoice) => invoice.status === "overdue"),
      },
    };
  },
};

export const customerService = {
  list(query?: string) {
    const normalizedQuery = query?.trim().toLowerCase();
    const customers = localDatabase.customers.list();

    if (!normalizedQuery) return customers;

    return customers.filter((customer) =>
      [customer.id, customer.name, customer.email].some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  },

  get(id: string) {
    return localDatabase.customers.get(id);
  },

  create(input: CreateCustomerInput) {
    const customer: Customer = {
      id: nextId("CUS", localDatabase.customers.list().map((item) => item.id)),
      clientRecordId: createClientRecordId("customer"),
      name: input.name,
      email: input.email,
      balance: input.balance ?? 0,
      status: input.status ?? "active",
      syncStatus: "pending",
      updatedAt: nowIso(),
    };

    const saved = localDatabase.customers.save(customer, "create");
    scheduleSyncIfConfigured();
    return saved;
  },

  update(id: string, input: UpdateCustomerInput) {
    const customer = this.get(id);
    if (!customer) return null;

    const saved = localDatabase.customers.save(withSyncStatus({ ...customer, ...input }, "pending"), "update");
    scheduleSyncIfConfigured();
    return saved;
  },

  remove(id: string) {
    const removed = localDatabase.customers.remove(id);
    if (removed) scheduleSyncIfConfigured();
    return removed;
  },
};

export const productService = {
  list(query?: string) {
    const normalizedQuery = query?.trim().toLowerCase();
    const products = localDatabase.products.list();

    if (!normalizedQuery) return products;

    return products.filter((product) =>
      [product.sku, product.name].some((value) => value.toLowerCase().includes(normalizedQuery)),
    );
  },

  get(sku: string) {
    return localDatabase.products.get(sku);
  },

  create(input: CreateProductInput) {
    const product: Product = {
      ...input,
      sku: input.sku.toUpperCase(),
      clientRecordId: createClientRecordId("product"),
      syncStatus: "pending",
      updatedAt: nowIso(),
    };

    const saved = localDatabase.products.save(product, "create");
    scheduleSyncIfConfigured();
    return saved;
  },

  update(sku: string, input: UpdateProductInput) {
    const product = this.get(sku);
    if (!product) return null;

    const saved = localDatabase.products.save(withSyncStatus({ ...product, ...input }, "pending"), "update");
    scheduleSyncIfConfigured();
    return saved;
  },

  remove(sku: string) {
    const removed = localDatabase.products.remove(sku);
    if (removed) scheduleSyncIfConfigured();
    return removed;
  },
};

export const invoiceService = {
  list(status?: Invoice["status"]) {
    const invoices = localDatabase.invoices.list();
    if (!status) return invoices;
    return invoices.filter((invoice) => invoice.status === status);
  },

  get(id: string) {
    return localDatabase.invoices.get(id);
  },

  create(input: CreateInvoiceInput) {
    const customer = customerService.get(input.customerId);
    if (!customer) return { error: "CUSTOMER_NOT_FOUND" as const };

    for (const line of input.lines) {
      const product = productService.get(line.productSku);
      if (!product) return { error: "PRODUCT_NOT_FOUND" as const, productSku: line.productSku };
      if (product.quantity < line.quantity) return { error: "INSUFFICIENT_STOCK" as const, productSku: line.productSku };
    }

    const invoice: Invoice = {
      id: nextInvoiceId(),
      clientRecordId: createClientRecordId("invoice"),
      customer: customer.name,
      amount: input.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0),
      status: "pending",
      issuedAt: input.issuedAt ?? new Date().toISOString().slice(0, 10),
      lines: input.lines,
      syncStatus: "pending",
      updatedAt: nowIso(),
    };

    for (const line of input.lines) {
      const product = productService.get(line.productSku);
      if (product) productService.update(product.sku, { quantity: product.quantity - line.quantity });
    }

    customerService.update(customer.id, { balance: customer.balance + invoice.amount });
    const saved = localDatabase.invoices.save(invoice, "create");
    scheduleSyncIfConfigured();
    return { invoice: saved };
  },

  markPaid(id: string) {
    const invoice = this.get(id);
    if (!invoice) return null;

    const saved = localDatabase.invoices.save(withSyncStatus({ ...invoice, status: "paid" }, "pending"), "pay");
    scheduleSyncIfConfigured();
    return saved;
  },
};

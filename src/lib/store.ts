import { seedCustomers, seedInvoices, seedProducts, seedUsers } from "@/lib/mock-data";
import type { Customer, Invoice, Product, User } from "@/types/erp";

type Store = {
  customers: Customer[];
  products: Product[];
  invoices: Invoice[];
  users: User[];
};

const globalStore = globalThis as typeof globalThis & { __erpStore?: Store };

export const store: Store = globalStore.__erpStore ?? {
  customers: [...seedCustomers],
  products: [...seedProducts],
  invoices: [...seedInvoices],
  users: [...seedUsers],
};

globalStore.__erpStore = store;

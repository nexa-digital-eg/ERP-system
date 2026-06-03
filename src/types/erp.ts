export type ModuleStatus = "ready" | "planned" | "needs-review";
export type SyncStatus = "synced" | "pending" | "failed";
export type SyncOperation = "create" | "update" | "delete" | "pay";
export type SyncEntity = "customers" | "products" | "invoices";

export type OfflineRecord = {
  clientRecordId: string;
  syncStatus: SyncStatus;
  syncError?: string;
  updatedAt: string;
};

export type ErpModule = {
  name: string;
  description: string;
  href: string;
  status: ModuleStatus;
  metrics: string;
};

export type Customer = OfflineRecord & {
  id: string;
  name: string;
  email: string;
  balance: number;
  status: "active" | "on-hold";
};

export type Product = OfflineRecord & {
  sku: string;
  name: string;
  quantity: number;
  reorderPoint: number;
  price: number;
};

export type InvoiceLine = {
  productSku: string;
  description: string;
  quantity: number;
  unitPrice: number;
};

export type Invoice = OfflineRecord & {
  id: string;
  customer: string;
  amount: number;
  status: "paid" | "pending" | "overdue";
  issuedAt: string;
  lines: InvoiceLine[];
};

export type UserRole = "admin" | "finance" | "inventory" | "sales" | "hr";

export type User = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  roles: UserRole[];
};

export type SyncQueueItem = {
  id: string;
  entity: SyncEntity;
  operation: SyncOperation;
  clientRecordId: string;
  payload: Customer | Product | Invoice | { id: string; clientRecordId: string };
  attempts: number;
  lastError?: string;
  createdAt: string;
  updatedAt: string;
};

export type SyncOverview = {
  status: SyncStatus;
  pendingCount: number;
  failedCount: number;
  lastSyncedAt?: string;
  lastError?: string;
};

export type CreateCustomerInput = Pick<Customer, "name" | "email"> & Partial<Pick<Customer, "balance" | "status">>;
export type UpdateCustomerInput = Partial<Pick<Customer, "name" | "email" | "balance" | "status">>;

export type CreateProductInput = Pick<Product, "sku" | "name" | "quantity" | "reorderPoint" | "price">;
export type UpdateProductInput = Partial<Omit<Product, "sku" | "clientRecordId" | "syncStatus" | "syncError" | "updatedAt">>;

export type CreateInvoiceInput = {
  customerId: string;
  issuedAt?: string;
  lines: InvoiceLine[];
};

export type ApiErrorCode =
  | "BAD_REQUEST"
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "CONFLICT"
  | "VALIDATION_ERROR";

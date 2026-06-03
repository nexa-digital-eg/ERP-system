import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";
import { seedCustomers, seedInvoices, seedProducts } from "@/lib/mock-data";
import { store } from "@/lib/store";
import { nowIso } from "@/lib/offline-record";
import type { Customer, Invoice, Product, SyncEntity, SyncOperation, SyncOverview, SyncQueueItem, SyncStatus } from "@/types/erp";

const require = createRequire(import.meta.url);

type SqliteDatabase = {
  exec: (sql: string) => void;
  prepare: (sql: string) => {
    all: (...params: unknown[]) => unknown[];
    get: (...params: unknown[]) => unknown;
    run: (...params: unknown[]) => { changes: number };
  };
};

type LocalDatabaseDriver = "sqlite" | "memory";

type SyncMetaRow = { key: string; value: string };
type CustomerRow = Customer;
type ProductRow = Product;
type InvoiceRow = Omit<Invoice, "lines"> & { lines: string };
type SyncQueueRow = Omit<SyncQueueItem, "payload"> & { payload: string };

const sqlitePath = process.env.SQLITE_DATABASE_PATH ?? join(process.cwd(), ".data", "erp-local.sqlite");
let sqlite: SqliteDatabase | null | undefined;
let initialized = false;

function loadSqlite() {
  if (sqlite !== undefined) return sqlite;

  try {
    const BetterSqlite3 = require("better-sqlite3") as new (path: string) => SqliteDatabase;
    mkdirSync(dirname(sqlitePath), { recursive: true });
    sqlite = new BetterSqlite3(sqlitePath);
  } catch {
    sqlite = null;
  }

  return sqlite;
}

function db() {
  const database = loadSqlite();
  if (!database) return null;

  if (!initialized) {
    database.exec(`
      CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        clientRecordId TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        balance REAL NOT NULL,
        status TEXT NOT NULL,
        syncStatus TEXT NOT NULL,
        syncError TEXT,
        updatedAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS products (
        sku TEXT PRIMARY KEY,
        clientRecordId TEXT NOT NULL UNIQUE,
        name TEXT NOT NULL,
        quantity INTEGER NOT NULL,
        reorderPoint INTEGER NOT NULL,
        price REAL NOT NULL,
        syncStatus TEXT NOT NULL,
        syncError TEXT,
        updatedAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS invoices (
        id TEXT PRIMARY KEY,
        clientRecordId TEXT NOT NULL UNIQUE,
        customer TEXT NOT NULL,
        amount REAL NOT NULL,
        status TEXT NOT NULL,
        issuedAt TEXT NOT NULL,
        lines TEXT NOT NULL,
        syncStatus TEXT NOT NULL,
        syncError TEXT,
        updatedAt TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sync_queue (
        id TEXT PRIMARY KEY,
        entity TEXT NOT NULL,
        operation TEXT NOT NULL,
        clientRecordId TEXT NOT NULL,
        payload TEXT NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        lastError TEXT,
        createdAt TEXT NOT NULL,
        updatedAt TEXT NOT NULL,
        UNIQUE(entity, operation, clientRecordId)
      );

      CREATE TABLE IF NOT EXISTS sync_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
    seedIfEmpty(database);
    initialized = true;
  }

  return database;
}

function seedIfEmpty(database: SqliteDatabase) {
  const customerCount = database.prepare("SELECT COUNT(*) as count FROM customers").get() as { count: number };
  if (customerCount.count > 0) return;

  for (const customer of seedCustomers) upsertCustomerSqlite(database, customer, false);
  for (const product of seedProducts) upsertProductSqlite(database, product, false);
  for (const invoice of seedInvoices) upsertInvoiceSqlite(database, invoice, false);
}

function queueSqlite(database: SqliteDatabase, entity: SyncEntity, operation: SyncOperation, clientRecordId: string, payload: SyncQueueItem["payload"]) {
  const timestamp = nowIso();
  database.prepare(`
    INSERT INTO sync_queue (id, entity, operation, clientRecordId, payload, attempts, createdAt, updatedAt)
    VALUES (?, ?, ?, ?, ?, 0, ?, ?)
    ON CONFLICT(entity, operation, clientRecordId) DO UPDATE SET
      payload = excluded.payload,
      updatedAt = excluded.updatedAt,
      lastError = NULL
  `).run(`${entity}-${operation}-${clientRecordId}`, entity, operation, clientRecordId, JSON.stringify(payload), timestamp, timestamp);
}

function markSqlite(database: SqliteDatabase, table: SyncEntity, clientRecordId: string, syncStatus: SyncStatus, syncError?: string) {
  database.prepare(`UPDATE ${table} SET syncStatus = ?, syncError = ?, updatedAt = ? WHERE clientRecordId = ?`)
    .run(syncStatus, syncError ?? null, nowIso(), clientRecordId);
}

function upsertCustomerSqlite(database: SqliteDatabase, customer: Customer, enqueue = true) {
  database.prepare(`
    INSERT INTO customers (id, clientRecordId, name, email, balance, status, syncStatus, syncError, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(clientRecordId) DO UPDATE SET
      id = excluded.id,
      name = excluded.name,
      email = excluded.email,
      balance = excluded.balance,
      status = excluded.status,
      syncStatus = excluded.syncStatus,
      syncError = excluded.syncError,
      updatedAt = excluded.updatedAt
  `).run(customer.id, customer.clientRecordId, customer.name, customer.email, customer.balance, customer.status, customer.syncStatus, customer.syncError ?? null, customer.updatedAt);

  if (enqueue) queueSqlite(database, "customers", "update", customer.clientRecordId, customer);
}

function upsertProductSqlite(database: SqliteDatabase, product: Product, enqueue = true) {
  database.prepare(`
    INSERT INTO products (sku, clientRecordId, name, quantity, reorderPoint, price, syncStatus, syncError, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(clientRecordId) DO UPDATE SET
      sku = excluded.sku,
      name = excluded.name,
      quantity = excluded.quantity,
      reorderPoint = excluded.reorderPoint,
      price = excluded.price,
      syncStatus = excluded.syncStatus,
      syncError = excluded.syncError,
      updatedAt = excluded.updatedAt
  `).run(product.sku, product.clientRecordId, product.name, product.quantity, product.reorderPoint, product.price, product.syncStatus, product.syncError ?? null, product.updatedAt);

  if (enqueue) queueSqlite(database, "products", "update", product.clientRecordId, product);
}

function upsertInvoiceSqlite(database: SqliteDatabase, invoice: Invoice, enqueue = true) {
  database.prepare(`
    INSERT INTO invoices (id, clientRecordId, customer, amount, status, issuedAt, lines, syncStatus, syncError, updatedAt)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(clientRecordId) DO UPDATE SET
      id = excluded.id,
      customer = excluded.customer,
      amount = excluded.amount,
      status = excluded.status,
      issuedAt = excluded.issuedAt,
      lines = excluded.lines,
      syncStatus = excluded.syncStatus,
      syncError = excluded.syncError,
      updatedAt = excluded.updatedAt
  `).run(invoice.id, invoice.clientRecordId, invoice.customer, invoice.amount, invoice.status, invoice.issuedAt, JSON.stringify(invoice.lines), invoice.syncStatus, invoice.syncError ?? null, invoice.updatedAt);

  if (enqueue) queueSqlite(database, "invoices", "update", invoice.clientRecordId, invoice);
}

function invoiceFromRow(row: InvoiceRow): Invoice {
  return { ...row, lines: JSON.parse(row.lines) as Invoice["lines"] };
}

function syncStatusFromCounts(pendingCount: number, failedCount: number): SyncStatus {
  if (failedCount > 0) return "failed";
  if (pendingCount > 0) return "pending";
  return "synced";
}

export const localDatabase = {
  driver(): LocalDatabaseDriver {
    return db() ? "sqlite" : "memory";
  },

  path() {
    return sqlitePath;
  },

  customers: {
    list() {
      const database = db();
      if (!database) return store.customers;
      return database.prepare("SELECT * FROM customers ORDER BY name").all() as CustomerRow[];
    },
    get(id: string) {
      const database = db();
      if (!database) return store.customers.find((customer) => customer.id === id) ?? null;
      return (database.prepare("SELECT * FROM customers WHERE id = ?").get(id) as CustomerRow | undefined) ?? null;
    },
    save(customer: Customer, operation: SyncOperation = "update") {
      const database = db();
      if (!database) {
        const index = store.customers.findIndex((item) => item.id === customer.id);
        if (index >= 0) store.customers[index] = customer;
        else store.customers.push(customer);
        return customer;
      }
      upsertCustomerSqlite(database, customer, false);
      queueSqlite(database, "customers", operation, customer.clientRecordId, customer);
      return customer;
    },
    remove(id: string) {
      const database = db();
      if (!database) {
        const index = store.customers.findIndex((customer) => customer.id === id);
        if (index < 0) return false;
        const [customer] = store.customers.splice(index, 1);
        customer.syncStatus = "pending";
        return true;
      }
      const customer = localDatabase.customers.get(id);
      if (!customer) return false;
      database.prepare("DELETE FROM customers WHERE id = ?").run(id);
      queueSqlite(database, "customers", "delete", customer.clientRecordId, { id, clientRecordId: customer.clientRecordId });
      return true;
    },
  },

  products: {
    list() {
      const database = db();
      if (!database) return store.products;
      return database.prepare("SELECT * FROM products ORDER BY name").all() as ProductRow[];
    },
    get(sku: string) {
      const database = db();
      if (!database) return store.products.find((product) => product.sku === sku.toUpperCase()) ?? null;
      return (database.prepare("SELECT * FROM products WHERE sku = ?").get(sku.toUpperCase()) as ProductRow | undefined) ?? null;
    },
    save(product: Product, operation: SyncOperation = "update") {
      const database = db();
      if (!database) {
        const index = store.products.findIndex((item) => item.sku === product.sku);
        if (index >= 0) store.products[index] = product;
        else store.products.push(product);
        return product;
      }
      upsertProductSqlite(database, product, false);
      queueSqlite(database, "products", operation, product.clientRecordId, product);
      return product;
    },
    remove(sku: string) {
      const database = db();
      if (!database) {
        const index = store.products.findIndex((product) => product.sku === sku.toUpperCase());
        if (index < 0) return false;
        store.products.splice(index, 1);
        return true;
      }
      const product = localDatabase.products.get(sku);
      if (!product) return false;
      database.prepare("DELETE FROM products WHERE sku = ?").run(sku.toUpperCase());
      queueSqlite(database, "products", "delete", product.clientRecordId, { id: sku.toUpperCase(), clientRecordId: product.clientRecordId });
      return true;
    },
  },

  invoices: {
    list() {
      const database = db();
      if (!database) return store.invoices;
      return (database.prepare("SELECT * FROM invoices ORDER BY issuedAt DESC").all() as InvoiceRow[]).map(invoiceFromRow);
    },
    get(id: string) {
      const database = db();
      if (!database) return store.invoices.find((invoice) => invoice.id === id) ?? null;
      const row = database.prepare("SELECT * FROM invoices WHERE id = ?").get(id) as InvoiceRow | undefined;
      return row ? invoiceFromRow(row) : null;
    },
    save(invoice: Invoice, operation: SyncOperation = "update") {
      const database = db();
      if (!database) {
        const index = store.invoices.findIndex((item) => item.id === invoice.id);
        if (index >= 0) store.invoices[index] = invoice;
        else store.invoices.push(invoice);
        return invoice;
      }
      upsertInvoiceSqlite(database, invoice, false);
      queueSqlite(database, "invoices", operation, invoice.clientRecordId, invoice);
      return invoice;
    },
  },

  sync: {
    overview(): SyncOverview {
      const database = db();
      if (!database) return { status: "pending", pendingCount: 0, failedCount: 0, lastError: "SQLite driver is not installed; using memory fallback." };
      const pending = database.prepare("SELECT COUNT(*) as count FROM sync_queue WHERE lastError IS NULL").get() as { count: number };
      const failed = database.prepare("SELECT COUNT(*) as count FROM sync_queue WHERE lastError IS NOT NULL").get() as { count: number };
      const lastSynced = database.prepare("SELECT * FROM sync_meta WHERE key = 'lastSyncedAt'").get() as SyncMetaRow | undefined;
      const lastError = database.prepare("SELECT lastError FROM sync_queue WHERE lastError IS NOT NULL ORDER BY updatedAt DESC LIMIT 1").get() as { lastError: string } | undefined;
      return {
        status: syncStatusFromCounts(pending.count, failed.count),
        pendingCount: pending.count,
        failedCount: failed.count,
        lastSyncedAt: lastSynced?.value,
        lastError: lastError?.lastError,
      };
    },
    pending() {
      const database = db();
      if (!database) return [];
      return (database.prepare("SELECT * FROM sync_queue ORDER BY createdAt").all() as SyncQueueRow[]).map((item) => ({ ...item, payload: JSON.parse(item.payload) as SyncQueueItem["payload"] }));
    },
    markSynced(item: SyncQueueItem) {
      const database = db();
      if (!database) return;
      database.prepare("DELETE FROM sync_queue WHERE id = ?").run(item.id);
      markSqlite(database, item.entity, item.clientRecordId, "synced");
      database.prepare("INSERT INTO sync_meta (key, value) VALUES ('lastSyncedAt', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").run(nowIso());
    },
    markFailed(item: SyncQueueItem, error: string) {
      const database = db();
      if (!database) return;
      database.prepare("UPDATE sync_queue SET attempts = attempts + 1, lastError = ?, updatedAt = ? WHERE id = ?").run(error, nowIso(), item.id);
      markSqlite(database, item.entity, item.clientRecordId, "failed", error);
    },
  },
};

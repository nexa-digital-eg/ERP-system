import { localDatabase } from "@/lib/local-sqlite";
import type { Customer, Invoice, Product, SyncQueueItem } from "@/types/erp";

type NeonSql = (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown[]>;

async function neonSql(): Promise<NeonSql> {
  if (!process.env.NEON_DATABASE_URL) {
    throw new Error("NEON_DATABASE_URL is not configured.");
  }

  const neonModule = await import("@neondatabase/serverless").catch(() => null) as { neon?: (url: string) => NeonSql } | null;
  if (!neonModule?.neon) {
    throw new Error("@neondatabase/serverless is not installed.");
  }

  return neonModule.neon(process.env.NEON_DATABASE_URL);
}

async function ensureRemoteSchema(sql: NeonSql) {
  await sql`
    CREATE TABLE IF NOT EXISTS customers (
      id text PRIMARY KEY,
      client_record_id text NOT NULL UNIQUE,
      name text NOT NULL,
      email text NOT NULL,
      balance numeric NOT NULL,
      status text NOT NULL,
      updated_at timestamptz NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS products (
      sku text PRIMARY KEY,
      client_record_id text NOT NULL UNIQUE,
      name text NOT NULL,
      quantity integer NOT NULL,
      reorder_point integer NOT NULL,
      price numeric NOT NULL,
      updated_at timestamptz NOT NULL
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS invoices (
      id text PRIMARY KEY,
      client_record_id text NOT NULL UNIQUE,
      customer text NOT NULL,
      amount numeric NOT NULL,
      status text NOT NULL,
      issued_at date NOT NULL,
      lines jsonb NOT NULL,
      updated_at timestamptz NOT NULL
    )
  `;
}

async function syncCustomer(sql: NeonSql, item: SyncQueueItem) {
  if (item.operation === "delete") {
    await sql`DELETE FROM customers WHERE client_record_id = ${item.clientRecordId}`;
    return;
  }

  const customer = item.payload as Customer;
  await sql`
    INSERT INTO customers (id, client_record_id, name, email, balance, status, updated_at)
    VALUES (${customer.id}, ${customer.clientRecordId}, ${customer.name}, ${customer.email}, ${customer.balance}, ${customer.status}, ${customer.updatedAt})
    ON CONFLICT (client_record_id) DO UPDATE SET
      id = EXCLUDED.id,
      name = EXCLUDED.name,
      email = EXCLUDED.email,
      balance = EXCLUDED.balance,
      status = EXCLUDED.status,
      updated_at = EXCLUDED.updated_at
  `;
}

async function syncProduct(sql: NeonSql, item: SyncQueueItem) {
  if (item.operation === "delete") {
    await sql`DELETE FROM products WHERE client_record_id = ${item.clientRecordId}`;
    return;
  }

  const product = item.payload as Product;
  await sql`
    INSERT INTO products (sku, client_record_id, name, quantity, reorder_point, price, updated_at)
    VALUES (${product.sku}, ${product.clientRecordId}, ${product.name}, ${product.quantity}, ${product.reorderPoint}, ${product.price}, ${product.updatedAt})
    ON CONFLICT (client_record_id) DO UPDATE SET
      sku = EXCLUDED.sku,
      name = EXCLUDED.name,
      quantity = EXCLUDED.quantity,
      reorder_point = EXCLUDED.reorder_point,
      price = EXCLUDED.price,
      updated_at = EXCLUDED.updated_at
  `;
}

async function syncInvoice(sql: NeonSql, item: SyncQueueItem) {
  const invoice = item.payload as Invoice;
  await sql`
    INSERT INTO invoices (id, client_record_id, customer, amount, status, issued_at, lines, updated_at)
    VALUES (${invoice.id}, ${invoice.clientRecordId}, ${invoice.customer}, ${invoice.amount}, ${invoice.status}, ${invoice.issuedAt}, ${JSON.stringify(invoice.lines)}, ${invoice.updatedAt})
    ON CONFLICT (client_record_id) DO UPDATE SET
      id = EXCLUDED.id,
      customer = EXCLUDED.customer,
      amount = EXCLUDED.amount,
      status = EXCLUDED.status,
      issued_at = EXCLUDED.issued_at,
      lines = EXCLUDED.lines,
      updated_at = EXCLUDED.updated_at
  `;
}

async function syncItem(sql: NeonSql, item: SyncQueueItem) {
  if (item.entity === "customers") return syncCustomer(sql, item);
  if (item.entity === "products") return syncProduct(sql, item);
  return syncInvoice(sql, item);
}

export function scheduleSyncIfConfigured() {
  if (!process.env.NEON_DATABASE_URL) return;

  void syncService.syncPending().catch(() => {
    // The sync queue keeps records pending/failed for a later retry.
  });
}

export const syncService = {
  status() {
    return localDatabase.sync.overview();
  },

  async syncPending() {
    const sql = await neonSql();
    await ensureRemoteSchema(sql);

    const pending = localDatabase.sync.pending();
    let syncedCount = 0;
    let failedCount = 0;

    for (const item of pending) {
      try {
        await syncItem(sql, item);
        localDatabase.sync.markSynced(item);
        syncedCount += 1;
      } catch (error) {
        localDatabase.sync.markFailed(item, error instanceof Error ? error.message : "Unknown sync error.");
        failedCount += 1;
      }
    }

    return {
      syncedCount,
      failedCount,
      status: localDatabase.sync.overview(),
    };
  },
};

import type { OfflineRecord, SyncStatus } from "@/types/erp";

export function nowIso() {
  return new Date().toISOString();
}

export function createClientRecordId(prefix: string) {
  return `${prefix}_${Date.now()}_${crypto.randomUUID()}`;
}

export function syncedMetadata(prefix: string, clientRecordId?: string): OfflineRecord {
  return {
    clientRecordId: clientRecordId ?? createClientRecordId(prefix),
    syncStatus: "synced",
    updatedAt: nowIso(),
  };
}

export function withSyncStatus<T extends object>(record: T, syncStatus: SyncStatus, syncError?: string) {
  return {
    ...record,
    syncStatus,
    syncError,
    updatedAt: nowIso(),
  };
}

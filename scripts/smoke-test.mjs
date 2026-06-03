import { existsSync, readFileSync } from "node:fs";

const requiredFiles = [
  "src/lib/store.ts",
  "src/components/sync-status-badge.tsx",
  "src/app/api/mobile/v1/sync/run/route.ts",
  "src/app/api/mobile/v1/sync/status/route.ts",
  "src/lib/neon-sync.ts",
  "src/lib/local-sqlite.ts",
  "src/lib/services.ts",
  "src/lib/validators.ts",
  "src/lib/openapi.ts",
  "src/app/api/mobile/v1/openapi/route.ts",
  "src/app/api/mobile/v1/customers/[id]/route.ts",
  "src/app/api/mobile/v1/products/[sku]/route.ts",
  "src/app/api/mobile/v1/invoices/[id]/pay/route.ts",
];

const missing = requiredFiles.filter((file) => !existsSync(file));
if (missing.length > 0) {
  console.error(`Missing required files: ${missing.join(", ")}`);
  process.exit(1);
}

const readme = readFileSync("README.md", "utf8");
const requiredDocs = [
  "/api/mobile/v1/openapi",
  "/api/mobile/v1/customers/{id}",
  "/api/mobile/v1/products/{sku}",
  "/api/mobile/v1/invoices/{id}/pay",
  "Admin123!",
  "SQLITE_DATABASE_PATH",
  "NEON_DATABASE_URL",
  "/api/mobile/v1/sync/run",
  "/api/mobile/v1/sync/status",
];

const missingDocs = requiredDocs.filter((needle) => !readme.includes(needle));
if (missingDocs.length > 0) {
  console.error(`README is missing documentation for: ${missingDocs.join(", ")}`);
  process.exit(1);
}

console.log("ERP scaffold smoke test passed.");

import { ok } from "@/lib/api-response";

export function GET() {
  return ok({
    service: "erp-mobile-api",
    status: "ok",
    version: "v1",
    docs: "/api/mobile/v1/openapi",
    timestamp: new Date().toISOString(),
  });
}

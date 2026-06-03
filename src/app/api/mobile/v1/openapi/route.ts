import { ok } from "@/lib/api-response";
import { openApiDocument } from "@/lib/openapi";

export function GET() {
  return ok(openApiDocument);
}

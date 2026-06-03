import { badRequest, created, ok, readJson, requireMobileAuth, unauthorized, validationError } from "@/lib/api-response";
import { invoiceService } from "@/lib/services";
import { validateCreateInvoice } from "@/lib/validators";
import type { Invoice } from "@/types/erp";

export const runtime = "nodejs";
const statuses: Invoice["status"][] = ["paid", "pending", "overdue"];

export function GET(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  const url = new URL(request.url);
  const status = url.searchParams.get("status") as Invoice["status"] | null;

  if (status && !statuses.includes(status)) return badRequest("status must be paid, pending, or overdue.");

  const invoices = invoiceService.list(status ?? undefined);
  return ok(invoices, { count: invoices.length });
}

export async function POST(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  const parsed = await readJson(request);
  if (!parsed.ok) return validationError([parsed.error]);

  const validation = validateCreateInvoice(parsed.body);
  if (!validation.valid) return validationError(validation.errors);

  const result = invoiceService.create(validation.data);
  if ("error" in result) {
    if (result.error === "CUSTOMER_NOT_FOUND") return badRequest("customerId does not match an existing customer.");
    if (result.error === "PRODUCT_NOT_FOUND") return badRequest(`Product ${result.productSku} does not exist.`);
    return badRequest(`Product ${result.productSku} does not have enough stock.`);
  }

  return created(result.invoice);
}

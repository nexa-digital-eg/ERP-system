import { notFound, ok, requireMobileAuth, unauthorized } from "@/lib/api-response";
import { invoiceService } from "@/lib/services";

type RouteContext = { params: Promise<{ id: string }> };

export const runtime = "nodejs";
export async function GET(request: Request, { params }: RouteContext) {
  if (!requireMobileAuth(request)) return unauthorized();

  const { id } = await params;
  const invoice = invoiceService.get(id);
  if (!invoice) return notFound("Invoice");

  return ok(invoice);
}

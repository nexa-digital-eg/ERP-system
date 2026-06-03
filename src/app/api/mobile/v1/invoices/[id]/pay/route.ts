import { notFound, ok, requireMobileAuth, unauthorized } from "@/lib/api-response";
import { invoiceService } from "@/lib/services";

type RouteContext = { params: Promise<{ id: string }> };

export const runtime = "nodejs";
export async function POST(request: Request, { params }: RouteContext) {
  if (!requireMobileAuth(request)) return unauthorized();

  const { id } = await params;
  const invoice = invoiceService.markPaid(id);
  if (!invoice) return notFound("Invoice");

  return ok(invoice);
}

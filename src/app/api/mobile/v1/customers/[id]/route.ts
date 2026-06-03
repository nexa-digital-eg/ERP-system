import { noContent, notFound, ok, readJson, requireMobileAuth, unauthorized, validationError } from "@/lib/api-response";
import { customerService } from "@/lib/services";
import { validateUpdateCustomer } from "@/lib/validators";

type RouteContext = { params: Promise<{ id: string }> };

export const runtime = "nodejs";
export async function GET(request: Request, { params }: RouteContext) {
  if (!requireMobileAuth(request)) return unauthorized();

  const { id } = await params;
  const customer = customerService.get(id);
  if (!customer) return notFound("Customer");

  return ok(customer);
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!requireMobileAuth(request)) return unauthorized();

  const parsed = await readJson(request);
  if (!parsed.ok) return validationError([parsed.error]);

  const validation = validateUpdateCustomer(parsed.body);
  if (!validation.valid) return validationError(validation.errors);

  const { id } = await params;
  const customer = customerService.update(id, validation.data);
  if (!customer) return notFound("Customer");

  return ok(customer);
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!requireMobileAuth(request)) return unauthorized();

  const { id } = await params;
  if (!customerService.remove(id)) return notFound("Customer");

  return noContent();
}

import { conflict, created, ok, readJson, requireMobileAuth, unauthorized, validationError } from "@/lib/api-response";
import { customerService } from "@/lib/services";
import { validateCreateCustomer } from "@/lib/validators";

export const runtime = "nodejs";
export function GET(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  const url = new URL(request.url);
  const customers = customerService.list(url.searchParams.get("q") ?? undefined);

  return ok(customers, { count: customers.length });
}

export async function POST(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  const parsed = await readJson(request);
  if (!parsed.ok) return validationError([parsed.error]);

  const validation = validateCreateCustomer(parsed.body);
  if (!validation.valid) return validationError(validation.errors);

  const duplicate = customerService.list().some((customer) => customer.email === validation.data.email);
  if (duplicate) return conflict("A customer with this email already exists.");

  return created(customerService.create(validation.data));
}

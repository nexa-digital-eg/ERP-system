import { conflict, created, ok, readJson, requireMobileAuth, unauthorized, validationError } from "@/lib/api-response";
import { productService } from "@/lib/services";
import { validateCreateProduct } from "@/lib/validators";

export const runtime = "nodejs";
export function GET(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  const url = new URL(request.url);
  const products = productService.list(url.searchParams.get("q") ?? undefined);

  return ok(products, { count: products.length });
}

export async function POST(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  const parsed = await readJson(request);
  if (!parsed.ok) return validationError([parsed.error]);

  const validation = validateCreateProduct(parsed.body);
  if (!validation.valid) return validationError(validation.errors);

  if (productService.get(validation.data.sku)) return conflict("A product with this SKU already exists.");

  return created(productService.create(validation.data));
}

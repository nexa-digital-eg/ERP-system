import { noContent, notFound, ok, readJson, requireMobileAuth, unauthorized, validationError } from "@/lib/api-response";
import { productService } from "@/lib/services";
import { validateUpdateProduct } from "@/lib/validators";

type RouteContext = { params: Promise<{ sku: string }> };

export const runtime = "nodejs";
export async function GET(request: Request, { params }: RouteContext) {
  if (!requireMobileAuth(request)) return unauthorized();

  const { sku } = await params;
  const product = productService.get(sku);
  if (!product) return notFound("Product");

  return ok(product);
}

export async function PATCH(request: Request, { params }: RouteContext) {
  if (!requireMobileAuth(request)) return unauthorized();

  const parsed = await readJson(request);
  if (!parsed.ok) return validationError([parsed.error]);

  const validation = validateUpdateProduct(parsed.body);
  if (!validation.valid) return validationError(validation.errors);

  const { sku } = await params;
  const product = productService.update(sku, validation.data);
  if (!product) return notFound("Product");

  return ok(product);
}

export async function DELETE(request: Request, { params }: RouteContext) {
  if (!requireMobileAuth(request)) return unauthorized();

  const { sku } = await params;
  if (!productService.remove(sku)) return notFound("Product");

  return noContent();
}

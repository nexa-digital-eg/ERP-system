import type { CreateCustomerInput, CreateInvoiceInput, CreateProductInput, UpdateCustomerInput, UpdateProductInput } from "@/types/erp";

export type ValidationResult<T> = { valid: true; data: T } | { valid: false; errors: string[] };

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isEmail(value: unknown) {
  return isNonEmptyString(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isPositiveNumber(value: unknown): value is number {
  return isNumber(value) && value > 0;
}

function isNonNegativeNumber(value: unknown): value is number {
  return isNumber(value) && value >= 0;
}

function result<T>(errors: string[], data: T): ValidationResult<T> {
  return errors.length > 0 ? { valid: false, errors } : { valid: true, data };
}

export function validateCreateCustomer(input: unknown): ValidationResult<CreateCustomerInput> {
  if (!isRecord(input)) return { valid: false, errors: ["Body must be a JSON object."] };

  const errors: string[] = [];
  if (!isNonEmptyString(input.name)) errors.push("name is required.");
  if (!isEmail(input.email)) errors.push("email must be a valid email address.");
  if (input.balance !== undefined && !isNonNegativeNumber(input.balance)) errors.push("balance must be a non-negative number.");
  if (input.status !== undefined && input.status !== "active" && input.status !== "on-hold") errors.push("status must be active or on-hold.");

  return result(errors, {
    name: String(input.name ?? "").trim(),
    email: String(input.email ?? "").trim().toLowerCase(),
    balance: input.balance === undefined ? 0 : Number(input.balance),
    status: input.status === "on-hold" ? "on-hold" : "active",
  });
}

export function validateUpdateCustomer(input: unknown): ValidationResult<UpdateCustomerInput> {
  if (!isRecord(input)) return { valid: false, errors: ["Body must be a JSON object."] };

  const errors: string[] = [];
  if (input.name !== undefined && !isNonEmptyString(input.name)) errors.push("name must be a non-empty string.");
  if (input.email !== undefined && !isEmail(input.email)) errors.push("email must be a valid email address.");
  if (input.balance !== undefined && !isNonNegativeNumber(input.balance)) errors.push("balance must be a non-negative number.");
  if (input.status !== undefined && input.status !== "active" && input.status !== "on-hold") errors.push("status must be active or on-hold.");

  return result(errors, {
    ...(input.name !== undefined ? { name: String(input.name).trim() } : {}),
    ...(input.email !== undefined ? { email: String(input.email).trim().toLowerCase() } : {}),
    ...(input.balance !== undefined ? { balance: Number(input.balance) } : {}),
    ...(input.status !== undefined ? { status: input.status as UpdateCustomerInput["status"] } : {}),
  });
}

export function validateCreateProduct(input: unknown): ValidationResult<CreateProductInput> {
  if (!isRecord(input)) return { valid: false, errors: ["Body must be a JSON object."] };

  const errors: string[] = [];
  if (!isNonEmptyString(input.sku)) errors.push("sku is required.");
  if (!isNonEmptyString(input.name)) errors.push("name is required.");
  if (!Number.isInteger(input.quantity) || Number(input.quantity) < 0) errors.push("quantity must be a non-negative integer.");
  if (!Number.isInteger(input.reorderPoint) || Number(input.reorderPoint) < 0) errors.push("reorderPoint must be a non-negative integer.");
  if (!isPositiveNumber(input.price)) errors.push("price must be a positive number.");

  return result(errors, {
    sku: String(input.sku ?? "").trim().toUpperCase(),
    name: String(input.name ?? "").trim(),
    quantity: Number(input.quantity),
    reorderPoint: Number(input.reorderPoint),
    price: Number(input.price),
  });
}

export function validateUpdateProduct(input: unknown): ValidationResult<UpdateProductInput> {
  if (!isRecord(input)) return { valid: false, errors: ["Body must be a JSON object."] };

  const errors: string[] = [];
  if (input.name !== undefined && !isNonEmptyString(input.name)) errors.push("name must be a non-empty string.");
  if (input.quantity !== undefined && (!Number.isInteger(input.quantity) || Number(input.quantity) < 0)) errors.push("quantity must be a non-negative integer.");
  if (input.reorderPoint !== undefined && (!Number.isInteger(input.reorderPoint) || Number(input.reorderPoint) < 0)) errors.push("reorderPoint must be a non-negative integer.");
  if (input.price !== undefined && !isPositiveNumber(input.price)) errors.push("price must be a positive number.");

  return result(errors, {
    ...(input.name !== undefined ? { name: String(input.name).trim() } : {}),
    ...(input.quantity !== undefined ? { quantity: Number(input.quantity) } : {}),
    ...(input.reorderPoint !== undefined ? { reorderPoint: Number(input.reorderPoint) } : {}),
    ...(input.price !== undefined ? { price: Number(input.price) } : {}),
  });
}

export function validateCreateInvoice(input: unknown): ValidationResult<CreateInvoiceInput> {
  if (!isRecord(input)) return { valid: false, errors: ["Body must be a JSON object."] };

  const errors: string[] = [];
  if (!isNonEmptyString(input.customerId)) errors.push("customerId is required.");
  if (input.issuedAt !== undefined && !isNonEmptyString(input.issuedAt)) errors.push("issuedAt must be a non-empty ISO date string.");
  if (!Array.isArray(input.lines) || input.lines.length === 0) {
    errors.push("lines must contain at least one item.");
  }

  const lines = Array.isArray(input.lines) ? input.lines.map((line, index) => {
    if (!isRecord(line)) {
      errors.push(`lines[${index}] must be an object.`);
      return { productSku: "", description: "", quantity: 0, unitPrice: 0 };
    }

    if (!isNonEmptyString(line.productSku)) errors.push(`lines[${index}].productSku is required.`);
    if (!isNonEmptyString(line.description)) errors.push(`lines[${index}].description is required.`);
    if (!Number.isInteger(line.quantity) || Number(line.quantity) <= 0) errors.push(`lines[${index}].quantity must be a positive integer.`);
    if (!isPositiveNumber(line.unitPrice)) errors.push(`lines[${index}].unitPrice must be a positive number.`);

    return {
      productSku: String(line.productSku ?? "").trim().toUpperCase(),
      description: String(line.description ?? "").trim(),
      quantity: Number(line.quantity),
      unitPrice: Number(line.unitPrice),
    };
  }) : [];

  return result(errors, {
    customerId: String(input.customerId ?? "").trim(),
    issuedAt: input.issuedAt === undefined ? undefined : String(input.issuedAt).trim(),
    lines,
  });
}

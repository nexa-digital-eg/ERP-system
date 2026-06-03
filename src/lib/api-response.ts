import { NextResponse } from "next/server";
import type { ApiErrorCode } from "@/types/erp";

export function ok<T>(data: T, meta?: Record<string, unknown>, init?: ResponseInit) {
  return NextResponse.json({ success: true, data, meta }, init);
}

export function created<T>(data: T, meta?: Record<string, unknown>) {
  return ok(data, meta, { status: 201 });
}


export function noContent() {
  return new NextResponse(null, { status: 204 });
}

export function fail(code: ApiErrorCode, message: string, status: number, details?: unknown) {
  return NextResponse.json({ success: false, error: { code, message, details } }, { status });
}

export function badRequest(message: string, details?: unknown) {
  return fail("BAD_REQUEST", message, 400, details);
}

export function validationError(details: string[]) {
  return fail("VALIDATION_ERROR", "Request validation failed.", 422, details);
}

export function unauthorized(message = "Unauthorized") {
  return fail("UNAUTHORIZED", message, 401);
}

export function notFound(resource: string) {
  return fail("NOT_FOUND", `${resource} was not found.`, 404);
}

export function conflict(message: string) {
  return fail("CONFLICT", message, 409);
}

export function mobileAuthToken() {
  return process.env.MOBILE_API_TOKEN ?? "dev-mobile-token";
}

export function requireMobileAuth(request: Request) {
  return request.headers.get("authorization") === `Bearer ${mobileAuthToken()}`;
}

export async function readJson(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return { ok: false as const, error: "Content-Type must be application/json." };
  }

  const body = await request.json().catch(() => undefined) as unknown;

  if (body === undefined) {
    return { ok: false as const, error: "Request body must be valid JSON." };
  }

  return { ok: true as const, body };
}

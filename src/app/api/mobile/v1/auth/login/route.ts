import { authenticateUser } from "@/lib/auth";
import { badRequest, mobileAuthToken, ok, readJson, unauthorized } from "@/lib/api-response";

export const runtime = "nodejs";
export async function POST(request: Request) {
  const parsed = await readJson(request);
  if (!parsed.ok) return badRequest(parsed.error);

  const body = parsed.body as { email?: unknown; password?: unknown };

  if (typeof body.email !== "string" || typeof body.password !== "string") {
    return unauthorized("Email and password are required.");
  }

  const user = authenticateUser(body.email, body.password);
  if (!user) return unauthorized("Invalid email or password.");

  return ok({
    token: mobileAuthToken(),
    tokenType: "Bearer",
    user,
  });
}

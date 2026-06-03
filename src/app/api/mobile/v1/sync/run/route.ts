import { badRequest, ok, requireMobileAuth, unauthorized } from "@/lib/api-response";
import { syncService } from "@/lib/neon-sync";

export const runtime = "nodejs";
export async function POST(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  try {
    return ok(await syncService.syncPending());
  } catch (error) {
    return badRequest(error instanceof Error ? error.message : "Sync failed.");
  }
}

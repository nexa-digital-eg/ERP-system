import { ok, requireMobileAuth, unauthorized } from "@/lib/api-response";
import { localDatabase } from "@/lib/local-sqlite";
import { syncService } from "@/lib/neon-sync";

export const runtime = "nodejs";
export function GET(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  return ok({
    ...syncService.status(),
    localDatabase: {
      driver: localDatabase.driver(),
      path: localDatabase.path(),
    },
  });
}

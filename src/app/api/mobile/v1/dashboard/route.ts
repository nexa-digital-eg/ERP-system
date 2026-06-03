import { dashboardService } from "@/lib/services";
import { ok, requireMobileAuth, unauthorized } from "@/lib/api-response";

export const runtime = "nodejs";
export function GET(request: Request) {
  if (!requireMobileAuth(request)) return unauthorized();

  return ok(dashboardService.overview());
}

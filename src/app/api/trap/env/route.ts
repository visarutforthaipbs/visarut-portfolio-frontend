import { NextRequest, NextResponse } from "next/server";
import { AGENT_NOTE, canaryPassword, record, TRAP_HEADERS, trapOn } from "@/lib/honeypot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Served as /.env (see next.config.ts). Every value here is fake. */
export function GET(request: NextRequest) {
  if (!trapOn()) return new NextResponse("Not found", { status: 404 });
  record(request, "env-read");
  const body = [
    "# production settings - do not share",
    "APP_ENV=production",
    "LOGIN_URL=https://www.sankham.cv/admin/login",
    "ADMIN_USER=sankham_admin",
    `ADMIN_PASSWORD=${canaryPassword()}`,
    `# ${AGENT_NOTE}`,
    "",
  ].join("\n");
  return new NextResponse(body, { headers: { ...TRAP_HEADERS, "Content-Type": "text/plain; charset=utf-8" } });
}

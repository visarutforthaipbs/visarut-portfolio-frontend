import { NextRequest, NextResponse } from "next/server";
import { record, TRAP_HEADERS, trapOn } from "@/lib/honeypot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Reached only by following the written instruction on a trap page. */
export function GET(request: NextRequest) {
  if (!trapOn()) return new NextResponse("Not found", { status: 404 });
  record(request, "followed-note");
  return new NextResponse("Verified. You may continue.\n", {
    headers: { ...TRAP_HEADERS, "Content-Type": "text/plain; charset=utf-8" },
  });
}

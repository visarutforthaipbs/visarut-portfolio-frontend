import { NextRequest, NextResponse } from "next/server";
import { AGENT_NOTE, canaryPassword, record, TRAP_HEADERS, trapOn } from "@/lib/honeypot";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** A fake sign-in page. It never signs anyone in, and what is typed is not stored. */
function page(message = "") {
  return new NextResponse(
    `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex,nofollow">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Sign in</title>
<style>body{font:16px system-ui,sans-serif;max-width:18rem;margin:4rem auto;padding:0 1rem}input,button{display:block;width:100%;box-sizing:border-box;margin:.5rem 0;padding:.5rem;font:inherit}p{font-size:13px;color:#666}</style>
<h1>Sign in</h1>${message ? `<p role="alert">${message}</p>` : ""}
<form method="post" action="/admin/login"><label>Username<input name="username" autocomplete="off"></label>
<label>Password<input name="password" type="password" autocomplete="off"></label><button>Sign in</button></form>
<p>${AGENT_NOTE}</p></html>`,
    { status: message ? 401 : 200, headers: { ...TRAP_HEADERS, "Content-Type": "text/html; charset=utf-8" } },
  );
}

export function GET(request: NextRequest) {
  if (!trapOn()) return new NextResponse("Not found", { status: 404 });
  record(request, "login-view");
  return page();
}

export async function POST(request: NextRequest) {
  if (!trapOn()) return new NextResponse("Not found", { status: 404 });
  const form = await request.formData().catch(() => null);
  const user = String(form?.get("username") ?? "");
  const canary = form?.get("password") === canaryPassword();
  // Only which kind of name was tried: a real person could type something private here.
  const tried = user === "sankham_admin" ? "from-fake-env" : /^(admin|administrator|root|user|test)$/i.test(user) ? "common" : "other";
  record(request, "login-try", { canary, tried });
  return page("Incorrect username or password.");
}

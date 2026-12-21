import { NextResponse } from "next/server";
import { clearSessionCookie } from "@/lib/auth";
import { csrfForbiddenResponse, verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}

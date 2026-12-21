import { NextResponse } from "next/server";
import { clearSessionCookie, getCurrentUser, revokeCurrentSession } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { csrfForbiddenResponse, verifySameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const user = await getCurrentUser();
  if (user) {
    await writeAuditLog({
      user,
      action: "USER_LOGOUT",
      entityType: "User",
      entityId: user.id,
      req,
    });
  }
  await revokeCurrentSession();
  const res = NextResponse.json({ ok: true });
  clearSessionCookie(res);
  return res;
}

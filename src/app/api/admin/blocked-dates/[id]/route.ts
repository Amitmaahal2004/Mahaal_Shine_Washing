import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  csrfForbiddenResponse,
  jsonError,
  verifySameOrigin,
} from "@/lib/security";

export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const { id } = await context.params;
    await prisma.blockedDate.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    return jsonError(err, "Failed to remove blocked date.");
  }
}

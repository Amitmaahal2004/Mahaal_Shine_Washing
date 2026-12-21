import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { requireAnyPermission } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import {
  csrfForbiddenResponse,
  detectImageExtension,
  verifySameOrigin,
} from "@/lib/security";

const MAX_SIZE_BYTES = 5 * 1024 * 1024;

export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  // Requires explicit permission granted by Admin
  const { user, error } = await requireAnyPermission(["gallery.create", "bookings.edit"]);
  if (error) return error;

  try {
    const { id: bookingId } = await context.params;
    const assigned = await prisma.staffAssignment.findFirst({
      where: { bookingId, staffUserId: user.id, status: { not: "REMOVED" } },
    });
    if (!assigned && user.dashboardType !== "ADMIN") {
      return NextResponse.json(
        { error: "Forbidden. This job is not assigned to you." },
        { status: 403 }
      );
    }

    const formData = await req.formData();
    const kind = formData.get("kind") === "after" ? "after" : "before";
    const file = formData.get("file");
    if (!(file instanceof File) || file.size === 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: "Attach a valid image under 5 MB." }, { status: 400 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = detectImageExtension(bytes);
    if (!ext) {
      return NextResponse.json({ error: "Only JPEG, PNG, or WebP images are supported." }, { status: 400 });
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const filename = `${crypto.randomUUID()}${ext}`;
    await writeFile(path.join(uploadDir, filename), bytes);
    const url = `/api/uploads/${filename}`;

    await prisma.booking.update({
      where: { id: bookingId },
      data: kind === "after" ? { afterPhotoUrl: url } : { beforePhotoUrl: url },
    });

    await writeAuditLog({
      user,
      action: kind === "after" ? "JOB_AFTER_PHOTO_UPLOADED" : "JOB_BEFORE_PHOTO_UPLOADED",
      entityType: "Booking",
      entityId: bookingId,
      req,
    });

    return NextResponse.json({ url, kind }, { status: 201 });
  } catch (err) {
    console.error("[Staff photo upload]", err);
    return NextResponse.json({ error: "Photo upload failed." }, { status: 500 });
  }
}

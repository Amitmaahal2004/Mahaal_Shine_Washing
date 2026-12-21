import { NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { requireAnyPermission } from "@/lib/auth";
import {
  csrfForbiddenResponse,
  detectImageExtension,
  verifySameOrigin,
} from "@/lib/security";

const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { user, error } = await requireAnyPermission([
    "gallery.create",
    "gallery.edit",
    "services.create",
    "services.edit",
    "website_content.edit",
    "settings.edit",
  ]);
  if (error) return error;
  if (user.dashboardType !== "ADMIN" && !user.isSuperAdmin) {
    return NextResponse.json(
      { error: "Forbidden. Admin access required." },
      { status: 403 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach an image file." }, { status: 400 });
    }
    if (file.size === 0 || file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    const ext = detectImageExtension(bytes);
    if (!ext) {
      return NextResponse.json(
        { error: "Only valid JPEG, PNG, or WebP images are supported." },
        { status: 400 }
      );
    }

    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });
    const filename = `${crypto.randomUUID()}${ext}`;
    await writeFile(path.join(uploadDir, filename), bytes);

    return NextResponse.json({ url: `/api/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    console.error("[Upload error]", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

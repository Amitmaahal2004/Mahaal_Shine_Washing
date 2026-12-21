import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { timeSlotSchema } from "@/lib/validation";
import {
  csrfForbiddenResponse,
  jsonError,
  verifySameOrigin,
} from "@/lib/security";

export async function GET() {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const [slots, blockedDates] = await Promise.all([
      prisma.timeSlot.findMany({
        orderBy: [{ sortOrder: "asc" }, { startTime: "asc" }],
      }),
      prisma.blockedDate.findMany({
        orderBy: { date: "asc" },
      }),
    ]);
    return NextResponse.json({ slots, blockedDates });
  } catch (err) {
    return jsonError(err, "Failed to load time slots.");
  }
}

export async function POST(req: Request) {
  if (!verifySameOrigin(req)) return csrfForbiddenResponse();
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const body = await req.json();
    const parsed = timeSlotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid time slot." },
        { status: 400 }
      );
    }

    const slot = await prisma.timeSlot.create({
      data: parsed.data,
    });
    return NextResponse.json({ slot }, { status: 201 });
  } catch (err) {
    return jsonError(err, "Failed to create time slot.");
  }
}

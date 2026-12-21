import { NextRequest, NextResponse } from "next/server";
import { getSlotAvailability } from "@/lib/data";
import { getTodayDateString } from "@/lib/format";
import { jsonError } from "@/lib/security";

export async function GET(req: NextRequest) {
  try {
    const dateParam = req.nextUrl.searchParams.get("date") ?? getTodayDateString();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateParam)) {
      return NextResponse.json({ error: "Invalid date format. Use YYYY-MM-DD." }, { status: 400 });
    }
    const data = await getSlotAvailability(dateParam);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (err) {
    return jsonError(err, "Failed to check availability.");
  }
}

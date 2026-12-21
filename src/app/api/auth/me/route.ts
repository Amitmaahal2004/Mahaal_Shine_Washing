import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardPath } from "@/lib/rbac";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({
    user,
    admin: user.dashboardType === "ADMIN" ? user : null,
    redirectPath: getDashboardPath(user),
  });
}

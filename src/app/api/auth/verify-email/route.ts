import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token")?.trim();
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;

  if (!token) {
    return NextResponse.redirect(`${baseUrl}/login?verified=invalid`);
  }

  const user = await prisma.user.findFirst({
    where: { emailVerifyToken: token },
    select: { id: true },
  });

  if (!user) {
    return NextResponse.redirect(`${baseUrl}/login?verified=invalid`);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerified: true, emailVerifyToken: null },
  });

  return NextResponse.redirect(`${baseUrl}/login?verified=true`);
}

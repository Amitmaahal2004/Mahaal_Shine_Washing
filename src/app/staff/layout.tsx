import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { StaffShell } from "@/components/staff/StaffShell";

export const dynamic = "force-dynamic";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/staff");
  if (user.dashboardType === "CUSTOMER") redirect("/dashboard");

  return (
    <StaffShell userName={user.name} roleLabel={user.roles[0]?.name ?? "Staff"}>
      {children}
    </StaffShell>
  );
}

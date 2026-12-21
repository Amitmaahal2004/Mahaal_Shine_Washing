import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getDashboardPath } from "@/lib/rbac";
import { AdminShell } from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/admin/login");
  }
  if (user.dashboardType !== "ADMIN" && !user.isSuperAdmin) {
    redirect(getDashboardPath(user));
  }

  return (
    <AdminShell
      adminName={user.name}
      adminEmail={user.email}
      roleLabel={user.roles[0]?.name ?? user.accountType}
      permissions={user.permissions}
      isSuperAdmin={user.isSuperAdmin}
    >
      {children}
    </AdminShell>
  );
}

import { requireAdmin } from "@/lib/auth-helpers";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const adminUser = await requireAdmin();

  return (
    <div className="min-h-screen bg-[var(--color-bg)] lg:flex">
      <AdminSidebar adminName={adminUser.name} adminEmail={adminUser.email} />
      <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10">{children}</main>
    </div>
  );
}

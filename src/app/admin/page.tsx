import { redirect } from "next/navigation";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getCurrentAdmin } from "@/lib/auth";
import { getAdminOverview, getPublicSettings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const admin = await getCurrentAdmin();
  if (!admin) {
    redirect("/admin/login");
  }

  const [overview, settings] = await Promise.all([
    getAdminOverview(),
    getPublicSettings(),
  ]);

  return <AdminDashboard admin={admin} initialOverview={overview} initialSettings={settings} />;
}

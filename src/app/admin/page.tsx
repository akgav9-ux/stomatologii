import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/admin-auth";
import AdminArticles from "@/components/admin-articles";
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  if (!(await isAdmin())) redirect("/admin/login");
  return <AdminArticles />;
}

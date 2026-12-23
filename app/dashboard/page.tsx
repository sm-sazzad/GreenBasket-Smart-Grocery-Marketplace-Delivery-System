import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function DashboardIndexPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    redirect("/login");
  }

  const role = (session.user as { role?: string }).role;
  if (role === "Admin") redirect("/dashboard/admin");
  if (role === "Store Manager") redirect("/dashboard/manager");
  redirect("/dashboard/customer");
}

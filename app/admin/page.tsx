import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { guideCardCookie } from "@/lib/dashboard";
import { getEvents } from "@/lib/events";
import { AdminDashboard } from "@/components/AdminDashboard";
export const dynamic = "force-dynamic";
export default async function Admin() {
  if (!(await isAdmin())) redirect("/admin/login");
  return (
    <AdminDashboard
      events={await getEvents(true)}
      guideCard={(await cookies()).get(guideCardCookie)?.value !== "off"}
    />
  );
}

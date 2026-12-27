import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { guideCardCookie } from "@/lib/dashboard";
import { getEvents, waitingRegistrations } from "@/lib/events";
import { publicOrigin } from "@/lib/tickets";
import { AdminDashboard } from "@/components/AdminDashboard";
export const dynamic = "force-dynamic";
export default async function Admin() {
  if (!(await isAdmin())) redirect("/admin/login");
  const [events, waiting] = await Promise.all([
    getEvents(true),
    waitingRegistrations(),
  ]);
  return (
    <AdminDashboard
      events={events}
      waiting={waiting}
      origin={new URL(publicOrigin()).origin}
      now={new Date().toISOString()}
      guideCard={(await cookies()).get(guideCardCookie)?.value !== "off"}
    />
  );
}

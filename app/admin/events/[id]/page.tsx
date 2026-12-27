import { redirect, notFound } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getEvent, registrations } from "@/lib/events";
import { publicOrigin } from "@/lib/tickets";
import { EventManager } from "@/components/EventManager";
export const dynamic = "force-dynamic";
export default async function Manage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    status?: string | string[];
    published?: string | string[];
  }>;
}) {
  if (!(await isAdmin())) redirect("/admin/login");
  const e = await getEvent((await params).id, true);
  if (!e) notFound();
  const { status, published } = await searchParams;
  return (
    <EventManager
      initialEvent={e}
      initialRegistrations={await registrations(e.id)}
      initialFilter={status === "pending" ? "pending" : "all"}
      origin={new URL(publicOrigin()).origin}
      past={new Date(e.starts_at).getTime() < Date.now()}
      justPublished={published === "1" && e.state === "published"}
    />
  );
}

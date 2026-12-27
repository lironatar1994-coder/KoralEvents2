import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowUpLeft, ShieldCheck } from "lucide-react";
import { isAdmin } from "@/lib/auth";
import { getTicket, registrations } from "@/lib/events";
import { Brand } from "@/components/Brand";
import { CheckIn } from "@/components/CheckIn";
export const dynamic = "force-dynamic";
export const metadata = {
  title: "בדיקת כניסה",
  robots: { index: false, follow: false },
};
/* An evening may end after midnight, so "tonight" is counted in hours. */
const NEARBY = 18 * 3600_000;
/*
 * The link inside every QR. Anyone can scan it, so it shows nothing until
 * the phone is signed in to the management app: the door is the manager or
 * someone she trusts with her login.
 */
export default async function CheckInPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!/^[a-f0-9]{32}$/.test(token)) notFound();
  if (!(await isAdmin()))
    redirect(`/admin/login?next=${encodeURIComponent(`/checkin/${token}`)}`);
  const ticket = await getTicket(token);
  if (!ticket) notFound();
  const { event } = ticket;
  const inside = (await registrations(event.id))
    .filter((r) => r.status === "approved" && r.checked_in_at)
    .reduce((sum, r) => sum + r.guests, 0);
  return (
    <div className="public-site ticket-page checkin-page">
      <div className="ticket-sky" aria-hidden="true" />
      <main id="main" className="ticket-main">
        <Brand small />
        <p className="ticket-kicker">
          <ShieldCheck size={14} /> בדיקת כניסה
        </p>
        <CheckIn
          initial={ticket}
          initialInside={inside}
          tonight={
            Math.abs(new Date(event.starts_at).getTime() - Date.now()) < NEARBY
          }
        />
        <div className="ticket-actions">
          <Link
            className="k-btn k-btn-ghost"
            href={`/admin/events/${event.id}`}
          >
            לרשימת המשתתפות <ArrowUpLeft size={17} />
          </Link>
        </div>
      </main>
    </div>
  );
}

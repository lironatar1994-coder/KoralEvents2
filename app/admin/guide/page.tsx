import { redirect } from "next/navigation";
import { isAdmin } from "@/lib/auth";
import { getEvents } from "@/lib/events";
import { dashboardGroups } from "@/lib/dashboard";
import { Guide } from "@/components/Guide";
export const dynamic = "force-dynamic";
export const metadata = { title: "המדריך" };
export default async function GuidePage() {
  if (!(await isAdmin())) redirect("/admin/login?next=/admin/guide");
  // The tours open a real evening: the busiest upcoming one, or any other.
  const groups = dashboardGroups(await getEvents(true));
  const busiest = [...groups.upcoming].sort(
    (a, b) => b.pending + b.approved - (a.pending + a.approved),
  )[0];
  const example = busiest || groups.archive[0] || groups.draft[0];
  // The door needs an evening with QR entry on; without one there is no ticket.
  const door =
    [example, ...groups.upcoming, ...groups.archive].find(
      (e) => e?.qr_enabled && e.approved > 0,
    ) || null;
  return (
    <main id="main" className="admin-main guide-main">
      <header className="guide-head">
        <h1>
          המדריך שלך<span className="gold">.</span>
        </h1>
        <p>
          סרטון קצר, ולידו כל נושא בנפרד. ״תראי לי על המסך״ פותח את המסך האמיתי
          ומסמן לך איפה ללחוץ.
        </p>
      </header>
      <Guide eventId={example?.id ?? null} doorEventId={door?.id ?? null} />
      <p className="guide-help">
        משהו לא עובד? מתקשרים ל־lawebs{" "}
        <a href="tel:+972508611888" dir="ltr">
          050-8611888
        </a>
      </p>
    </main>
  );
}

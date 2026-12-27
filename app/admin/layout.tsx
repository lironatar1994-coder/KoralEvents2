import { Suspense } from "react";
import { AdminShell } from "@/components/AdminShell";
import { GuideTour } from "@/components/GuideTour";
import { dayTimeAt } from "@/lib/daytime";

// The hour decides the colours, so the page is drawn for this visit.
export const dynamic = "force-dynamic";
export const metadata = {
  title: "ניהול אירועים",
  robots: { index: false, follow: false },
};
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminShell time={dayTimeAt(new Date())}>
      {children}
      <Suspense>
        <GuideTour />
      </Suspense>
    </AdminShell>
  );
}

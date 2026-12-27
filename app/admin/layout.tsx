import { Suspense } from "react";
import { AdminShell } from "@/components/AdminShell";
import { GuideTour } from "@/components/GuideTour";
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
    <AdminShell>
      {children}
      <Suspense>
        <GuideTour />
      </Suspense>
    </AdminShell>
  );
}

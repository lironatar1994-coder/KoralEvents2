"use client";
import { appPath } from "@/lib/paths";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Brand } from "./Brand";
import { ArrowUpLeft, CalendarDays, CircleHelp, LogOut } from "lucide-react";
import type { DayTime } from "@/lib/daytime";
import { DayTimeContext, useClockDayTime } from "./DayTime";
export function AdminShell({
  children,
  time,
}: {
  children: React.ReactNode;
  /** The hour when the server drew the page. */
  time: DayTime;
}) {
  const day = useClockDayTime(time);
  const pathname = usePathname();
  const router = useRouter();
  const login = pathname === "/admin/login";
  const guide = pathname.startsWith("/admin/guide");
  return (
    <DayTimeContext.Provider value={day}>
      <div
        className={`admin-app ${login ? "is-login" : ""}`}
        data-time={day.time}
      >
        <header className="admin-header">
          <Brand small />
          {!login && (
            <nav className="admin-nav" aria-label="ניווט ניהול">
              <Link
                className={guide ? "" : "active"}
                aria-current={pathname === "/admin" ? "page" : undefined}
                href="/admin"
              >
                <CalendarDays size={18} /> האירועים שלי
              </Link>
              <Link
                className={guide ? "active" : ""}
                aria-current={guide ? "page" : undefined}
                href="/admin/guide"
                data-tour="help"
              >
                <CircleHelp size={18} /> מדריך
              </Link>
            </nav>
          )}
          <div className="admin-header-actions">
            <Link href="/" className="text-link">
              לאתר <ArrowUpLeft size={16} />
            </Link>
            {!login && (
              /* data-leaves: the editor asks about unsaved changes first. */
              <button
                className="icon-button header-logout"
                aria-label="יציאה מהחשבון"
                data-leaves
                onClick={async () => {
                  await fetch(appPath("/api/auth/logout"), { method: "POST" });
                  router.push("/admin/login");
                  router.refresh();
                }}
              >
                <LogOut size={18} />
                <span aria-hidden="true">יציאה</span>
              </button>
            )}
          </div>
        </header>
        {children}
      </div>
    </DayTimeContext.Provider>
  );
}

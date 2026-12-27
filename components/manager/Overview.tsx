"use client";
import { ChevronLeft } from "lucide-react";
import type { KoralEvent, Registration } from "@/lib/types";
import type { GuestFilter } from "./roster";

const seats = (rows: Registration[]) =>
  rows.reduce((sum, r) => sum + r.guests, 0);

/*
 * How full the evening is, counted in seats (a friend who brings two takes
 * three), and the few numbers that lead to something she can do.
 */
export function Overview({
  event,
  rows,
  onShow,
  onAddSeats,
}: {
  event: KoralEvent;
  rows: Registration[];
  onShow: (filter: GuestFilter) => void;
  onAddSeats: () => void;
}) {
  const by = (status: string) => rows.filter((r) => r.status === status);
  const approved = by("approved");
  const pending = by("pending");
  const waitlist = by("waitlist");
  const paid = approved.filter((r) => r.paid).length;
  const inside = approved.filter((r) => r.checked_in_at).length;
  const taken = event.approved;
  const asked = seats(pending);
  const { capacity } = event;
  const left = capacity === null ? null : Math.max(0, capacity - taken);
  // With no limit the bar still says something: how much of the interest
  // has already been answered.
  const whole = capacity ?? taken + asked;
  const share = (n: number) =>
    `${whole ? Math.min(100, (n / whole) * 100) : 0}%`;
  const facts: {
    key: GuestFilter;
    n: number;
    of?: number;
    label: string;
    tone?: string;
  }[] = [];
  if (pending.length)
    facts.push({
      key: "pending",
      n: pending.length,
      label: "מחכות לאישור",
      tone: "is-hot",
    });
  if (waitlist.length)
    facts.push({
      key: "waitlist",
      n: waitlist.length,
      label: "ברשימת המתנה",
    });
  if (event.price > 0 && approved.length)
    facts.push({
      key: paid < approved.length ? "unpaid" : "approved",
      n: paid,
      of: approved.length,
      label: "שילמו",
      tone: paid === approved.length ? "is-ok" : "",
    });
  if (event.qr_enabled && inside)
    facts.push({
      key: "inside",
      n: inside,
      of: approved.length,
      label: "כבר נכנסו",
      tone: "is-ok",
    });
  return (
    <section
      className="mgr-overview"
      aria-label="סיכום האירוע"
      data-tour="overview"
    >
      <div className="seats">
        <div className="seats-head">
          <p className="seats-number">
            <strong>{taken}</strong>
            <span>
              {capacity !== null
                ? `מתוך ${capacity} מקומות`
                : taken === 1
                  ? "מקום אושר"
                  : "מקומות אושרו"}
            </span>
          </p>
          {left === null ? (
            <span className="seats-left">ללא הגבלת מקומות</span>
          ) : (
            <span className={`seats-left ${left === 0 ? "is-full" : ""}`}>
              {left === 0 ? "מלא" : left === 1 ? "נשאר אחד" : `נשארו ${left}`}
            </span>
          )}
        </div>
        {(capacity !== null || taken + asked > 0) && (
          <>
            <div
              className="seats-bar"
              role="img"
              aria-label={`${taken} מקומות אושרו${asked ? `, ${asked} מחכים לאישור` : ""}${capacity === null ? "" : `, מתוך ${capacity}`}`}
            >
              <i className="is-approved" style={{ width: share(taken) }} />
              <i
                className="is-waiting"
                style={{
                  width: share(left === null ? asked : Math.min(asked, left)),
                }}
              />
            </div>
            <p className="seats-legend" aria-hidden="true">
              <span className="is-approved">אושרו {taken}</span>
              {asked > 0 && (
                <span className="is-waiting">מחכים לאישור שלך {asked}</span>
              )}
            </p>
            {left !== null && asked + seats(waitlist) > left && (
              <p className="seats-note">
                {left === 0
                  ? "אין עוד מקומות פנויים."
                  : `ביקשו ${asked + seats(waitlist)}, ויש מקום ל-${left}.`}{" "}
                <button type="button" onClick={onAddSeats}>
                  הוספת מקומות
                </button>
              </p>
            )}
          </>
        )}
      </div>
      {facts.length > 0 && (
        <div className={`mgr-facts count-${facts.length}`}>
          {facts.map((f) => (
            <button
              type="button"
              key={f.label}
              className={`mgr-fact ${f.tone || ""}`}
              onClick={() => onShow(f.key)}
            >
              <span className="mgr-fact-number">
                <b>{f.n}</b>
                {f.of !== undefined && <small>מתוך {f.of}</small>}
              </span>
              <span className="mgr-fact-label">
                {f.label}
                <ChevronLeft size={15} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

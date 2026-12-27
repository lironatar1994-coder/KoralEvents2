"use client";
import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarX2,
  Check,
  Clock3,
  Loader2,
  Phone,
  ScanLine,
  XCircle,
} from "lucide-react";
import { api } from "@/lib/client";
import {
  Registration,
  Ticket,
  dateLabel,
  timeLabel,
  ticketStateLabels,
} from "@/lib/types";
import { ticketCode, ticketState } from "@/lib/tickets";
import { phoneLabel } from "./manager/messages";

/*
 * One glance, one tap: is she on the list, and let her in. The whole top of
 * the card is the answer, in a colour that reads from an arm's length at a
 * dark entrance; then her name, how many she brings, and one big button.
 */
export function CheckIn({
  initial,
  initialInside,
  tonight,
}: {
  initial: Ticket;
  /** Seats already inside, before this ticket is touched. */
  initialInside: number;
  /** False when the ticket belongs to an evening on another day. */
  tonight: boolean;
}) {
  const [ticket, setTicket] = useState(initial);
  const [inside, setInside] = useState(initialInside);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [justIn, setJustIn] = useState(false);
  const [duplicate, setDuplicate] = useState(false);
  const { event: e, registration: r, state } = ticket;
  async function mark(checked: boolean) {
    setBusy(true);
    setError("");
    try {
      const result = await api<{
        already: boolean;
        registration: Registration;
      }>("/api/admin/checkin", "POST", {
        token: r.ticket_token,
        checked_in: checked,
      });
      setTicket({
        ...ticket,
        registration: result.registration,
        state: ticketState(e, result.registration),
      });
      if (!result.already) setInside((n) => n + (checked ? 1 : -1) * r.guests);
      setJustIn(checked && !result.already);
      setDuplicate(checked && result.already);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }
  const entered = state === "checked-in";
  const tone =
    state === "valid" || (entered && justIn) ? "ok" : entered ? "warn" : "bad";
  return (
    <section
      className={`door-card tone-${tone} ${justIn ? "is-fresh" : ""}`}
      aria-live="polite"
    >
      <div className="door-answer">
        <span className="door-mark" aria-hidden="true">
          {tone === "ok" ? (
            <Check size={44} strokeWidth={3.2} />
          ) : tone === "warn" ? (
            <Clock3 size={40} strokeWidth={2.4} />
          ) : state === "cancelled" ? (
            <XCircle size={42} strokeWidth={2.2} />
          ) : (
            <AlertTriangle size={40} strokeWidth={2.2} />
          )}
        </span>
        <h1>
          {entered
            ? justIn
              ? "נכנסה. ברוכה הבאה!"
              : "שימי לב: כבר נכנסה"
            : ticketStateLabels[state]}
        </h1>
        {entered && !justIn && (
          <p>
            סומנה בכניסה ב-{timeLabel(r.checked_in_at!)},{" "}
            {dateLabel(r.checked_in_at!)}.
            {duplicate && " זו סריקה שנייה של אותו כרטיס."}
          </p>
        )}
        {state === "valid" && <p>היא ברשימת המאושרות.</p>}
        {state === "not-approved" && (
          <p>היא רשומה, אבל עוד לא אושרה. אשרי אותה ברשימה, ואז היא נכנסת.</p>
        )}
        {state === "cancelled" && <p>הכרטיס הזה כבר לא בתוקף.</p>}
        {state === "qr-off" && <p>אפשר להדליק אותה בעריכה המהירה של האירוע.</p>}
      </div>
      <div className="door-body">
        <div className="door-guest">
          <strong>{r.name}</strong>
          {r.guests > 1 && (
            <span className="door-seats">
              {r.guests === 2 ? "כרטיס לשתיים" : `כרטיס ל-${r.guests} נשים`}
            </span>
          )}
        </div>
        {!tonight && !justIn && (
          <p className="door-other-day">
            <CalendarX2 size={18} aria-hidden="true" />
            הכרטיס ל-{dateLabel(e.starts_at)}, לא להיום.
          </p>
        )}
        {error && (
          <p className="error-message" role="alert">
            {error}
          </p>
        )}
        {state === "valid" && (
          <button
            type="button"
            className="k-btn k-btn-rose door-button"
            disabled={busy}
            onClick={() => mark(true)}
          >
            {busy ? (
              <Loader2 className="spin" size={24} />
            ) : (
              <Check size={24} strokeWidth={2.8} />
            )}
            אישור כניסה
          </button>
        )}
        {state === "not-approved" && (
          <Link
            className="k-btn k-btn-rose door-button"
            href={`/admin/events/${e.id}?status=pending`}
          >
            לאישור ברשימה
            <ArrowLeft size={20} />
          </Link>
        )}
        {entered && justIn && (
          <div className="door-next">
            <ScanLine size={28} aria-hidden="true" />
            <div>
              <strong>הבאה בתור</strong>
              <p>פותחות מצלמה וסורקות את הקוד.</p>
            </div>
          </div>
        )}
        {entered && (
          <button
            type="button"
            className="door-undo"
            disabled={busy}
            onClick={() => mark(false)}
          >
            {justIn ? "ביטול הסימון" : "זו טעות? ביטול הסימון"}
          </button>
        )}
      </div>
      <dl className="door-facts">
        <div>
          <dt>האירוע</dt>
          <dd>
            {e.title}
            <small>
              {dateLabel(e.starts_at, { weekday: "long" })} ·{" "}
              {timeLabel(e.starts_at)}
            </small>
          </dd>
        </div>
        {e.qr_enabled && (
          <div>
            <dt>כבר בפנים</dt>
            <dd>
              {inside} מתוך {e.approved}
            </dd>
          </div>
        )}
        <div>
          <dt>טלפון</dt>
          <dd>
            <a href={`tel:${r.phone}`} dir="ltr">
              <Phone size={15} aria-hidden="true" />
              {phoneLabel(r.phone)}
            </a>
          </dd>
        </div>
        <div>
          <dt>קוד הכרטיס</dt>
          <dd>
            <span className="door-code" dir="ltr">
              {ticketCode(r.ticket_token)}
            </span>
          </dd>
        </div>
      </dl>
    </section>
  );
}

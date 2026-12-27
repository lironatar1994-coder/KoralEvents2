"use client";
import Link from "next/link";
import { Pencil, Users } from "lucide-react";
import { type KoralEvent, eventStateLabels, timeLabel } from "@/lib/types";
import { Countdown } from "../Countdown";
import { EventImage, daysUntil } from "../Public";
import { eventUrl, inviteMessage, longDate, whatsappShare } from "./messages";
import { WhatsAppIcon } from "./WhatsAppIcon";

/*
 * There is usually one event that matters right now. It opens the main screen:
 * its picture, the clock, how many are coming, and inviting more friends.
 */
export function NextUp({
  event: e,
  origin,
  now,
}: {
  event: KoralEvent;
  origin: string;
  now: string;
}) {
  const page = `/admin/events/${e.id}`;
  const open = e.state === "published";
  const full = e.capacity !== null && e.approved >= e.capacity;
  return (
    <section className="now" aria-label="האירוע הבא" data-tour="event-card">
      <div className="now-photo">
        <EventImage event={e} priority />
      </div>
      <div className="now-copy">
        <p className="now-tags">
          <span className={`now-state is-${e.state}`}>
            {eventStateLabels[e.state]}
          </span>
          {daysUntil(e.starts_at) === 0 && (
            <span className="now-state is-today">זה קורה הערב!</span>
          )}
        </p>
        <h2>
          <Link href={page}>{e.title}</Link>
        </h2>
        <p className="now-when">
          {longDate(e.starts_at)}, {timeLabel(e.starts_at)}
          <span>{e.location}</span>
        </p>
        <Countdown to={e.starts_at} now={now} />
      </div>
      <div className="now-foot">
        <p className="now-seats">
          <b>{e.approved}</b>
          <span>
            {e.capacity === null
              ? e.approved === 1
                ? "מקום אושר"
                : "מקומות אושרו"
              : full
                ? `מתוך ${e.capacity}, האירוע מלא`
                : `מתוך ${e.capacity} מקומות`}
          </span>
          {e.capacity !== null && (
            <i aria-hidden="true">
              <i
                style={{
                  width: `${Math.min(100, (e.approved / e.capacity) * 100)}%`,
                }}
              />
            </i>
          )}
        </p>
        <div className="now-actions">
          {open && (
            <a
              className="now-invite"
              href={whatsappShare(inviteMessage(e, eventUrl(origin, e)))}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon size={20} /> להזמין בוואטסאפ
            </a>
          )}
          <Link href={page}>
            <Users size={19} /> המשתתפות
          </Link>
          <Link href={`${page}/edit`}>
            <Pencil size={18} /> עריכה
          </Link>
        </div>
      </div>
    </section>
  );
}

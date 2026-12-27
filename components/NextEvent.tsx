import Link from "next/link";
import { ArrowUpLeft, CalendarDays, MapPin, Ticket } from "lucide-react";
import { KoralEvent, dateLabel, priceLabel, timeLabel } from "@/lib/types";
import { EventImage, SeatsTag, countdownLabel, daysUntil } from "./Public";
import { RegistrationForm } from "./RegistrationForm";

/*
 * The one thing the site is for: the next event, and signing up for it right
 * here on the home page.
 */
export function NextEvent({ event: e }: { event: KoralEvent }) {
  const open = e.state === "published" && new Date(e.starts_at) > new Date();
  const full = e.capacity !== null && e.approved >= e.capacity;
  const page = `/events/${e.id}`;
  return (
    <article className="k-next-card">
      <Link
        href={page}
        className={`k-next-photo ${e.image_mode === "contain" ? "is-flyer" : ""}`}
        aria-label={`${e.title}: לעמוד האירוע`}
      >
        <EventImage event={e} compact priority />
      </Link>
      <div className="k-next-about">
        <p className="k-next-when">
          <span className="k-tag gold">
            {daysUntil(e.starts_at) === 0
              ? "זה קורה הערב!"
              : countdownLabel(e.starts_at)}
          </span>
          <SeatsTag event={e} />
        </p>
        <h2>{e.title}</h2>
        {e.subtitle && <p className="k-next-sub">{e.subtitle}</p>}
        <ul className="k-next-facts">
          <li>
            <CalendarDays size={20} aria-hidden="true" />
            <span>
              {dateLabel(e.starts_at, { weekday: "long" })}, בשעה{" "}
              {timeLabel(e.starts_at)}
            </span>
          </li>
          <li>
            <MapPin size={20} aria-hidden="true" />
            <span>{e.location}</span>
          </li>
          <li>
            <Ticket size={20} aria-hidden="true" />
            <span>{priceLabel(e.price)}</span>
          </li>
        </ul>
        <Link href={page} className="k-link">
          כל הפרטים על האירוע <ArrowUpLeft size={18} />
        </Link>
      </div>
      <RegistrationForm event={e} open={open} full={full} onHome />
    </article>
  );
}

export function NoEvent() {
  return (
    <div className="k-next-card is-empty">
      <h2>האירוע הבא כבר בדרך.</h2>
      <p>ברגע שייקבע תאריך, תוכלי להירשם אליו ממש כאן.</p>
    </div>
  );
}

import Link from "next/link";
import { ArrowUpLeft, CalendarDays, MapPin, Ticket } from "lucide-react";
import { appPath } from "@/lib/paths";
import { KoralEvent, dateLabel, priceLabel, timeLabel } from "@/lib/types";
import { Countdown } from "./Countdown";
import { EventImage, SeatsTag, daysUntil } from "./Public";
import { RegistrationForm } from "./RegistrationForm";

/*
 * The next event on a big picture, with the clock running, and signing up for
 * it right beside it.
 */
export function NextEvent({ event: e }: { event: KoralEvent }) {
  const open = e.state === "published" && new Date(e.starts_at) > new Date();
  const full = e.capacity !== null && e.approved >= e.capacity;
  const flyer = Boolean(e.image) && e.image_mode === "contain";
  const page = `/events/${e.id}`;
  return (
    <article className="k-invite" data-event={e.id}>
      <div
        className={`k-invite-photo ${flyer ? "is-flyer" : ""}`}
        style={
          flyer
            ? ({
                "--flyer": `url("${appPath(e.image)}")`,
              } as React.CSSProperties)
            : undefined
        }
      >
        <div className="k-invite-media" data-depth="-0.06">
          <EventImage event={e} />
        </div>
        <div className="k-invite-copy">
          <p className="k-invite-tags">
            {/* The clock below says how long is left. */}
            {daysUntil(e.starts_at) === 0 && (
              <span className="k-tag gold">זה קורה הערב!</span>
            )}
            <SeatsTag event={e} />
          </p>
          <h3>{e.title}</h3>
          {e.subtitle && <p className="k-invite-sub">{e.subtitle}</p>}
          <Countdown to={e.starts_at} now={new Date().toISOString()} />
        </div>
      </div>
      <div className="k-invite-facts">
        <ul>
          <li>
            <CalendarDays size={22} aria-hidden="true" />
            <span>
              {dateLabel(e.starts_at, { weekday: "long" })}, בשעה{" "}
              {timeLabel(e.starts_at)}
            </span>
          </li>
          <li>
            <MapPin size={22} aria-hidden="true" />
            <span>{e.location}</span>
          </li>
          <li>
            <Ticket size={22} aria-hidden="true" />
            <span>{priceLabel(e.price)}</span>
          </li>
        </ul>
        <Link href={page} className="k-link">
          כל הפרטים על האירוע <ArrowUpLeft size={18} />
        </Link>
      </div>
      <div className="k-invite-side" data-tilt>
        <RegistrationForm event={e} open={open} full={full} onHome />
      </div>
    </article>
  );
}

export function NoEvent() {
  return (
    <div className="k-soon">
      <h2>
        האירוע הבא <em>כבר בדרך.</em>
      </h2>
      <p>ברגע שייקבע תאריך, תוכלי להירשם אליו ממש כאן.</p>
    </div>
  );
}

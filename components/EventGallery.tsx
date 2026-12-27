import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { appPath } from "@/lib/paths";
import { KoralEvent, timeLabel, weekdayLabel } from "@/lib/types";
import { DateLeaf, EventImage, Price, SeatsTag } from "./Public";

/* A whole flyer rarely fits a card, so its own colours fill the sides. */
function Picture({ event, compact }: { event: KoralEvent; compact: boolean }) {
  const flyer = event.image && event.image_mode === "contain";
  return (
    <span
      className={`k-post-media ${flyer ? "is-flyer" : ""}`}
      style={
        flyer
          ? ({
              "--flyer": `url("${appPath(event.image)}")`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <EventImage event={event} compact={compact} />
    </span>
  );
}

const delay = (i: number) =>
  ({ "--reveal-delay": `${Math.min(i, 4) * 70}ms` }) as React.CSSProperties;

/* The coming events, as tall posters. The grid follows how many there are. */
export function EventPosters({ events }: { events: KoralEvent[] }) {
  return (
    <div className="k-posts" data-count={Math.min(events.length, 6)}>
      {events.map((e, i) => {
        const full = e.capacity !== null && e.approved >= e.capacity;
        const closed = e.state === "closed";
        return (
          <Link
            key={e.id}
            href={`/events/${e.id}`}
            className="event-card k-post"
            data-reveal
            style={delay(i)}
          >
            <Picture event={e} compact={events.length > 2} />
            <span className="k-post-top">
              <DateLeaf value={e.starts_at} />
              {closed || full ? (
                <span className="k-tag warn">
                  {closed ? "ההרשמה נסגרה" : "מלא · רשימת המתנה"}
                </span>
              ) : (
                <SeatsTag event={e} />
              )}
            </span>
            <span className="k-post-copy">
              <h3>{e.title}</h3>
              <span className="k-post-when">
                {weekdayLabel(e.starts_at)}, {timeLabel(e.starts_at)}
                <span>{e.location}</span>
              </span>
              <span className="k-post-end">
                <Price price={e.price} />
                <span className="k-post-go">
                  {closed ? "לפרטים" : full ? "לרשימת ההמתנה" : "להרשמה"}
                  <ArrowUpLeft size={18} aria-hidden="true" />
                </span>
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}

/* What already took place: pictures first, a name on each. */
export function PastEvents({ events }: { events: KoralEvent[] }) {
  return (
    <div
      className="k-past-grid"
      data-count={events.length > 5 ? "many" : events.length}
    >
      {events.map((e, i) => (
        <Link
          key={e.id}
          href={`/events/${e.id}`}
          className="k-past"
          data-reveal
          style={delay(i)}
        >
          <Picture event={e} compact={i > 0} />
          <h3>{e.title}</h3>
        </Link>
      ))}
    </div>
  );
}

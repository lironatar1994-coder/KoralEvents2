import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { appPath } from "@/lib/paths";
import { KoralEvent, dateLabel, priceLabel, timeLabel } from "@/lib/types";
import { DateLeaf, EventImage, SeatsTag } from "./Public";

/* A whole flyer rarely fits a card, so its own colours fill the sides. */
function Picture({ event }: { event: KoralEvent }) {
  const flyer = event.image && event.image_mode === "contain";
  return (
    <span
      className={`k-pic ${flyer ? "is-flyer" : ""}`}
      style={
        flyer
          ? ({
              "--flyer": `url("${appPath(event.image)}")`,
            } as React.CSSProperties)
          : undefined
      }
    >
      <EventImage event={event} compact />
    </span>
  );
}

/*
 * The coming events as standing posters. Wide screens open the one under the
 * pointer (or in focus), narrower ones get a strip to swipe. All of it is CSS.
 */
export function EventFan({ events }: { events: KoralEvent[] }) {
  return (
    <ul
      className={`k-fan ${events.length > 7 ? "is-many" : ""}`}
      style={{ "--n": events.length } as React.CSSProperties}
      data-reveal
    >
      {events.map((e) => {
        const full = e.capacity !== null && e.approved >= e.capacity;
        const closed = e.state === "closed";
        return (
          <li key={e.id} className="event-card">
            <Link className="k-fan-panel" href={`/events/${e.id}`}>
              <Picture event={e} />
              <span className="k-fan-top">
                <DateLeaf value={e.starts_at} />
                {closed || full ? (
                  <span className="k-tag warn">
                    {closed ? "ההרשמה נסגרה" : "רשימת המתנה"}
                  </span>
                ) : (
                  <SeatsTag event={e} />
                )}
              </span>
              <span className="k-fan-copy">
                <h3>{e.title}</h3>
                <span className="k-fan-more">
                  <span>
                    <span>
                      {dateLabel(e.starts_at, { weekday: "long" })},{" "}
                      {timeLabel(e.starts_at)}
                    </span>
                    <span>
                      {e.location} · {priceLabel(e.price)}
                    </span>
                    <span className="k-fan-go">
                      {closed ? "לפרטים" : full ? "לרשימת ההמתנה" : "להרשמה"}
                      <ArrowUpLeft size={18} aria-hidden="true" />
                    </span>
                  </span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/* What already took place: prints pegged to a string of lights. */
export function PastEvents({ events }: { events: KoralEvent[] }) {
  return (
    <div className="k-rope" data-drift>
      <ul>
        {events.map((e, i) => (
          <li
            key={e.id}
            style={
              {
                "--lean": `${[-1.6, 1.1, -0.7, 1.7, -1.2][i % 5]}deg`,
                "--at": `${-((i * 1.9) % 6).toFixed(1)}s`,
              } as React.CSSProperties
            }
          >
            <span className="k-rope-line" aria-hidden="true">
              <svg viewBox="0 0 100 40" preserveAspectRatio="none">
                <path d="M0 2 Q 50 66 100 2" />
              </svg>
              <i />
              <i />
              <i />
            </span>
            <Link className="k-print" href={`/events/${e.id}`}>
              <Picture event={e} />
              <h3>{e.title}</h3>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

import Link from "next/link";
import { ArrowUpLeft } from "lucide-react";
import { appPath } from "@/lib/paths";
import { KoralEvent, dateLabel } from "@/lib/types";

/* The five kinds of evenings. `focus` keeps the faces in view while the
   picture is only a narrow strip; `match` finds the next evening of the kind. */
const kinds = [
  {
    image: "challah",
    title: "הפרשת חלה",
    text: "לשות יחד, מברכות יחד, וכל אחת חוזרת הביתה עם חלות משלה.",
    focus: "52%",
    match: /חלה|חלות/,
  },
  {
    image: "kotel",
    title: "לילות בכותל",
    text: "ירושלים באור אחר. תפילה, חיבור וביחד.",
    focus: "58%",
    match: /כותל/,
  },
  {
    image: "torah",
    title: "שיעורי תורה",
    text: "עם רבניות, עם שאלות אמיתיות ועם לב פתוח.",
    focus: "18%",
    match: /תורה|שיעור/,
  },
  {
    image: "empowerment",
    title: "ערבי העצמה",
    text: "לעצור לרגע, להקשיב לעצמך, ולצאת עם משהו חדש.",
    focus: "14%",
    match: /העצמה/,
  },
  {
    image: "party",
    title: "מסיבות",
    text: "פורים, תחפושות, ולילה שמסתיים בחיוך.",
    focus: "67%",
    match: /מסיב|פורים/,
  },
];

/*
 * A picture for every kind of evening. Wide screens get panels that open on
 * hover and focus, narrower ones a strip to swipe. All of it is CSS.
 */
export function Evenings({ events }: { events: KoralEvent[] }) {
  return (
    <section className="k-evenings" id="evenings">
      <div className="k-wrap">
        <header className="k-section-head" data-reveal>
          <h2>
            איזה ערב <em>עושה לך חשק?</em>
          </h2>
        </header>
      </div>
      <ul className="k-evenings-list" data-reveal>
        {kinds.map((kind) => {
          const next = events.find((event) =>
            kind.match.test(`${event.category} ${event.title}`),
          );
          const panel = (
            <>
              <picture>
                <source
                  media="(min-width: 1180px)"
                  srcSet={appPath(`/brand/evenings/${kind.image}-wide.webp`)}
                  width={900}
                  height={700}
                />
                <img
                  src={appPath(`/brand/evenings/${kind.image}.webp`)}
                  alt=""
                  width={720}
                  height={900}
                  loading="lazy"
                  decoding="async"
                />
              </picture>
              <span className="k-evening-text">
                <strong>{kind.title}</strong>
                <span className="k-evening-more">
                  <span>
                    {kind.text}
                    {next && (
                      <span className="k-evening-next">
                        הקרוב: {dateLabel(next.starts_at)}
                        <ArrowUpLeft size={16} />
                      </span>
                    )}
                  </span>
                </span>
              </span>
            </>
          );
          return (
            <li
              key={kind.image}
              className="k-evening"
              style={{ "--focus-x": kind.focus } as React.CSSProperties}
            >
              {next ? (
                <Link className="k-evening-panel" href={`/events/${next.id}`}>
                  {panel}
                </Link>
              ) : (
                <div className="k-evening-panel" tabIndex={0}>
                  {panel}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <p className="k-wrap k-evenings-note">התמונות להמחשה</p>
    </section>
  );
}

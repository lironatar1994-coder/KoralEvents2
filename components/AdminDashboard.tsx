"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  Archive,
  ArrowLeft,
  CalendarHeart,
  Check,
  CircleHelp,
  FilePenLine,
  ImagePlus,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import {
  KoralEvent,
  dateLabel,
  timeLabel,
  eventStateLabels,
} from "@/lib/types";
import { DateLeaf, EventImage, daysUntil } from "./Public";
import { dashboardGroups, guideCardCookie } from "@/lib/dashboard";
import { Greeting, Sky } from "./DayTime";
import { GuideFilm } from "./GuideFilm";
import { Inbox, type Waiting } from "./manager/Inbox";
import { NextUp } from "./manager/NextUp";

type Tab = "upcoming" | "draft" | "archive";

function countdown(value: string) {
  const n = daysUntil(value);
  if (n < 0) return "התאריך עבר";
  if (n === 0) return "היום";
  if (n === 1) return "מחר";
  if (n === 2) return "מחרתיים";
  return `בעוד ${n} ימים`;
}
/* An event from another year says so; this year goes without saying. */
function dayLabel(value: string) {
  const year = (d: Date) =>
    d.toLocaleDateString("en-CA", { timeZone: "Asia/Jerusalem" }).slice(0, 4);
  const old = year(new Date(value)) < year(new Date());
  return dateLabel(value, {
    weekday: "long",
    ...(old ? { year: "numeric" } : {}),
  });
}
const approvedLabel = (n: number) =>
  n === 0 ? "עוד אין מאושרות" : n === 1 ? "מאושרת אחת" : `${n} מאושרות`;

function Seats({ event }: { event: KoralEvent }) {
  if (event.capacity === null)
    return (
      <p className="ev-seats">
        {approvedLabel(event.approved)}, ללא הגבלת מקומות
      </p>
    );
  const full = event.approved >= event.capacity;
  return (
    <div className={`ev-seats has-line ${full ? "is-full" : ""}`}>
      <span>
        <b>{event.approved}</b> מתוך <b>{event.capacity}</b> מקומות
      </span>
      {full && <span className="ev-full">מלא</span>}
      <i className="ev-line" aria-hidden="true">
        <i
          style={{
            width: `${Math.min(100, (event.approved / event.capacity) * 100)}%`,
          }}
        />
      </i>
    </div>
  );
}

function EveningCard({
  event: e,
  href,
  first,
  portrait,
}: {
  event: KoralEvent;
  href: string;
  first: boolean;
  portrait: boolean;
}) {
  const draft = e.state === "draft";
  const days = daysUntil(e.starts_at);
  return (
    <Link
      className="ev-card"
      href={href}
      data-tour={first ? "event-card" : undefined}
    >
      <div className="ev-image">
        <EventImage event={e} compact={portrait} />
        <DateLeaf value={e.starts_at} className="ev-leaf" />
      </div>
      <div className="ev-body">
        <p className="ev-status">
          <span className={`ev-state is-${e.state}`}>
            {eventStateLabels[e.state]}
          </span>
          <span
            className={`ev-when ${days < 0 ? "is-late" : days < 2 ? "is-soon" : ""}`}
          >
            {countdown(e.starts_at)}
          </span>
        </p>
        <h2>{e.title}</h2>
        {e.subtitle && <p className="ev-sub">{e.subtitle}</p>}
        <p className="ev-date">
          {dayLabel(e.starts_at)} · {timeLabel(e.starts_at)}
        </p>
        <p className="ev-place">{e.location}</p>
        {!draft && <Seats event={e} />}
      </div>
      <div className="ev-foot">
        {draft ? (
          <span className="ev-quiet">עוד לא באתר</span>
        ) : e.pending > 0 ? (
          <span className="ev-pending">
            <b>{e.pending}</b>{" "}
            {e.pending === 1 ? "ממתינה לאישור" : "ממתינות לאישור"}
          </span>
        ) : (
          !e.waitlist && <span className="ev-quiet">אין בקשות חדשות</span>
        )}
        {!draft && e.waitlist > 0 && (
          <span className="ev-quiet">{e.waitlist} ברשימת המתנה</span>
        )}
        <span className="ev-arrow" aria-hidden="true">
          <ArrowLeft size={18} />
        </span>
      </div>
    </Link>
  );
}

/* Evenings that are over: a quiet list to look things up in. */
function PastRow({ event: e, first }: { event: KoralEvent; first: boolean }) {
  return (
    <li>
      <Link
        className="past-row"
        href={`/admin/events/${e.id}`}
        data-tour={first ? "event-card" : undefined}
      >
        <span className="past-image">
          <EventImage event={e} compact />
        </span>
        <span className="past-text">
          <strong>{e.title}</strong>
          <span>
            {dayLabel(e.starts_at)} · {approvedLabel(e.approved)}
          </span>
        </span>
        <span className="past-state">
          {e.state === "archived" ? "בארכיון" : "מוצג באתר"}
        </span>
        <ArrowLeft size={18} />
      </Link>
    </li>
  );
}

/* One row that scrolls sideways on a phone; the edges fade only where there
   is more to see, and the chosen tab is always brought into view. */
function Tabs({
  items,
  value,
  onChange,
}: {
  items: { key: Tab; label: string; count: number }[];
  value: Tab;
  onChange: (tab: Tab) => void;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: false, end: false });
  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    const measure = () => {
      const room = el.scrollWidth - el.clientWidth;
      const gone = Math.abs(el.scrollLeft);
      setEdge({ start: gone > 4, end: room - gone > 4 });
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      watch.disconnect();
    };
  }, [items.length]);
  useEffect(() => {
    const el = scroller.current;
    const tab = el?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!el || !tab) return;
    const a = el.getBoundingClientRect();
    const b = tab.getBoundingClientRect();
    el.scrollBy({ left: b.left + b.width / 2 - (a.left + a.width / 2) });
  }, [value]);
  return (
    <div className="seg" data-tour="tabs">
      <div
        ref={scroller}
        className={`seg-scroll ${edge.start ? "fade-start" : ""} ${edge.end ? "fade-end" : ""}`}
        role="group"
        aria-label="סינון אירועים"
      >
        {items.map(({ key, label, count }) => (
          <button
            key={key}
            type="button"
            aria-pressed={value === key}
            className={value === key ? "selected" : ""}
            onClick={() => onChange(key)}
          >
            {label}
            <span className="seg-count">{count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function FirstEvening() {
  return (
    <section className="welcome">
      <div className="welcome-copy">
        <h2>האירוע הראשון מתחיל כאן.</h2>
        <p>
          שלושה מסכים קצרים, ויש לך עמוד אירוע מעוצב עם הרשמה. משתפות את הקישור,
          ומכאן את מאשרת.
        </p>
        <div className="welcome-actions">
          <Link
            className="button gold-button"
            href="/admin/events/new"
            data-tour="create-event"
          >
            <Plus size={20} /> יצירת האירוע הראשון
          </Link>
          <Link className="welcome-help" href="/admin/guide">
            <CircleHelp size={18} /> איך זה עובד?
          </Link>
        </div>
      </div>
      <ol className="welcome-steps" aria-label="שלושת המסכים">
        <li>
          <ImagePlus size={22} />
          <b>תמונה ושם</b>
          <span>צילום או פלייר, ושם שעושה חשק</span>
        </li>
        <li>
          <MapPin size={22} />
          <b>מתי ואיפה</b>
          <span>תאריך, שעה ומקום. הכתובת פותחת ניווט</span>
        </li>
        <li>
          <Users size={22} />
          <b>מקומות ועלות</b>
          <span>כמה מקומות, ואם יש עלות. מלא? רשימת המתנה</span>
        </li>
      </ol>
    </section>
  );
}

function EmptyTab({
  tab,
  past,
  onChange,
}: {
  tab: Tab;
  past: number;
  onChange: (tab: Tab) => void;
}) {
  if (tab === "draft")
    return (
      <section className="ev-empty">
        <FilePenLine size={26} />
        <h2>אין טיוטות כרגע</h2>
        <p>אירוע ששמרת בלי לפרסם מחכה כאן. רק את רואה אותו.</p>
      </section>
    );
  if (tab === "archive")
    return (
      <section className="ev-empty">
        <Archive size={26} />
        <h2>עוד אין אירועים שעברו</h2>
        <p>
          אחרי שהוא מסתיים, האירוע עובר לכאן לבד, עם רשימת המשתתפות. אפשר לשכפל
          אותו לתאריך חדש.
        </p>
      </section>
    );
  return (
    <section className="ev-empty">
      <CalendarHeart size={26} />
      <h2>אין אירועים קרובים כרגע</h2>
      <p>
        {past > 0
          ? "אפשר לפתוח אירוע חדש, או לחזור על אירוע שהצליח: פתחי אותו ולחצי על ״שכפול אירוע״."
          : "כשתפרסמי אירוע, הוא יופיע כאן ובאתר."}
      </p>
      <div className="ev-empty-actions">
        <Link className="button gold-button" href="/admin/events/new">
          <Plus size={20} /> יצירת אירוע חדש
        </Link>
        {past > 0 && (
          <button
            type="button"
            className="button outline-button"
            onClick={() => onChange("archive")}
          >
            לאירועים שעברו
          </button>
        )}
      </div>
    </section>
  );
}

export function AdminDashboard({
  events,
  waiting,
  origin,
  now,
  guideCard = true,
}: {
  events: KoralEvent[];
  waiting: Waiting[];
  /** Public address of the site: every link that is sent starts with it. */
  origin: string;
  /** The server's clock, so the countdown starts the same on both sides. */
  now: string;
  guideCard?: boolean;
}) {
  const [tab, setTab] = useState<Tab>("upcoming");
  const [showGuide, setShowGuide] = useState(guideCard);
  const groups = dashboardGroups(events);
  const live = groups.upcoming;
  // The same event the site opens with: the nearest one that takes sign-ups.
  const next = live.find((e) => e.state === "published") ?? live[0];
  const shown =
    tab === "upcoming" ? live.filter((e) => e !== next) : groups[tab];
  const seats = live.reduce((n, e) => n + e.approved, 0);
  const firstTime = events.length === 0;
  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: "upcoming", label: "קרובים", count: live.length },
    { key: "draft", label: "טיוטות", count: groups.draft.length },
    { key: "archive", label: "עברו וארכיון", count: groups.archive.length },
  ];
  return (
    <main id="main">
      <Sky>
        <div className="dash-head">
          <h1>
            <Greeting />
          </h1>
          {live.length > 0 && (
            <p>
              {live.length === 1
                ? "אירוע אחד קרוב"
                : `${live.length} אירועים קרובים`}
              {seats > 0 &&
                (seats === 1
                  ? ", מקום אחד כבר תפוס"
                  : `, ${seats} מקומות כבר תפוסים`)}
            </p>
          )}
          {!firstTime && (
            <Link
              className="button gold-button"
              href="/admin/events/new"
              data-tour="create-event"
            >
              <Plus size={20} /> יצירת אירוע
            </Link>
          )}
        </div>
      </Sky>
      <div className="admin-main dashboard-main">
        {firstTime ? (
          <FirstEvening />
        ) : (
          <>
            <div className={`today ${next ? "" : "is-single"}`}>
              {next && <NextUp event={next} origin={origin} now={now} />}
              <Inbox events={live} waiting={waiting} origin={origin} />
            </div>
            {showGuide && (
              <GuideFilm
                onHide={() => {
                  document.cookie = `${guideCardCookie}=off; path=/; max-age=31536000; samesite=lax`;
                  setShowGuide(false);
                }}
              />
            )}
            <Tabs items={tabs} value={tab} onChange={setTab} />
            {!shown.length && tab === "upcoming" && next ? (
              <section className="ev-empty">
                <CalendarHeart size={26} />
                <h2>זה האירוע היחיד כרגע</h2>
                <p>כשתפרסמי עוד אירוע, הוא יופיע כאן ובאתר.</p>
              </section>
            ) : !shown.length ? (
              <EmptyTab
                tab={tab}
                past={groups.archive.length}
                onChange={setTab}
              />
            ) : tab === "archive" ? (
              <ul className="past-list" key={tab}>
                {/* Latest first: the last evening is the one she looks for. */}
                {[...shown].reverse().map((e, i) => (
                  <PastRow key={e.id} event={e} first={i === 0} />
                ))}
              </ul>
            ) : (
              <div className="ev-grid" key={tab}>
                {shown.map((e, i) => (
                  <EveningCard
                    key={e.id}
                    event={e}
                    first={false}
                    portrait={i === 0 && shown.length % 3 === 2}
                    href={`/admin/events/${e.id}`}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}

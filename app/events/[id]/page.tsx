import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  ArrowUpLeft,
  CalendarDays,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import { getEvent, getEvents } from "@/lib/events";
import {
  Header,
  Footer,
  EventImage,
  SeatsTag,
  countdownLabel,
} from "@/components/Public";
import {
  KoralEvent,
  dateLabel,
  timeLabel,
  priceLabel,
  weekdayLabel,
} from "@/lib/types";
import { jsonLd, siteUrl } from "@/lib/site";
import { EventFan } from "@/components/EventGallery";
import { RegistrationForm } from "@/components/RegistrationForm";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ShareEvent } from "@/components/ShareEvent";
export const dynamic = "force-dynamic";
/* A search result needs a full sentence or two; a short subtitle gets the rest. */
function seoDescription(e: KoralEvent) {
  const text = [e.title, e.subtitle, e.description.replace(/<[^>]+>/g, " ")]
    .filter(Boolean)
    .join(". ")
    .replace(/\s+/g, " ")
    .trim();
  return (
    text.length >= 60
      ? text
      : `${text}. פרטי האירוע, תאריך, מיקום ומידע להרשמה באתר אישה לאישה מלכה.`
  ).slice(0, 180);
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const e = await getEvent((await params).id);
  const url = e ? siteUrl(`/events/${encodeURIComponent(e.id)}`) : undefined;
  return {
    title: e?.title || "האירוע הזה לא נמצא",
    robots: { index: !!e, follow: !!e },
    alternates: url ? { canonical: url } : undefined,
    description: e ? seoDescription(e) : undefined,
    openGraph: e
      ? {
          type: "article",
          url,
          locale: "he_IL",
          siteName: "״אישה לאישה מלכה״",
          title: e.title,
          description: seoDescription(e),
        }
      : undefined,
  };
}
export default async function EventPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const e = await getEvent((await params).id);
  if (!e) notFound();
  const upcoming = await getEvents();
  const others = upcoming.filter((x) => x.id !== e.id).slice(0, 3);
  const open = e.state === "published" && new Date(e.starts_at) > new Date();
  const past = new Date(e.starts_at) <= new Date();
  const full = e.capacity !== null && e.approved >= e.capacity;
  const flyer = e.image_mode === "contain";
  const left =
    e.capacity !== null ? Math.max(0, e.capacity - e.approved) : null;
  const url = siteUrl(`/events/${encodeURIComponent(e.id)}`);
  const structured = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${url}#page`,
    url,
    name: e.title,
    description: seoDescription(e),
    inLanguage: "he-IL",
    isPartOf: { "@id": `${siteUrl()}#website` },
  };
  return (
    <div className="public-site public-event">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structured) }}
      />
      <Header register={open} />
      <main id="main">
        <section className={`k-poster ${flyer ? "is-flyer" : ""}`}>
          <Link
            href="/#events"
            className="k-poster-back"
            aria-label="לעמוד הבית"
          >
            <ArrowRight size={22} />
          </Link>
          <div className="detail-visual">
            <EventImage event={e} priority />
            {!flyer && <div className="k-poster-shade" aria-hidden="true" />}
          </div>
          <div className="k-wrap k-poster-title">
            <p className="k-poster-tags">
              <span className="k-tag">{e.category}</span>
              {past && <span className="k-tag gold">אירוע שעבר</span>}
              {open && (
                <span className="k-tag gold">
                  {countdownLabel(e.starts_at)}
                </span>
              )}
              <SeatsTag event={e} />
            </p>
            <h1>{e.title}</h1>
            {e.subtitle && <p className="k-poster-sub">{e.subtitle}</p>}
          </div>
        </section>

        <div className={`k-wrap k-detail ${flyer ? "is-flyer" : ""}`}>
          <article className="k-detail-body">
            <ul className="k-detail-facts">
              <li>
                <CalendarDays size={20} />
                <div>
                  <small>מתי</small>
                  <strong>{dateLabel(e.starts_at)}</strong>
                  <span>
                    {weekdayLabel(e.starts_at)} · {timeLabel(e.starts_at)}
                  </span>
                </div>
              </li>
              <li>
                <MapPin size={20} />
                <div>
                  <small>איפה</small>
                  <strong>{e.location}</strong>
                  {e.address && (
                    <a
                      className="k-map"
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.address)}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {e.address === e.location ? "ניווט" : e.address}
                      <ArrowUpLeft size={15} />
                    </a>
                  )}
                </div>
              </li>
              {!past && (
                <>
                  <li>
                    <Ticket size={20} />
                    <div>
                      <small>עלות</small>
                      <strong>{priceLabel(e.price)}</strong>
                      {e.price > 0 && <span>התשלום מול המנהלת, לא באתר</span>}
                    </div>
                  </li>
                  <li>
                    <Users size={20} />
                    <div>
                      <small>מקומות</small>
                      <strong>
                        {left === null
                          ? "ללא הגבלה"
                          : left === 0
                            ? "מלא"
                            : left === 1
                              ? "נשאר מקום אחרון"
                              : `נשארו ${left} מקומות`}
                      </strong>
                      {left === 0 && <span>אפשר להצטרף לרשימת ההמתנה</span>}
                    </div>
                  </li>
                </>
              )}
            </ul>
            {e.description && (
              <p className="k-detail-desc" data-reveal>
                {e.description}
              </p>
            )}
            {!past && (
              <div className="k-share-row" data-reveal>
                <ShareEvent
                  title={e.title}
                  when={`${dateLabel(e.starts_at, { weekday: "long" })} ב-${timeLabel(e.starts_at)}`}
                />
                <span>רוצות לבוא עם מישהי? שלחו לה קודם.</span>
              </div>
            )}
          </article>
          <aside className="k-detail-side">
            <RegistrationForm event={e} open={open} full={full} />
          </aside>
        </div>

        {others.length > 0 && (
          <section className="k-coming">
            <div className="k-wrap">
              <h2 className="k-title" data-reveal>
                {past ? "האירועים" : "עוד אירועים"}{" "}
                <em>{past ? "הקרובים" : "קרובים"}</em>
              </h2>
            </div>
            <EventFan events={others} />
          </section>
        )}
      </main>
      <Footer />
      <ScrollReveal />
    </div>
  );
}

import type { Metadata } from "next";
import { ArrowDown, ArrowUpLeft } from "lucide-react";
import Link from "next/link";
import { getEvents } from "@/lib/events";
import { appPath } from "@/lib/paths";
import { timeLabel, weekdayLabel } from "@/lib/types";
import { SITE_NAME, jsonLd, siteUrl } from "@/lib/site";
import {
  Header,
  Footer,
  EventCard,
  DateLeaf,
  countdownLabel,
  daysUntil,
} from "@/components/Public";
import { Evenings } from "@/components/Evenings";
import { Spark } from "@/components/Brand";
import { HeroSlides } from "@/components/HeroSlides";
import { ScrollReveal } from "@/components/ScrollReveal";

export const dynamic = "force-dynamic";
export function generateMetadata(): Metadata {
  return {
    robots: { index: true, follow: true },
    alternates: { canonical: siteUrl() },
    openGraph: {
      type: "website",
      locale: "he_IL",
      siteName: SITE_NAME,
      title: "״אישה לאישה מלכה״ | ערבי נשים לזיכוי הרבות",
      description:
        "שיעורי תורה, הפרשת חלה, לילות בכותל וערבי העצמה לנשים. הכירו את האירועים הקרובים ואת תהליך ההרשמה.",
      url: siteUrl(),
      images: [
        {
          url: "https://lawebs.co.il/images/portfolio-shares-20261008/koral.png",
          width: 1254,
          height: 1254,
          alt: "אישה לאישה מלכה — ערבי נשים",
        },
      ],
    },
  };
}

const ribbon = [
  "ערבי נשים",
  "לילות בכותל",
  "שיעורי תורה",
  "הפרשות חלה",
  "ערבי העצמה",
  "מסיבות פורים",
  "טיולי לילה",
];

const steps = [
  {
    title: "נרשמות",
    text: "בשם ובטלפון בלבד. בלי סיסמאות, בלי תשלום באתר.",
  },
  {
    title: "המנהלת מאשרת",
    text: "עוברת על הבקשה וחוזרת אלייך בהודעה או בטלפון.",
  },
  {
    title: "המקום שלך שמור",
    text: "מוסיפות ליומן, מביאות חברה, ונפגשות.",
  },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ show?: string }>;
}) {
  let events = await getEvents();
  // Local design check: /?show=0 is the page with no evenings, /?show=2 with two.
  if (process.env.NODE_ENV !== "production") {
    const { show } = await searchParams;
    if (show) events = events.slice(0, Number(show));
  }
  const [featured, ...rest] = events;
  const openCount = events.filter((e) => e.state === "published").length;
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${siteUrl()}#website`,
        url: siteUrl(),
        name: SITE_NAME,
        inLanguage: "he-IL",
      },
      {
        "@type": "WebPage",
        "@id": `${siteUrl()}#page`,
        url: siteUrl(),
        name: "אישה לאישה מלכה — ערבי נשים לזיכוי הרבות",
        description: "שיעורי תורה, הפרשת חלה, לילות בכותל וערבי העצמה לנשים.",
        inLanguage: "he-IL",
        isPartOf: { "@id": `${siteUrl()}#website` },
      },
    ],
  };
  return (
    <div className="public-site">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(structured) }}
      />
      <Header empty={!featured} />
      <main id="main">
        <section className="k-hero">
          <HeroSlides />
          <div className="k-hero-shade" aria-hidden="true" />
          <div className="k-grain" aria-hidden="true" />
          <div className="k-wrap k-hero-body">
            <div className="k-hero-copy">
              <p className="k-kicker">
                <Spark /> לנשים בלבד · ללא מטרות רווח
              </p>
              <h1 className="k-hero-title">
                <span className="hero-line k-hero-intro">
                  <span>״אישה לאישה</span>
                </span>
                <span className="hero-line k-hero-word">
                  <span>
                    מלכה
                    <i className="k-quote">״</i>
                  </span>
                </span>
              </h1>
              <span className="k-hero-flourish" aria-hidden="true">
                <svg viewBox="0 0 320 26" preserveAspectRatio="none">
                  <path d="M3 18 C 60 4, 110 26, 170 12 S 270 4, 317 10" />
                </svg>
              </span>
              <p className="k-hero-sub">ערבי נשים לזיכוי הרבות.</p>
              <div className="k-hero-actions">
                {featured ? (
                  <a href="#events" className="k-btn k-btn-rose k-btn-down">
                    הערב הבא שלנו <ArrowDown size={20} />
                  </a>
                ) : (
                  <a href="#evenings" className="k-btn k-btn-rose k-btn-down">
                    הערבים שלנו <ArrowDown size={20} />
                  </a>
                )}
                <a href="#about" className="k-btn k-btn-ghost">
                  מי אנחנו
                </a>
              </div>
            </div>
            {featured ? (
              <Link className="k-ticket" href={`/events/${featured.id}`}>
                <DateLeaf value={featured.starts_at} />
                <span className="k-ticket-body">
                  <span className="k-ticket-label">
                    {daysUntil(featured.starts_at) === 0
                      ? "זה קורה הערב"
                      : `הערב הבא · ${countdownLabel(featured.starts_at)}`}
                  </span>
                  <span className="k-ticket-title">{featured.title}</span>
                  <span className="k-ticket-meta">
                    <span>
                      {weekdayLabel(featured.starts_at)} ·{" "}
                      {timeLabel(featured.starts_at)}
                    </span>
                    <i> · </i>
                    <span>{featured.location}</span>
                  </span>
                </span>
                <span className="k-ticket-arrow" aria-hidden="true">
                  <ArrowUpLeft size={20} />
                </span>
              </Link>
            ) : (
              <span className="k-hero-latin" aria-hidden="true">
                women only · from the heart
              </span>
            )}
          </div>
        </section>

        <div className="k-ribbon" aria-hidden="true">
          <div className="k-ribbon-track">
            {[...ribbon, ...ribbon, ...ribbon, ...ribbon].map((text, i) => (
              <span key={i}>
                {text} <Spark />
              </span>
            ))}
          </div>
        </div>

        <section className="k-events" id="events">
          <div className="k-wrap">
            <header className="k-section-head" data-reveal>
              <h2>
                הערבים <em>הקרובים</em>
              </h2>
              {openCount > 0 && (
                <p className="k-section-note">
                  {openCount === 1
                    ? "ערב אחד פתוח להרשמה"
                    : `${openCount} ערבים פתוחים להרשמה`}
                </p>
              )}
            </header>
            {featured ? (
              <>
                <EventCard
                  event={featured}
                  index={0}
                  variant="featured"
                  reveal
                />
                {rest.length > 0 && (
                  <div className="k-grid">
                    {rest.map((event, index) => (
                      <EventCard
                        key={event.id}
                        event={event}
                        index={index + 1}
                        variant="compact"
                        reveal
                      />
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div className="k-card-featured k-empty" data-reveal>
                <div className="k-card-media">
                  <picture>
                    <source
                      media="(min-width: 1000px)"
                      srcSet={appPath("/brand/evenings/together-wide.webp")}
                      width={900}
                      height={600}
                    />
                    <img
                      src={appPath("/brand/evenings/together.webp")}
                      alt=""
                      width={720}
                      height={900}
                      loading="lazy"
                    />
                  </picture>
                </div>
                <div className="k-card-body">
                  <span className="k-leaf k-leaf-soon" aria-hidden="true">
                    <Spark />
                    <small>בקרוב</small>
                  </span>
                  <h3>הערב הבא כבר בדרך.</h3>
                  <p className="k-card-sub">
                    ברגע שייקבע תאריך, הוא יופיע כאן ראשון.
                  </p>
                  <a href="#evenings" className="k-link">
                    בינתיים, הציצי בערבים שלנו <ArrowDown size={18} />
                  </a>
                </div>
              </div>
            )}
          </div>
        </section>

        <Evenings events={events} />

        <section id="about" className="k-about">
          <div className="k-grain" aria-hidden="true" />
          <div className="k-wrap k-about-grid">
            <div className="k-about-copy">
              <p className="k-eyebrow light" data-reveal>
                מי אנחנו
              </p>
              <h2 data-reveal>
                אנחנו <span className="k-nowrap">״אישה לאישה מלכה״.</span>{" "}
                <em>ערבי נשים לזיכוי הרבות.</em>
              </h2>
              <p
                data-reveal
                style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
              >
                כל פעם מקום אחר וערב אחר, ומה שמשותף לכולם הוא הביחד: שיעור
                שנשאר איתך, שולחן שמתמלא, ולילה שמסתיים בחיוך.
              </p>
            </div>
            <div className="k-about-steps">
              <p className="k-eyebrow light" id="steps-title" data-reveal>
                איך נרשמות
              </p>
              <ol className="k-steps" aria-labelledby="steps-title">
                {steps.map((step, i) => (
                  <li
                    key={step.title}
                    data-reveal
                    style={
                      { "--reveal-delay": `${i * 90}ms` } as React.CSSProperties
                    }
                  >
                    <span aria-hidden="true">{i + 1}</span>
                    <div>
                      <b>{step.title}</b>
                      <p>{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {featured && (
                <a href="#events" className="k-btn k-btn-rose" data-reveal>
                  נתראה בערב הבא <ArrowUpLeft size={18} />
                </a>
              )}
            </div>
          </div>
          <span className="k-signoff" aria-hidden="true">
            See you there.
          </span>
        </section>
      </main>
      <Footer />
      <ScrollReveal />
    </div>
  );
}

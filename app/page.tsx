import type { Metadata } from "next";
import { ArrowDown, ArrowUp, ArrowUpLeft } from "lucide-react";
import { getEvents, getPastEvents } from "@/lib/events";
import { appPath } from "@/lib/paths";
import { timeLabel, weekdayLabel } from "@/lib/types";
import { SITE_NAME, jsonLd, siteUrl } from "@/lib/site";
import {
  DateLeaf,
  Footer,
  Header,
  countdownLabel,
  daysUntil,
} from "@/components/Public";
import { EventFan, PastEvents } from "@/components/EventGallery";
import { NextEvent, NoEvent } from "@/components/NextEvent";
import { Alive } from "@/components/Alive";
import { GoldDust, LivingPhoto } from "@/components/LivingPhoto";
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

const steps = [
  { title: "משאירות שם וטלפון", text: "בלי סיסמה, ובלי תשלום באתר." },
  { title: "מקבלות אישור", text: "המנהלת חוזרת אליכן בהודעה או בטלפון." },
  { title: "באות, ומביאות חברה", text: "המקום שלכן כבר שמור." },
];
const ribbon = [
  "ערבי נשים",
  "לילות בכותל",
  "שיעורי תורה",
  "הפרשות חלה",
  "ערבי העצמה",
  "מסיבות פורים",
  "טיולי לילה",
];
const promise =
  "מסיבת פורים, חנוכה, הפרשת חלה, לילה בכותל. בכל פעם אירוע מיוחד אחר, ומה שמשותף לכולם הוא הביחד.";

function Spark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 0c1 7.6 4.4 11 12 12-7.6 1-11 4.4-12 12-1-7.6-4.4-11-12-12 7.6-1 11-4.4 12-12Z" />
    </svg>
  );
}

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ show?: string; past?: string }>;
}) {
  let [events, past] = await Promise.all([getEvents(), getPastEvents()]);
  // Local design check: /?show=0&past=0 is the page with nothing, /?show=2 with two.
  if (process.env.NODE_ENV !== "production") {
    const query = await searchParams;
    if (query.show) events = events.slice(0, Number(query.show));
    if (query.past) past = past.slice(0, Number(query.past));
  }
  // The event to sign up for: the nearest one that is open, or else the nearest.
  const next = events.find((e) => e.state === "published") ?? events[0];
  const others = events.filter((e) => e !== next);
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
      <Header register={next?.state === "published"} />
      <main id="main">
        <section className="k-hero k-hero-home">
          <div className="k-hero-media">
            <LivingPhoto name="signature" priority />
          </div>
          <div className="k-hero-shade" aria-hidden="true" />
          <GoldDust />
          <div className="k-grain" aria-hidden="true" />
          <div className="k-wrap k-hero-body">
            <div className="k-hero-copy">
              <h1 className="k-hero-title">
                <span className="hero-line k-hero-intro">
                  <span>״אישה לאישה</span>
                </span>
                <span className="hero-line k-hero-word">
                  <span>
                    <span className="k-gold">מלכה</span>
                    <i className="k-quote">״</i>
                  </span>
                </span>
              </h1>
              <span className="k-hero-flourish" aria-hidden="true">
                <svg viewBox="0 0 320 26" preserveAspectRatio="none">
                  <path d="M3 18 C 60 4, 110 26, 170 12 S 270 4, 317 10" />
                </svg>
              </span>
              <p className="k-hero-sub">
                ערבי נשים לזיכוי הרבות.
                <span>לנשים בלבד, ללא מטרות רווח.</span>
              </p>
              <div className="k-hero-actions">
                {next?.state === "published" ? (
                  <a
                    href="#registration"
                    className="k-btn k-btn-rose k-btn-down"
                  >
                    אנחנו באות לאירוע הבא <ArrowDown size={20} />
                  </a>
                ) : (
                  <a href="#past" className="k-btn k-btn-rose k-btn-down">
                    האירועים שלנו <ArrowDown size={20} />
                  </a>
                )}
                <a href="#about" className="k-btn k-btn-ghost">
                  מי אנחנו
                </a>
              </div>
            </div>
            {next && (
              <a className="k-ticket" href="#events">
                <DateLeaf value={next.starts_at} />
                <span className="k-ticket-body">
                  <span className="k-ticket-label">
                    {daysUntil(next.starts_at) === 0
                      ? "זה קורה הערב"
                      : `האירוע הבא · ${countdownLabel(next.starts_at)}`}
                  </span>
                  <span className="k-ticket-title">{next.title}</span>
                  <span className="k-ticket-meta">
                    <span>
                      {weekdayLabel(next.starts_at)} ·{" "}
                      {timeLabel(next.starts_at)}
                    </span>
                    <i> · </i>
                    <span>{next.location}</span>
                  </span>
                </span>
                <span className="k-ticket-arrow" aria-hidden="true">
                  <ArrowUpLeft size={20} />
                </span>
              </a>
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

        <section className="k-next" id="events">
          <div className="k-wrap">
            {next ? (
              <>
                <h2 className="k-title" data-reveal>
                  האירוע <em>הבא</em>
                </h2>
                <NextEvent event={next} />
              </>
            ) : (
              <NoEvent />
            )}
          </div>
        </section>

        {others.length > 0 && (
          <section className="k-coming">
            <div className="k-wrap">
              <h2 className="k-title" data-reveal>
                עוד אירועים <em>קרובים</em>
              </h2>
            </div>
            <EventFan events={others} />
          </section>
        )}

        <section id="about" className="k-about">
          <div className="k-grain" aria-hidden="true" />
          <GoldDust count={12} />
          <div className="k-wrap k-about-grid">
            <div className="k-about-copy">
              <h2 data-reveal>
                אנחנו <span className="k-nowrap">״אישה לאישה מלכה״.</span>
              </h2>
              <p className="k-lit" data-lit>
                {promise.split(" ").map((word, i) => (
                  <i key={i}>{word} </i>
                ))}
              </p>
            </div>
            <div className="k-collage" aria-hidden="true">
              {(
                [
                  ["walk", 1024, 1536, 0.05],
                  ["braid", 900, 1125, undefined],
                  ["hanukkah", 1200, 800, undefined],
                ] as const
              ).map(([name, width, height, depth]) => (
                <span key={name}>
                  <span data-depth={depth}>
                    <img
                      src={appPath(`/brand/about-${name}.webp`)}
                      alt=""
                      width={width}
                      height={height}
                      loading="lazy"
                    />
                  </span>
                </span>
              ))}
            </div>
          </div>
          <div className="k-wrap k-how">
            <h3 className="k-title" id="steps-title" data-reveal>
              איך נרשמות?
            </h3>
            <svg
              className="k-thread"
              viewBox="0 0 1200 90"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                data-draw
                d="M1200 46 C 1090 -6, 1010 92, 880 48 S 690 4, 600 46 S 400 92, 300 46 S 90 2, 0 50"
              />
            </svg>
            <ol className="k-steps" aria-labelledby="steps-title">
              {steps.map(({ title, text }, i) => (
                <li
                  key={title}
                  data-reveal
                  style={
                    { "--reveal-delay": `${i * 120}ms` } as React.CSSProperties
                  }
                >
                  <span aria-hidden="true">{i + 1}</span>
                  <h4>{title}</h4>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
          <span className="k-signoff" aria-hidden="true">
            <span data-depth="0.05">נתראה שם</span>
          </span>
        </section>

        {past.length > 0 && (
          <section id="past" className="k-past-events">
            <div className="k-wrap">
              <h2 className="k-title" data-reveal>
                אירועים <em>שעברו</em>
              </h2>
            </div>
            <PastEvents events={past} />
          </section>
        )}

        <section className="k-close">
          <LivingPhoto name="venue-courtyard" />
          <GoldDust count={12} />
          <div className="k-wrap">
            <h2 data-reveal>ניפגש באירוע הבא.</h2>
            {next?.state === "published" && (
              <a href="#registration" className="k-btn k-btn-rose">
                להרשמה: {next.title} <ArrowUp size={18} />
              </a>
            )}
          </div>
        </section>
      </main>
      <Footer />
      <ScrollReveal />
      <Alive />
    </div>
  );
}

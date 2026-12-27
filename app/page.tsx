import type { Metadata } from "next";
import { ArrowUp, Heart, MessageCircle, PenLine } from "lucide-react";
import { getEvents, getPastEvents } from "@/lib/events";
import { appPath } from "@/lib/paths";
import { SITE_NAME, jsonLd, siteUrl } from "@/lib/site";
import { Header, Footer } from "@/components/Public";
import { EventPosters, PastEvents } from "@/components/EventGallery";
import { NextEvent, NoEvent } from "@/components/NextEvent";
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

const steps = [
  {
    icon: PenLine,
    title: "משאירה שם וטלפון",
    text: "בלי סיסמה, ובלי תשלום באתר.",
  },
  {
    icon: MessageCircle,
    title: "מקבלת אישור",
    text: "המנהלת חוזרת אלייך בהודעה או בטלפון.",
  },
  {
    icon: Heart,
    title: "באה, ומביאה חברה",
    text: "המקום שלך כבר שמור.",
  },
];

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
          <HeroSlides />
          <div className="k-hero-shade" aria-hidden="true" />
          <div className="k-grain" aria-hidden="true" />
          <div className="k-wrap k-hero-copy">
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
            <p className="k-hero-sub">
              ערבי נשים לזיכוי הרבות.
              <span>לנשים בלבד, ללא מטרות רווח.</span>
            </p>
          </div>
        </section>

        <section className="k-next" id="events" aria-label="האירוע הבא">
          <div className="k-wrap">
            {next ? <NextEvent event={next} /> : <NoEvent />}
          </div>
        </section>

        {others.length > 0 && (
          <section className="k-coming">
            <div className="k-wrap">
              <div className="k-head">
                <h2 data-reveal>עוד אירועים קרובים</h2>
              </div>
              <EventPosters events={others} />
            </div>
          </section>
        )}

        <section id="about" className="k-about">
          <div className="k-grain" aria-hidden="true" />
          <div className="k-wrap k-about-grid">
            <div className="k-about-copy">
              <h2 data-reveal>
                אנחנו <span className="k-nowrap">״אישה לאישה מלכה״.</span>
              </h2>
              <p data-reveal>
                מסיבת פורים, חנוכה, הפרשת חלה, לילה בכותל. בכל פעם אירוע מיוחד
                אחר, ומה שמשותף לכולם הוא הביחד.
              </p>
              <ul className="k-about-values" data-reveal>
                <li>לזיכוי הרבות</li>
                <li>לנשים בלבד</li>
                <li>ללא מטרות רווח</li>
              </ul>
            </div>
            <div className="k-collage" aria-hidden="true">
              {["kotel", "celebration", "challah"].map((name) => (
                <span key={name} data-reveal>
                  <img
                    src={appPath(`/brand/hero-${name}-portrait.webp`)}
                    alt=""
                    width={720}
                    height={1080}
                    loading="lazy"
                  />
                </span>
              ))}
            </div>
          </div>
        </section>

        {past.length > 0 && (
          <section id="past" className="k-past-events">
            <div className="k-wrap">
              <div className="k-head">
                <h2 data-reveal>אירועים שעברו</h2>
              </div>
              <PastEvents events={past} />
            </div>
          </section>
        )}

        <section className="k-how" aria-labelledby="steps-title">
          <div className="k-wrap">
            <h2 id="steps-title" data-reveal>
              איך נרשמות?
            </h2>
            <ol className="k-steps">
              {steps.map(({ icon: Icon, title, text }) => (
                <li key={title} data-reveal>
                  <span aria-hidden="true">
                    <Icon size={26} strokeWidth={1.8} />
                  </span>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="k-close">
          <picture aria-hidden="true">
            <source
              media="(min-width: 700px)"
              srcSet={appPath("/brand/hero-venue-courtyard-landscape.webp")}
            />
            <img
              src={appPath("/brand/hero-venue-courtyard-portrait.webp")}
              alt=""
              loading="lazy"
            />
          </picture>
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
    </div>
  );
}

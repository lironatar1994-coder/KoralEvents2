import type { Metadata } from "next";
import { ArrowUp, Heart, MessageCircle, PenLine } from "lucide-react";
import { getEvents } from "@/lib/events";
import { SITE_NAME, jsonLd, siteUrl } from "@/lib/site";
import { Header, Footer, EventRow } from "@/components/Public";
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
  searchParams: Promise<{ show?: string }>;
}) {
  let events = await getEvents();
  // Local design check: /?show=0 is the page with no evenings, /?show=2 with two.
  if (process.env.NODE_ENV !== "production") {
    const { show } = await searchParams;
    if (show) events = events.slice(0, Number(show));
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
            {others.length > 0 && (
              <div className="k-more">
                <h2>
                  {others.length === 1 ? "ויש עוד אירוע" : "ויש עוד אירועים"}
                </h2>
                {others.map((event) => (
                  <EventRow key={event.id} event={event} />
                ))}
              </div>
            )}
          </div>
        </section>

        <section id="about" className="k-about">
          <div className="k-grain" aria-hidden="true" />
          <div className="k-wrap k-about-grid">
            <div className="k-about-copy">
              <h2 data-reveal>
                אנחנו <span className="k-nowrap">״אישה לאישה מלכה״.</span>{" "}
                <em>ערבי נשים לזיכוי הרבות.</em>
              </h2>
              <p
                data-reveal
                style={{ "--reveal-delay": "80ms" } as React.CSSProperties}
              >
                מסיבת פורים, חנוכה, הפרשת חלה, לילה בכותל. כל פעם אירוע אחד
                מיוחד, ומה שמשותף לכולם הוא הביחד.
              </p>
            </div>
            <div className="k-about-steps" data-reveal>
              <h3 id="steps-title">איך נרשמות?</h3>
              <ol className="k-steps" aria-labelledby="steps-title">
                {steps.map(({ icon: Icon, title, text }) => (
                  <li key={title}>
                    <span aria-hidden="true">
                      <Icon size={24} strokeWidth={1.8} />
                    </span>
                    <div>
                      <b>{title}</b>
                      <p>{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
              {next?.state === "published" && (
                <a href="#registration" className="k-btn k-btn-rose">
                  להרשמה לאירוע הבא <ArrowUp size={18} />
                </a>
              )}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <ScrollReveal />
    </div>
  );
}

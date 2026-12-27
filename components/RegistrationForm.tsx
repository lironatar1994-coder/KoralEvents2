"use client";
import { appPath } from "@/lib/paths";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpLeft,
  CalendarPlus,
  Heart,
  Loader2,
  Lock,
  MessageCircle,
} from "lucide-react";
import { SuccessCheck } from "./SuccessCheck";
import { GuestStepper } from "./GuestStepper";
import { KoralEvent, dateLabel, timeLabel } from "@/lib/types";
function calendarStamp(iso: string, plusHours = 0) {
  const d = new Date(new Date(iso).getTime() + plusHours * 3600_000);
  return d
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}Z$/, "Z");
}
/* Friendly answers before anything is sent. The server checks again (lib/events.ts). */
type Field = "name" | "phone";
function problems(name: string, phone: string) {
  const found: Partial<Record<Field, string>> = {};
  if (name.trim().length < 2) found.name = "כתבי את השם המלא שלך.";
  const digits = phone.replace(/[\s().-]/g, "").replace(/^(?:\+972|972)/, "0");
  if (!digits) found.phone = "כתבי מספר טלפון, כדי שנוכל לחזור אלייך.";
  else if (!/^0(?:5\d{8}|[23489]\d{7})$/.test(digits))
    found.phone = "המספר לא נראה מלא. למשל 050-000-0000.";
  return found;
}
export function RegistrationForm({
  event,
  open,
  full,
  onHome = false,
}: {
  event: KoralEvent;
  open: boolean;
  full: boolean;
  /** Inside the invitation on the home page: nowhere to go back to. */
  onHome?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [invalid, setInvalid] = useState<Partial<Record<Field, string>>>({});
  const [success, setSuccess] = useState("");
  const [ready, setReady] = useState(false);
  const [guests, setGuests] = useState(1);
  useEffect(() => setReady(true), []);
  const [barAside, setBarAside] = useState(false);
  const [apple, setApple] = useState(false);
  useEffect(() => {
    setApple(/iPhone|iPad|iPod|Macintosh/.test(navigator.userAgent));
  }, []);
  const box = useRef<HTMLDivElement>(null);
  /* The floating bar steps aside for the form itself and for the footer. */
  useEffect(() => {
    const el = box.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const seen = new Map<Element, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          seen.set(entry.target, entry.isIntersecting);
        setBarAside([...seen.values()].some(Boolean));
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    // The opening screen of the home page has the same button already.
    for (const other of document.querySelectorAll(".k-footer, .k-hero-home"))
      io.observe(other);
    return () => io.disconnect();
  }, [open]);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const found = problems(String(form.get("name")), String(form.get("phone")));
    setInvalid(found);
    setError("");
    const first = found.name ? "name" : found.phone ? "phone" : null;
    if (first) {
      e.currentTarget.querySelector<HTMLInputElement>(`#reg-${first}`)?.focus();
      return;
    }
    setBusy(true);
    try {
      const r = await fetch(appPath(`/api/events/${event.id}/register`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.get("name"),
          phone: form.get("phone"),
          guests,
        }),
      });
      const data = await r.json();
      if (!r.ok) throw Error(data.error);
      setSuccess(data.status);
      box.current?.scrollIntoView({
        block: "center",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
    } catch (e) {
      setError(
        // The browser's own network error is a TypeError in English.
        e instanceof Error && !(e instanceof TypeError)
          ? e.message
          : "לא הצלחנו לשלוח. בדקי את החיבור ונסי שוב.",
      );
    } finally {
      setBusy(false);
    }
  }
  const past = new Date(event.starts_at) <= new Date();
  if (!open)
    return (
      <div className="registration-closed">
        <Heart size={24} />
        <h3>{past ? "האירוע הזה כבר היה." : "ההרשמה לאירוע הזה סגורה."}</h3>
        <p>ניפגש באירוע הבא.</p>
        {!onHome && (
          <Link className="k-btn k-btn-paper" href="/#events">
            לאירוע הבא <ArrowUpLeft size={18} />
          </Link>
        )}
      </div>
    );
  const when = `${dateLabel(event.starts_at, { weekday: "long" })} · ${timeLabel(event.starts_at)}`;
  const calendarUrl = apple
    ? appPath(`/api/events/${event.id}/calendar.ics`)
    : "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      `&text=${encodeURIComponent(event.title)}` +
      `&dates=${calendarStamp(event.starts_at)}/${calendarStamp(event.starts_at, 3)}` +
      `&location=${encodeURIComponent(event.address || event.location)}` +
      `&details=${encodeURIComponent("״אישה לאישה מלכה״ · Koral Events · לנשים בלבד")}`;
  function shareUrl() {
    // Always the event's own page, also when she signed up on the home page.
    const link =
      typeof window === "undefined"
        ? ""
        : `${window.location.origin}${appPath(`/events/${event.id}`)}`;
    return `https://wa.me/?text=${encodeURIComponent(
      `היי! נרשמתי ל״${event.title}״ ב-${when}. בואי איתי? ${link}`,
    )}`;
  }
  /* A mistake is pointed out on leaving the field and forgiven on typing. */
  const field = (key: Field) => ({
    id: `reg-${key}`,
    name: key,
    "aria-invalid": invalid[key] ? true : undefined,
    "aria-describedby": invalid[key] ? `reg-${key}-error` : undefined,
    onChange: () =>
      invalid[key] && setInvalid({ ...invalid, [key]: undefined }),
    onBlur: (e: React.FocusEvent<HTMLInputElement>) => {
      const { value } = e.target;
      if (value.trim())
        setInvalid({
          ...invalid,
          [key]: (key === "name" ? problems(value, "") : problems("", value))[
            key
          ],
        });
    },
  });
  const cta = full
    ? "שמרי לי מקום בהמתנה"
    : guests > 1
      ? "אנחנו באות"
      : "אני באה";
  return (
    <>
      <div id="registration" className="registration-box" ref={box}>
        {success ? (
          <div className="registration-success" role="status">
            <SuccessCheck waitlist={success === "waitlist"} />
            <h3>
              {success === "waitlist" ? (
                <>את ברשימת ההמתנה.</>
              ) : (
                <>הבקשה שלך נשלחה.</>
              )}
            </h3>
            <p>
              {success === "waitlist"
                ? "האירוע מלא כרגע. אם יתפנה מקום, המנהלת תיצור איתך קשר."
                : "המקום עדיין לא מאושר. המנהלת תעבור על הבקשה ותחזור אלייך בהודעה או בטלפון."}
            </p>
            <div className="success-actions">
              {success !== "waitlist" && (
                <a
                  className="k-btn k-btn-paper"
                  href={calendarUrl}
                  target={apple ? undefined : "_blank"}
                  rel="noreferrer"
                >
                  <CalendarPlus size={18} /> הוסיפי ליומן
                </a>
              )}
              <a
                className="k-btn k-btn-rose"
                href={shareUrl()}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle size={18} /> תביאי חברה
              </a>
            </div>
          </div>
        ) : (
          <form method="post" onSubmit={submit} noValidate>
            <div className="k-reg-head">
              <h3>{full ? "רשימת ההמתנה" : "שומרות לך מקום."}</h3>
              <p>
                {full
                  ? "האירוע מלא כרגע. השאירי פרטים, ואם יתפנה מקום נודיע לך."
                  : "שם וטלפון, והמנהלת חוזרת אלייך."}
              </p>
            </div>
            <label>
              השם המלא שלך
              <input
                {...field("name")}
                autoComplete="name"
                placeholder="איך קוראים לך?"
                maxLength={100}
                required
              />
            </label>
            {invalid.name && (
              <p className="field-error" id="reg-name-error">
                {invalid.name}
              </p>
            )}
            <label>
              מספר הטלפון
              <input
                {...field("phone")}
                type="tel"
                dir="ltr"
                autoComplete="tel"
                placeholder="050-000-0000"
                maxLength={20}
                required
              />
            </label>
            {invalid.phone && (
              <p className="field-error" id="reg-phone-error">
                {invalid.phone}
              </p>
            )}
            <GuestStepper
              value={guests}
              onChange={setGuests}
              max={6}
              hint={guests === 1 ? "" : `אני ועוד ${guests - 1}, על השם שלי`}
            />
            {error && (
              <p className="error-message" role="alert">
                {error}
              </p>
            )}
            <button className="k-btn k-btn-rose" disabled={!ready || busy}>
              {busy ? "שולחת…" : cta}
              {busy ? (
                <Loader2 className="spin" size={18} />
              ) : (
                <ArrowUpLeft size={20} />
              )}
            </button>
            <p className="k-reg-note">
              <Lock size={16} /> הפרטים נשארים אצל המנהלת בלבד.
            </p>
          </form>
        )}
      </div>
      {!success && (
        <div
          className={`mobile-register-bar ${barAside ? "is-hidden" : ""} ${onHome ? "is-home" : ""}`}
        >
          {!onHome && (
            <Link href="/" className="k-bar-back" aria-label="לעמוד הבית">
              <ArrowRight size={22} />
            </Link>
          )}
          <a className="k-btn k-btn-rose k-btn-down" href="#registration">
            {full ? "לרשימת ההמתנה" : "אני באה"}
            <ArrowDown size={20} />
          </a>
        </div>
      )}
    </>
  );
}

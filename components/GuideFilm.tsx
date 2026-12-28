"use client";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, Play, X } from "lucide-react";
import { appPath } from "@/lib/paths";
import { guideChapters } from "@/lib/guide";

/*
 * The guide film itself on the main screen: one tap and it plays right here.
 * The <video> is always in the page, so the tap that opens it may also start
 * the sound (phones allow that only inside the tap).
 */
export function GuideFilm({ onHide }: { onHide: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [open, setOpen] = useState(false);
  const [time, setTime] = useState(0);
  const now = [...guideChapters].reverse().find((c) => time >= c.at - 0.2);
  function play(at?: number) {
    const v = video.current;
    if (!v) return;
    if (at !== undefined) v.currentTime = at + 0.05;
    v.play().catch(() => undefined);
    setOpen(true);
    requestAnimationFrame(() =>
      v.scrollIntoView({
        block: "center",
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      }),
    );
  }
  return (
    <section
      className={`film ${open ? "is-open" : ""}`}
      aria-label="סרטון ההדרכה"
    >
      <div className="film-screen">
        <video
          ref={video}
          src={appPath("/guide/guide.mp4")}
          poster={appPath("/guide/poster.jpg")}
          controls={open}
          playsInline
          preload="none"
          tabIndex={open ? 0 : -1}
          onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        />
        {!open && (
          <button type="button" className="film-play" onClick={() => play()}>
            <span className="film-play-icon" aria-hidden="true">
              <Play size={26} fill="currentColor" />
            </span>
            <span className="film-text">
              <b>המדריך שלך</b>
              <small>לצפייה בסרטון · 3:58 דקות</small>
            </span>
          </button>
        )}
      </div>
      {open && (
        <div className="film-side">
          <h2>מה תרצי לראות?</h2>
          <ol className="film-chapters">
            {guideChapters.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  aria-current={now?.id === c.id ? "true" : undefined}
                  onClick={() => play(c.at)}
                >
                  <span aria-hidden="true">{i + 1}</span>
                  {c.title}
                </button>
              </li>
            ))}
          </ol>
          <Link href="/admin/guide" className="film-more">
            הסבר כתוב וסיור על המסך <ArrowLeft size={17} />
          </Link>
        </div>
      )}
      <button
        type="button"
        className="film-close"
        aria-label={open ? "סגירת הסרטון" : "הסתרת הסרטון מהמסך הראשי"}
        title={open ? "סגירה" : "הסתרה. הסרטון נשאר למעלה, ב״מדריך״"}
        onClick={() => {
          if (!open) return onHide();
          video.current?.pause();
          setOpen(false);
        }}
      >
        <X size={20} />
      </button>
    </section>
  );
}

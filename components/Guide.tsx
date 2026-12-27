"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, MousePointerClick, Play } from "lucide-react";
import { appPath } from "@/lib/paths";
import { guideChapters, tourPath } from "@/lib/guide";

const clock = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

export function Guide({
  eventId,
  doorEventId,
}: {
  eventId: string | null;
  doorEventId: string | null;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const touched = useRef(false);
  const current = [...guideChapters].reverse().find((c) => time >= c.at - 0.2);
  useEffect(() => {
    // The list opens along with the film, until she opens something herself.
    if (playing && current && !touched.current) setOpen(current.id);
  }, [playing, current]);
  function watch(at: number) {
    const v = video.current;
    if (!v) return;
    v.currentTime = at + 0.05;
    v.play().catch(() => undefined);
    v.scrollIntoView({
      block: "center",
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  return (
    <div className="guide-grid">
      <div className="guide-film">
        <div className={`guide-frame ${playing || time > 0 ? "is-on" : ""}`}>
          <video
            ref={video}
            controls
            playsInline
            preload="metadata"
            poster={appPath("/guide/poster.jpg")}
            src={appPath("/guide/guide.mp4")}
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
          />
          {!playing && time === 0 && (
            <button
              type="button"
              className="guide-play"
              onClick={() => video.current?.play().catch(() => undefined)}
            >
              <span>
                <Play size={30} fill="currentColor" />
              </span>
              לצפייה במדריך
            </button>
          )}
        </div>
      </div>
      <ol className="guide-list">
        {guideChapters.map((c, i) => {
          const isOpen = open === c.id;
          const path = c.tour
            ? tourPath(c.tour, c.tour === "door" ? doorEventId : eventId)
            : null;
          return (
            <li
              key={c.id}
              className={`${isOpen ? "is-open" : ""} ${time > 0 && current?.id === c.id ? "is-now" : ""}`}
            >
              <h2>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`guide-${c.id}`}
                  onClick={() => {
                    touched.current = true;
                    setOpen(isOpen ? null : c.id);
                  }}
                >
                  <span className="guide-n" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="guide-title">{c.title}</span>
                  <ChevronDown size={20} aria-hidden="true" />
                </button>
              </h2>
              <div id={`guide-${c.id}`} className="guide-body" hidden={!isOpen}>
                <ul>
                  {c.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <div className="guide-actions">
                  <button
                    type="button"
                    className="button outline-button small-button"
                    onClick={() => watch(c.at)}
                  >
                    <Play size={16} /> לצפייה בקטע
                    <span className="guide-time" dir="ltr">
                      {clock(c.at)}
                    </span>
                  </button>
                  {path && (
                    <Link
                      className="button gold-button small-button"
                      href={path}
                    >
                      <MousePointerClick size={17} /> תראי לי על המסך
                    </Link>
                  )}
                </div>
                {c.tour && !path && (
                  <p className="field-hint">
                    {c.tour === "door"
                      ? "כשיהיה אירוע עם כניסת QR ומשתתפת מאושרת, אפשר יהיה לראות את זה גם על המסך."
                      : "אחרי שיהיה אירוע אחד בניהול, אפשר יהיה לראות את זה גם על המסך."}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

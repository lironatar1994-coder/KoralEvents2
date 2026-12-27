"use client";
import Link from "next/link";
import {
  CalendarDays,
  Eye,
  ImagePlus,
  MapPin,
  Pencil,
  QrCode as QrIcon,
  Send,
  Share2,
  SlidersHorizontal,
} from "lucide-react";
import { type KoralEvent, eventStateLabels, timeLabel } from "@/lib/types";
import { EventImage } from "../Public";
import { longDate } from "./messages";

/*
 * Who, when, where, and four equal actions. One of them is the loud one:
 * sharing while the registration is open, publishing while it is a draft.
 */
export function EventHero({
  event,
  past,
  busy,
  onShare,
  onQuickEdit,
  onPublish,
}: {
  event: KoralEvent;
  past: boolean;
  busy: boolean;
  onShare: () => void;
  onQuickEdit: () => void;
  onPublish: () => void;
}) {
  const live = event.state === "published" || event.state === "closed";
  const invite = event.state === "published" && !past;
  return (
    <section className="mgr-hero">
      <div className="mgr-hero-image">
        <EventImage event={event} priority compact />
      </div>
      <div className="mgr-hero-text">
        <div className="mgr-badges">
          <span className={`badge state-${event.state}`}>
            {eventStateLabels[event.state]}
          </span>
          {past && live && <span className="badge">האירוע כבר היה</span>}
          {event.qr_enabled && (
            <span className="badge badge-qr">
              <QrIcon size={13} /> <span>כניסה עם </span>QR
            </span>
          )}
        </div>
        <h1>{event.title}</h1>
        <button
          type="button"
          className="manager-facts"
          onClick={onQuickEdit}
          title="לחצי לשינוי התאריך והמקום"
        >
          <span>
            <CalendarDays size={16} aria-hidden="true" />
            <span>
              {longDate(event.starts_at)} · {timeLabel(event.starts_at)}
            </span>
          </span>
          <span>
            <MapPin size={16} aria-hidden="true" />
            <span>{event.location}</span>
          </span>
        </button>
      </div>
      {event.state === "draft" && (
        <div className="mgr-draft">
          <p>
            <strong>זו עדיין טיוטה.</strong>{" "}
            {event.image
              ? "רק את רואה אותה. אחרי הפרסום היא תופיע באתר."
              : "חסרה תמונה אחת, ואפשר לפרסם."}
          </p>
          {event.image ? (
            <button
              type="button"
              className="button gold-button"
              disabled={busy}
              onClick={onPublish}
            >
              <Send size={18} />
              פרסום האירוע
            </button>
          ) : (
            <Link
              className="button gold-button"
              href={`/admin/events/${event.id}/edit`}
            >
              <ImagePlus size={18} />
              הוספת תמונה
            </Link>
          )}
        </div>
      )}
      <div className="mgr-actions">
        {live && (
          <button
            type="button"
            className={`mgr-action ${invite ? "is-primary" : ""}`}
            data-tour="share"
            onClick={onShare}
          >
            <Share2 size={20} />
            שיתוף
          </button>
        )}
        <button
          type="button"
          className="mgr-action"
          data-tour="quick-edit"
          onClick={onQuickEdit}
        >
          <SlidersHorizontal size={20} />
          עריכה מהירה
        </button>
        <Link
          className="mgr-action"
          data-tour="full-edit"
          aria-label="עריכת האירוע"
          href={`/admin/events/${event.id}/edit`}
        >
          <Pencil size={20} />
          עריכה מלאה
        </Link>
        {live && (
          <Link
            className="mgr-action"
            data-tour="view-page"
            aria-label="צפייה בעמוד האירוע"
            href={`/events/${event.id}`}
            target="_blank"
          >
            <Eye size={20} />
            צפייה
          </Link>
        )}
      </div>
    </section>
  );
}

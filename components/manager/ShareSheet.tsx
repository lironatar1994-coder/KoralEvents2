"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Eye, Share2 } from "lucide-react";
import type { KoralEvent } from "@/lib/types";
import { Modal } from "../Modal";
import { EventImage } from "../Public";
import { Spark } from "../Brand";
import { eventUrl, inviteMessage, inviteText, whatsappShare } from "./messages";
import { WhatsAppIcon } from "./WhatsAppIcon";

/*
 * The invitation, ready to go. The same sheet greets a freshly published
 * event ("live") and answers the share button on any other day.
 */
export function ShareSheet({
  event,
  origin,
  live = false,
  onClose,
}: {
  event: KoralEvent;
  origin: string;
  live?: boolean;
  onClose: () => void;
}) {
  const url = eventUrl(origin, event);
  const [native, setNative] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => {
    setNative("share" in navigator);
    return () => clearTimeout(timer.current);
  }, []);
  async function copy() {
    setError("");
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 3000);
    } catch {
      setError("הדפדפן לא נתן להעתיק. אפשר ללחוץ לחיצה ארוכה על הקישור.");
    }
  }
  async function more() {
    try {
      await navigator.share({
        title: event.title,
        text: inviteText(event),
        url,
      });
    } catch {
      /* She closed the phone's sheet. */
    }
  }
  return (
    <Modal
      title={live ? "האירוע באוויר!" : "שיתוף האירוע"}
      className={`share-sheet ${live ? "is-live" : ""}`}
      onClose={onClose}
      footer={
        <>
          <a
            className="button whatsapp-button full-width"
            href={whatsappShare(inviteMessage(event, url))}
            target="_blank"
            rel="noreferrer"
          >
            <WhatsAppIcon size={20} />
            {live ? "להזמין בוואטסאפ" : "שליחה בוואטסאפ"}
          </a>
          <div className="share-more">
            {native && (
              <button
                type="button"
                className="button outline-button"
                onClick={more}
              >
                <Share2 size={17} />
                {live ? "עוד דרכים" : "שיתוף באפליקציה אחרת"}
              </button>
            )}
            {(live || !native) && (
              <Link
                className="button outline-button"
                href={`/events/${event.id}`}
                target="_blank"
              >
                <Eye size={18} />
                צפייה בעמוד
              </Link>
            )}
          </div>
        </>
      }
    >
      {live && (
        <div className="live-picture">
          <EventImage event={event} priority compact />
          <Spark className="live-spark" />
          <Spark className="live-spark" />
          <Spark className="live-spark" />
        </div>
      )}
      <p className="share-lead">
        {live
          ? "ההרשמה פתוחה. נשאר רק להזמין."
          : "ההודעה כבר מוכנה. בוחרות קבוצה או חברה, ושולחות."}
      </p>
      {!live && (
        <figure className="share-bubble" aria-label="ההודעה שתישלח">
          <strong>{event.title}</strong>
          <p>{inviteText(event).split("\n").slice(1).join("\n").trim()}</p>
          <span>כל הפרטים וההרשמה בקישור</span>
        </figure>
      )}
      <div className={`share-link ${copied ? "is-copied" : ""}`}>
        <span dir="ltr">{url.replace(/^https?:\/\//, "")}</span>
        <button type="button" onClick={copy}>
          {copied ? <Check size={16} strokeWidth={2.6} /> : <Copy size={16} />}
          <span aria-live="polite">{copied ? "הועתק" : "העתקת הקישור"}</span>
        </button>
      </div>
      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </Modal>
  );
}

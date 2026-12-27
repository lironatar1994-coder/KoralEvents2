"use client";
import {
  Check,
  Loader2,
  MoreHorizontal,
  Phone,
  QrCode as QrIcon,
} from "lucide-react";
import {
  type KoralEvent,
  type Registration,
  dateLabel,
  statusLabels,
  timeLabel,
} from "@/lib/types";
import { phoneLabel } from "./messages";
import { WhatsAppIcon } from "./WhatsAppIcon";

/*
 * One woman, two lines: who she is, and what is left to do about her. The
 * next step is a button with a word on it; only the phone and "more" are
 * bare icons.
 */
export function GuestRow({
  event,
  row,
  told,
  busy,
  approvalHref,
  tour,
  onApprove,
  onTold,
  onPaid,
  onTicket,
  onMore,
}: {
  event: KoralEvent;
  row: Registration;
  told: boolean;
  busy: boolean;
  approvalHref: string;
  tour: (name: string) => string | undefined;
  onApprove: () => void;
  onTold: () => void;
  onPaid: () => void;
  onTicket: () => void;
  onMore: () => void;
}) {
  const approved = row.status === "approved";
  const open = row.status === "pending" || row.status === "waitlist";
  return (
    <article
      className={`attendee-card guest row-${row.status}`}
      aria-busy={busy || undefined}
    >
      <div className="guest-id">
        <div className="guest-name">
          <h4>{row.name}</h4>
          {row.guests > 1 && (
            <span
              className="guest-count-chip"
              title={`${row.guests} מקומות על השם הזה`}
            >
              ×{row.guests}
            </span>
          )}
        </div>
        <div className="guest-meta">
          <span dir="ltr">{phoneLabel(row.phone)}</span>
          {row.checked_in_at && approved ? (
            <span className="guest-status status-inside">
              נכנסה ב-{timeLabel(row.checked_in_at)}
            </span>
          ) : (
            <span className={`guest-status status-${row.status}`}>
              {row.status === "pending" ? (
                <>
                  ממתינה<span> לאישור</span>
                </>
              ) : row.status === "waitlist" ? (
                "בהמתנה"
              ) : (
                statusLabels[row.status]
              )}
            </span>
          )}
          <span className="guest-when">
            נרשמה ב-{dateLabel(row.created_at)}
          </span>
        </div>
      </div>
      {(open || approved) && (
        <div className={`guest-steps ${event.price > 0 ? "has-payment" : ""}`}>
          {event.price > 0 && approved && (
            <button
              type="button"
              className={`guest-step payment-toggle ${row.paid ? "is-paid" : ""}`}
              data-tour={tour("paid")}
              disabled={busy}
              aria-label={`${row.name}: ${row.paid ? "שילמה. לחצי לביטול הסימון" : "שילמה? לחצי לסימון ששילמה"}`}
              onClick={onPaid}
            >
              {row.paid ? (
                <Check size={15} strokeWidth={2.6} />
              ) : (
                <i aria-hidden="true" />
              )}
              {row.paid ? "שילמה" : "שילמה?"}
            </button>
          )}
          {event.qr_enabled && approved && (
            <button
              type="button"
              className="guest-step is-ticket"
              data-tour={tour("qr-ticket")}
              disabled={busy}
              aria-label={`כרטיס QR של ${row.name}`}
              onClick={onTicket}
            >
              <QrIcon size={16} />
              כרטיס
            </button>
          )}
          {open && (
            <button
              type="button"
              className="guest-step is-approve"
              data-tour={tour("approve")}
              disabled={busy}
              aria-label={`אישור השתתפות של ${row.name}`}
              onClick={onApprove}
            >
              {busy ? (
                <Loader2 className="spin" size={17} />
              ) : (
                <Check size={17} strokeWidth={2.6} />
              )}
              אישור
            </button>
          )}
          {approved && (
            <a
              className={`guest-step is-whatsapp ${told ? "is-told" : ""}`}
              data-tour={tour("whatsapp")}
              aria-label={`שליחת אישור בוואטסאפ ל${row.name}${told ? ", כבר נשלח מהמכשיר הזה" : ""}`}
              href={approvalHref}
              target="_blank"
              rel="noreferrer"
              onClick={onTold}
            >
              {told ? (
                <>
                  <Check size={15} strokeWidth={2.6} />
                  נשלח · שוב
                </>
              ) : (
                <>
                  <WhatsAppIcon size={16} />
                  שליחת אישור
                </>
              )}
            </a>
          )}
        </div>
      )}
      <div className="guest-icons">
        <a
          className="guest-icon"
          aria-label={`התקשרות ל${row.name}`}
          title="התקשרות"
          href={`tel:${row.phone}`}
        >
          <Phone size={18} />
        </a>
        <button
          type="button"
          className="guest-icon"
          data-tour={tour("more")}
          aria-label={`עריכת ${row.name}`}
          title="עוד: הודעה, עריכה וביטול"
          disabled={busy}
          onClick={onMore}
        >
          <MoreHorizontal size={20} />
        </button>
      </div>
    </article>
  );
}

"use client";
import { useState } from "react";
import { DoorOpen, ExternalLink, Link2, Undo2 } from "lucide-react";
import { checkinPath, ticketCode, ticketPath } from "@/lib/tickets";
import {
  type KoralEvent,
  type Registration,
  dateLabel,
  timeLabel,
} from "@/lib/types";
import { Modal } from "../Modal";
import { QrCode } from "../QrCode";
import { ticketMessage, ticketUrl, whatsappTo } from "./messages";
import { WhatsAppIcon } from "./WhatsAppIcon";

/* Her entrance ticket: send it, open it, or mark her in by hand. */
export function TicketSheet({
  event,
  row,
  origin,
  busy,
  error,
  onCheckIn,
  onClose,
}: {
  event: KoralEvent;
  row: Registration;
  origin: string;
  busy: boolean;
  error: string;
  onCheckIn: (inside: boolean) => void;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState("");
  const inside = row.checked_in_at;
  return (
    <Modal
      title={`הכרטיס של ${row.name}`}
      onClose={onClose}
      locked={busy}
      className="ticket-modal"
      footer={
        <>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <a
            className="button whatsapp-button full-width"
            href={whatsappTo(row.phone, ticketMessage(event, row, origin))}
            target="_blank"
            rel="noreferrer"
          >
            <WhatsAppIcon size={20} />
            שליחת הכרטיס בוואטסאפ
          </a>
        </>
      }
    >
      <div className={`ticket-sheet-qr ${inside ? "is-inside" : ""}`}>
        <QrCode
          value={`${origin}${checkinPath(row.ticket_token)}`}
          className="ticket-sheet-code"
          label={`קוד QR לכניסה של ${row.name}`}
        />
        <span className="ticket-code" dir="ltr">
          {ticketCode(row.ticket_token)}
        </span>
      </div>
      <p className="ticket-sheet-note">
        {inside
          ? `נכנסה ב-${timeLabel(inside)}, ${dateLabel(inside)}.`
          : "בכניסה סורקים את הקוד מהמסך שלה, או מסמנים כאן."}
      </p>
      <div className="sheet-rows">
        <button
          type="button"
          disabled={busy}
          onClick={() => onCheckIn(!inside)}
        >
          {inside ? <Undo2 size={19} /> : <DoorOpen size={19} />}
          {inside ? "ביטול סימון הכניסה" : "סימון כניסה ידני"}
        </button>
        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(ticketUrl(origin, row));
              setCopied("קישור הכרטיס הועתק");
            } catch {
              setCopied("לא הצלחנו להעתיק. נסי שוב.");
            }
          }}
        >
          <Link2 size={19} />
          <span aria-live="polite">{copied || "העתקת הקישור לכרטיס"}</span>
        </button>
        <a href={ticketPath(row.ticket_token)} target="_blank" rel="noreferrer">
          <ExternalLink size={19} />
          פתיחת הכרטיס כמו שהיא רואה אותו
        </a>
      </div>
    </Modal>
  );
}

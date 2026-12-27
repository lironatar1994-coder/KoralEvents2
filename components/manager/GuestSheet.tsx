"use client";
import { useId, useState } from "react";
import { Check, Loader2, Phone, Trash2, UserMinus } from "lucide-react";
import {
  type KoralEvent,
  type Registration,
  dateLabel,
  statusLabels,
  timeLabel,
} from "@/lib/types";
import { GuestStepper } from "../GuestStepper";
import { Modal } from "../Modal";
import { helloMessage, phoneLabel, whatsappTo } from "./messages";
import { WhatsAppIcon } from "./WhatsAppIcon";

export interface GuestForm {
  name: string;
  phone: string;
  guests: number;
  status?: string;
}

/* Add a guest by hand, or everything about one who is already on the list. */
export function GuestSheet({
  event,
  row,
  busy,
  error,
  onSave,
  onCancelGuest,
  onRemove,
  onClose,
}: {
  event: KoralEvent;
  row: Registration | null;
  busy: boolean;
  error: string;
  onSave: (form: GuestForm) => void;
  onCancelGuest: (row: Registration) => void;
  onRemove: (row: Registration) => void;
  onClose: () => void;
}) {
  const id = useId();
  const [guests, setGuests] = useState(row?.guests ?? 1);
  return (
    <Modal
      title={row ? row.name : "הוספת משתתפת"}
      onClose={onClose}
      locked={busy}
      footer={
        <>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <button
            form={id}
            className="button gold-button full-width"
            disabled={busy}
          >
            {busy ? (
              <Loader2 className="spin" size={18} />
            ) : (
              <Check size={18} />
            )}
            {busy ? "שומרת…" : "שמירת פרטים"}
          </button>
        </>
      }
    >
      {row && (
        <>
          <p className="guest-sheet-when">
            נרשמה ב-{dateLabel(row.created_at)} בשעה {timeLabel(row.created_at)}
          </p>
          <div className="guest-sheet-contact">
            <a className="button outline-button" href={`tel:${row.phone}`}>
              <Phone size={17} />
              התקשרות
            </a>
            <a
              className="button outline-button is-whatsapp"
              aria-label={`וואטסאפ ל${row.name}`}
              href={whatsappTo(row.phone, helloMessage(event, row))}
              target="_blank"
              rel="noreferrer"
            >
              <WhatsAppIcon size={17} />
              הודעה
            </a>
          </div>
        </>
      )}
      <form
        id={id}
        className="sheet-form"
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          onSave({
            name: String(data.get("name")),
            phone: String(data.get("phone")),
            guests,
            ...(row ? { status: String(data.get("status")) } : {}),
          });
        }}
      >
        <label>
          שם מלא
          <input
            name="name"
            required
            minLength={2}
            maxLength={100}
            autoComplete="off"
            data-autofocus={row ? undefined : true}
            defaultValue={row?.name}
          />
        </label>
        <label>
          מספר טלפון
          <input
            type="tel"
            name="phone"
            dir="ltr"
            required
            maxLength={20}
            autoComplete="off"
            placeholder="050-0000000"
            defaultValue={row ? phoneLabel(row.phone) : undefined}
          />
        </label>
        <GuestStepper
          value={guests}
          onChange={setGuests}
          max={10}
          label="כמה מקומות לשמור?"
          hint={guests === 1 ? "היא לבד" : `היא ועוד ${guests - 1}`}
        />
        {row ? (
          <label>
            מצב ההרשמה
            <select name="status" defaultValue={row.status}>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option value={value} key={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <p className="field-hint">
            היא תיכנס כממתינה לאישור, או לרשימת המתנה אם האירוע מלא.
          </p>
        )}
      </form>
      {row && (
        <div className="sheet-rows is-quiet">
          {row.status !== "cancelled" && (
            <button
              type="button"
              disabled={busy}
              onClick={() => onCancelGuest(row)}
            >
              <UserMinus size={19} />
              ביטול ההרשמה
            </button>
          )}
          <button
            type="button"
            className="is-danger"
            disabled={busy}
            onClick={() => onRemove(row)}
          >
            <Trash2 size={19} />
            הסרה לצמיתות
          </button>
        </div>
      )}
    </Modal>
  );
}

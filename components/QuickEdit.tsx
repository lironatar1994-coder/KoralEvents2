"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown, Loader2 } from "lucide-react";
import { Modal } from "./Modal";
import { Switch } from "./Switch";
import { api, fromLocalInput, toLocalInput } from "@/lib/client";
import {
  type EventState,
  type KoralEvent,
  dateLabel,
  timeLabel,
} from "@/lib/types";

export type QuickField = "starts_at" | "capacity";

const states: { value: EventState; label: string; note: string }[] = [
  {
    value: "published",
    label: "פתוחה",
    note: "האירוע באתר, ואפשר להירשם.",
  },
  {
    value: "closed",
    label: "סגורה",
    note: "האירוע באתר, בלי הרשמות חדשות.",
  },
  { value: "draft", label: "טיוטה", note: "האירוע לא מוצג באתר." },
];

/*
 * The facts that change after publishing: when, where, how many, how much,
 * open or closed. One sheet, one save. The name hides in a drawer, and the
 * picture and the long description stay in the full editor.
 */
export function QuickEdit({
  event,
  focus,
  onSaved,
  onClose,
}: {
  event: KoralEvent;
  /** The field she came for, when a button elsewhere sent her to it. */
  focus?: QuickField;
  onSaved: (event: KoralEvent) => void;
  onClose: () => void;
}) {
  const id = useId();
  const [form, setForm] = useState({
    title: event.title,
    subtitle: event.subtitle,
    category: event.category,
    starts_at: toLocalInput(event.starts_at),
    location: event.location,
    address: event.address,
    price: String(event.price),
    capacity: event.capacity === null ? "" : String(event.capacity),
    state: event.state,
    qr_enabled: event.qr_enabled,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const wanted = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!focus) return;
    wanted.current?.focus({ preventScroll: true });
    wanted.current?.select();
    wanted.current?.scrollIntoView({ block: "center" });
  }, [focus]);
  const set = (key: keyof typeof form, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));
  let dateHint = "";
  try {
    const iso = fromLocalInput(form.starts_at);
    dateHint = `${dateLabel(iso, { weekday: "long" })} · ${timeLabel(iso)}`;
  } catch {
    dateHint = "";
  }
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const starts_at = fromLocalInput(form.starts_at);
      const capacity =
        form.capacity.trim() === "" ? null : Number(form.capacity);
      const saved = await api<KoralEvent>(
        `/api/admin/events/${event.id}`,
        "PATCH",
        {
          ...event,
          title: form.title.trim(),
          subtitle: form.subtitle.trim(),
          category: form.category.trim(),
          starts_at,
          location: form.location.trim(),
          address: form.address.trim(),
          price: Number(form.price) || 0,
          capacity,
          state: form.state,
          qr_enabled: form.qr_enabled,
        },
      );
      onSaved(saved);
    } catch (e) {
      setError((e as Error).message || "לא הצלחנו לשמור. נסי שוב.");
    } finally {
      setBusy(false);
    }
  }
  const choices =
    event.state === "archived"
      ? [
          ...states,
          {
            value: "archived" as const,
            label: "בארכיון",
            note: "האירוע שמור, ולא מוצג באתר.",
          },
        ]
      : states;
  return (
    <Modal
      title="עריכה מהירה"
      onClose={onClose}
      locked={busy}
      className="quick-sheet"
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
            {busy ? "שומרת…" : "שמירת השינויים"}
          </button>
        </>
      }
    >
      <form id={id} className="sheet-form" onSubmit={submit}>
        <fieldset>
          <legend>מתי ואיפה</legend>
          <label>
            תאריך ושעה
            <input
              ref={focus === "starts_at" ? wanted : undefined}
              type="datetime-local"
              dir="ltr"
              value={form.starts_at}
              onChange={(e) => set("starts_at", e.target.value)}
              required
            />
          </label>
          <p className="sheet-hint is-date" aria-live="polite">
            {dateHint || "אחרי הבחירה התאריך יופיע כאן בעברית."}
          </p>
          <label>
            שם המקום
            <input
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
              minLength={2}
              maxLength={160}
              required
            />
          </label>
          <label>
            <span>
              כתובת לניווט <small>לא חובה</small>
            </span>
            <input
              value={form.address}
              onChange={(e) => set("address", e.target.value)}
              maxLength={250}
              placeholder="רחוב, מספר ועיר"
            />
          </label>
        </fieldset>
        <fieldset>
          <legend>מקומות ועלות</legend>
          <div className="sheet-pair">
            <label>
              כמה מקומות
              <input
                ref={focus === "capacity" ? wanted : undefined}
                type="number"
                inputMode="numeric"
                min={1}
                max={100000}
                value={form.capacity}
                onChange={(e) => set("capacity", e.target.value)}
                placeholder="ללא הגבלה"
              />
            </label>
            <label>
              עלות בש״ח
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={100000}
                value={form.price}
                onChange={(e) => set("price", e.target.value)}
                required
              />
            </label>
          </div>
          <p className="sheet-hint">
            {form.capacity.trim() ? "" : "בלי הגבלת מקומות. "}
            {Number(form.price) > 0 ? "" : "ההשתתפות ללא עלות. "}
            {event.approved > 0 &&
              form.capacity.trim() &&
              `כבר אושרו ${event.approved} מקומות.`}
          </p>
        </fieldset>
        <fieldset>
          <legend>מצב ההרשמה</legend>
          <div className="segments">
            {choices.map((choice) => (
              <label key={choice.value}>
                <input
                  type="radio"
                  name="state"
                  value={choice.value}
                  checked={form.state === choice.value}
                  onChange={() => set("state", choice.value)}
                />
                <span>{choice.label}</span>
              </label>
            ))}
          </div>
          <p className="sheet-hint" aria-live="polite">
            {choices.find((choice) => choice.value === form.state)?.note}
          </p>
          <Switch
            checked={form.qr_enabled}
            onChange={(v) => set("qr_enabled", v)}
            label="כניסה עם QR"
            hint="כרטיס אישי לכל מאושרת, לסריקה בכניסה."
          />
        </fieldset>
        <details
          onInvalidCapture={(e) => {
            // A closed drawer cannot show the browser's hint: open it first.
            e.currentTarget.open = true;
          }}
        >
          <summary>
            שם, משפט קצר וקטגוריה
            <ChevronDown size={18} aria-hidden="true" />
          </summary>
          <label>
            שם האירוע
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              minLength={2}
              maxLength={120}
              required
            />
          </label>
          <label>
            משפט קצר
            <input
              value={form.subtitle}
              onChange={(e) => set("subtitle", e.target.value)}
              maxLength={160}
            />
          </label>
          <label>
            קטגוריה
            <input
              value={form.category}
              onChange={(e) => set("category", e.target.value)}
              maxLength={60}
              required
            />
          </label>
          <p className="sheet-hint">תמונה ותיאור מלא משנים ב״עריכה מלאה״.</p>
        </details>
      </form>
    </Modal>
  );
}

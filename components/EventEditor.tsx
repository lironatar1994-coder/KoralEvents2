"use client";
import { appPath } from "@/lib/paths";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowLeft,
  CalendarDays,
  Check,
  ChevronDown,
  Eye,
  ImagePlus,
} from "lucide-react";
import { KoralEvent, dateLabel, timeLabel } from "@/lib/types";
import { api, toLocalInput, fromLocalInput } from "@/lib/client";
import { daysUntil } from "./Public";
import { EventPreview, PreviewData } from "./EventPreview";
import { ImageUpload } from "./ImageUpload";
import { ConfirmDialog } from "./ConfirmDialog";
import { Modal } from "./Modal";
import { Switch } from "./Switch";
const steps = ["תמונה ושם", "מתי ואיפה", "מקומות ועלות"];
const kinds = ["שיעור תורה", "הפרשת חלה", "לילה בכותל", "ערב העצמה", "מסיבה"];
/* What to say, in place, when a field stops her from going on. */
const missing: Record<string, string> = {
  title: "איך קוראים לערב? צריך לפחות שתי אותיות.",
  category: "כתבי מה סוג האירוע, או בחרי אחת מההצעות.",
  starts_at: "בחרי תאריך ושעה.",
  location: "איפה נפגשות? אפשר גם לכתוב ״המיקום יעודכן בהמשך״.",
  price: "כתבי כמה זה עולה, או בחרי ״ללא עלות״.",
  capacity: "כתבי מספר שלם, 1 ומעלה. בלי הגבלה? השאירי ריק.",
};
type Control = HTMLInputElement | HTMLTextAreaElement;
function firstInvalid(scope: HTMLElement): Control | null {
  return (
    Array.from(scope.querySelectorAll<Control>("input, textarea")).find(
      (c) => !c.checkValidity(),
    ) || null
  );
}
function isoOrEmpty(local: string) {
  try {
    return local ? fromLocalInput(local) : "";
  } catch {
    return "";
  }
}

/* Ready-made answers under a field. Tapping one fills it. */
function QuickChips<T extends string | number>({
  label,
  items,
  value,
  onPick,
}: {
  label: string;
  items: { text: string; value: T }[];
  value: T;
  onPick: (value: T) => void;
}) {
  return (
    <div className="quick-chips" role="group" aria-label={label}>
      {items.map((item) => (
        <button
          key={item.text}
          type="button"
          aria-pressed={value === item.value}
          onClick={() => onPick(item.value)}
        >
          {item.text}
        </button>
      ))}
    </div>
  );
}

export function EventEditor({ event }: { event?: KoralEvent }) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const stepsRef = useRef<HTMLOListElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [form, setForm] = useState({
    title: event?.title || "",
    subtitle: event?.subtitle || "",
    description: event?.description || "",
    starts_at: event ? toLocalInput(event.starts_at) : "",
    location: event?.location || "",
    address: event?.address || "",
    price: (event?.price || 0).toString(),
    capacity: event?.capacity?.toString() || "",
    image: event?.image || "",
    image_wide: event?.image_wide || "",
    image_mode: event?.image_mode || ("cover" as "cover" | "contain"),
    category: event?.category || "מפגש לנשים",
    qr_enabled: event?.qr_enabled ?? false,
  });
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [imageError, setImageError] = useState("");
  const [wideError, setWideError] = useState("");
  const [invalid, setInvalid] = useState("");
  const [dirty, setDirty] = useState(false);
  const [preview, setPreview] = useState(false);
  /* The link she tapped with unsaved changes, held until she answers. */
  const [leaving, setLeaving] = useState<HTMLElement | null>(null);
  const letGo = useRef(false);
  /* Already on the site (open or closed): saving must not reopen it. */
  const online = event?.state === "published" || event?.state === "closed";
  useEffect(() => {
    function warn(e: BeforeUnloadEvent) {
      if (dirty && !letGo.current) {
        e.preventDefault();
        e.returnValue = "";
      }
    }
    function leave(e: MouseEvent) {
      const way = (e.target as Element).closest<HTMLElement>(
        "a, [data-leaves]",
      );
      if (
        dirty &&
        !letGo.current &&
        way &&
        way.getAttribute("target") !== "_blank" &&
        !way.getAttribute("href")?.startsWith("#")
      ) {
        e.preventDefault();
        e.stopPropagation();
        setLeaving(way);
      }
    }
    // A picture dropped beside the frame must not replace the whole page.
    const stay = (e: DragEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    document.addEventListener("click", leave, true);
    window.addEventListener("dragover", stay);
    window.addEventListener("drop", stay);
    return () => {
      window.removeEventListener("beforeunload", warn);
      document.removeEventListener("click", leave, true);
      window.removeEventListener("dragover", stay);
      window.removeEventListener("drop", stay);
    };
  }, [dirty]);
  function set<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setDirty(true);
    if (invalid === key) setInvalid("");
    setForm((p) => ({ ...p, [key]: value }));
  }
  function goTo(next: number) {
    setStep(next);
    setError("");
    // Back up to the steps, only when they have scrolled out of sight.
    const steps = stepsRef.current;
    if (!steps) return;
    const header = parseFloat(getComputedStyle(steps).scrollMarginTop);
    if (steps.getBoundingClientRect().top < header)
      steps.scrollIntoView({ block: "start" });
  }
  function complain(bad: Control) {
    setInvalid(bad.name);
    bad.focus();
  }
  // Fields of the other steps are not on screen: open the step that holds
  // the first one that needs attention, then point at it.
  function validateAll() {
    const f = formRef.current;
    if (!f) return false;
    const bad = firstInvalid(f);
    if (!bad) return true;
    const owner = Number(
      bad.closest("fieldset.editor-step")?.getAttribute("data-step") ?? step,
    );
    if (owner !== step) {
      goTo(owner);
      setTimeout(() => complain(bad), 60);
    } else complain(bad);
    return false;
  }
  function openStep(next: number) {
    for (let i = step; i < next; i++) {
      const scope = formRef.current?.querySelector<HTMLElement>(
        `fieldset[data-step="${i}"]`,
      );
      const bad = scope && firstInvalid(scope);
      if (bad) {
        if (i !== step) goTo(i);
        setTimeout(() => complain(bad), i === step ? 0 : 60);
        return;
      }
    }
    setInvalid("");
    goTo(next);
  }
  /* The floating bar must never sit on the field she is typing in. */
  function keepClear(e: React.FocusEvent) {
    const field = e.target;
    if (!field.matches("input, textarea, summary, .quick-chips button")) return;
    requestAnimationFrame(() => {
      const bar = barRef.current?.getBoundingClientRect();
      const box = field.getBoundingClientRect();
      if (bar && box.bottom > bar.top - 16 && box.top < bar.bottom)
        window.scrollBy({
          top: Math.min(box.bottom - bar.top + 24, box.top - 104),
        });
    });
  }
  async function save(state: string) {
    if (state === "published" && !form.image) {
      setPreview(false);
      goTo(0);
      setImageError("עוד רגע מפרסמות. חסרה רק תמונה לערב.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...form,
        starts_at: fromLocalInput(form.starts_at),
        price: Number(form.price),
        capacity: form.capacity ? Number(form.capacity) : null,
        state,
      };
      const result = await api<{ id: string }>(
        event ? `/api/admin/events/${event.id}` : "/api/admin/events",
        event ? "PATCH" : "POST",
        payload,
      );
      setDirty(false);
      // The first time an evening goes on the site there is something to share.
      const isNews =
        state === "published" && (!event || event.state === "draft");
      router.push(`/admin/events/${result.id}${isNews ? "?published=1" : ""}`);
      router.refresh();
      // Stay busy until the next page is here: a second tap would save twice.
    } catch (e) {
      setError(
        e instanceof TypeError
          ? "אין חיבור לאינטרנט כרגע. מה שכתבת עדיין כאן, נסי שוב בעוד רגע."
          : (e as Error).message,
      );
      setBusy(false);
    }
  }
  const iso = isoOrEmpty(form.starts_at);
  const days = iso ? daysUntil(iso) : 0;
  const past = !!iso && new Date(iso).getTime() < Date.now();
  const data: PreviewData = {
    ...form,
    starts_at: iso,
    image: form.image && appPath(form.image),
    price: Number(form.price) || 0,
    capacity: Number(form.capacity) || null,
  };
  const problem = (name: string) =>
    invalid === name && (
      <p className="field-error" id={`error-${name}`} role="alert">
        {missing[name]}
      </p>
    );
  const field = (name: string) => ({
    name,
    "aria-invalid": invalid === name || undefined,
    "aria-describedby": invalid === name ? `error-${name}` : undefined,
  });
  /* A mouse wheel over a focused number would quietly change it. */
  const numberField = {
    onWheel: (e: React.WheelEvent<HTMLInputElement>) => e.currentTarget.blur(),
    onFocus: (e: React.FocusEvent<HTMLInputElement>) => e.target.select(),
  };
  const last = step === steps.length - 1;
  const blocked = busy || uploading;
  return (
    <main id="main" className="admin-main editor-main">
      <div className="editor-column">
        <div className="editor-head">
          <Link
            href={event ? `/admin/events/${event.id}` : "/admin"}
            className="back-link"
          >
            <ArrowRight size={18} />
            {event ? "חזרה לאירוע" : "חזרה לאירועים"}
          </Link>
          <h1>{event ? "עריכת האירוע." : "ערב חדש."}</h1>
          <p>
            {!event
              ? "שלושה מסכים קצרים, ואת מוכנה לפרסם."
              : online
                ? "אחרי השמירה השינויים מופיעים מיד בעמוד האירוע."
                : event.state === "draft"
                  ? "זאת טיוטה. רק את רואה אותה עד שתפרסמי."
                  : "האירוע בארכיון ולא מופיע באתר."}
          </p>
        </div>
        <form
          ref={formRef}
          className="editor-form"
          noValidate
          onFocus={keepClear}
          onSubmit={(e) => {
            e.preventDefault();
            // Enter inside a field moves on, like the button does.
            if (!last) return openStep(step + 1);
            if (!validateAll()) return;
            try {
              fromLocalInput(form.starts_at);
              setError("");
              setPreview(true);
            } catch (error) {
              setError((error as Error).message);
            }
          }}
        >
          <ol
            ref={stepsRef}
            className="wizard-steps"
            aria-label="שלבי יצירת האירוע"
            data-tour="wizard-steps"
          >
            {steps.map((title, i) => (
              <li
                key={title}
                className={i === step ? "is-active" : i < step ? "is-done" : ""}
                aria-current={i === step ? "step" : undefined}
              >
                <button type="button" onClick={() => openStep(i)}>
                  <span>
                    {i < step ? <Check size={14} strokeWidth={3} /> : i + 1}
                  </span>
                  {title}
                </button>
              </li>
            ))}
          </ol>
          <fieldset
            className="editor-step"
            data-step={0}
            hidden={step !== 0}
            aria-label={steps[0]}
          >
            <div className="field" data-tour="image">
              <ImageUpload
                value={form.image}
                fit={form.image_mode}
                alt="תצוגה מקדימה לתמונת האירוע"
                disabled={uploading}
                error={imageError}
                onError={setImageError}
                onBusy={setUploading}
                onChange={(url) => set("image", url)}
              >
                <span className="upload-icon">
                  <ImagePlus size={24} />
                </span>
                <strong>התמונה של הערב</strong>
                <span className="for-touch">לחצי לבחירת תמונה או פלייר</span>
                <span className="for-mouse">
                  גררי לכאן תמונה או פלייר, או לחצי לבחירה
                </span>
                <small>הכי מזמין: פנים, חיוך ואור חם</small>
              </ImageUpload>
              {form.image && (
                <>
                  <fieldset className="fit-choice">
                    <legend>איך להציג את התמונה?</legend>
                    {(
                      [
                        ["cover", "צילום", "ממלא את כל המסך"],
                        ["contain", "פלייר", "מוצג בשלמותו"],
                      ] as const
                    ).map(([mode, name, hint]) => (
                      <label key={mode}>
                        <input
                          type="radio"
                          name="image_mode"
                          value={mode}
                          checked={form.image_mode === mode}
                          onChange={() => set("image_mode", mode)}
                        />
                        <i className={`fit-art is-${mode}`} aria-hidden="true">
                          <img src={appPath(form.image)} alt="" />
                        </i>
                        <span>
                          <strong>{name}</strong>
                          <small>{hint}</small>
                        </span>
                      </label>
                    ))}
                    <p className="field-hint">
                      יש טקסט על התמונה? בחרי פלייר, כדי שלא ייחתך.
                    </p>
                  </fieldset>
                  <details className="more-options">
                    <summary>
                      תמונה רחבה למחשב · לא חובה
                      {form.image_wide && (
                        <span className="more-done">
                          <Check size={14} strokeWidth={3} /> נוספה
                        </span>
                      )}
                      <ChevronDown size={18} />
                    </summary>
                    <p className="field-hint">
                      גרסה לרוחב של אותה תמונה, למי שפותחת את האתר במחשב. בלעדיה
                      מוצגת התמונה הרגילה.
                    </p>
                    <ImageUpload
                      wide
                      value={form.image_wide}
                      alt="תצוגה מקדימה לתמונה למחשב"
                      disabled={uploading}
                      error={wideError}
                      onError={setWideError}
                      onBusy={setUploading}
                      onChange={(url) => set("image_wide", url)}
                    >
                      <ImagePlus size={22} />
                      <strong>בחירת תמונה רחבה</strong>
                    </ImageUpload>
                    {form.image_wide && (
                      <button
                        type="button"
                        className="link-button"
                        onClick={() => set("image_wide", "")}
                      >
                        הסרת התמונה הרחבה
                      </button>
                    )}
                  </details>
                </>
              )}
            </div>
            <div className="field" data-tour="title">
              <label>
                שם האירוע
                <input
                  {...field("title")}
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="למשל: לילה בכותל, יחד"
                  minLength={2}
                  maxLength={120}
                  autoComplete="off"
                  required
                />
              </label>
              {problem("title")}
            </div>
            <div className="field">
              <label>
                משפט קצר שעושה חשק <small>· לא חובה</small>
                <input
                  value={form.subtitle}
                  onChange={(e) => set("subtitle", e.target.value)}
                  placeholder="משפט אחד שמסביר למה לבוא"
                  maxLength={160}
                  autoComplete="off"
                />
              </label>
            </div>
            <div className="field" data-tour="kind">
              <label>
                סוג האירוע
                <input
                  {...field("category")}
                  value={form.category}
                  onChange={(e) => set("category", e.target.value)}
                  placeholder="למשל: שיעור תורה · לנשים בלבד"
                  maxLength={60}
                  autoComplete="off"
                  required
                />
              </label>
              {problem("category")}
              <QuickChips
                label="הצעות מוכנות"
                items={kinds.map((text) => ({
                  text,
                  value: `${text} · לנשים בלבד`,
                }))}
                value={form.category}
                onPick={(v) => set("category", v)}
              />
            </div>
          </fieldset>
          <fieldset
            className="editor-step"
            data-step={1}
            hidden={step !== 1}
            aria-label={steps[1]}
          >
            <div className="field" data-tour="date">
              <label>
                תאריך ושעה <small>· שעון ישראל</small>
                <span className="date-input">
                  <input
                    {...field("starts_at")}
                    type="datetime-local"
                    dir="ltr"
                    value={form.starts_at}
                    onChange={(e) => set("starts_at", e.target.value)}
                    required
                  />
                  <CalendarDays size={20} />
                </span>
              </label>
              {problem("starts_at")}
              {invalid !== "starts_at" && (
                <p
                  className={`field-hint date-hint ${iso ? "is-set" : ""} ${past ? "is-late" : ""}`}
                  aria-live="polite"
                >
                  {!iso
                    ? "אחרי הבחירה התאריך יופיע כאן בעברית."
                    : `${dateLabel(iso, { weekday: "long" })} · ${timeLabel(iso)}`}
                  {iso &&
                    (past
                      ? ". שימי לב, המועד הזה כבר עבר."
                      : days === 0
                        ? " · היום"
                        : days === 1
                          ? " · מחר"
                          : ` · בעוד ${days} ימים`)}
                </p>
              )}
            </div>
            <div className="field" data-tour="place">
              <label>
                שם המקום
                <input
                  {...field("location")}
                  value={form.location}
                  onChange={(e) => set("location", e.target.value)}
                  placeholder="למשל: הכותל המערבי"
                  minLength={2}
                  maxLength={160}
                  autoComplete="off"
                  required
                />
              </label>
              {problem("location")}
              <label>
                כתובת לניווט <small>· לא חובה</small>
                <input
                  value={form.address}
                  onChange={(e) => set("address", e.target.value)}
                  placeholder="רחוב, מספר ועיר"
                  maxLength={250}
                  autoComplete="off"
                />
              </label>
              <p className="field-hint">
                לחיצה על הכתובת בעמוד האירוע פותחת ניווט.
              </p>
            </div>
            <div className="field" data-tour="description">
              <label>
                קצת על מה שמחכה לנו <small>· לא חובה</small>
                <textarea
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="מה קורה בערב, מה כלול, ומה כדאי להביא."
                  rows={5}
                  maxLength={5000}
                />
              </label>
            </div>
          </fieldset>
          <fieldset
            className="editor-step"
            data-step={2}
            hidden={!last}
            aria-label={steps[2]}
          >
            <div className="field" data-tour="price">
              <div className="number-row">
                <label>
                  עלות השתתפות בש״ח
                  <input
                    {...field("price")}
                    {...numberField}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100000}
                    step="0.01"
                    value={form.price}
                    onChange={(e) => set("price", e.target.value)}
                    required
                  />
                </label>
                <QuickChips
                  label="קיצור לעלות"
                  items={[{ text: "ללא עלות", value: "0" }]}
                  value={form.price}
                  onPick={(v) => set("price", v)}
                />
              </div>
              {problem("price")}
              <p className="field-hint">
                התשלום לא עובר דרך האתר. מסדרות אותו מולך, ואת מסמנת מי שילמה.
              </p>
            </div>
            <div className="field" data-tour="capacity">
              <div className="number-row">
                <label>
                  כמה מקומות יש?
                  <input
                    {...field("capacity")}
                    {...numberField}
                    type="number"
                    inputMode="numeric"
                    min={1}
                    max={100000}
                    step={1}
                    value={form.capacity}
                    onChange={(e) => set("capacity", e.target.value)}
                    placeholder="בלי הגבלה"
                  />
                </label>
                <QuickChips
                  label="קיצורים למקומות"
                  items={[
                    { text: "ללא הגבלה", value: "" },
                    { text: "30", value: "30" },
                    { text: "50", value: "50" },
                    { text: "100", value: "100" },
                  ]}
                  value={form.capacity}
                  onPick={(v) => set("capacity", v)}
                />
              </div>
              {problem("capacity")}
              <p className="field-hint">
                כשהמקומות נגמרים, בקשות חדשות נכנסות לרשימת המתנה. את מאשרת כל
                אחת בעצמך.
              </p>
            </div>
            <div className="field" data-tour="qr">
              <Switch
                checked={form.qr_enabled}
                onChange={(v) => set("qr_enabled", v)}
                label="כניסה עם QR"
                hint="כל מאושרת מקבלת כרטיס עם קוד QR לשליחה בוואטסאפ. בכניסה סורקים אותו עם מצלמת הטלפון."
              />
              {form.qr_enabled && (
                <p className="field-hint">
                  הטלפון שסורק צריך להיות מחובר לניהול. הסריקה פותחת עמוד בדיקה,
                  ובלחיצה אחת מאשרים את הכניסה.
                </p>
              )}
            </div>
          </fieldset>
          {error && !preview && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          {last && !online && (
            <p className="editor-next-hint">
              <Eye size={18} />
              בתצוגה המקדימה תראי את העמוד כמו שהמשתתפות יראו אותו, ומשם
              מפרסמים.
            </p>
          )}
          <div className="editor-actions" ref={barRef}>
            {step > 0 ? (
              <button
                type="button"
                className="button outline-button back-step"
                aria-label="לשלב הקודם"
                onClick={() => goTo(step - 1)}
              >
                <ArrowRight size={18} />
              </button>
            ) : (
              <span className="editor-count" aria-hidden="true">
                שלב 1 מתוך 3
              </span>
            )}
            {(event || last) && (
              <button
                key="save"
                className={`button ${online ? "gold-button" : "outline-button"}`}
                type="button"
                data-tour="save-draft"
                disabled={blocked}
                onClick={() => {
                  if (validateAll()) save(event?.state || "draft");
                }}
              >
                {busy ? "שומרת…" : event ? "שמירת שינויים" : "שמירה כטיוטה"}
              </button>
            )}
            {last ? (
              <button
                key="preview"
                type="submit"
                className={`button ${online ? "outline-button" : "gold-button"}`}
                data-tour="publish"
                disabled={blocked}
              >
                <Eye size={18} /> תצוגה מקדימה
              </button>
            ) : (
              <button
                key="next"
                type="submit"
                className={`button ${online ? "outline-button" : "gold-button"}`}
                data-tour="next"
                disabled={blocked}
              >
                {uploading ? "מעלה תמונה…" : "הבא"} <ArrowLeft size={18} />
              </button>
            )}
          </div>
        </form>
      </div>
      <aside
        className="live-preview"
        data-tour="live-preview"
        aria-label="תצוגה חיה"
      >
        <p>
          <i aria-hidden="true" /> כך זה ייראה בטלפון של המשתתפות
        </p>
        <div className="phone">
          <EventPreview data={data} live />
        </div>
      </aside>
      {preview && (
        <Modal
          title="ככה זה ייראה למשתתפות"
          className="publish-sheet"
          locked={busy}
          onClose={() => setPreview(false)}
          footer={
            <>
              {error && (
                <p className="error-message" role="alert">
                  {error}
                </p>
              )}
              <button
                className="button gold-button full-width"
                disabled={blocked}
                onClick={() => save(online ? event!.state : "published")}
              >
                <Check size={20} />
                {busy
                  ? online
                    ? "שומרת…"
                    : "מפרסמת…"
                  : online
                    ? "נראה מעולה, שמירת השינויים"
                    : "נראה מעולה, פרסום האירוע"}
              </button>
            </>
          }
        >
          <EventPreview data={data} />
        </Modal>
      )}
      {leaving && (
        <ConfirmDialog
          question={{
            title: "לצאת בלי לשמור?",
            body: "מה שכתבת כאן עוד לא נשמר, ואחרי היציאה הוא יימחק.",
            confirm: "לצאת בלי לשמור",
            keep: "להמשיך לערוך",
            danger: true,
          }}
          onConfirm={() => {
            letGo.current = true;
            setLeaving(null);
            leaving.click();
          }}
          onClose={() => setLeaving(null)}
        />
      )}
    </main>
  );
}

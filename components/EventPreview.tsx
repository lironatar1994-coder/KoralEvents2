/* The event page as a guest sees it on her phone, drawn from what is in the
   editor right now. `live` is the small phone beside the form: it keeps a
   place for whatever is still missing. Without it only real content shows,
   which is what the last look before publishing needs. */
import {
  ArrowRight,
  ArrowUpLeft,
  CalendarDays,
  ImagePlus,
  MapPin,
  Ticket,
  Users,
} from "lucide-react";
import { dateLabel, priceLabel, timeLabel } from "@/lib/types";
import { countdownLabel } from "./Public";

export interface PreviewData {
  title: string;
  subtitle: string;
  description: string;
  category: string;
  /** ISO time, or empty while no valid date is chosen. */
  starts_at: string;
  location: string;
  address: string;
  price: number;
  capacity: number | null;
  image: string;
  image_mode: "cover" | "contain";
}

export function EventPreview({
  data: e,
  live = false,
}: {
  data: PreviewData;
  live?: boolean;
}) {
  const flyer = e.image_mode === "contain" && !!e.image;
  const text = (value: string, placeholder: string) =>
    value.trim() ? (
      value
    ) : live ? (
      <span className="ep-missing">{placeholder}</span>
    ) : null;
  const subtitle = text(e.subtitle, "משפט קצר שעושה חשק");
  const description = text(e.description, "קצת על מה שמחכה לנו");
  const Title = live ? "p" : "h3";
  return (
    <div
      className={`ep ${live ? "is-live" : ""} ${flyer ? "is-flyer" : ""}`}
      {...(live
        ? { "aria-hidden": true }
        : // Focusable, so the arrow keys scroll the sheet it sits in.
          { tabIndex: 0, role: "group", "aria-label": "עמוד האירוע" })}
    >
      <div className="ep-poster">
        <div className="ep-visual">
          {e.image ? (
            <img src={e.image} alt={live ? "" : e.title} />
          ) : (
            <span className="ep-noimage">
              <ImagePlus size={28} />
              כאן תופיע התמונה
            </span>
          )}
        </div>
        <span className="ep-back" aria-hidden="true">
          <ArrowRight size={16} />
        </span>
        <div className="ep-head">
          <p className="ep-tags">
            <span>{text(e.category, "סוג האירוע")}</span>
            {e.starts_at && (
              <span className="is-gold">{countdownLabel(e.starts_at)}</span>
            )}
          </p>
          <Title className="ep-title">{text(e.title, "שם האירוע")}</Title>
          {subtitle && <p className="ep-sub">{subtitle}</p>}
        </div>
      </div>
      <div className="ep-body">
        <ul className="ep-list">
          <li>
            <CalendarDays size={18} />
            <small>מתי</small>
            <strong>
              {e.starts_at
                ? dateLabel(e.starts_at, { weekday: "long" })
                : text("", "התאריך והשעה")}
            </strong>
            {e.starts_at && <span>בשעה {timeLabel(e.starts_at)}</span>}
          </li>
          <li>
            <MapPin size={18} />
            <small>איפה</small>
            <strong>{text(e.location, "שם המקום")}</strong>
            {e.address && <span className="ep-map">{e.address}</span>}
          </li>
          <li className="is-half">
            <Ticket size={18} />
            <small>עלות</small>
            <strong>{priceLabel(e.price)}</strong>
          </li>
          <li className="is-half">
            <Users size={18} />
            <small>מקומות</small>
            <strong>
              {e.capacity === null ? "ללא הגבלה" : `${e.capacity} מקומות`}
            </strong>
          </li>
        </ul>
        {description && <p className="ep-desc">{description}</p>}
      </div>
      {live && (
        <div className="ep-bar">
          <span>
            אנחנו באות <ArrowUpLeft size={16} />
          </span>
        </div>
      )}
    </div>
  );
}

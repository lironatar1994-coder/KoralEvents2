import { appPath } from "@/lib/paths";
import { ticketPath } from "@/lib/tickets";
import {
  type KoralEvent,
  type Registration,
  dateLabel,
  priceLabel,
  timeLabel,
} from "@/lib/types";

/*
 * Everything the manager sends in WhatsApp. The links travel outside the
 * site, so they always start with the public address (`origin`) that the
 * server passes down, never with one guessed in the browser.
 */
export const eventUrl = (origin: string, event: Pick<KoralEvent, "id">) =>
  `${origin}${appPath(`/events/${event.id}`)}`;
export const ticketUrl = (
  origin: string,
  row: Pick<Registration, "ticket_token">,
) => `${origin}${ticketPath(row.ticket_token)}`;

export const whatsappTo = (phone: string, text: string) =>
  `https://wa.me/972${phone.slice(1)}?text=${encodeURIComponent(text)}`;
/** No phone: WhatsApp lets her pick the group or the friend. */
export const whatsappShare = (text: string) =>
  `https://wa.me/?text=${encodeURIComponent(text)}`;

/** 0521234567 → 052-1234567, easier to read aloud and safe in Excel. */
export const phoneLabel = (phone: string) => {
  const area = phone.length === 10 ? 3 : 2;
  return `${phone.slice(0, area)}-${phone.slice(area)}`;
};

/** "יום ראשון, 31 בינואר" */
export const longDate = (value: string) =>
  dateLabel(value, { weekday: "long" });

const place = (event: KoralEvent) =>
  event.address && event.address !== event.location
    ? `${event.location}, ${event.address}`
    : event.location;

export const inviteText = (event: KoralEvent) =>
  [
    `*${event.title}*`,
    event.subtitle,
    "",
    `${longDate(event.starts_at)} בשעה ${timeLabel(event.starts_at)}`,
    place(event),
    priceLabel(event.price),
  ]
    .filter((line, i) => line || i === 2)
    .join("\n");
export const inviteMessage = (event: KoralEvent, url: string) =>
  `${inviteText(event)}\n\nכל הפרטים וההרשמה:\n${url}`;

export function approvalMessage(
  event: KoralEvent,
  row: Registration,
  origin: string,
) {
  const lines = [
    `היי ${row.name}, ההשתתפות שלך ב״${event.title}״ אושרה!`,
    `נפגשות ב${longDate(event.starts_at)} בשעה ${timeLabel(event.starts_at)}, ${place(event)}.`,
  ];
  if (row.guests > 1) lines.push(`שמרנו לכן ${row.guests} מקומות.`);
  if (event.price > 0 && !row.paid)
    lines.push(
      `עלות ההשתתפות: ${priceLabel(event.price)}. התשלום בתיאום איתי.`,
    );
  lines.push(`כל הפרטים: ${eventUrl(origin, event)}`);
  if (event.qr_enabled)
    lines.push(
      `🎟️ כרטיס הכניסה שלך עם קוד QR, להצגה בכניסה: ${ticketUrl(origin, row)}`,
    );
  lines.push("מחכה לראותך, ״אישה לאישה מלכה״");
  return lines.join("\n");
}

export const ticketMessage = (
  event: KoralEvent,
  row: Registration,
  origin: string,
) =>
  `היי ${row.name}, הנה כרטיס הכניסה שלך ל״${event.title}״ 🎟️\n${ticketUrl(origin, row)}\nשמרי את הקישור. בכניסה מציגות את קוד ה-QR שבמסך, וזהו.\nנפגשות ב${longDate(event.starts_at)} בשעה ${timeLabel(event.starts_at)}, ${event.location}.\n״אישה לאישה מלכה״`;

export const helloMessage = (event: KoralEvent, row: Registration) =>
  `היי ${row.name}, כאן ״אישה לאישה מלכה״ לגבי ״${event.title}״. `;

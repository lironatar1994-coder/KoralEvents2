/*
 * The management app wears the hour of the day in Jerusalem: six skies, each
 * with its own colours (app/admin-day.css) and its own picture of the same
 * view (public/brand/day).
 */
export const dayTimes = [
  { id: "dawn", from: 5, name: "זריחה", hello: "בוקר אור" },
  { id: "morning", from: 8, name: "בוקר", hello: "בוקר טוב" },
  { id: "noon", from: 12, name: "צהריים", hello: "צהריים טובים" },
  { id: "golden", from: 16, name: "שעת זהב", hello: "אחר צהריים טובים" },
  { id: "evening", from: 18, name: "ערב", hello: "ערב טוב" },
  { id: "night", from: 21, name: "לילה", hello: "לילה טוב" },
] as const;
export type DayTime = (typeof dayTimes)[number]["id"];

const hourInJerusalem = (date: Date) =>
  Number(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jerusalem",
      hour: "2-digit",
      hourCycle: "h23",
    }).format(date),
  );
export function dayTimeAt(date: Date): DayTime {
  const hour = hourInJerusalem(date);
  // Before the first one starts it is still last night.
  return [...dayTimes].reverse().find((t) => hour >= t.from)?.id ?? "night";
}
export const dayTimeInfo = (id: DayTime) => dayTimes.find((t) => t.id === id)!;
export const dayTimeAfter = (id: DayTime): DayTime =>
  dayTimes[(dayTimes.findIndex((t) => t.id === id) + 1) % dayTimes.length].id;

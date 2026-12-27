import type { Registration, RegistrationState } from "@/lib/types";

export type GuestFilter = "all" | RegistrationState | "unpaid" | "inside";

export const guestStates: RegistrationState[] = [
  "pending",
  "approved",
  "waitlist",
  "cancelled",
];
export const filterLabels: Record<GuestFilter, string> = {
  all: "הכול",
  pending: "ממתינות",
  approved: "מאושרות",
  waitlist: "בהמתנה",
  unpaid: "לא שילמו",
  inside: "נכנסו",
  cancelled: "בוטלו",
};
export const groupTitles: Record<GuestFilter, string> = {
  all: "כולן",
  pending: "מחכות לאישור",
  approved: "מאושרות",
  waitlist: "רשימת המתנה",
  unpaid: "מאושרות שעוד לא שילמו",
  inside: "כבר נכנסו",
  cancelled: "בוטלו",
};
export function inFilter(row: Registration, filter: GuestFilter) {
  if (filter === "all") return true;
  if (filter === "unpaid") return row.status === "approved" && !row.paid;
  if (filter === "inside")
    return row.status === "approved" && Boolean(row.checked_in_at);
  return row.status === filter;
}
/** By name, or by any part of the phone number, dashes or not. */
export function matches(row: Registration, search: string) {
  const text = search.trim().toLowerCase();
  if (!text) return true;
  const digits = text.replace(/\D/g, "").replace(/^972/, "0");
  return (
    row.name.toLowerCase().includes(text) ||
    (digits.length > 1 && row.phone.includes(digits))
  );
}
export const isFull = (message: string) => message.startsWith("האירוע מלא");

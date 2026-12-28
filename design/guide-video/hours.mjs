// The film goes through one day. Every hour has its own copy of the site (same data), with its clock moved.
export const HOURS = { dawn: "06:40", morning: "09:15", noon: "13:10", golden: "16:40", evening: "19:30", night: "21:45" };
export const PORT = Object.fromEntries(Object.keys(HOURS).map((k, i) => [k, 3311 + i]));
export const shift = (k) => { const now = new Date(), [h, m] = HOURS[k].split(":").map(Number), p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jerusalem", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now).map((x) => [x.type, x.value])); return ((h - p.hour) * 60 + (m - p.minute)) * 60000; };

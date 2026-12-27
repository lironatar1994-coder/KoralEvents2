import test from "node:test";
import assert from "node:assert/strict";
import { dayTimeAfter, dayTimeAt, dayTimes } from "../lib/daytime";

test("the hour in Jerusalem picks the sky, in winter and in summer", () => {
  // Winter: UTC+2
  const winter = (h: number) =>
    dayTimeAt(new Date(Date.UTC(2026, 11, 27, h - 2)));
  assert.deepEqual([5, 7, 8, 11, 12, 15, 16, 17, 18, 20, 21, 23].map(winter), [
    "dawn",
    "dawn",
    "morning",
    "morning",
    "noon",
    "noon",
    "golden",
    "golden",
    "evening",
    "evening",
    "night",
    "night",
  ]);
  assert.equal(dayTimeAt(new Date("2026-12-27T00:30:00Z")), "night"); // 02:30
  assert.equal(dayTimeAt(new Date("2026-12-27T02:59:00Z")), "night"); // 04:59
  // Summer: UTC+3
  assert.equal(dayTimeAt(new Date("2027-07-01T02:00:00Z")), "dawn"); // 05:00
  assert.equal(dayTimeAt(new Date("2027-07-01T18:00:00Z")), "night"); // 21:00
});
test("walking through the skies visits all six and comes back", () => {
  let at = dayTimes[0].id as ReturnType<typeof dayTimeAt>;
  const seen = dayTimes.map(() => (at = dayTimeAfter(at)));
  assert.equal(new Set(seen).size, 6);
  assert.equal(at, dayTimes[0].id);
});

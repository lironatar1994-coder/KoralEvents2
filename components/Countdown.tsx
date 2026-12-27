"use client";
import { useEffect, useState } from "react";

const units = [
  ["ימים", 86400],
  ["שעות", 3600],
  ["דקות", 60],
  ["שניות", 1],
] as const;

/* Time left until the event, ticking. `now` is the server's clock, so the first
   paint in the browser matches what the server sent. */
export function Countdown({ to, now }: { to: string; now: string }) {
  const [left, setLeft] = useState(() => +new Date(to) - +new Date(now));
  useEffect(() => {
    const tick = () => setLeft(+new Date(to) - Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [to]);
  let rest = Math.max(0, Math.floor(left / 1000));
  return (
    <div className="k-count" aria-hidden="true">
      {units.map(([label, size]) => {
        const n = Math.floor(rest / size);
        rest -= n * size;
        return (
          <span key={label}>
            <b>
              <span key={n}>{String(n).padStart(2, "0")}</span>
            </b>
            <small>{label}</small>
          </span>
        );
      })}
    </div>
  );
}

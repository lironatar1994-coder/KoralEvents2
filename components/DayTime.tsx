"use client";
import { createContext, useContext, useEffect, useState } from "react";
import { type DayTime, dayTimeAt, dayTimeInfo } from "@/lib/daytime";
import { appPath } from "@/lib/paths";

export const DayTimeContext = createContext<DayTime>("morning");

/* Follows the clock by itself while the page stays open. */
export function useClockDayTime(initial: DayTime) {
  const [time, setTime] = useState(initial);
  useEffect(() => {
    const follow = () => setTime(dayTimeAt(new Date()));
    follow();
    const id = setInterval(follow, 60_000);
    document.addEventListener("visibilitychange", follow);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", follow);
    };
  }, []);
  return time;
}

export function Greeting() {
  const time = useContext(DayTimeContext);
  return (
    <>
      {dayTimeInfo(time).hello}, קורל<span className="gold">.</span>
    </>
  );
}

/* The view from the terrace at this hour, behind the greeting. */
export function Sky({ children }: { children: React.ReactNode }) {
  const time = useContext(DayTimeContext);
  return (
    <div className="sky">
      <div className="sky-view" aria-hidden="true">
        <img
          key={time}
          src={appPath(`/brand/day/${time}.webp`)}
          alt=""
          fetchPriority="high"
        />
      </div>
      <div className="sky-in">{children}</div>
    </div>
  );
}

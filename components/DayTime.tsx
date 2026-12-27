"use client";
import { createContext, useContext, useEffect, useState } from "react";
import {
  Moon,
  MoonStar,
  Sun,
  SunMedium,
  Sunrise,
  Sunset,
  type LucideIcon,
} from "lucide-react";
import {
  type DayTime,
  dayTimeAfter,
  dayTimeAt,
  dayTimeInfo,
} from "@/lib/daytime";
import { appPath } from "@/lib/paths";

const icons: Record<DayTime, LucideIcon> = {
  dawn: Sunrise,
  morning: SunMedium,
  noon: Sun,
  golden: Sunset,
  evening: Moon,
  night: MoonStar,
};

export const DayTimeContext = createContext<{
  time: DayTime;
  peek: () => void;
}>({ time: "morning", peek: () => undefined });

/*
 * Follows the clock while the page stays open. A tap on the hour looks at the
 * next design instead, until the page is loaded again.
 */
export function useClockDayTime(initial: DayTime) {
  const [time, setTime] = useState(initial);
  const [peeking, setPeeking] = useState(false);
  useEffect(() => {
    if (peeking) return;
    const follow = () => setTime(dayTimeAt(new Date()));
    follow();
    const id = setInterval(follow, 60_000);
    document.addEventListener("visibilitychange", follow);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", follow);
    };
  }, [peeking]);
  return {
    time,
    peek: () => {
      setPeeking(true);
      setTime(dayTimeAfter);
    },
  };
}

export function Greeting() {
  const { time } = useContext(DayTimeContext);
  return (
    <>
      {dayTimeInfo(time).hello}, קורל<span className="gold">.</span>
    </>
  );
}

/* The view from the terrace at this hour, behind the greeting. */
export function Sky({ children }: { children: React.ReactNode }) {
  const { time, peek } = useContext(DayTimeContext);
  const Icon = icons[time];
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
      <div className="sky-in">
        {children}
        <button
          type="button"
          className="sky-time"
          aria-label={`${dayTimeInfo(time).name}. לחיצה מציגה את העיצוב הבא`}
          title="לעיצוב הבא"
          onClick={peek}
        >
          <Icon size={22} aria-hidden="true" /> {dayTimeInfo(time).name}
        </button>
      </div>
    </div>
  );
}

"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, X } from "lucide-react";
import { tours, type TourId, type TourStep } from "@/lib/guide";

function find(name: string) {
  return (
    Array.from(
      document.querySelectorAll<HTMLElement>(`[data-tour="${name}"]`),
    ).find((el) => {
      const r = el.getBoundingClientRect();
      return (
        r.width > 0 &&
        r.height > 0 &&
        getComputedStyle(el).visibility !== "hidden"
      );
    }) || null
  );
}

/*
 * "Show me on the screen": lights up the real buttons one after the other.
 * The page stays fully usable underneath, so she can do the thing while the
 * card explains it. Started by ?tour=<name>.
 */
export function GuideTour() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const [tour, setTour] = useState<TourId | null>(null);
  const [steps, setSteps] = useState<TourStep[]>([]);
  const [index, setIndex] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const light = useRef<HTMLDivElement>(null);
  const startedOn = useRef("");
  const step = steps[index] as TourStep | undefined;

  const close = useCallback(() => {
    setTour(null);
    setSteps([]);
    setIndex(0);
  }, []);

  useEffect(() => {
    const id = params.get("tour") as TourId | null;
    if (!id || !(id in tours)) return;
    const timer = setTimeout(() => {
      startedOn.current = pathname;
      // Steps behind a wizard page are kept; other missing buttons are skipped.
      const waits = tours[id].some((s) => s.until);
      setSteps(waits ? tours[id] : tours[id].filter((s) => find(s.on)));
      setIndex(0);
      setTour(id);
      // Off the address bar, so a reload or a shared link does not restart it.
      const rest = new URLSearchParams(window.location.search);
      rest.delete("tour");
      window.history.replaceState(
        null,
        "",
        window.location.pathname + (rest.size ? `?${rest}` : ""),
      );
    }, 350);
    return () => clearTimeout(timer);
  }, [params, pathname]);

  useEffect(() => {
    if (tour && pathname !== startedOn.current) close();
  }, [pathname, tour, close]);

  const move = useCallback(
    (by: number) => {
      // Skip what is not on screen and, going back, a "press next" step that
      // was already answered (it would only jump forward again).
      const skip = (s?: TourStep) =>
        !!s && (s.until ? by < 0 && !!find(s.until) : !find(s.on));
      let next = index + by;
      while (skip(steps[next])) next += by;
      if (next >= steps.length) close();
      else if (next >= 0) setIndex(next);
    },
    [index, steps, close],
  );

  // Bring the element into view, then keep the light on it every frame.
  useEffect(() => {
    if (!step) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    find(step.on)?.scrollIntoView({
      block: "center",
      behavior: calm ? "instant" : "smooth",
    });
    card.current?.focus({ preventScroll: true });
    let frame = 0;
    const follow = () => {
      const el = find(step.on);
      const box = light.current;
      if (step.until && find(step.until)) {
        setIndex((i) => i + 1);
        return;
      }
      if (box) {
        if (el) {
          const r = el.getBoundingClientRect();
          const pad = 8;
          box.style.opacity = "1";
          box.style.transform = `translate(${r.left - pad}px, ${r.top - pad}px)`;
          box.style.width = `${r.width + pad * 2}px`;
          box.style.height = `${r.height + pad * 2}px`;
          const radius = parseFloat(getComputedStyle(el).borderRadius) || 12;
          box.style.borderRadius = `${Math.min(radius + pad, 40)}px`;
          // The card stays on the side of the screen the element is not on.
          const middle =
            Math.max(0, r.top) + Math.min(r.height, innerHeight) / 2;
          card.current?.classList.toggle("is-top", middle > innerHeight * 0.55);
        } else box.style.opacity = "0";
      }
      frame = requestAnimationFrame(follow);
    };
    frame = requestAnimationFrame(follow);
    return () => cancelAnimationFrame(frame);
  }, [step]);

  useEffect(() => {
    if (!tour) return;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [tour, close]);

  if (!tour) return null;
  const lastStep = index >= steps.length - 1;
  return (
    <div className="tour">
      {step && <div className="tour-light" ref={light} aria-hidden="true" />}
      <div
        className="tour-card"
        ref={card}
        role="dialog"
        aria-label="סיור במסך"
        tabIndex={-1}
      >
        <button
          type="button"
          className="tour-close"
          aria-label="סגירת הסיור"
          onClick={close}
        >
          <X size={20} />
        </button>
        {step ? (
          <>
            <p className="tour-count">
              {index + 1} מתוך {steps.length}
            </p>
            <div aria-live="polite">
              <h2>{step.title}</h2>
              <p>{step.text}</p>
            </div>
            <div className="tour-actions">
              {index > 0 && (
                <button
                  type="button"
                  className="button outline-button"
                  onClick={() => move(-1)}
                >
                  <ArrowRight size={18} /> הקודם
                </button>
              )}
              {step.until ? (
                <span className="tour-wait">מחכה לך…</span>
              ) : (
                <button
                  type="button"
                  className="button gold-button"
                  onClick={() => (lastStep ? close() : move(1))}
                >
                  {lastStep ? "הבנתי" : "המשך"}
                  {lastStep ? <Check size={18} /> : <ArrowLeft size={18} />}
                </button>
              )}
            </div>
          </>
        ) : (
          <>
            <h2>עוד אין מה להראות כאן</h2>
            <p>
              הכפתורים האלה מופיעים כשיש משתתפות ברשימה. בינתיים אפשר לראות את
              זה בסרטון.
            </p>
            <div className="tour-actions">
              <button
                type="button"
                className="button gold-button"
                onClick={() => {
                  close();
                  router.push("/admin/guide");
                }}
              >
                חזרה למדריך <ArrowLeft size={18} />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

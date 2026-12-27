"use client";
import { useEffect } from "react";

/*
 * The movement of the home page, in one place. Everything is written to CSS
 * variables, and nothing runs for visitors who asked for less motion.
 *   data-depth="0.2"  drifts against the scroll, 40px at most, so a picture
 *                     40px taller than its frame never shows an edge
 *   data-lit          its words light up on the way up the screen
 *   data-draw         an svg path that draws itself with the scroll
 *   data-tilt         a card that leans toward the pointer
 *   data-drift        a row that moves by itself until someone touches it
 */
export function Alive() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const all = <T extends Element>(q: string) =>
      Array.from(document.querySelectorAll<T>(q));
    const stop = new AbortController();
    const on = { signal: stop.signal, passive: true } as const;
    const hero = document.querySelector<HTMLElement>(".k-hero-home");
    const deep = all<HTMLElement>("[data-depth]");
    const lit = all<HTMLElement>("[data-lit]").map((el) => ({
      el,
      words: Array.from(el.querySelectorAll<HTMLElement>("i")),
    }));
    const draw = all<SVGPathElement>("[data-draw]");
    draw.forEach((path) => {
      path.setAttribute("pathLength", "1");
      path.style.strokeDasharray = "1";
    });
    const clamp = (n: number) => Math.min(1, Math.max(0, n));

    let frame = 0;
    const paint = () => {
      frame = 0;
      const vh = innerHeight;
      if (hero && scrollY < hero.offsetHeight) {
        hero.style.setProperty("--gone", clamp(scrollY / vh).toFixed(3));
      }
      for (const el of deep) {
        const box = (el.parentElement ?? el).getBoundingClientRect();
        if (box.bottom < -200 || box.top > vh + 200) continue;
        const from = box.top + box.height / 2 - vh / 2;
        el.style.setProperty(
          "--drift",
          `${Math.max(-40, Math.min(40, from * Number(el.dataset.depth))).toFixed(1)}px`,
        );
      }
      for (const { el, words } of lit) {
        const box = el.getBoundingClientRect();
        const seen = clamp((vh * 0.86 - box.top) / (vh * 0.42 + box.height));
        words.forEach((word, i) =>
          word.classList.toggle("is-lit", i < seen * (words.length + 1)),
        );
      }
      for (const path of draw) {
        const box = path.ownerSVGElement!.getBoundingClientRect();
        path.style.strokeDashoffset = String(
          1 - clamp((vh * 0.9 - box.top) / (vh * 0.5)),
        );
      }
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    addEventListener("scroll", ask, on);
    addEventListener("resize", ask, on);
    paint();

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      hero?.addEventListener(
        "pointermove",
        (e) => {
          hero.style.setProperty("--mx", String(e.clientX / innerWidth - 0.5));
          hero.style.setProperty("--my", String(e.clientY / innerHeight - 0.5));
        },
        on,
      );
      for (const card of all<HTMLElement>("[data-tilt]")) {
        card.addEventListener(
          "pointermove",
          (e) => {
            const box = card.getBoundingClientRect();
            const x = (e.clientX - box.left) / box.width - 0.5;
            const y = (e.clientY - box.top) / box.height - 0.5;
            card.style.setProperty("--ry", `${(x * 5).toFixed(2)}deg`);
            card.style.setProperty("--rx", `${(-y * 4).toFixed(2)}deg`);
          },
          on,
        );
        card.addEventListener(
          "pointerleave",
          () => {
            card.style.removeProperty("--rx");
            card.style.removeProperty("--ry");
          },
          on,
        );
      }
    }

    for (const row of all<HTMLElement>("[data-drift]")) {
      let seen = false;
      let over = false;
      let way = 1;
      let at = 0;
      let last = 0;
      let done = false;
      const io = new IntersectionObserver(([entry]) => {
        seen = entry.isIntersecting;
        if (seen && !done) requestAnimationFrame(step);
      });
      const step = (t: number) => {
        if (!seen || done) return void (last = 0);
        const room = row.scrollWidth - row.clientWidth;
        if (room > 8 && !over && last) {
          at += (way * Math.min(50, t - last) * 24) / 1000;
          if (at >= room || at <= 0) way = at <= 0 ? 1 : -1;
          row.scrollLeft = -at; // right to left: the row starts at zero and goes down
        }
        last = t;
        requestAnimationFrame(step);
      };
      io.observe(row);
      stop.signal.addEventListener("abort", () => io.disconnect());
      row.addEventListener("pointerenter", () => (over = true), on);
      row.addEventListener("pointerleave", () => (over = false), on);
      for (const kind of ["pointerdown", "touchstart", "wheel", "focusin"])
        row.addEventListener(kind, () => (done = true), on);
    }

    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}

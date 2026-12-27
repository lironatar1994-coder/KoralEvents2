"use client";
import { useEffect, useState } from "react";

/*
 * Who already got her approval message, as far as this phone knows: a hint
 * for the manager, not a record. It is read after the first render, so the
 * server and the browser draw the same list, and a browser without storage
 * simply shows no hints.
 */
export function useTold(eventId: string) {
  const key = `koral-told:${eventId}`;
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || "[]");
      if (Array.isArray(saved)) setIds(saved);
    } catch {
      /* Private mode or damaged data: no hints. */
    }
  }, [key]);
  function save(change: (ids: string[]) => string[]) {
    setIds((current) => {
      const next = change(current);
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* Nowhere to keep it; it still shows until the page closes. */
      }
      return next;
    });
  }
  return {
    has: (id: string) => ids.includes(id),
    add: (id: string) => save((all) => (all.includes(id) ? all : [...all, id])),
    forget: (id: string) => save((all) => all.filter((x) => x !== id)),
  };
}

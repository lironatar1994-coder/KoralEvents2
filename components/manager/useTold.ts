"use client";
import { useEffect, useState } from "react";

const keyOf = (eventId: string) => `koral-told:${eventId}`;
/** The same note, written from a screen that does not list the event. */
export function rememberTold(eventId: string, id: string) {
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(eventId)) || "[]");
    const ids = Array.isArray(saved) ? saved : [];
    if (!ids.includes(id))
      localStorage.setItem(keyOf(eventId), JSON.stringify([...ids, id]));
  } catch {
    /* Nowhere to keep it. */
  }
}

/*
 * Who already got her approval message, as far as this phone knows: a hint
 * for the manager, not a record. It is read after the first render, so the
 * server and the browser draw the same list, and a browser without storage
 * simply shows no hints.
 */
export function useTold(eventId: string) {
  const key = keyOf(eventId);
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

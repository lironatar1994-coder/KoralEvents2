"use client";
import {
  Archive,
  ChevronLeft,
  Copy,
  LockKeyhole,
  RotateCcw,
  Unlock,
} from "lucide-react";
import type { KoralEvent } from "@/lib/types";

/* The rare actions: each one says in a few words what it will do. */
export function EventTools({
  event,
  busy,
  onDuplicate,
  onClose,
  onOpen,
  onArchive,
}: {
  event: KoralEvent;
  busy: boolean;
  onDuplicate: () => void;
  onClose: () => void;
  onOpen: () => void;
  onArchive: () => void;
}) {
  const tools = [
    {
      icon: <Copy size={20} />,
      name: "שכפול אירוע",
      note: "אותו אירוע, תאריך חדש",
      run: onDuplicate,
    },
    event.state === "published" && {
      icon: <LockKeyhole size={20} />,
      name: "סגירת הרשמה",
      note: "העמוד נשאר באתר, בלי הרשמות חדשות",
      run: onClose,
    },
    event.state === "closed" && {
      icon: <Unlock size={20} />,
      name: "פתיחת ההרשמה מחדש",
      note: "אפשר יהיה שוב להירשם באתר",
      run: onOpen,
    },
    event.state === "archived" && {
      icon: <RotateCcw size={20} />,
      name: "פרסום ופתיחת הרשמה",
      note: "האירוע יוצא מהארכיון וחוזר לאתר",
      run: onOpen,
    },
    event.state !== "archived" && {
      icon: <Archive size={20} />,
      name: "העברה לארכיון",
      note: "האירוע יורד מהאתר, הרשימה נשמרת",
      run: onArchive,
    },
  ].filter((tool) => tool !== false);
  return (
    <section
      className="mgr-tools"
      aria-labelledby="event-tools"
      data-tour="event-tools"
    >
      <h2 id="event-tools">עוד פעולות</h2>
      <div className="mgr-tools-list">
        {tools.map((tool) => (
          <button
            type="button"
            key={tool.name}
            disabled={busy}
            onClick={tool.run}
          >
            <span className="mgr-tool-icon" aria-hidden="true">
              {tool.icon}
            </span>
            <span>
              <strong>{tool.name}</strong>
              <small>{tool.note}</small>
            </span>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
        ))}
      </div>
    </section>
  );
}

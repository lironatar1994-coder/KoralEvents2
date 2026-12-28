"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { api } from "@/lib/client";
import type { KoralEvent, Registration } from "@/lib/types";
import { approvalMessage, phoneLabel, whatsappTo } from "./messages";
import { rememberTold } from "./useTold";
import { WhatsAppIcon } from "./WhatsAppIcon";

export type Waiting = Registration & { event_id: string };
type Step = "busy" | "approved" | "told" | { error: string };
const few = 5;

/*
 * Everyone who waits for an answer, from every coming event, on the main
 * screen: one tap approves, the next one sends her the message. A row that was
 * answered stays until the page is left, so the message can still be sent.
 */
export function Inbox({
  events,
  waiting,
  origin,
}: {
  events: KoralEvent[];
  waiting: Waiting[];
  origin: string;
}) {
  const router = useRouter();
  const [rows, setRows] = useState(waiting);
  const [steps, setSteps] = useState<Record<string, Step>>({});
  const [all, setAll] = useState(false);
  // A refresh brings new requests, and drops those answered somewhere else.
  useEffect(() => {
    setRows((current) => [
      ...current.filter(
        (r) => steps[r.id] || waiting.some((w) => w.id === r.id),
      ),
      ...waiting.filter((w) => !current.some((r) => r.id === w.id)),
    ]);
    // Only when the server sends a new list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waiting]);
  const byId = new Map(events.map((e) => [e.id, e]));
  const answered = (r: Waiting) =>
    steps[r.id] === "approved" || steps[r.id] === "told";
  const left = rows.filter((r) => !answered(r)).length;
  const set = (id: string, step: Step) =>
    setSteps((s) => ({ ...s, [id]: step }));

  async function approve(row: Waiting) {
    set(row.id, "busy");
    try {
      await api(
        `/api/admin/events/${row.event_id}/registrations/${row.id}`,
        "PATCH",
        {
          name: row.name,
          phone: row.phone,
          guests: row.guests,
          paid: row.paid,
          status: "approved",
        },
      );
      set(row.id, "approved");
      router.refresh();
    } catch (e) {
      set(row.id, { error: (e as Error).message });
    }
  }

  const shown = all ? rows : rows.slice(0, few);
  return (
    <section className="inbox" aria-label="בקשות לאישור" data-tour="pending">
      <header>
        <h2>{left ? "מחכות לאישור שלך" : "הכול מטופל"}</h2>
        {left > 0 && <strong>{left}</strong>}
      </header>
      {!rows.length ? (
        <p className="inbox-calm">
          <span aria-hidden="true">
            <Check size={22} strokeWidth={2.5} />
          </span>
          אין בקשות שמחכות. כשמישהי תירשם, היא תופיע כאן.
        </p>
      ) : (
        <ul>
          {shown.map((row) => {
            const event = byId.get(row.event_id);
            if (!event) return null;
            const step = steps[row.id];
            const done = answered(row);
            const error = typeof step === "object" ? step.error : "";
            return (
              <li key={row.id} className={done ? "is-done" : ""}>
                <div>
                  <b>
                    {row.name}
                    {row.guests > 1 && <span>×{row.guests}</span>}
                  </b>
                  <small>
                    {event.title}
                    <i aria-hidden="true"> · </i>
                    <bdi dir="ltr">{phoneLabel(row.phone)}</bdi>
                  </small>
                  {error && (
                    <em role="alert">
                      {error}{" "}
                      <Link href={`/admin/events/${event.id}?status=pending`}>
                        לאירוע
                      </Link>
                    </em>
                  )}
                </div>
                {done ? (
                  <a
                    className="inbox-send"
                    href={whatsappTo(
                      row.phone,
                      approvalMessage(
                        event,
                        { ...row, status: "approved" },
                        origin,
                      ),
                    )}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`שליחת אישור בוואטסאפ ל${row.name}`}
                    onClick={() => {
                      rememberTold(event.id, row.id);
                      set(row.id, "told");
                    }}
                  >
                    {step === "told" ? (
                      <Check size={17} strokeWidth={2.6} />
                    ) : (
                      <WhatsAppIcon size={18} />
                    )}
                    {step === "told" ? "נשלח" : "שליחת אישור"}
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled={step === "busy"}
                    aria-label={`אישור השתתפות של ${row.name}`}
                    onClick={() => approve(row)}
                  >
                    {step === "busy" ? (
                      <Loader2 className="spin" size={18} />
                    ) : (
                      <Check size={18} strokeWidth={2.6} />
                    )}
                    אישור
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {rows.length > few && (
        <button
          type="button"
          className="inbox-all"
          aria-expanded={all}
          onClick={() => setAll(!all)}
        >
          {all ? "להציג פחות" : `להציג את כל ה-${rows.length}`}
        </button>
      )}
    </section>
  );
}

"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  Archive,
  ArrowRight,
  Check,
  CheckCheck,
  ClipboardCopy,
  Download,
  LockKeyhole,
  Plus,
  Search,
  Send,
  Share2,
  Trash2,
  Unlock,
  UserMinus,
  Users,
  X,
} from "lucide-react";
import {
  type EventState,
  type KoralEvent,
  type Registration,
  statusLabels,
} from "@/lib/types";
import { api } from "@/lib/client";
import { ConfirmDialog, type Question } from "./ConfirmDialog";
import { QuickEdit, type QuickField } from "./QuickEdit";
import { Toast, type ToastMessage } from "./Toast";
import { EventHero } from "./manager/EventHero";
import { EventTools } from "./manager/EventTools";
import { GuestRow } from "./manager/GuestRow";
import { type GuestForm, GuestSheet } from "./manager/GuestSheet";
import { Overview } from "./manager/Overview";
import { ShareSheet } from "./manager/ShareSheet";
import { TicketSheet } from "./manager/TicketSheet";
import { WhatsAppIcon } from "./manager/WhatsAppIcon";
import { approvalMessage, phoneLabel, whatsappTo } from "./manager/messages";
import {
  type GuestFilter,
  filterLabels,
  groupTitles,
  guestStates,
  inFilter,
  isFull,
  matches,
} from "./manager/roster";
import { useTold } from "./manager/useTold";

type Sheet =
  | { kind: "guest"; row: Registration | null }
  | { kind: "ticket"; row: Registration }
  | { kind: "quick"; focus?: QuickField }
  | { kind: "share"; live?: boolean };
type Ask = Question & { run: () => Promise<void> };

const seats = (rows: Registration[]) =>
  rows.reduce((sum, r) => sum + r.guests, 0);

export function EventManager({
  initialEvent,
  initialRegistrations,
  initialFilter = "all",
  origin,
  past = false,
  justPublished = false,
}: {
  initialEvent: KoralEvent;
  initialRegistrations: Registration[];
  initialFilter?: "all" | "pending";
  /** Public address of the site: every link that is sent starts with it. */
  origin: string;
  past?: boolean;
  justPublished?: boolean;
}) {
  const router = useRouter();
  const [event, setEvent] = useState(initialEvent);
  const [rows, setRows] = useState(initialRegistrations);
  const [filter, setFilter] = useState<GuestFilter>(initialFilter);
  const [search, setSearch] = useState("");
  const [sheet, setSheet] = useState<Sheet | null>(
    justPublished ? { kind: "share", live: true } : null,
  );
  const [ask, setAsk] = useState<Ask | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [busy, setBusy] = useState(false);
  const [busyRows, setBusyRows] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState<{
    done: number;
    total: number;
  } | null>(null);
  const told = useTold(event.id);
  const listTop = useRef<HTMLDivElement>(null);
  const latestRefresh = useRef(0);
  const base = `/api/admin/events/${event.id}`;

  // The celebration belongs to one moment: a reload shows the plain page.
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("published")) return;
    url.searchParams.delete("published");
    window.history.replaceState(null, "", url);
  }, []);

  async function refresh() {
    // Quick taps on several rows overlap. Only the newest answer may be drawn:
    // an older one would show rows as they were and the next save would send
    // them back.
    const mine = ++latestRefresh.current;
    const [e, r] = await Promise.all([
      api<KoralEvent>(base),
      api<Registration[]>(`${base}/registrations`),
    ]);
    if (mine !== latestRefresh.current) return r;
    setEvent(e);
    setRows(r);
    router.refresh();
    return r;
  }
  function openSheet(next: Sheet) {
    setError("");
    setToast(null);
    setSheet(next);
  }
  /** Work inside a sheet or a question: its error shows up right there. */
  async function run(work: () => Promise<unknown>, done?: ToastMessage) {
    setBusy(true);
    setError("");
    setToast(null);
    try {
      await work();
      await refresh();
      setAsk(null);
      setSheet(null);
      if (done) setToast(done);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }
  /** A tap on one row: only that row waits, errors float at the bottom. */
  async function tapRow(
    row: Registration,
    changes: Partial<Registration>,
    done: ToastMessage,
  ) {
    setBusyRows((ids) => [...ids, row.id]);
    setToast(null);
    try {
      await api(`${base}/registrations/${row.id}`, "PATCH", {
        ...row,
        ...changes,
      });
      await refresh();
      setToast(done);
    } catch (e) {
      const text = (e as Error).message;
      setToast({
        text,
        error: true,
        action: isFull(text) ? moreSeats : undefined,
      });
    } finally {
      setBusyRows((ids) => ids.filter((id) => id !== row.id));
    }
  }
  const moreSeats = {
    label: "הוספת מקומות",
    onClick: () => openSheet({ kind: "quick", focus: "capacity" }),
  };
  const approvalHref = (row: Registration) =>
    whatsappTo(row.phone, approvalMessage(event, row, origin));
  function approve(row: Registration) {
    told.forget(row.id);
    return tapRow(
      row,
      { status: "approved" },
      {
        text: `${row.name} אושרה. לשלוח לה אישור?`,
        action: {
          label: "וואטסאפ",
          icon: <WhatsAppIcon size={17} />,
          whatsapp: true,
          href: approvalHref({ ...row, status: "approved" }),
          onClick: () => {
            told.add(row.id);
            setToast(null);
          },
        },
      },
    );
  }

  /* ---------- Questions before anything that matters ---------- */
  const setState = (state: EventState) => () =>
    api(base, "PATCH", { ...event, state });
  const askPublish = () =>
    setAsk({
      title: "לפרסם את האירוע?",
      body: "הערב יופיע באתר, וההרשמה תיפתח.",
      confirm: "פרסום האירוע",
      icon: <Send size={18} />,
      run: async () => {
        if (await run(setState("published")))
          setSheet({ kind: "share", live: true });
      },
    });
  const askReopen = () =>
    setAsk({
      title: "לפתוח את ההרשמה?",
      body: "האירוע יופיע באתר, ואפשר יהיה להירשם אליו.",
      confirm: "פתיחת ההרשמה",
      icon: <Unlock size={18} />,
      run: async () => {
        await run(setState("published"), { text: "ההרשמה פתוחה" });
      },
    });
  const askClose = () =>
    setAsk({
      title: "לסגור את ההרשמה?",
      body: "עמוד האירוע נשאר באתר, אבל אי אפשר להירשם. תוכלי לפתוח שוב מתי שתרצי.",
      confirm: "סגירת ההרשמה",
      icon: <LockKeyhole size={18} />,
      run: async () => {
        await run(setState("closed"), { text: "ההרשמה נסגרה" });
      },
    });
  const askArchive = () =>
    setAsk({
      title: "להעביר לארכיון?",
      body: "האירוע יורד מהאתר. רשימת המשתתפות נשמרת, ואפשר לפרסם אותו שוב.",
      confirm: "העברה לארכיון",
      danger: true,
      icon: <Archive size={18} />,
      run: async () => {
        await run(setState("archived"), { text: "האירוע עבר לארכיון" });
      },
    });
  const askCancelGuest = (row: Registration) =>
    setAsk({
      title: `לבטל את ההרשמה של ${row.name}?`,
      body: `${row.status === "approved" ? "המקום שלה מתפנה. " : ""}היא נשארת ברשימה תחת ״בוטלו״. האתר לא שולח לה הודעה.`,
      confirm: "ביטול ההרשמה",
      keep: "להשאיר אותה",
      danger: true,
      icon: <UserMinus size={18} />,
      run: async () => {
        await run(
          () =>
            api(`${base}/registrations/${row.id}`, "PATCH", {
              ...row,
              status: "cancelled",
            }),
          { text: `ההרשמה של ${row.name} בוטלה` },
        );
      },
    });
  const askRemove = (row: Registration) =>
    setAsk({
      title: `להסיר את ${row.name} לצמיתות?`,
      body: "השם, הטלפון וסימון התשלום יימחקו. אי אפשר לשחזר אותם.",
      confirm: "הסרה לצמיתות",
      keep: "להשאיר אותה",
      danger: true,
      icon: <Trash2 size={18} />,
      run: async () => {
        await run(() => api(`${base}/registrations/${row.id}`, "DELETE"), {
          text: `${row.name} הוסרה מהרשימה`,
        });
      },
    });
  function askApproveAll(pending: Registration[]) {
    // First come, first served, in case the seats run out on the way.
    const queue = [...pending].sort((a, b) =>
      a.created_at.localeCompare(b.created_at),
    );
    const wanted = seats(queue);
    const left =
      event.capacity === null
        ? null
        : Math.max(0, event.capacity - event.approved);
    setAsk({
      title: `לאשר את כל ${queue.length} הממתינות?`,
      body:
        left !== null && wanted > left
          ? `הן ביקשו ${wanted} מקומות, ונשארו ${left}. נאשר לפי סדר ההרשמה, עד שהמקומות נגמרים.`
          : "אחרי האישור אפשר לשלוח לכל אחת הודעה בוואטסאפ.",
      confirm: "אישור כולן",
      icon: <CheckCheck size={18} />,
      run: async () => {
        setBusy(true);
        setError("");
        setToast(null);
        let done = 0;
        let stopped = "";
        for (const row of queue) {
          setProgress({ done, total: queue.length });
          try {
            await api(`${base}/registrations/${row.id}`, "PATCH", {
              ...row,
              status: "approved",
            });
            told.forget(row.id);
            done++;
          } catch (e) {
            stopped = (e as Error).message;
            break;
          }
        }
        await refresh().catch(() => undefined);
        setProgress(null);
        setBusy(false);
        setAsk(null);
        if (!stopped) {
          setFilter("approved");
          setToast({
            text: `${done} משתתפות אושרו. עכשיו אפשר לשלוח להן אישור.`,
          });
        } else
          setToast({
            error: true,
            text: isFull(stopped)
              ? `אושרו ${done} מתוך ${queue.length}, והמקומות נגמרו. השאר עדיין ממתינות.`
              : `אושרו ${done} מתוך ${queue.length}. ${stopped}`,
            action: isFull(stopped) ? moreSeats : undefined,
          });
      },
    });
  }

  /* ---------- Guests ---------- */
  async function saveGuest(row: Registration | null, form: GuestForm) {
    if (row) {
      await run(
        () =>
          api(`${base}/registrations/${row.id}`, "PATCH", {
            ...form,
            paid: row.paid,
          }),
        { text: "הפרטים נשמרו" },
      );
      return;
    }
    const before = new Set(rows.map((r) => r.id));
    setBusy(true);
    setError("");
    try {
      await api(`${base}/registrations`, "POST", form);
      const added = (await refresh()).find((r) => !before.has(r.id));
      setSheet(null);
      setToast(
        added?.status === "pending"
          ? {
              text: `${added.name} נוספה. לאשר אותה כבר עכשיו?`,
              action: { label: "אישור", onClick: () => void approve(added) },
            }
          : { text: `${form.name} נוספה לרשימת ההמתנה, כי הערב מלא` },
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function duplicate() {
    setBusy(true);
    setToast(null);
    try {
      const { id } = await api<{ id: string }>("/api/admin/events", "POST", {
        ...event,
        title: `${event.title.slice(0, 113)} (עותק)`,
        state: "draft",
      });
      router.push(`/admin/events/${id}/edit`);
    } catch (e) {
      setToast({ text: (e as Error).message, error: true });
      setBusy(false);
    }
  }

  const count = (key: GuestFilter) =>
    rows.filter((r) => inFilter(r, key)).length;
  const filters = (
    [
      "all",
      "pending",
      "approved",
      ...(event.price > 0 ? ["unpaid"] : []),
      "waitlist",
      ...(event.qr_enabled ? ["inside"] : []),
      "cancelled",
    ] as GuestFilter[]
  ).filter((key) => key === "all" || key === filter || count(key) > 0);
  const found = rows
    .filter((r) => matches(r, search))
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  const groups = (filter === "all" ? guestStates : [filter])
    .map((key) => ({ key, rows: found.filter((r) => inFilter(r, key)) }))
    .filter((group) => group.rows.length > 0);
  const visible = groups.flatMap((group) => group.rows);
  // Someone who cancelled should not get the message about the evening.
  const reachable =
    filter === "cancelled"
      ? visible
      : visible.filter((r) => r.status !== "cancelled");

  function show(next: GuestFilter, jump = false) {
    setFilter(next);
    const top = listTop.current?.getBoundingClientRect().top ?? 0;
    if (jump || top < 0)
      requestAnimationFrame(() =>
        listTop.current?.scrollIntoView({
          block: "start",
          behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        }),
      );
  }
  async function copyPhones() {
    try {
      await navigator.clipboard.writeText(
        reachable.map((r) => r.phone).join("\n"),
      );
      setToast({
        text: `${reachable.length === 1 ? "מספר אחד הועתק" : `${reachable.length} מספרים הועתקו`}. אפשר להדביק אותם בוואטסאפ.`,
      });
    } catch {
      setToast({ text: "לא הצלחנו להעתיק. נסי שוב.", error: true });
    }
  }
  function exportList() {
    const lines = [
      [
        "שם",
        "טלפון",
        "מקומות",
        "מצב",
        ...(event.price > 0 ? ["שולם"] : []),
        ...(event.qr_enabled ? ["נכנסה"] : []),
        "נרשמה",
      ],
      ...visible.map((r) => [
        r.name,
        phoneLabel(r.phone),
        r.guests,
        statusLabels[r.status],
        ...(event.price > 0 ? [r.paid ? "כן" : "לא"] : []),
        ...(event.qr_enabled ? [r.checked_in_at ? "כן" : "לא"] : []),
        new Date(r.created_at).toLocaleString("he-IL", {
          timeZone: "Asia/Jerusalem",
        }),
      ]),
    ];
    // Names come from a public form: never let Excel run one as a formula.
    const cell = (value: string | number) =>
      `"${String(value)
        .replace(/^[=+\-@\t]/, "'$&")
        .replace(/"/g, '""')}"`;
    const csv = "\ufeff" + lines.map((l) => l.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
    );
    a.download = `${event.title} - משתתפות.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
    setToast({ text: "הקובץ ירד למכשיר. הוא נפתח באקסל." });
  }

  // The guided tour points at the first of each button.
  const first = (test: (r: Registration) => boolean) => visible.find(test)?.id;
  const tourRows: Record<string, string | undefined> = {
    approve: first((r) => r.status === "pending" || r.status === "waitlist"),
    whatsapp: first((r) => r.status === "approved"),
    paid: first((r) => r.status === "approved"),
    "qr-ticket": first((r) => r.status === "approved"),
    more: visible[0]?.id,
  };

  return (
    <main id="main" className="admin-main manager-main">
      <Link href="/admin" className="back-link">
        <ArrowRight size={17} />
        כל האירועים
      </Link>
      <EventHero
        event={event}
        past={past}
        busy={busy}
        onShare={() => openSheet({ kind: "share" })}
        onQuickEdit={() => openSheet({ kind: "quick" })}
        onPublish={askPublish}
      />
      <Overview
        event={event}
        rows={rows}
        onShow={(key) => show(key, true)}
        onAddSeats={() => openSheet({ kind: "quick", focus: "capacity" })}
      />
      <div className="guests-heading">
        <h2>המשתתפות</h2>
        <button
          type="button"
          className="button outline-button"
          data-tour="add-guest"
          onClick={() => openSheet({ kind: "guest", row: null })}
        >
          <Plus size={18} />
          הוספת משתתפת
        </button>
      </div>
      <div ref={listTop} className="guests-top" />
      {rows.length > 0 && (
        <>
          <div className="guests-toolbar">
            <label className="guests-search" data-tour="search">
              <Search size={18} aria-hidden="true" />
              <input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                aria-label="חיפוש משתתפת לפי שם או טלפון"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="חיפוש לפי שם או טלפון"
              />
              {search && (
                <button
                  type="button"
                  aria-label="ניקוי החיפוש"
                  onClick={() => setSearch("")}
                >
                  <X size={18} />
                </button>
              )}
            </label>
            <div
              className="guests-filters"
              role="group"
              aria-label="סינון משתתפות"
              data-tour="filters"
            >
              {filters.map((key) => (
                <button
                  type="button"
                  key={key}
                  className={`chip chip-${key} ${filter === key ? "selected" : ""}`}
                  aria-pressed={filter === key}
                  onClick={(e) => {
                    show(key);
                    e.currentTarget.scrollIntoView({
                      block: "nearest",
                      inline: "center",
                    });
                  }}
                >
                  {filterLabels[key]} <b>{count(key)}</b>
                </button>
              ))}
            </div>
          </div>
          {visible.length > 0 && (
            <div className="guests-tools">
              <span>
                {visible.length === 1
                  ? "אחת ברשימה"
                  : `${visible.length} ברשימה`}
              </span>
              <button
                type="button"
                data-tour="copy-phones"
                disabled={!reachable.length}
                onClick={copyPhones}
              >
                <ClipboardCopy size={16} />
                העתקת טלפונים
              </button>
              <button type="button" data-tour="export" onClick={exportList}>
                <Download size={16} />
                ייצוא לאקסל
              </button>
            </div>
          )}
        </>
      )}
      <div className="guest-list" data-tour="guest-list">
        {groups.map((group) => {
          const places = seats(group.rows);
          return (
            <section
              key={group.key}
              className={`guest-group group-${group.key}`}
              aria-labelledby={`group-${group.key}`}
            >
              <div className="guest-group-heading">
                <h3 id={`group-${group.key}`}>
                  {groupTitles[group.key]} <span>{group.rows.length}</span>
                </h3>
                {places > group.rows.length && group.key !== "cancelled" && (
                  <p>{places} מקומות</p>
                )}
                {group.key === "pending" && group.rows.length > 1 && (
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => askApproveAll(group.rows)}
                  >
                    <CheckCheck size={17} />
                    אישור כולן
                  </button>
                )}
              </div>
              <div className="guest-panel">
                {group.rows.map((row) => (
                  <GuestRow
                    key={row.id}
                    event={event}
                    row={row}
                    told={told.has(row.id)}
                    busy={busyRows.includes(row.id)}
                    approvalHref={approvalHref(row)}
                    tour={(name) =>
                      tourRows[name] === row.id ? name : undefined
                    }
                    onApprove={() => approve(row)}
                    onTold={() => {
                      told.add(row.id);
                      // The floating offer to send it is answered.
                      setToast(null);
                    }}
                    onPaid={() =>
                      tapRow(
                        row,
                        { paid: !row.paid },
                        {
                          text: row.paid
                            ? `סימון התשלום של ${row.name} בוטל`
                            : `${row.name} שילמה`,
                        },
                      )
                    }
                    onTicket={() => openSheet({ kind: "ticket", row })}
                    onMore={() => openSheet({ kind: "guest", row })}
                  />
                ))}
              </div>
            </section>
          );
        })}
        {!visible.length && (
          <div className="admin-empty guests-empty">
            {!rows.length ? (
              <>
                <Users size={30} />
                <h3>המשתתפות הראשונות בדרך</h3>
                <p>
                  {event.state === "published"
                    ? "שלחי את ההזמנה, וההרשמות יופיעו כאן."
                    : "אחרי הפרסום ההרשמות יופיעו כאן."}
                </p>
                {event.state === "published" && !past && (
                  <button
                    type="button"
                    className="button outline-button"
                    onClick={() => openSheet({ kind: "share" })}
                  >
                    <Share2 size={17} />
                    לשלוח הזמנה
                  </button>
                )}
              </>
            ) : search.trim() ? (
              <>
                <Search size={28} />
                <h3>לא מצאנו את ״{search.trim()}״</h3>
                <p>
                  {found.length
                    ? "היא לא בסינון הזה, אבל היא ברשימה."
                    : "אפשר לנסות חלק מהשם או את סוף מספר הטלפון."}
                </p>
                <button
                  type="button"
                  className="button outline-button"
                  onClick={() =>
                    found.length ? setFilter("all") : setSearch("")
                  }
                >
                  {found.length ? "להציג אותה" : "ניקוי החיפוש"}
                </button>
              </>
            ) : (
              <>
                <Check size={30} />
                <h3>
                  {filter === "pending"
                    ? "אף אחת לא מחכה"
                    : filter === "unpaid"
                      ? "כולן שילמו"
                      : "אין כאן אף אחת כרגע"}
                </h3>
                <button
                  type="button"
                  className="button outline-button"
                  onClick={() => setFilter("all")}
                >
                  לכל הרשימה
                </button>
              </>
            )}
          </div>
        )}
      </div>
      <EventTools
        event={event}
        busy={busy}
        onDuplicate={duplicate}
        onClose={askClose}
        onOpen={askReopen}
        onArchive={askArchive}
      />
      {sheet?.kind === "share" && (
        <ShareSheet
          event={event}
          origin={origin}
          live={sheet.live}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet?.kind === "ticket" && (
        <TicketSheet
          event={event}
          row={sheet.row}
          origin={origin}
          busy={busy}
          error={error}
          onCheckIn={(inside) =>
            run(
              () =>
                api("/api/admin/checkin", "POST", {
                  token: sheet.row.ticket_token,
                  checked_in: inside,
                }),
              {
                text: inside
                  ? `${sheet.row.name} נכנסה`
                  : `סימון הכניסה של ${sheet.row.name} בוטל`,
              },
            )
          }
          onClose={() => setSheet(null)}
        />
      )}
      {sheet?.kind === "quick" && (
        <QuickEdit
          event={event}
          focus={sheet.focus}
          onClose={() => setSheet(null)}
          onSaved={async () => {
            setSheet(null);
            await refresh();
            setToast({ text: "השינויים נשמרו" });
          }}
        />
      )}
      {sheet?.kind === "guest" && (
        <GuestSheet
          event={event}
          row={sheet.row}
          busy={busy && !ask}
          error={ask ? "" : error}
          onSave={(form) => saveGuest(sheet.row, form)}
          onCancelGuest={askCancelGuest}
          onRemove={askRemove}
          onClose={() => setSheet(null)}
        />
      )}
      {ask && (
        <ConfirmDialog
          question={ask}
          busy={busy}
          progress={progress}
          error={error}
          onConfirm={ask.run}
          onClose={() => {
            setAsk(null);
            setError("");
          }}
        />
      )}
      <Toast toast={toast} onClose={() => setToast(null)} />
    </main>
  );
}

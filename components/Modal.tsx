"use client";
import { useLayoutEffect, useRef } from "react";
import { X } from "lucide-react";

/* Sheets can stack (a question over a form); the page unlocks with the last. */
let open = 0;
let pageOverflow = "";
function lockPage() {
  if (open++ === 0) {
    pageOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
  }
  return () => {
    if (--open === 0) document.body.style.overflow = pageOverflow;
  };
}
const onPhone = () => matchMedia("(max-width: 700px)").matches;

/*
 * A bottom sheet on phones, a centred dialog on wider screens. The heading
 * and the optional footer stay put while the body scrolls. The native dialog
 * keeps the focus inside and handles Escape. A tap outside, or a swipe down
 * on the heading, closes it too, unless something was already typed.
 */
export function Modal({
  title,
  children,
  onClose,
  footer,
  className = "",
  locked = false,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  /** Always visible under the scrolling body: the main button belongs here. */
  footer?: React.ReactNode;
  className?: string;
  /** Work is running: nothing closes the sheet until it is done. */
  locked?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const typed = useRef(false);
  const pressedOutside = useRef(false);
  const drag = useRef<{ from: number; by: number } | null>(null);
  useLayoutEffect(() => {
    const trigger = document.activeElement;
    const dialog = ref.current;
    dialog?.showModal();
    // Never pop the phone keyboard over a sheet nobody has read yet.
    const wanted = dialog?.querySelector<HTMLElement>("[data-autofocus]");
    const field = wanted?.matches("input, select, textarea");
    (wanted && !(field && matchMedia("(pointer: coarse)").matches)
      ? wanted
      : heading.current
    )?.focus({ preventScroll: true });
    const unlock = lockPage();
    return () => {
      dialog?.close();
      unlock();
      if (trigger instanceof HTMLElement && trigger.isConnected)
        trigger.focus({ preventScroll: true });
    };
  }, []);
  const close = () => {
    if (!locked) onClose();
  };
  function release() {
    const dialog = ref.current;
    const by = drag.current?.by ?? 0;
    drag.current = null;
    if (!dialog) return;
    dialog.style.transition = "";
    dialog.style.transform = "";
    if (by > 90 && !typed.current) close();
  }
  return (
    <dialog
      ref={ref}
      className={`modal ${className}`}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onInput={() => {
        typed.current = true;
      }}
      onPointerDown={(e) => {
        pressedOutside.current = e.target === ref.current;
      }}
      onClick={(e) => {
        if (e.target === ref.current && pressedOutside.current)
          if (!typed.current) close();
      }}
      aria-label={title}
    >
      <div
        className="modal-heading"
        onPointerDown={(e) => {
          if (e.pointerType !== "touch" || !onPhone()) return;
          if ((e.target as Element).closest("button")) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { from: e.clientY, by: 0 };
        }}
        onPointerMove={(e) => {
          if (!drag.current || !ref.current) return;
          drag.current.by = Math.max(0, e.clientY - drag.current.from);
          ref.current.style.transition = "none";
          ref.current.style.transform = `translateY(${drag.current.by}px)`;
        }}
        onPointerUp={release}
        onPointerCancel={release}
      >
        <h2 ref={heading} tabIndex={-1}>
          {title}
        </h2>
        <button
          type="button"
          className="icon-button"
          aria-label="סגירה"
          disabled={locked}
          onClick={close}
        >
          <X size={22} />
        </button>
      </div>
      <div className="modal-body">{children}</div>
      {footer && <div className="modal-footer">{footer}</div>}
    </dialog>
  );
}

"use client";
import { useEffect, useRef } from "react";
import { AlertCircle, Check, X } from "lucide-react";

export interface ToastMessage {
  text: string;
  error?: boolean;
  /** The next step, right where the eye already is. */
  action?: {
    label: string;
    icon?: React.ReactNode;
    href?: string;
    whatsapp?: boolean;
    onClick?: () => void;
  };
}

/*
 * What just happened, floating at the bottom of the screen. Good news leaves
 * by itself (not while she is reaching for the button in it); an error stays
 * until she closes it.
 */
export function Toast({
  toast,
  onClose,
}: {
  toast: ToastMessage | null;
  onClose: () => void;
}) {
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  const held = useRef(false);
  useEffect(() => {
    held.current = false;
    if (!toast || toast.error) return;
    const lifetime = toast.action ? 12000 : 5000;
    let lived = 0;
    const timer = setInterval(() => {
      if (!held.current) lived += 250;
      if (lived >= lifetime) close.current();
    }, 250);
    return () => clearInterval(timer);
  }, [toast]);
  const hold = {
    onPointerEnter: () => (held.current = true),
    onPointerLeave: () => (held.current = false),
    onFocus: () => (held.current = true),
    onBlur: () => (held.current = false),
  };
  const action = toast?.action;
  const content = toast && (
    <>
      <span className="toast-icon" aria-hidden="true">
        {toast.error ? (
          <AlertCircle size={20} />
        ) : (
          <Check size={18} strokeWidth={3} />
        )}
      </span>
      <p>{toast.text}</p>
      {action &&
        (action.href ? (
          <a
            className={`toast-action ${action.whatsapp ? "is-whatsapp" : ""}`}
            href={action.href}
            target="_blank"
            rel="noreferrer"
            onClick={action.onClick}
          >
            {action.icon}
            {action.label}
          </a>
        ) : (
          <button
            type="button"
            className="toast-action"
            onClick={action.onClick}
          >
            {action.icon}
            {action.label}
          </button>
        ))}
      <button
        type="button"
        className="toast-close"
        aria-label="סגירת ההודעה"
        onClick={onClose}
      >
        <X size={18} />
      </button>
    </>
  );
  return (
    <div className="toast-region">
      <div role="status">
        {toast && !toast.error && (
          <div className="toast" key={toast.text} {...hold}>
            {content}
          </div>
        )}
      </div>
      {toast?.error && (
        <div className="toast error-message" role="alert" key={toast.text}>
          {content}
        </div>
      )}
    </div>
  );
}

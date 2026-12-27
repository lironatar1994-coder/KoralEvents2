"use client";
import { Loader2 } from "lucide-react";
import { Modal } from "./Modal";

export interface Question {
  title: string;
  /** What will happen, in one or two short sentences. */
  body: React.ReactNode;
  confirm: string;
  /** The way back. Named too, so nobody has to guess what "cancel" cancels. */
  keep?: string;
  danger?: boolean;
  icon?: React.ReactNode;
}

/* The site's own "are you sure": a question, what will happen, a named button. */
export function ConfirmDialog({
  question,
  busy = false,
  progress,
  error,
  onConfirm,
  onClose,
}: {
  question: Question;
  busy?: boolean;
  progress?: { done: number; total: number } | null;
  error?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { title, body, confirm, keep, danger, icon } = question;
  return (
    <Modal
      title={title}
      onClose={onClose}
      locked={busy}
      className={`confirm-sheet ${danger ? "is-danger" : ""}`}
      footer={
        <>
          {error && (
            <p className="error-message" role="alert">
              {error}
            </p>
          )}
          <div className="confirm-actions">
            <button
              type="button"
              className={`button ${danger ? "danger-button" : "gold-button"}`}
              data-autofocus={danger ? undefined : true}
              disabled={busy}
              onClick={onConfirm}
            >
              {busy ? <Loader2 className="spin" size={18} /> : icon}
              {confirm}
            </button>
            <button
              type="button"
              className="button outline-button"
              data-autofocus={danger ? true : undefined}
              disabled={busy}
              onClick={onClose}
            >
              {keep || "לא עכשיו"}
            </button>
          </div>
        </>
      }
    >
      <div className="confirm-body">{body}</div>
      {progress && (
        <div className="confirm-progress" role="status">
          <span>
            מאשרת {Math.min(progress.done + 1, progress.total)} מתוך{" "}
            {progress.total}
          </span>
          <progress value={progress.done} max={progress.total} />
        </div>
      )}
    </Modal>
  );
}

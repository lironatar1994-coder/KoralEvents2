"use client";
import { appPath } from "@/lib/paths";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
export function LoginForm({ next = "/admin" }: { next?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return (
    <form
      method="post"
      className="login-form"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const password = new FormData(e.currentTarget).get("password");
        try {
          const r = await fetch(appPath("/api/auth/login"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ password }),
          });
          if (r.ok) {
            // Stay busy until the next page is here.
            router.replace(next);
            router.refresh();
            return;
          }
          setError(
            r.status === 401
              ? "הסיסמה לא נכונה. אפשר ללחוץ על העין, לראות מה כתבת ולנסות שוב."
              : (await r.json()).error,
          );
        } catch {
          setError("לא הצלחנו להתחבר. בדקי את החיבור לאינטרנט ונסי שוב.");
        }
        setBusy(false);
        input.current?.select();
      }}
    >
      <label htmlFor="password">הסיסמה שלך</label>
      <div className="password-input">
        <input
          ref={input}
          id="password"
          name="password"
          type={show ? "text" : "password"}
          dir="ltr"
          autoComplete="current-password"
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "login-error" : undefined}
          onChange={() => setError("")}
          required
          maxLength={200}
        />
        <button
          type="button"
          className="icon-button"
          aria-label={show ? "הסתרת סיסמה" : "הצגת סיסמה"}
          onClick={() => setShow(!show)}
        >
          {show ? <EyeOff size={20} /> : <Eye size={20} />}
        </button>
      </div>
      {error && (
        <p role="alert" id="login-error" className="login-error">
          {error}
        </p>
      )}
      <button
        className="button gold-button full-width"
        disabled={!ready || busy}
      >
        {busy ? "נכנסת…" : "כניסה לניהול"}
        <ArrowLeft size={18} />
      </button>
      <p className="login-note">נשארת מחוברת במכשיר הזה 30 יום.</p>
    </form>
  );
}

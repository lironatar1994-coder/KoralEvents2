import { Clock3 } from "lucide-react";
import { Spark } from "./Brand";

export function SuccessCheck({ waitlist = false }: { waitlist?: boolean }) {
  return (
    <span
      className={`success-icon${waitlist ? " is-waitlist" : ""}`}
      aria-hidden="true"
    >
      {waitlist ? (
        <Clock3 />
      ) : (
        <>
          <svg viewBox="0 0 52 52" className="success-mark">
            <circle className="success-ring" cx="26" cy="26" r="24" />
            <path className="success-check" d="M15 27.5l7.5 7.5L37 18" />
          </svg>
          <span className="success-sparks">
            {Array.from({ length: 8 }, (_, i) => (
              <i key={i} style={{ "--i": i } as React.CSSProperties}>
                <Spark />
              </i>
            ))}
          </span>
        </>
      )}
    </span>
  );
}

"use client";
import { appPath } from "@/lib/paths";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Upload } from "lucide-react";

const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MB = 1024 * 1024;

/* Phone photos can be heavier than the server accepts. Rather than sending
   her to find a smaller one, shrink it here to the size the site uses. */
async function lighten(file: File): Promise<File> {
  if (file.size < 4 * MB) return file;
  try {
    const picture = await createImageBitmap(file);
    const scale = Math.min(1, 2400 / picture.width, 3200 / picture.height);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const ink = canvas.getContext("2d")!;
    ink.fillStyle = "#fff";
    ink.fillRect(0, 0, canvas.width, canvas.height);
    ink.drawImage(picture, 0, 0, canvas.width, canvas.height);
    picture.close();
    const blob = await new Promise<Blob | null>((done) =>
      canvas.toBlob(done, "image/jpeg", 0.9),
    );
    return blob && blob.size < file.size
      ? new File([blob], "photo.jpg", { type: "image/jpeg" })
      : file;
  } catch {
    return file;
  }
}

/* XMLHttpRequest, because fetch cannot report how much was sent. */
function send(file: File, onProgress: (percent: number) => void) {
  return new Promise<string>((resolve, reject) => {
    const data = new FormData();
    data.set("file", file);
    const request = new XMLHttpRequest();
    request.open("POST", appPath("/api/admin/upload"));
    request.upload.onprogress = (e) => {
      if (e.lengthComputable)
        onProgress(Math.round((e.loaded / e.total) * 100));
    };
    request.onload = () => {
      try {
        const result = JSON.parse(request.responseText);
        if (request.status === 200 && result.url) return resolve(result.url);
        reject(Error(result.error));
      } catch {
        reject(Error());
      }
    };
    request.onerror = () =>
      reject(Error("ההעלאה נקטעה. בדקי את החיבור לאינטרנט ונסי שוב."));
    request.send(data);
  });
}

export function ImageUpload({
  value,
  fit = "cover",
  alt,
  wide = false,
  disabled = false,
  error,
  onError,
  onBusy,
  onChange,
  children,
}: {
  value: string;
  fit?: "cover" | "contain";
  alt: string;
  wide?: boolean;
  disabled?: boolean;
  error: string;
  onError: (message: string) => void;
  onBusy: (busy: boolean) => void;
  onChange: (url: string) => void;
  /** What the empty zone says. */
  children: React.ReactNode;
}) {
  const [over, setOver] = useState(false);
  const [percent, setPercent] = useState<number | null>(null);
  /* Her picture shows at once, from the phone, while it is still going up. */
  const [local, setLocal] = useState("");
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  useEffect(() => () => URL.revokeObjectURL(local), [local]);
  async function upload(file?: File) {
    if (!file || percent !== null) return;
    onError("");
    if (!TYPES.includes(file.type)) {
      onError("את הקובץ הזה אי אפשר להציג באתר. בחרי תמונת JPG, PNG או WebP.");
      return;
    }
    onBusy(true);
    setPercent(0);
    setLocal(URL.createObjectURL(file));
    try {
      const light = await lighten(file);
      if (light.size > 10 * MB)
        throw Error("התמונה כבדה מדי. נסי תמונה אחרת, עד 10MB.");
      const url = await send(light, setPercent);
      if (alive.current) onChange(url);
    } catch (e) {
      onError(
        (e as Error).message || "התמונה לא עלתה. נסי שוב, או בחרי תמונה אחרת.",
      );
    } finally {
      setPercent(null);
      setLocal("");
      onBusy(false);
    }
  }
  const src = local || (value && appPath(value));
  const busy = percent !== null;
  return (
    <div className="upload">
      <label
        className={`upload-zone ${wide ? "is-wide" : ""} ${src ? "has-image" : ""} ${over ? "is-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          upload(e.dataTransfer.files[0]);
        }}
      >
        {src ? (
          <img src={src} alt={alt} style={{ objectFit: fit }} />
        ) : (
          <span className="upload-empty">{children}</span>
        )}
        <input
          type="file"
          accept={TYPES.join(",")}
          disabled={disabled || busy}
          onChange={(e) => {
            upload(e.target.files?.[0]);
            // The same file can be chosen again after an error.
            e.target.value = "";
          }}
        />
        {src && !busy && (
          <span className="upload-replace">
            <Upload size={16} /> החלפת תמונה
          </span>
        )}
        {over && (
          <span className="upload-overlay">
            <ImagePlus size={24} /> משחררים כאן
          </span>
        )}
        {busy && (
          <span className="upload-progress" role="status">
            <span>
              {percent < 100
                ? `מעלה את התמונה… ${percent}%`
                : "עוד רגע, מכינה את התמונה…"}
            </span>
            <i aria-hidden="true">
              <i style={{ width: `${Math.max(4, percent)}%` }} />
            </i>
          </span>
        )}
      </label>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

import { appPath } from "./paths";

/** Absolute public address of a page, for canonical links, the sitemap and structured data. */
export function siteUrl(path = "/"): string {
  const url = new URL(
    appPath(path),
    process.env.APP_ORIGIN || "http://localhost:3000",
  ).href;
  return path === "/" ? url.replace(/\/$/, "") : url;
}
export const SITE_NAME = "אישה לאישה מלכה";

/** JSON for a <script type="application/ld+json"> tag; "<" is escaped so event text can never close it. */
export const jsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

import type { MetadataRoute } from "next";
import { appPath } from "@/lib/paths";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";
/* The home and event pages are open to search engines. Management, tickets and
   the door stay out; those pages are also marked noindex. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: appPath("/"),
      disallow: ["/admin", "/tickets/", "/checkin/"].map(appPath),
    },
    sitemap: siteUrl("/sitemap.xml"),
  };
}

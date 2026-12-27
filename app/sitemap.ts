import type { MetadataRoute } from "next";
import { getEvents } from "@/lib/events";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    { url: siteUrl() },
    ...(await getEvents()).map((e) => ({
      url: siteUrl(`/events/${encodeURIComponent(e.id)}`),
    })),
  ];
}

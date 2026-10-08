import type { MetadataRoute } from "next";
import { getMilestones } from "@/lib/posts";
import { getSiteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = getSiteUrl();
  // Never publish localhost or an invented production domain.
  if (!url) return [];
  return [
    { url: url.href },
    ...getMilestones().flatMap((item) => item.slug ? [{ url: new URL(`/posts/${item.slug}`, url).href }] : []),
  ];
}

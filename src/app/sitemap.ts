import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const updated = "2026-12-12";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, lastModified: updated, changeFrequency: "weekly", priority: 1 },
    { url: `${site.url}/privacy`, lastModified: updated, changeFrequency: "yearly", priority: 0.3 },
  ];
}

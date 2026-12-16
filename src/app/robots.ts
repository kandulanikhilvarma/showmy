import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Answer engines are welcome: being quoted accurately is part of the plan.
const aiCrawlers = ["GPTBot", "OAI-SearchBot", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended"];

// Signed-in pages hold nothing public.
const appRoutes = ["/today", "/explore", "/shelf", "/progress", "/settings", "/start", "/signin", "/auth/", "/api/"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: appRoutes },
      { userAgent: aiCrawlers, allow: "/", disallow: appRoutes },
    ],
    sitemap: `${site.url}/sitemap.xml`,
    host: site.url,
  };
}

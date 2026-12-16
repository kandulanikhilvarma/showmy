import { collectForPath } from "@/lib/ingest";
import { savePlacements } from "@/lib/ingest-store";
import { paths } from "@/lib/site";
import { serviceClient } from "@/lib/supabase-server";

export const maxDuration = 300;

// Vercel Cron calls this once a day (see vercel.json) with the CRON_SECRET as
// a bearer token. It refreshes every path's catalogue from public sources.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const db = serviceClient();
  if (!db) return new Response("SUPABASE_SECRET_KEY is not set", { status: 503 });

  const report: Record<string, number | string> = {};
  const skipped: string[] = [];
  for (const p of paths) {
    try {
      const placed = await collectForPath(p.slug, {
        youtubeKey: process.env.YOUTUBE_API_KEY || undefined,
        openalexKey: process.env.OPENALEX_API_KEY || undefined,
        delayMs: 300,
        onError: (where) => skipped.push(where),
      });
      report[p.slug] = await savePlacements(db, p.slug, placed);
    } catch (e) {
      // A failed path keeps yesterday's catalogue; Today's five still builds.
      report[p.slug] = e instanceof Error ? e.message : "failed";
    }
  }
  if (skipped.length) console.warn("ingest skipped", skipped.length, skipped.slice(0, 10));
  return Response.json({ report, skipped: skipped.length });
}

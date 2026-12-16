import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { BOOK_SITTING_S } from "./ingest.ts";
import { addDays, localDay, pickDaily, streak, type Level, type Minutes, type RankItem } from "./ranking.ts";
import { paths } from "./site.ts";
import { userClient } from "./supabase-server.ts";

// Data access for the signed-in app. Every query runs as the person through
// RLS; nothing here can read another person's rows.

export type Viewer = { id: string; email: string | null };

export type Setup = {
  path: { slug: string; title: string; line: string };
  level: Level;
  minutes: Minutes;
  timeZone: string;
};

export type Item = {
  id: string;
  source: "youtube" | "podcast" | "book";
  kind: "video" | "episode" | "book";
  title: string;
  creator: string | null;
  url: string;
  image_url: string | null;
  duration_s: number | null;
};

export type Status = "new" | "started" | "finished" | "skipped";
export type TodayItem = Item & { stage: 1 | 2 | 3 | null; status: Status; saved: boolean };

const itemColumns = "id, source, kind, title, creator, url, image_url, duration_s";

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const db = await userClient();
  const { data } = await db.auth.getUser();
  return data.user ? { id: data.user.id, email: data.user.email ?? null } : null;
});

export async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) redirect("/signin");
  return viewer;
}

export const getSetup = cache(async (): Promise<Setup | null> => {
  const viewer = await requireViewer();
  const db = await userClient();
  const [{ data: up }, { data: profile }] = await Promise.all([
    db.from("user_paths").select("path_slug, level, minutes_per_day").eq("active", true).maybeSingle(),
    db.from("profiles").select("time_zone").eq("id", viewer.id).maybeSingle(),
  ]);
  if (!up) return null;
  const path = paths.find((p) => p.slug === up.path_slug);
  if (!path) return null;
  return {
    path,
    level: up.level as Level,
    minutes: up.minutes_per_day as Minutes,
    timeZone: (profile?.time_zone as string | undefined) ?? "UTC",
  };
});

export async function requireSetup() {
  const setup = await getSetup();
  if (!setup) redirect("/start");
  return setup;
}

async function itemsByIds(ids: string[]): Promise<Map<string, Item>> {
  if (ids.length === 0) return new Map();
  const db = await userClient();
  const { data, error } = await db.from("items").select(itemColumns).in("id", ids);
  if (error) throw new Error(error.message);
  return new Map((data as Item[]).map((i) => [i.id, i]));
}

async function buildDailySet(viewerId: string, setup: Setup, day: string): Promise<string[]> {
  const db = await userClient();
  const [candidates, events, recent, shelf] = await Promise.all([
    db
      .from("path_items")
      .select("item_id, stage, score, items(kind, duration_s, published_at)")
      .eq("path_slug", setup.path.slug)
      .order("score", { ascending: false })
      .limit(1000),
    db.from("progress_events").select("item_id, event").order("at", { ascending: false }).limit(1000),
    db.from("daily_sets").select("item_ids").gte("day", addDays(day, -7)).lt("day", day),
    db.from("shelf_items").select("item_id").order("saved_at", { ascending: false }).limit(5),
  ]);
  if (candidates.error) throw new Error(candidates.error.message);

  type Row = {
    item_id: string;
    stage: 1 | 2 | 3;
    score: number;
    items: { kind: RankItem["kind"]; duration_s: number | null; published_at: string | null } | null;
  };
  const pool: RankItem[] = (candidates.data as unknown as Row[]).flatMap((r) =>
    r.items
      ? [
          {
            id: r.item_id,
            stage: r.stage,
            score: r.score,
            kind: r.items.kind,
            duration_s: r.items.duration_s,
            published_at: r.items.published_at,
          },
        ]
      : [],
  );

  const finished = new Set<string>();
  const skips = new Map<string, number>();
  for (const e of (events.data ?? []) as { item_id: string; event: string }[]) {
    if (e.event === "finished") finished.add(e.item_id);
    if (e.event === "skipped") skips.set(e.item_id, (skips.get(e.item_id) ?? 0) + 1);
  }
  const recentlyShown = new Set(((recent.data ?? []) as { item_ids: string[] }[]).flatMap((r) => r.item_ids));

  let ids = pickDaily(
    pool,
    { level: setup.level, minutes: setup.minutes },
    { finished, skips, recentlyShown },
    `${viewerId}:${day}`,
  );

  // Nothing new to offer (empty catalogue or all finished): fall back to the shelf.
  if (ids.length === 0) {
    ids = ((shelf.data ?? []) as { item_id: string }[]).map((s) => s.item_id).filter((id) => !finished.has(id));
  }
  if (ids.length === 0) return [];

  await db
    .from("daily_sets")
    .upsert(
      { day, path_slug: setup.path.slug, item_ids: ids },
      { onConflict: "user_id,day,path_slug", ignoreDuplicates: true },
    );
  // Read back: a parallel request may have saved its set first.
  const { data } = await db
    .from("daily_sets")
    .select("item_ids")
    .eq("day", day)
    .eq("path_slug", setup.path.slug)
    .maybeSingle();
  return (data?.item_ids as string[] | undefined) ?? ids;
}

export async function getToday() {
  const viewer = await requireViewer();
  const setup = await requireSetup();
  const day = localDay(setup.timeZone);
  const db = await userClient();

  const { data: existing } = await db
    .from("daily_sets")
    .select("item_ids")
    .eq("day", day)
    .eq("path_slug", setup.path.slug)
    .maybeSingle();
  const ids = (existing?.item_ids as string[] | undefined) ?? (await buildDailySet(viewer.id, setup, day));

  const [items, stages, events, shelf] = await Promise.all([
    itemsByIds(ids),
    ids.length
      ? db.from("path_items").select("item_id, stage").eq("path_slug", setup.path.slug).in("item_id", ids)
      : Promise.resolve({ data: [] }),
    ids.length
      ? db.from("progress_events").select("item_id, event, at").in("item_id", ids).order("at", { ascending: true })
      : Promise.resolve({ data: [] }),
    ids.length ? db.from("shelf_items").select("item_id").in("item_id", ids) : Promise.resolve({ data: [] }),
  ]);

  const stageOf = new Map(
    ((stages.data ?? []) as { item_id: string; stage: 1 | 2 | 3 }[]).map((s) => [s.item_id, s.stage]),
  );
  const status = new Map<string, Status>();
  for (const e of (events.data ?? []) as { item_id: string; event: Status }[]) {
    // Finished is final; otherwise the latest event wins.
    if (status.get(e.item_id) !== "finished") status.set(e.item_id, e.event);
  }
  const saved = new Set(((shelf.data ?? []) as { item_id: string }[]).map((s) => s.item_id));

  const list: TodayItem[] = ids.flatMap((id) => {
    const item = items.get(id);
    return item
      ? [{ ...item, stage: stageOf.get(id) ?? null, status: status.get(id) ?? "new", saved: saved.has(id) }]
      : [];
  });
  return { setup, day, items: list };
}

export async function getShelf() {
  await requireViewer();
  const db = await userClient();
  const { data, error } = await db
    .from("shelf_items")
    .select("item_id, saved_at")
    .order("saved_at", { ascending: false });
  if (error) throw new Error(error.message);
  const rows = data as { item_id: string; saved_at: string }[];
  const ids = rows.map((r) => r.item_id);
  const [items, events] = await Promise.all([
    itemsByIds(ids),
    ids.length
      ? db.from("progress_events").select("item_id").eq("event", "finished").in("item_id", ids)
      : Promise.resolve({ data: [] }),
  ]);
  const finished = new Set(((events.data ?? []) as { item_id: string }[]).map((e) => e.item_id));
  return rows.flatMap((r) => {
    const item = items.get(r.item_id);
    return item ? [{ ...item, savedAt: r.saved_at, finished: finished.has(item.id) }] : [];
  });
}

export async function getProgress() {
  await requireViewer();
  const setup = await getSetup();
  const timeZone = setup?.timeZone ?? "UTC";
  const db = await userClient();
  const { data, error } = await db
    .from("progress_events")
    .select("item_id, path_slug, event, at, items(duration_s, kind)")
    .eq("event", "finished")
    .order("at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);

  type Row = {
    item_id: string;
    path_slug: string | null;
    at: string;
    items: { duration_s: number | null; kind: string } | null;
  };
  const rows = data as unknown as Row[];
  const today = localDay(timeZone);
  const days = new Set(rows.map((r) => localDay(timeZone, new Date(r.at))));

  const perPath = new Map<string, { finished: number; seconds: number }>();
  const seen = new Set<string>();
  for (const r of rows) {
    // Count each item once, even if it was finished twice.
    if (seen.has(r.item_id)) continue;
    seen.add(r.item_id);
    const key = r.path_slug ?? "other";
    const p = perPath.get(key) ?? { finished: 0, seconds: 0 };
    p.finished += 1;
    p.seconds += r.items?.duration_s ?? BOOK_SITTING_S;
    perPath.set(key, p);
  }

  const last28 = Array.from({ length: 28 }, (_, i) => addDays(today, i - 27)).map((d) => ({
    day: d,
    done: days.has(d),
  }));
  const byPath = [...perPath.entries()]
    .map(([slug, v]) => ({ slug, title: paths.find((p) => p.slug === slug)?.title ?? "Other", ...v }))
    .sort((a, b) => b.finished - a.finished);

  return {
    activeSlug: setup?.path.slug ?? null,
    streak: streak(days, today),
    totalFinished: seen.size,
    totalMinutes: Math.round(byPath.reduce((s, p) => s + p.seconds, 0) / 60),
    byPath,
    last28,
  };
}

export async function getAccount() {
  const viewer = await requireViewer();
  const setup = await getSetup();
  return { email: viewer.email, setup };
}

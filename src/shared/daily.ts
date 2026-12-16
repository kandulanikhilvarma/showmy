import type { SupabaseClient } from "@supabase/supabase-js";
import type { PathChoice } from "./input.ts";
import { paths, type Path } from "./paths.ts";
import {
  addDays,
  BOOK_SITTING_S,
  isSitting,
  itemKinds,
  localDay,
  pickDaily,
  streak,
  type History,
  type Kind,
  type Level,
  type Minutes,
  type RankItem,
} from "./ranking.ts";

// Every query behind Today, Shelf, Progress and the path choice, written once
// for both apps. Each caller passes a client signed in as the person, so RLS
// limits every query to their own rows.

export type Db = SupabaseClient;

export type Setup = {
  path: Path;
  level: Level;
  minutes: Minutes;
  timeZone: string;
  kinds: Kind[];
};

export type Item = {
  id: string;
  source: "youtube" | "podcast" | "book" | "librivox" | "openalex";
  kind: Kind;
  title: string;
  creator: string | null;
  url: string;
  image_url: string | null;
  duration_s: number | null;
};

export type Status = "new" | "started" | "finished" | "skipped";
export type TodayItem = Item & { stage: 1 | 2 | 3 | null; status: Status; saved: boolean };
export type ShelfItem = Item & { savedAt: string; finished: boolean };

export type Progress = {
  activeSlug: string | null;
  streak: number;
  totalFinished: number;
  totalMinutes: number;
  byPath: { slug: string; title: string; finished: number; seconds: number }[];
  last28: { day: string; done: boolean }[];
};

const itemColumns = "id, source, kind, title, creator, url, image_url, duration_s";

export async function loadSetup(db: Db, userId: string): Promise<Setup | null> {
  const [{ data: up }, { data: profile }] = await Promise.all([
    db.from("user_paths").select("path_slug, level, minutes_per_day").eq("active", true).maybeSingle(),
    db.from("profiles").select("time_zone, kinds").eq("id", userId).maybeSingle(),
  ]);
  if (!up) return null;
  const path = paths.find((p) => p.slug === up.path_slug);
  if (!path) return null;
  return {
    path,
    level: up.level as Level,
    minutes: up.minutes_per_day as Minutes,
    timeZone: (profile?.time_zone as string | undefined) ?? "UTC",
    kinds: ((profile?.kinds as Kind[] | undefined) ?? [...itemKinds]).filter((k) => itemKinds.includes(k)),
  };
}

async function itemsByIds(db: Db, ids: string[]): Promise<Map<string, Item>> {
  if (ids.length === 0) return new Map();
  const { data, error } = await db.from("items").select(itemColumns).in("id", ids);
  if (error) throw new Error(error.message);
  return new Map((data as Item[]).map((i) => [i.id, i]));
}

export type CandidateRow = {
  item_id: string;
  stage: 1 | 2 | 3;
  score: number;
  items: { kind: RankItem["kind"]; duration_s: number | null; published_at: string | null } | null;
};

export function toPool(rows: readonly CandidateRow[]): RankItem[] {
  return rows.flatMap((r) =>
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
}

export function toHistory(
  events: readonly { item_id: string; event: string }[],
  recent: readonly { item_ids: string[] }[],
): History {
  const finished = new Set<string>();
  const skips = new Map<string, number>();
  for (const e of events) {
    if (e.event === "finished") finished.add(e.item_id);
    if (e.event === "skipped") skips.set(e.item_id, (skips.get(e.item_id) ?? 0) + 1);
  }
  return { finished, skips, recentlyShown: new Set(recent.flatMap((r) => r.item_ids)) };
}

export async function buildDailySet(db: Db, userId: string, setup: Setup, day: string): Promise<string[]> {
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

  // Only the kinds the person asked for; if that leaves too little, everything.
  const all = toPool(candidates.data as unknown as CandidateRow[]);
  const wanted = all.filter((c) => setup.kinds.includes(c.kind));
  const pool = wanted.length >= 5 ? wanted : all;
  const history = toHistory(
    (events.data ?? []) as { item_id: string; event: string }[],
    (recent.data ?? []) as { item_ids: string[] }[],
  );

  let ids = pickDaily(pool, { level: setup.level, minutes: setup.minutes }, history, `${userId}:${day}`);

  // Nothing new to offer (empty catalogue or all finished): fall back to the shelf.
  if (ids.length === 0) {
    ids = ((shelf.data ?? []) as { item_id: string }[])
      .map((s) => s.item_id)
      .filter((id) => !history.finished.has(id));
  }
  if (ids.length === 0) return [];

  await db
    .from("daily_sets")
    .upsert(
      { day, path_slug: setup.path.slug, item_ids: ids },
      { onConflict: "user_id,day,path_slug", ignoreDuplicates: true },
    );
  // Read back: the other app, or a parallel request, may have saved its set first.
  const { data } = await db
    .from("daily_sets")
    .select("item_ids")
    .eq("day", day)
    .eq("path_slug", setup.path.slug)
    .maybeSingle();
  return (data?.item_ids as string[] | undefined) ?? ids;
}

// Finished is final; otherwise the latest event wins. Events arrive oldest first.
export function foldStatus(events: readonly { item_id: string; event: Status }[]): Map<string, Status> {
  const status = new Map<string, Status>();
  for (const e of events) {
    if (status.get(e.item_id) !== "finished") status.set(e.item_id, e.event);
  }
  return status;
}

export async function loadToday(db: Db, userId: string, setup: Setup, now = new Date()) {
  const day = localDay(setup.timeZone, now);
  const { data: existing } = await db
    .from("daily_sets")
    .select("item_ids")
    .eq("day", day)
    .eq("path_slug", setup.path.slug)
    .maybeSingle();
  const ids = (existing?.item_ids as string[] | undefined) ?? (await buildDailySet(db, userId, setup, day));

  const [items, stages, events, shelf] = await Promise.all([
    itemsByIds(db, ids),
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
  const status = foldStatus((events.data ?? []) as { item_id: string; event: Status }[]);
  const saved = new Set(((shelf.data ?? []) as { item_id: string }[]).map((s) => s.item_id));

  const list: TodayItem[] = ids.flatMap((id) => {
    const item = items.get(id);
    return item
      ? [{ ...item, stage: stageOf.get(id) ?? null, status: status.get(id) ?? "new", saved: saved.has(id) }]
      : [];
  });
  return { setup, day, items: list };
}

export async function loadShelf(db: Db): Promise<ShelfItem[]> {
  const { data, error } = await db
    .from("shelf_items")
    .select("item_id, saved_at")
    .order("saved_at", { ascending: false });
  if (error) throw new Error(error.message);
  const rows = data as { item_id: string; saved_at: string }[];
  const ids = rows.map((r) => r.item_id);
  const [items, events] = await Promise.all([
    itemsByIds(db, ids),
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

export type FinishedRow = {
  item_id: string;
  path_slug: string | null;
  at: string;
  items: { duration_s: number | null; kind: Kind } | null;
};

// Rows are finished events, newest first.
export function summarizeProgress(
  rows: readonly FinishedRow[],
  timeZone: string,
  activeSlug: string | null,
  now = new Date(),
): Progress {
  const today = localDay(timeZone, now);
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
    const kind = r.items?.kind;
    p.seconds += kind && !isSitting(kind) ? (r.items?.duration_s ?? BOOK_SITTING_S) : BOOK_SITTING_S;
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
    activeSlug,
    streak: streak(days, today),
    totalFinished: seen.size,
    totalMinutes: Math.round(byPath.reduce((s, p) => s + p.seconds, 0) / 60),
    byPath,
    last28,
  };
}

export async function loadProgress(db: Db, setup: Setup | null, now = new Date()): Promise<Progress> {
  const { data, error } = await db
    .from("progress_events")
    .select("item_id, path_slug, event, at, items(duration_s, kind)")
    .eq("event", "finished")
    .order("at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return summarizeProgress(data as unknown as FinishedRow[], setup?.timeZone ?? "UTC", setup?.path.slug ?? null, now);
}

// Explore: a path's whole catalogue, filterable, for picking by hand.

export const EXPLORE_PAGE = 24;

export type ExploreFilter = {
  slug: string;
  kind: Kind | null;
  stage: 1 | 2 | 3 | null;
  page: number;
};
export type ExploreItem = Item & {
  stage: 1 | 2 | 3;
  status: Status;
  saved: boolean;
};

export async function loadExplore(db: Db, filter: ExploreFilter) {
  const from = (filter.page - 1) * EXPLORE_PAGE;
  let query = db
    .from("path_items")
    .select(`stage, score, items!inner(${itemColumns})`, { count: "exact" })
    .eq("path_slug", filter.slug);
  if (filter.kind) query = query.eq("items.kind", filter.kind);
  if (filter.stage) query = query.eq("stage", filter.stage);
  const { data, count, error } = await query
    .order("stage", { ascending: true })
    .order("score", { ascending: false })
    .order("item_id", { ascending: true })
    .range(from, from + EXPLORE_PAGE - 1);
  if (error) throw new Error(error.message);

  const rows = data as unknown as { stage: 1 | 2 | 3; items: Item }[];
  const ids = rows.map((r) => r.items.id);
  const [events, shelf] = await Promise.all([
    ids.length
      ? db.from("progress_events").select("item_id, event, at").in("item_id", ids).order("at", { ascending: true })
      : Promise.resolve({ data: [] }),
    ids.length ? db.from("shelf_items").select("item_id").in("item_id", ids) : Promise.resolve({ data: [] }),
  ]);
  const status = foldStatus((events.data ?? []) as { item_id: string; event: Status }[]);
  const saved = new Set(((shelf.data ?? []) as { item_id: string }[]).map((s) => s.item_id));
  const items: ExploreItem[] = rows.map((r) => ({
    ...r.items,
    stage: r.stage,
    status: status.get(r.items.id) ?? "new",
    saved: saved.has(r.items.id),
  }));
  return {
    items,
    total: count ?? items.length,
    pages: Math.max(1, Math.ceil((count ?? 0) / EXPLORE_PAGE)),
  };
}

// Writes. Callers parse their input with src/shared/input.ts first.

export async function saveKinds(db: Db, userId: string, kinds: readonly Kind[]) {
  const { error } = await db.from("profiles").upsert({ id: userId, kinds });
  return error;
}

export async function savePathChoice(db: Db, userId: string, choice: PathChoice) {
  const { path, level, minutes, timeZone } = choice;
  const profile = await db.from("profiles").upsert({ id: userId, time_zone: timeZone });
  // Only one path is active at a time; earlier paths and their progress are kept.
  const off = await db.from("user_paths").update({ active: false }).neq("path_slug", path);
  const on = await db
    .from("user_paths")
    .upsert({ path_slug: path, level, minutes_per_day: minutes, active: true }, { onConflict: "user_id,path_slug" });
  return profile.error ?? off.error ?? on.error ?? null;
}

export async function recordEvent(
  db: Db,
  itemId: string,
  event: "started" | "finished" | "skipped",
  pathSlug: string | null,
) {
  const { error } = await db.from("progress_events").insert({ item_id: itemId, event, path_slug: pathSlug });
  return error;
}

export async function setSaved(db: Db, itemId: string, saved: boolean) {
  const { error } = saved
    ? await db.from("shelf_items").upsert({ item_id: itemId }, { onConflict: "user_id,item_id" })
    : await db.from("shelf_items").delete().eq("item_id", itemId);
  return error;
}

export async function deleteMyAccount(db: Db) {
  const { error } = await db.rpc("delete_my_account");
  return error;
}

// Ranking v1 is rules, not a model: stage by level, then the source's own
// ranking, freshness and duration fit, minus anything skipped. Finished items
// and items skipped twice never come back.

// A book is read across days; we plan for one 20-minute sitting. Audiobooks
// and papers are the same: one sitting of a longer work.
export const BOOK_SITTING_S = 20 * 60;

export const itemKinds = ["video", "episode", "book", "audiobook", "paper"] as const;
export type Kind = (typeof itemKinds)[number];

export const isSitting = (kind: Kind) => kind === "book" || kind === "audiobook" || kind === "paper";

export type Level = "new" | "some" | "deep";
export type Minutes = 15 | 30 | 60;

export type RankItem = {
  id: string;
  stage: 1 | 2 | 3;
  score: number;
  kind: Kind;
  duration_s: number | null;
  published_at: string | null;
};

export type History = {
  finished: ReadonlySet<string>;
  skips: ReadonlyMap<string, number>;
  recentlyShown: ReadonlySet<string>;
};

export const DAILY_COUNT = 5;

// Which stages fill the five slots, by how far along someone already is.
export const stageMix: Record<Level, readonly (1 | 2 | 3)[]> = {
  new: [1, 1, 1, 2, 2],
  some: [1, 2, 2, 2, 3],
  deep: [2, 2, 3, 3, 3],
};

// Longest single pick that still fits comfortably in a day's time.
const comfortableLength: Record<Minutes, number> = { 15: 20 * 60, 30: 40 * 60, 60: 75 * 60 };

const YEAR_MS = 365 * 24 * 3600 * 1000;

export function freshness(item: RankItem, now: Date): number {
  if (isSitting(item.kind) || !item.published_at) return 0.5;
  const age = (now.getTime() - Date.parse(item.published_at)) / YEAR_MS;
  if (!Number.isFinite(age)) return 0.5;
  return Math.max(0, Math.min(1, 1 - age / 5));
}

export function durationFit(item: RankItem, minutes: Minutes): number {
  const d = isSitting(item.kind) ? BOOK_SITTING_S : (item.duration_s ?? BOOK_SITTING_S);
  const max = comfortableLength[minutes];
  return d <= max ? 1 : Math.max(0, 1 - (d - max) / max);
}

// Stable pseudo-random value in [0, 1) so the same day gives the same set,
// and different days or people get some variety.
export function jitter(seed: string, id: string): number {
  let h = 0x811c9dc5;
  for (const ch of `${seed}:${id}`) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0) / 2 ** 32;
}

export function value(item: RankItem, minutes: Minutes, history: History, seed: string, now: Date): number {
  const skipped = history.skips.get(item.id) ?? 0;
  return (
    item.score * 0.5 +
    freshness(item, now) * 0.15 +
    durationFit(item, minutes) * 0.2 +
    jitter(seed, item.id) * 0.15 -
    (skipped > 0 ? 0.3 : 0)
  );
}

export function pickDaily(
  candidates: readonly RankItem[],
  prefs: { level: Level; minutes: Minutes },
  history: History,
  seed: string,
  now = new Date(),
): string[] {
  const usable = candidates.filter((c) => !history.finished.has(c.id) && (history.skips.get(c.id) ?? 0) < 2);
  const fresh = usable.filter((c) => !history.recentlyShown.has(c.id));
  // Prefer things not shown this week; fall back to repeats rather than an empty day.
  const pool = fresh.length >= DAILY_COUNT ? fresh : usable;

  const scored = pool
    .map((c) => ({ c, v: value(c, prefs.minutes, history, seed, now) }))
    .sort((a, b) => b.v - a.v);

  const chosen: { c: RankItem; v: number }[] = [];
  const kindCount = new Map<string, number>();
  const take = (pred: (c: RankItem) => boolean) => {
    const hit = scored.find((s) => !chosen.includes(s) && pred(s.c));
    if (!hit) return false;
    chosen.push(hit);
    kindCount.set(hit.c.kind, (kindCount.get(hit.c.kind) ?? 0) + 1);
    return true;
  };
  const varied = (c: RankItem) => (kindCount.get(c.kind) ?? 0) < 2;

  for (const stage of stageMix[prefs.level]) {
    if (chosen.length >= DAILY_COUNT) break;
    // Fall back step by step: same stage and kind mix, same stage, next stage, anything.
    const fallbacks = [
      (c: RankItem) => c.stage === stage && varied(c),
      (c: RankItem) => c.stage === stage,
      (c: RankItem) => Math.abs(c.stage - stage) === 1,
      () => true,
    ];
    fallbacks.some((f) => take(f));
  }

  // Foundations first, then depth.
  return chosen.sort((a, b) => a.c.stage - b.c.stage || b.v - a.v).map((s) => s.c.id);
}

// Calendar day in the person's time zone, as YYYY-MM-DD. Built from parts so
// Node and the phone's JavaScript engine agree whatever their locale data says.
export function localDay(timeZone: string, now = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(now);
    const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
    const day = `${get("year")}-${get("month")}-${get("day")}`;
    return /^\d{4}-\d{2}-\d{2}$/.test(day) ? day : now.toISOString().slice(0, 10);
  } catch {
    return now.toISOString().slice(0, 10);
  }
}

export function addDays(day: string, n: number): string {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

// Consecutive days with at least one finished pick, ending today or yesterday.
// Missing today does not break a streak until the day is over.
export function streak(finishedDays: ReadonlySet<string>, today: string): number {
  let day = finishedDays.has(today) ? today : addDays(today, -1);
  let n = 0;
  while (finishedDays.has(day)) {
    n++;
    day = addDays(day, -1);
  }
  return n;
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { addDays, durationFit, localDay, pickDaily, streak, type History, type RankItem } from "./ranking.ts";

const now = new Date("2026-12-13T08:00:00Z");
const empty: History = { finished: new Set(), skips: new Map(), recentlyShown: new Set() };

function item(id: string, stage: 1 | 2 | 3, kind: RankItem["kind"] = "episode", extra: Partial<RankItem> = {}): RankItem {
  return { id, stage, kind, score: 0.5, duration_s: 20 * 60, published_at: "2026-10-01T00:00:00Z", ...extra };
}

const pool = [
  item("a1", 1), item("a2", 1, "book"), item("a3", 1, "video"), item("a4", 1),
  item("b1", 2), item("b2", 2, "book"), item("b3", 2, "video"), item("b4", 2),
  item("c1", 3), item("c2", 3, "book"), item("c3", 3, "video"), item("c4", 3),
];

const stageOf = (id: string) => pool.find((p) => p.id === id)!.stage;

test("picks five, ordered from foundations to depth", () => {
  const ids = pickDaily(pool, { level: "some", minutes: 30 }, empty, "u:2026-12-13", now);
  assert.equal(ids.length, 5);
  const stages = ids.map(stageOf);
  assert.deepEqual(stages, [...stages].sort());
});

test("level sets the stage mix", () => {
  const beginner = pickDaily(pool, { level: "new", minutes: 30 }, empty, "s", now).map(stageOf);
  const deep = pickDaily(pool, { level: "deep", minutes: 30 }, empty, "s", now).map(stageOf);
  assert.equal(beginner.filter((s) => s === 1).length, 3);
  assert.equal(deep.filter((s) => s === 3).length, 3);
  assert.ok(!deep.includes(1));
});

test("never repeats finished items or items skipped twice", () => {
  const history: History = {
    finished: new Set(["a1", "b1"]),
    skips: new Map([["a2", 2]]),
    recentlyShown: new Set(),
  };
  const ids = pickDaily(pool, { level: "new", minutes: 30 }, history, "s", now);
  for (const banned of ["a1", "b1", "a2"]) assert.ok(!ids.includes(banned));
});

test("prefers items not shown this week, but never returns an empty day", () => {
  const recent = new Set(pool.map((p) => p.id).filter((id) => id !== "c4"));
  const ids = pickDaily(pool, { level: "some", minutes: 30 }, { ...empty, recentlyShown: recent }, "s", now);
  assert.equal(ids.length, 5);
});

test("mixes kinds when it can", () => {
  const ids = pickDaily(pool, { level: "some", minutes: 30 }, empty, "s", now);
  const kinds = ids.map((id) => pool.find((p) => p.id === id)!.kind);
  for (const k of new Set(kinds)) assert.ok(kinds.filter((x) => x === k).length <= 2);
});

test("same seed gives the same set", () => {
  const a = pickDaily(pool, { level: "some", minutes: 30 }, empty, "u:2026-12-13", now);
  const b = pickDaily(pool, { level: "some", minutes: 30 }, empty, "u:2026-12-13", now);
  assert.deepEqual(a, b);
});

test("returns fewer than five when the catalogue is small", () => {
  assert.deepEqual(pickDaily([item("x", 1)], { level: "new", minutes: 15 }, empty, "s", now), ["x"]);
  assert.deepEqual(pickDaily([], { level: "new", minutes: 15 }, empty, "s", now), []);
});

test("long picks fit worse on a short day", () => {
  const long = item("l", 1, "episode", { duration_s: 60 * 60 });
  assert.ok(durationFit(long, 15) < durationFit(long, 60));
  assert.equal(durationFit(item("s", 1), 15), 1);
});

test("local day follows the person's time zone", () => {
  const lateUtc = new Date("2026-12-13T20:00:00Z");
  assert.equal(localDay("Asia/Kolkata", lateUtc), "2026-12-14");
  assert.equal(localDay("Europe/Berlin", lateUtc), "2026-12-13");
  assert.equal(localDay("Not/AZone", lateUtc), "2026-12-13");
});

test("streak counts consecutive days and survives an unfinished today", () => {
  const today = "2026-12-13";
  assert.equal(streak(new Set([today, addDays(today, -1), addDays(today, -2)]), today), 3);
  assert.equal(streak(new Set([addDays(today, -1), addDays(today, -2)]), today), 2);
  assert.equal(streak(new Set([addDays(today, -2)]), today), 0);
  assert.equal(streak(new Set(), today), 0);
});

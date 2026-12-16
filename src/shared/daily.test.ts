import { test } from "node:test";
import assert from "node:assert/strict";
import { foldStatus, summarizeProgress, toHistory, toPool, type FinishedRow } from "./daily.ts";
import { BOOK_SITTING_S } from "./ranking.ts";

test("pool keeps only rows whose item still exists", () => {
  const pool = toPool([
    { item_id: "a", stage: 1, score: 0.9, items: { kind: "video", duration_s: 600, published_at: null } },
    { item_id: "b", stage: 2, score: 0.5, items: null },
  ]);
  assert.deepEqual(pool, [{ id: "a", stage: 1, score: 0.9, kind: "video", duration_s: 600, published_at: null }]);
});

test("history counts finishes, skips and the last week's sets", () => {
  const h = toHistory(
    [
      { item_id: "a", event: "finished" },
      { item_id: "b", event: "skipped" },
      { item_id: "b", event: "skipped" },
      { item_id: "c", event: "started" },
    ],
    [{ item_ids: ["x", "y"] }, { item_ids: ["y", "z"] }],
  );
  assert.deepEqual([...h.finished], ["a"]);
  assert.equal(h.skips.get("b"), 2);
  assert.equal(h.skips.has("c"), false);
  assert.deepEqual([...h.recentlyShown].sort(), ["x", "y", "z"]);
});

test("finished is final, otherwise the latest event wins", () => {
  const s = foldStatus([
    { item_id: "a", event: "started" },
    { item_id: "a", event: "finished" },
    { item_id: "a", event: "skipped" },
    { item_id: "b", event: "started" },
    { item_id: "b", event: "skipped" },
  ]);
  assert.equal(s.get("a"), "finished");
  assert.equal(s.get("b"), "skipped");
});

test("progress counts each item once and books as one sitting", () => {
  const now = new Date("2026-12-16T10:00:00Z");
  const rows: FinishedRow[] = [
    { item_id: "a", path_slug: "founder", at: "2026-12-16T09:00:00Z", items: { duration_s: 600, kind: "video" } },
    { item_id: "a", path_slug: "founder", at: "2026-12-15T09:00:00Z", items: { duration_s: 600, kind: "video" } },
    { item_id: "b", path_slug: "founder", at: "2026-12-15T08:00:00Z", items: { duration_s: null, kind: "book" } },
    { item_id: "c", path_slug: null, at: "2026-12-10T08:00:00Z", items: null },
  ];
  const p = summarizeProgress(rows, "UTC", "founder", now);
  assert.equal(p.totalFinished, 3);
  assert.equal(p.streak, 2);
  assert.equal(p.activeSlug, "founder");
  assert.deepEqual(
    p.byPath.map((r) => [r.slug, r.title, r.finished, r.seconds]),
    [
      ["founder", "Founder", 2, 600 + BOOK_SITTING_S],
      ["other", "Other", 1, BOOK_SITTING_S],
    ],
  );
  assert.equal(p.totalMinutes, Math.round((600 + 2 * BOOK_SITTING_S) / 60));
  assert.equal(p.last28.length, 28);
  assert.equal(p.last28.at(-1)?.day, "2026-12-16");
  assert.equal(p.last28.filter((d) => d.done).length, 3);
});

test("the day boundary follows the person's time zone", () => {
  const now = new Date("2026-12-16T20:00:00Z");
  const rows: FinishedRow[] = [
    { item_id: "a", path_slug: "founder", at: "2026-12-16T19:00:00Z", items: { duration_s: 60, kind: "video" } },
  ];
  assert.equal(summarizeProgress(rows, "Asia/Kolkata", null, now).last28.at(-1)?.day, "2026-12-17");
  assert.equal(summarizeProgress(rows, "Asia/Kolkata", null, now).last28.at(-1)?.done, true);
});

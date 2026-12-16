import { test } from "node:test";
import assert from "node:assert/strict";
import { bookQuery, collectForPath, decodeEntities, normalizeBook, normalizePodcast, parseIsoDuration, positionScore } from "./ingest.ts";

const episode = {
  trackId: 1000791589130,
  trackName: "How to run customer discovery",
  collectionName: "The Physics of Startups",
  trackViewUrl: "https://podcasts.apple.com/us/podcast/x/id1?i=1000791589130",
  artworkUrl600: "https://is1-ssl.mzstatic.com/a.jpg",
  trackTimeMillis: 2_467_000,
  releaseDate: "2026-09-25T08:00:00Z",
  contentAdvisoryRating: "Clean",
};

test("normalises a podcast episode", () => {
  const c = normalizePodcast(episode);
  assert.ok(c);
  assert.equal(c.source, "podcast");
  assert.equal(c.external_id, "1000791589130");
  assert.equal(c.duration_s, 2467);
  assert.equal(c.creator, "The Physics of Startups");
});

test("drops explicit, too short, too long and malformed episodes", () => {
  assert.equal(normalizePodcast({ ...episode, contentAdvisoryRating: "Explicit" }), null);
  assert.equal(normalizePodcast({ ...episode, trackTimeMillis: 60_000 }), null);
  assert.equal(normalizePodcast({ ...episode, trackTimeMillis: 3 * 3600_000 }), null);
  assert.equal(normalizePodcast({ ...episode, trackViewUrl: "http://insecure.example" }), null);
  assert.equal(normalizePodcast({ trackName: "no id" }), null);
});

const doc = {
  key: "/works/OL16063674W",
  title: "Founders at Work",
  author_name: ["Jessica Livingston"],
  cover_i: 8257114,
  first_publish_year: 2007,
  language: ["eng"],
};

test("normalises a book with a cover", () => {
  const c = normalizeBook(doc);
  assert.ok(c);
  assert.equal(c.url, "https://openlibrary.org/works/OL16063674W");
  assert.equal(c.image_url, "https://covers.openlibrary.org/b/id/8257114-M.jpg");
  assert.equal(c.duration_s, null);
});

test("drops books without a cover, author or English edition", () => {
  assert.equal(normalizeBook({ ...doc, cover_i: undefined }), null);
  assert.equal(normalizeBook({ ...doc, author_name: [] }), null);
  assert.equal(normalizeBook({ ...doc, language: ["ger"] }), null);
  assert.equal(normalizeBook({ ...doc, key: "/books/OL1M" }), null);
});

test("book queries stick to one subject and leave out fiction", () => {
  const q = bookQuery('wildlife "photography"');
  assert.ok(q.startsWith('subject:"wildlife photography"'));
  assert.ok(q.includes("-subject:fiction"));
  assert.ok(q.includes('-subject:"juvenile literature"'));
});

test("parses ISO 8601 durations", () => {
  assert.equal(parseIsoDuration("PT12M3S"), 723);
  assert.equal(parseIsoDuration("PT1H"), 3600);
  assert.equal(parseIsoDuration("P1D"), null);
  assert.equal(parseIsoDuration("PT0S"), null);
});

test("decodes HTML entities in titles", () => {
  assert.equal(decodeEntities("Don&#39;t &amp; &quot;do&quot;"), `Don't & "do"`);
});

test("position score runs from 1 down", () => {
  assert.equal(positionScore(0, 10), 1);
  assert.equal(positionScore(9, 10), 0.1);
  assert.equal(positionScore(0, 1), 1);
});

test("collects per path, keeps the earliest stage, survives a failing source", async () => {
  const errors: string[] = [];
  const fake = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes("openlibrary")) return new Response("down", { status: 503 });
    return Response.json({ results: [episode] });
  }) as typeof fetch;
  const placed = await collectForPath("founder", { fetch: fake, onError: (w) => errors.push(w) });
  assert.equal(placed.length, 1);
  assert.equal(placed[0].stage, 1);
  assert.ok(errors.length > 0 && errors.every((e) => e.includes("/book/")));
});

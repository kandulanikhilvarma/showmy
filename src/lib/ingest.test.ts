import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bookQuery,
  collectForPath,
  decodeEntities,
  normalizeAudiobook,
  normalizeBook,
  normalizePaper,
  normalizePodcast,
  parseIsoDuration,
  parseRuntime,
  pickRecordings,
  positionScore,
  titleKey,
} from "./ingest.ts";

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

const recording = {
  identifier: "art_of_money_getting_librivox",
  title: "The Art of Money Getting",
  creator: ["P.T. Barnum"],
  runtime: "1:38:57",
};

test("normalises a LibriVox recording", () => {
  const c = normalizeAudiobook(recording);
  assert.ok(c);
  assert.equal(c.kind, "audiobook");
  assert.equal(c.url, "https://archive.org/details/art_of_money_getting_librivox");
  assert.equal(c.creator, "P.T. Barnum");
  assert.equal(c.duration_s, 5937);
  assert.equal(normalizeAudiobook({ ...recording, identifier: "../etc" }), null);
});

test("parses Archive runtimes", () => {
  assert.equal(parseRuntime("54:07"), 3247);
  assert.equal(parseRuntime("14:17:52"), 51472);
  assert.equal(parseRuntime("undefined"), null);
  assert.equal(parseRuntime("0:00"), null);
});

test("one recording per wanted title, versions and volumes folded", () => {
  assert.equal(titleKey("The Stones of Venice, volume 2"), "stones of venice");
  assert.equal(titleKey("Acres of Diamonds (Version 2)"), "acres of diamonds");
  assert.equal(titleKey("The Wealth of Nations - Book 1"), "wealth of nations");
  const found = [
    normalizeAudiobook({
      ...recording,
      identifier: "wealth_1",
      title: "The Wealth of Nations - Book 1",
    })!,
    normalizeAudiobook({
      ...recording,
      identifier: "wealth_4",
      title: "The Wealth of Nations, Book 4",
    })!,
    normalizeAudiobook({
      ...recording,
      identifier: "descartes_1",
      title: "Meditations on First Philosophy",
    })!,
  ];
  const picked = pickRecordings(found, ["The Wealth of Nations", "Acres of Diamonds"]);
  assert.deepEqual(
    picked.map((c) => c.external_id),
    ["wealth_1"],
  );
});

const work = {
  id: "https://openalex.org/W2100000001",
  display_name: "How are habits formed: <i>Modelling</i> habit formation in the real world",
  publication_year: 2009,
  authorships: [{ author: { display_name: "Phillippa Lally" } }, { author: { display_name: "Jane Wardle" } }],
  doi: "https://doi.org/10.1002/ejsp.674",
  best_oa_location: {
    landing_page_url: "https://discovery.ucl.ac.uk/id/eprint/10184/",
  },
};

test("normalises an open-access paper", () => {
  const c = normalizePaper(work);
  assert.ok(c);
  assert.equal(c.kind, "paper");
  assert.equal(c.external_id, "W2100000001");
  assert.equal(c.title, "How are habits formed: Modelling habit formation in the real world");
  assert.equal(c.creator, "Phillippa Lally et al.");
  assert.equal(c.url, "https://discovery.ucl.ac.uk/id/eprint/10184/");
  assert.equal(c.published_at, "2009-01-01T00:00:00Z");
});

test("no OpenAlex key, no paper requests", async () => {
  const asked: string[] = [];
  const fake = (async (input: string | URL) => {
    asked.push(String(input));
    return Response.json({ results: [], docs: [], response: { docs: [] } });
  }) as typeof fetch;
  await collectForPath("habits", { fetch: fake });
  assert.ok(asked.length > 0);
  assert.ok(asked.every((u) => !u.includes("openalex")));
});

test("papers fall back to the DOI and need an https link", () => {
  assert.equal(
    normalizePaper({
      ...work,
      best_oa_location: { landing_page_url: "http://x.example" },
    })?.url,
    work.doi,
  );
  assert.equal(normalizePaper({ ...work, doi: null, best_oa_location: null }), null);
  const zipped = { landing_page_url: "https://archive.org/download/x.zip/y.pdf" };
  assert.equal(normalizePaper({ ...work, best_oa_location: zipped })?.url, work.doi);
  assert.equal(normalizePaper({ ...work, id: "W1" }), null);
});

test("collects per path, keeps the earliest stage, survives a failing source", async () => {
  const errors: string[] = [];
  const fake = (async (input: string | URL) => {
    const url = String(input);
    if (url.includes("openlibrary")) return new Response("down", { status: 503 });
    if (url.includes("archive.org")) return Response.json({ response: { docs: [recording] } });
    if (url.includes("openalex")) return Response.json({ results: [work] });
    return Response.json({ results: [episode] });
  }) as typeof fetch;
  const placed = await collectForPath("founder", { fetch: fake, openalexKey: "test", onError: (w) => errors.push(w) });
  const bySource = new Map(placed.map((p) => [p.item.source, p]));
  assert.equal(placed.length, 3);
  assert.equal(bySource.get("podcast")?.stage, 1);
  assert.equal(bySource.get("librivox")?.stage, 1);
  // Papers start at stage 2: the founder path has none for basics.
  assert.equal(bySource.get("openalex")?.stage, 2);
  assert.ok(errors.length > 0 && errors.every((e) => e.includes("/book/")));
});

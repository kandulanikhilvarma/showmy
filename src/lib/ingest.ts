import { z } from "zod";
import { bookSubjects, searchTerms, type Stage } from "./catalogue.ts";

// Content ingestion: search public sources per path and stage, validate what
// comes back, and normalise it into rows for `items` and `path_items`.

export type Candidate = {
  source: "youtube" | "podcast" | "book";
  external_id: string;
  kind: "video" | "episode" | "book";
  title: string;
  creator: string | null;
  url: string;
  image_url: string | null;
  duration_s: number | null;
  published_at: string | null;
};

export type Placement = { item: Candidate; stage: Stage; score: number };

type Fetch = typeof fetch;

const https = z.url({ protocol: /^https$/ });
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

// Podcasts: iTunes Search API, no key ------------------------------------------

const podcastEpisode = z.object({
  trackId: z.number(),
  trackName: z.string().min(1),
  collectionName: z.string().optional(),
  trackViewUrl: https,
  artworkUrl600: https.optional(),
  trackTimeMillis: z.number().optional(),
  releaseDate: z.string().optional(),
  contentAdvisoryRating: z.string().optional(),
});

export function normalizePodcast(raw: unknown): Candidate | null {
  const r = podcastEpisode.safeParse(raw);
  if (!r.success) return null;
  const e = r.data;
  if (e.contentAdvisoryRating === "Explicit") return null;
  const seconds = e.trackTimeMillis ? Math.round(e.trackTimeMillis / 1000) : null;
  if (seconds !== null && (seconds < 5 * 60 || seconds > 120 * 60)) return null;
  return {
    source: "podcast",
    external_id: String(e.trackId),
    kind: "episode",
    title: clip(e.trackName.trim(), 300),
    creator: e.collectionName?.trim() || null,
    url: e.trackViewUrl,
    image_url: e.artworkUrl600 ?? null,
    duration_s: seconds,
    published_at: e.releaseDate ?? null,
  };
}

export async function fetchPodcasts(term: string, f: Fetch = fetch): Promise<Candidate[]> {
  const url = new URL("https://itunes.apple.com/search");
  url.search = new URLSearchParams({
    media: "podcast",
    entity: "podcastEpisode",
    term,
    limit: "15",
    country: "US",
  }).toString();
  const res = await f(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`itunes ${res.status}`);
  const body = z.object({ results: z.array(z.unknown()) }).parse(await res.json());
  return body.results.map(normalizePodcast).filter((c): c is Candidate => c !== null);
}

// Books: Open Library search, no key -------------------------------------------

const bookDoc = z.object({
  key: z.string().regex(/^\/works\/OL\d+W$/),
  title: z.string().min(1),
  author_name: z.array(z.string()).min(1),
  cover_i: z.number().optional(),
  first_publish_year: z.number().optional(),
  language: z.array(z.string()).optional(),
});

// A book is read across days; we plan for one 20-minute sitting.
export const BOOK_SITTING_S = 20 * 60;

export function normalizeBook(raw: unknown): Candidate | null {
  const r = bookDoc.safeParse(raw);
  if (!r.success) return null;
  const b = r.data;
  if (b.language && !b.language.includes("eng")) return null;
  if (!b.cover_i) return null;
  return {
    source: "book",
    external_id: b.key.replace("/works/", ""),
    kind: "book",
    title: clip(b.title.trim(), 300),
    creator: b.author_name.slice(0, 2).join(", "),
    url: `https://openlibrary.org${b.key}`,
    image_url: `https://covers.openlibrary.org/b/id/${b.cover_i}-M.jpg`,
    duration_s: null,
    published_at: b.first_publish_year ? `${b.first_publish_year}-01-01T00:00:00Z` : null,
  };
}

// Non-fiction for adults, most-logged first.
export function bookQuery(subject: string) {
  return `subject:"${subject.replaceAll('"', "")}" -subject:fiction -subject:novel -subject:"juvenile literature" -subject:"juvenile fiction"`;
}

export async function fetchBooks(subject: string, f: Fetch = fetch): Promise<Candidate[]> {
  const url = new URL("https://openlibrary.org/search.json");
  url.search = new URLSearchParams({
    q: bookQuery(subject),
    sort: "readinglog",
    fields: "key,title,author_name,cover_i,first_publish_year,language",
    limit: "15",
  }).toString();
  const res = await f(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`openlibrary ${res.status}`);
  const body = z.object({ docs: z.array(z.unknown()) }).parse(await res.json());
  return body.docs.map(normalizeBook).filter((c): c is Candidate => c !== null);
}

// Videos: YouTube Data API, needs YOUTUBE_API_KEY -------------------------------

export function parseIsoDuration(iso: string): number | null {
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!m) return null;
  const s = Number(m[1] ?? 0) * 3600 + Number(m[2] ?? 0) * 60 + Number(m[3] ?? 0);
  return s > 0 ? s : null;
}

const ytSearch = z.object({
  items: z.array(
    z.object({
      id: z.object({ videoId: z.string().regex(/^[\w-]{11}$/) }),
      snippet: z.object({
        title: z.string(),
        channelTitle: z.string(),
        publishedAt: z.string(),
        thumbnails: z.object({ high: z.object({ url: https }).optional() }),
      }),
    }),
  ),
});

const ytVideos = z.object({
  items: z.array(z.object({ id: z.string(), contentDetails: z.object({ duration: z.string() }) })),
});

// The API returns HTML entities in titles.
export function decodeEntities(s: string) {
  return s
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

export async function fetchVideos(term: string, key: string, f: Fetch = fetch): Promise<Candidate[]> {
  const search = new URL("https://www.googleapis.com/youtube/v3/search");
  search.search = new URLSearchParams({
    part: "snippet",
    type: "video",
    q: term,
    maxResults: "10",
    videoEmbeddable: "true",
    relevanceLanguage: "en",
    safeSearch: "strict",
    videoDuration: "medium",
    key,
  }).toString();
  const sres = await f(search);
  if (!sres.ok) throw new Error(`youtube search ${sres.status}`);
  const found = ytSearch.parse(await sres.json()).items;
  if (found.length === 0) return [];

  const details = new URL("https://www.googleapis.com/youtube/v3/videos");
  details.search = new URLSearchParams({
    part: "contentDetails",
    id: found.map((v) => v.id.videoId).join(","),
    key,
  }).toString();
  const dres = await f(details);
  if (!dres.ok) throw new Error(`youtube videos ${dres.status}`);
  const durations = new Map(
    ytVideos.parse(await dres.json()).items.map((v) => [v.id, parseIsoDuration(v.contentDetails.duration)]),
  );

  return found.map((v) => ({
    source: "youtube" as const,
    external_id: v.id.videoId,
    kind: "video" as const,
    title: clip(decodeEntities(v.snippet.title).trim(), 300),
    creator: decodeEntities(v.snippet.channelTitle),
    url: `https://www.youtube.com/watch?v=${v.id.videoId}`,
    image_url: v.snippet.thumbnails.high?.url ?? null,
    duration_s: durations.get(v.id.videoId) ?? null,
    published_at: v.snippet.publishedAt,
  }));
}

// Per path ---------------------------------------------------------------------

export type CollectOptions = {
  youtubeKey?: string;
  fetch?: Fetch;
  onError?: (where: string, e: unknown) => void;
  // Pause between requests; iTunes answers 429 when called too quickly.
  delayMs?: number;
};

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Rank within one result list: first result 1.0, last close to 0.
export function positionScore(index: number, total: number) {
  return total <= 1 ? 1 : Math.round((1 - index / total) * 1000) / 1000;
}

export async function collectForPath(slug: string, opts: CollectOptions = {}): Promise<Placement[]> {
  const terms = searchTerms[slug];
  const subjects = bookSubjects[slug];
  if (!terms || !subjects) throw new Error(`unknown path ${slug}`);
  const f = opts.fetch ?? fetch;
  const seen = new Map<string, Placement>();

  for (const stage of [1, 2, 3] as Stage[]) {
    const queries: [string, string, () => Promise<Candidate[]>][] = [];
    for (const term of terms[stage]) {
      queries.push(["podcast", term, () => fetchPodcasts(term, f)]);
      if (opts.youtubeKey) queries.push(["youtube", term, () => fetchVideos(term, opts.youtubeKey!, f)]);
    }
    for (const subject of subjects[stage]) queries.push(["book", subject, () => fetchBooks(subject, f)]);

    for (const [name, term, run] of queries) {
      let found: Candidate[] = [];
      if (opts.delayMs) await pause(opts.delayMs);
      try {
        found = await run();
      } catch (e) {
        opts.onError?.(`${slug}/${name}/${term}`, e);
        continue;
      }
      found.forEach((item, i) => {
        const key = `${item.source}:${item.external_id}`;
        // An item found by an earlier (more basic) stage keeps that stage.
        if (!seen.has(key)) seen.set(key, { item, stage, score: positionScore(i, found.length) });
      });
    }
  }
  return [...seen.values()];
}

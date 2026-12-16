import { z } from "zod";
import { audiobookTitles, bookSubjects, paperTopics, searchTerms, type Stage } from "./catalogue.ts";

// Content ingestion: search public sources per path and stage, validate what
// comes back, and normalise it into rows for `items` and `path_items`.

export type Candidate = {
  source: "youtube" | "podcast" | "book" | "librivox" | "openalex";
  external_id: string;
  kind: "video" | "episode" | "book" | "audiobook" | "paper";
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
    limit: "30",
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
    limit: "30",
  }).toString();
  const res = await f(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`openlibrary ${res.status}`);
  const body = z.object({ docs: z.array(z.unknown()) }).parse(await res.json());
  return body.docs.map(normalizeBook).filter((c): c is Candidate => c !== null);
}

// Audiobooks: LibriVox recordings on the Internet Archive, no key --------------

// "H:MM:SS", "MM:SS" or "HH:MM:SS" as the Archive writes it.
export function parseRuntime(runtime: string): number | null {
  const parts = runtime.trim().split(":");
  if (parts.length < 2 || parts.length > 3 || !parts.every((p) => /^\d{1,3}$/.test(p))) return null;
  const s = parts.map(Number).reduce((total, n) => total * 60 + n, 0);
  return s > 0 ? s : null;
}

// "The Stones of Venice, volume 2" and "Stones of Venice (version 2)" are one
// work: compare titles without a leading article or anything after a comma,
// bracket, colon or dash.
export function titleKey(title: string) {
  return title
    .toLowerCase()
    .split(/[,(:]| - /)[0]
    .replace(/^(the|a|an)\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

const archiveDoc = z.object({
  identifier: z.string().regex(/^[\w.-]{3,100}$/),
  title: z.string().min(1),
  creator: z.union([z.string(), z.array(z.string())]).optional(),
  runtime: z.string().optional(),
});

export function normalizeAudiobook(raw: unknown): Candidate | null {
  const r = archiveDoc.safeParse(raw);
  if (!r.success) return null;
  const d = r.data;
  const creator = Array.isArray(d.creator) ? d.creator[0] : d.creator;
  return {
    source: "librivox",
    external_id: d.identifier,
    kind: "audiobook",
    title: clip(d.title.trim(), 300),
    creator: creator ? clip(creator.trim(), 200) : null,
    url: `https://archive.org/details/${d.identifier}`,
    image_url: `https://archive.org/services/img/${d.identifier}`,
    duration_s: d.runtime ? parseRuntime(d.runtime) : null,
    published_at: null,
  };
}

// One recording per wanted title: the most downloaded whose title starts with it.
export function pickRecordings(found: readonly Candidate[], titles: readonly string[]): Candidate[] {
  const picked = new Map<string, Candidate>();
  for (const want of titles.map(titleKey)) {
    const hit = found.find((c) => titleKey(c.title).startsWith(want) && !picked.has(titleKey(c.title)));
    if (hit) picked.set(titleKey(hit.title), hit);
  }
  return [...picked.values()];
}

export async function fetchAudiobooks(titles: readonly string[], f: Fetch = fetch): Promise<Candidate[]> {
  const phrase = titles.map((t) => `"${t.replaceAll('"', "")}"`).join(" OR ");
  const url = new URL("https://archive.org/advancedsearch.php");
  url.search = new URLSearchParams([
    ["q", `collection:librivoxaudio AND language:(English OR eng) AND title:(${phrase})`],
    ["fl[]", "identifier"],
    ["fl[]", "title"],
    ["fl[]", "creator"],
    ["fl[]", "runtime"],
    ["sort[]", "downloads desc"],
    ["rows", "40"],
    ["output", "json"],
  ]).toString();
  const res = await f(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`archive ${res.status}`);
  const body = z.object({ response: z.object({ docs: z.array(z.unknown()) }) }).parse(await res.json());
  const found = body.response.docs.map(normalizeAudiobook).filter((c): c is Candidate => c !== null);
  return pickRecordings(found, titles);
}

// Papers: OpenAlex, open access only, needs OPENALEX_API_KEY (free) ------------

const openAlexWork = z.object({
  id: z.string().regex(/^https:\/\/openalex\.org\/W\d+$/),
  display_name: z.string().min(1),
  publication_year: z.number().optional(),
  authorships: z.array(z.object({ author: z.object({ display_name: z.string() }) })).default([]),
  doi: https.nullable().optional(),
  best_oa_location: z.object({ landing_page_url: z.string().nullable().optional() }).nullable().optional(),
});

const stripTags = (s: string) =>
  s
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();

export function normalizePaper(raw: unknown): Candidate | null {
  const r = openAlexWork.safeParse(raw);
  if (!r.success) return null;
  const w = r.data;
  const landing = w.best_oa_location?.landing_page_url;
  // Some landing pages are files inside archives; the DOI page is friendlier.
  const url = landing && https.safeParse(landing).success && !landing.includes(".zip") ? landing : w.doi;
  if (!url) return null;
  const title = stripTags(w.display_name);
  if (!title) return null;
  const [first, ...rest] = w.authorships.map((a) => a.author.display_name);
  return {
    source: "openalex",
    external_id: w.id.replace("https://openalex.org/", ""),
    kind: "paper",
    title: clip(title, 300),
    creator: first ? clip(rest.length ? `${first} et al.` : first, 200) : null,
    url,
    image_url: null,
    duration_s: null,
    published_at: w.publication_year ? `${w.publication_year}-01-01T00:00:00Z` : null,
  };
}

export async function fetchPapers(topic: string, key: string, f: Fetch = fetch): Promise<Candidate[]> {
  const url = new URL("https://api.openalex.org/works");
  url.search = new URLSearchParams({
    filter: `title.search:${topic.replaceAll(",", " ")},is_oa:true,type:article|review,language:en`,
    sort: "cited_by_count:desc",
    per_page: "12",
    select: "id,display_name,publication_year,authorships,doi,best_oa_location",
    api_key: key,
  }).toString();
  const res = await f(url, { headers: { accept: "application/json" } });
  if (!res.ok) throw new Error(`openalex ${res.status}`);
  const body = z.object({ results: z.array(z.unknown()) }).parse(await res.json());
  return body.results.map(normalizePaper).filter((c): c is Candidate => c !== null);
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
  // OpenAlex needs a key since its 2026 pricing change; without one, no papers.
  openalexKey?: string;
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

  type Query = { stage: Stage; term: string; run: () => Promise<Candidate[]> };
  const lanes: Record<string, Query[]> = {
    podcast: [],
    youtube: [],
    book: [],
    librivox: [],
    openalex: [],
  };
  for (const stage of [1, 2, 3] as Stage[]) {
    for (const term of terms[stage]) {
      lanes.podcast.push({ stage, term, run: () => fetchPodcasts(term, f) });
      if (opts.youtubeKey)
        lanes.youtube.push({
          stage,
          term,
          run: () => fetchVideos(term, opts.youtubeKey!, f),
        });
    }
    for (const subject of subjects[stage])
      lanes.book.push({
        stage,
        term: subject,
        run: () => fetchBooks(subject, f),
      });
    const titles = audiobookTitles[slug]?.[stage];
    if (titles?.length)
      lanes.librivox.push({
        stage,
        term: titles.join("|"),
        run: () => fetchAudiobooks(titles, f),
      });
    const key = opts.openalexKey;
    for (const topic of key ? (paperTopics[slug]?.[stage] ?? []) : []) {
      lanes.openalex.push({ stage, term: topic, run: () => fetchPapers(topic, key!, f) });
    }
  }

  // Each source runs its queries in order, basics first; different sources
  // run side by side, since they are different hosts with their own limits.
  await Promise.all(
    Object.entries(lanes).map(async ([name, queries]) => {
      for (const { stage, term, run } of queries) {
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
          if (!seen.has(key))
            seen.set(key, {
              item,
              stage,
              score: positionScore(i, found.length),
            });
        });
      }
    }),
  );
  return [...seen.values()];
}

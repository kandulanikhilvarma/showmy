// Runs ingestion for every path and prints idempotent SQL that upserts the
// results into `items` and `path_items`. Use it to seed a fresh database:
//
//   node scripts/seed-sql.ts > seed.sql      (then run seed.sql in Supabase)
//
// Set YOUTUBE_API_KEY to include videos.

import { collectForPath, type Placement } from "../src/lib/ingest.ts";
import { paths } from "../src/lib/site.ts";

const q = (v: string | number | null) =>
  v === null ? "null" : typeof v === "number" ? String(v) : `'${v.replace(/'/g, "''")}'`;

function statement(slug: string, placed: Placement[]) {
  const items = placed
    .map(({ item: i }) =>
      `(${[i.source, i.external_id, i.kind, i.title, i.creator, i.url, i.image_url, i.duration_s, i.published_at].map(q).join(", ")})`,
    )
    .join(",\n  ");
  const links = placed
    .map(({ item: i, stage, score }) => `(${[slug, i.source, i.external_id, stage, score].map(q).join(", ")})`)
    .join(",\n  ");
  return `-- ${slug}: ${placed.length} items
with saved as (
  insert into public.items (source, external_id, kind, title, creator, url, image_url, duration_s, published_at)
  values
  ${items}
  on conflict (source, external_id) do update
    set title = excluded.title, creator = excluded.creator, url = excluded.url,
        image_url = excluded.image_url, duration_s = excluded.duration_s
  returning id, source, external_id
)
insert into public.path_items (path_slug, item_id, stage, score)
select v.path_slug, saved.id, v.stage::smallint, v.score::real
from (values
  ${links}
) as v(path_slug, source, external_id, stage, score)
join saved on saved.source = v.source and saved.external_id = v.external_id
on conflict (path_slug, item_id) do update set score = excluded.score;
`;
}

const youtubeKey = process.env.YOUTUBE_API_KEY || undefined;

for (const p of paths) {
  const placed = await collectForPath(p.slug, {
    youtubeKey,
    delayMs: 400,
    onError: (where, e) => console.error(`skip ${where}: ${e instanceof Error ? e.message : e}`),
  });
  if (placed.length > 0) console.log(statement(p.slug, placed));
  console.error(`${p.slug}: ${placed.length}`);
}

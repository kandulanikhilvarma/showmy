import type { SupabaseClient } from "@supabase/supabase-js";
import type { Placement } from "./ingest.ts";

// Upsert one path's placements: items first (deduplicated on source and
// external id), then their stage and score for this path.
export async function savePlacements(db: SupabaseClient, slug: string, placed: Placement[]) {
  if (placed.length === 0) return 0;

  const { data: saved, error } = await db
    .from("items")
    .upsert(
      placed.map((p) => p.item),
      { onConflict: "source,external_id" },
    )
    .select("id, source, external_id");
  if (error) throw new Error(`items upsert: ${error.message}`);

  const idOf = new Map(saved.map((r) => [`${r.source}:${r.external_id}`, r.id as string]));
  const links = placed.flatMap(({ item, stage, score }) => {
    const id = idOf.get(`${item.source}:${item.external_id}`);
    return id ? [{ path_slug: slug, item_id: id, stage, score }] : [];
  });

  const { error: linkError } = await db.from("path_items").upsert(links, { onConflict: "path_slug,item_id" });
  if (linkError) throw new Error(`path_items upsert: ${linkError.message}`);
  return links.length;
}

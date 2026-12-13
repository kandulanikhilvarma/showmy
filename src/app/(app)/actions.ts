"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { itemId, parsePathChoice, pathSlug, progressEvent } from "@/lib/app-input";
import { getViewer } from "@/lib/data";
import { userClient } from "@/lib/supabase-server";

export type FormState = { status: "idle" } | { status: "error"; message: string };

async function signedIn() {
  const viewer = await getViewer();
  if (!viewer) redirect("/signin");
  return viewer;
}

function refreshApp() {
  for (const p of ["/today", "/shelf", "/progress", "/settings"]) revalidatePath(p);
  refresh();
}

export async function choosePath(_prev: FormState, form: FormData): Promise<FormState> {
  const viewer = await signedIn();
  const parsed = parsePathChoice(form);
  if (!parsed.success) return { status: "error", message: "Pick a path, a level and how much time you have." };
  const { path, level, minutes, timeZone } = parsed.data;
  const db = await userClient();

  const profile = await db.from("profiles").upsert({ id: viewer.id, time_zone: timeZone });
  // Only one path is active at a time; earlier paths and their progress are kept.
  const off = await db.from("user_paths").update({ active: false }).neq("path_slug", path);
  const on = await db
    .from("user_paths")
    .upsert({ path_slug: path, level, minutes_per_day: minutes, active: true }, { onConflict: "user_id,path_slug" });
  const failed = profile.error ?? off.error ?? on.error;
  if (failed) {
    console.error("choosePath failed", failed.code);
    return { status: "error", message: "Couldn't save that. Try again in a moment." };
  }
  revalidatePath("/today");
  redirect("/today");
}

export async function record(id: string, event: string, pathSlugValue: string | null) {
  await signedIn();
  const item = itemId.safeParse(id);
  const kind = progressEvent.safeParse(event);
  const path = pathSlug.nullable().safeParse(pathSlugValue);
  if (!item.success || !kind.success || !path.success) return;
  const db = await userClient();
  const { error } = await db
    .from("progress_events")
    .insert({ item_id: item.data, event: kind.data, path_slug: path.data });
  if (error) console.error("record failed", error.code);
  if (kind.data !== "started") refreshApp();
}

export async function setSaved(id: string, saved: boolean) {
  await signedIn();
  const item = itemId.safeParse(id);
  if (!item.success) return;
  const db = await userClient();
  const { error } = saved
    ? await db.from("shelf_items").upsert({ item_id: item.data }, { onConflict: "user_id,item_id" })
    : await db.from("shelf_items").delete().eq("item_id", item.data);
  if (error) console.error("shelf failed", error.code);
  refreshApp();
}

export async function signOut() {
  const db = await userClient();
  await db.auth.signOut();
  redirect("/");
}

export async function deleteAccount(_prev: FormState, form: FormData): Promise<FormState> {
  await signedIn();
  if (form.get("confirm") !== "delete") {
    return { status: "error", message: 'Type "delete" to confirm.' };
  }
  const db = await userClient();
  const { error } = await db.rpc("delete_my_account");
  if (error) {
    console.error("delete account failed", error.code);
    return { status: "error", message: "Couldn't delete the account. Try again in a moment." };
  }
  await db.auth.signOut();
  redirect("/");
}

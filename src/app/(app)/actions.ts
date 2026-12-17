"use server";

import { refresh, revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { itemId, parseExplore, parseKinds, parsePathChoice, pathSlug, progressEvent } from "@/lib/app-input";
import { getExplore, getViewer } from "@/lib/data";
import { deleteMyAccount, recordEvent, saveKinds, savePathChoice, setSaved as saveToShelf } from "@/shared/daily";
import { userClient } from "@/lib/supabase-server";

export type FormState = { status: "idle" } | { status: "saved" } | { status: "error"; message: string };

async function signedIn() {
  const viewer = await getViewer();
  if (!viewer) redirect("/signin");
  return viewer;
}

function refreshApp() {
  for (const p of ["/today", "/explore", "/shelf", "/progress", "/settings"]) revalidatePath(p);
  refresh();
}

export async function choosePath(_prev: FormState, form: FormData): Promise<FormState> {
  const viewer = await signedIn();
  const parsed = parsePathChoice(form);
  if (!parsed.success) return { status: "error", message: "Pick a path, a level and how much time you have." };
  const failed = await savePathChoice(await userClient(), viewer.id, parsed.data);
  if (failed) {
    console.error("choosePath failed", failed.code);
    return { status: "error", message: "Couldn't save that. Try again in a moment." };
  }
  revalidatePath("/today");
  redirect("/today");
}

export async function chooseKinds(_prev: FormState, form: FormData): Promise<FormState> {
  const viewer = await signedIn();
  const parsed = parseKinds(form);
  if (!parsed.success) return { status: "error", message: "Keep at least one kind switched on." };
  const failed = await saveKinds(await userClient(), viewer.id, parsed.data);
  if (failed) {
    console.error("chooseKinds failed", failed.code);
    return {
      status: "error",
      message: "Couldn't save that. Try again in a moment.",
    };
  }
  revalidatePath("/settings");
  return { status: "saved" };
}

export async function record(id: string, event: string, pathSlugValue: string | null) {
  await signedIn();
  const item = itemId.safeParse(id);
  const kind = progressEvent.safeParse(event);
  const path = pathSlug.nullable().safeParse(pathSlugValue);
  if (!item.success || !kind.success || !path.success) return;
  const error = await recordEvent(await userClient(), item.data, kind.data, path.data);
  if (error) console.error("record failed", error.code);
  if (kind.data !== "started") refreshApp();
}

export async function setSaved(id: string, saved: boolean) {
  await signedIn();
  const item = itemId.safeParse(id);
  if (!item.success) return;
  const error = await saveToShelf(await userClient(), item.data, saved);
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
  const error = await deleteMyAccount(db);
  if (error) {
    console.error("delete account failed", error.code);
    return { status: "error", message: "Couldn't delete the account. Try again in a moment." };
  }
  await db.auth.signOut();
  redirect("/");
}

// Next page of the Explore feed, fetched as the reader scrolls. Same parser as
// the page's search params, so a hand-made call can't widen the query.
export async function moreExplore(input: { kind: string | null; stage: number | null; page: number }) {
  const filter = parseExplore({
    kind: input.kind ?? undefined,
    stage: input.stage === null ? undefined : String(input.stage),
    page: String(input.page),
  });
  const { items, pages } = await getExplore(filter);
  return { items, pages };
}

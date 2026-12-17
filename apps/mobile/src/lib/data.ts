import { getCalendars } from "expo-localization";
import * as Linking from "expo-linking";
import {
  deleteMyAccount,
  loadExplore,
  loadProgress,
  loadSetup,
  loadShelf,
  loadToday,
  recordEvent,
  savePathChoice,
  setSaved,
  type Setup,
} from "@shared/daily.ts";
import { itemId, pathChoice, pathSlug, progressEvent, signInEmail } from "@shared/input.ts";
import { supabase } from "./supabase";

// The phone app's data layer. Queries and rules come from src/shared, the same
// code the web app runs, so both build the same daily set for the same person
// and day. Inputs are parsed with the shared Zod schemas before any write.

export type { ExploreItem, Item, Progress, Setup, ShelfItem, Status, TodayItem } from "@shared/daily.ts";

type Result = { ok: true } | { ok: false; message: string };

export function deviceTimeZone(): string {
  return getCalendars()[0]?.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC";
}

export const getSetup = (userId: string) => loadSetup(supabase(), userId);
export const getToday = (userId: string, setup: Setup) => loadToday(supabase(), userId, setup);
export const getExplorePage = (slug: string, page: number) =>
  loadExplore(supabase(), { slug, kind: null, stage: null, page });
export const getShelf = () => loadShelf(supabase());
export const getProgress = (setup: Setup | null) => loadProgress(supabase(), setup);

export async function sendSignInLink(email: string): Promise<Result> {
  const parsed = signInEmail.safeParse(email);
  if (!parsed.success) return { ok: false, message: "That email doesn't look right. Check it and try again." };
  const { error } = await supabase().auth.signInWithOtp({
    email: parsed.data,
    options: { emailRedirectTo: Linking.createURL("auth/callback"), shouldCreateUser: true },
  });
  if (!error) return { ok: true };
  return {
    ok: false,
    message:
      error.status === 429
        ? "Too many sign-in emails just now. Wait a few minutes, then try again."
        : "Couldn't send the link. Try again in a moment.",
  };
}

export async function choosePath(
  userId: string,
  input: { path: string | null; level: string; minutes: number },
): Promise<Result> {
  const parsed = pathChoice.safeParse({ ...input, timeZone: deviceTimeZone() });
  if (!parsed.success) return { ok: false, message: "Pick a path, a level and how much time you have." };
  const failed = await savePathChoice(supabase(), userId, parsed.data);
  return failed ? { ok: false, message: "Couldn't save that. Try again in a moment." } : { ok: true };
}

export async function record(id: string, event: string, slug: string | null) {
  const item = itemId.safeParse(id);
  const kind = progressEvent.safeParse(event);
  const path = pathSlug.nullable().safeParse(slug);
  if (!item.success || !kind.success || !path.success) return false;
  return !(await recordEvent(supabase(), item.data, kind.data, path.data));
}

export async function saveToShelf(id: string, saved: boolean) {
  const item = itemId.safeParse(id);
  if (!item.success) return false;
  return !(await setSaved(supabase(), item.data, saved));
}

export async function signOut() {
  await supabase().auth.signOut();
}

export async function deleteAccount(confirm: string): Promise<Result> {
  if (confirm.trim().toLowerCase() !== "delete") return { ok: false, message: 'Type "delete" to confirm.' };
  const error = await deleteMyAccount(supabase());
  if (error) return { ok: false, message: "Couldn't delete the account. Try again in a moment." };
  // The account is gone; clear the session on this device too.
  await supabase().auth.signOut({ scope: "local" });
  return { ok: true };
}

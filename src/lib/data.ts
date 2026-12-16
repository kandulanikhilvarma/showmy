import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { loadExplore, loadProgress, loadSetup, loadShelf, loadToday, type ExploreFilter } from "../shared/daily.ts";
import { userClient } from "./supabase-server.ts";

// Data access for the signed-in app. The queries live in src/shared/daily.ts
// so the phone app runs the same ones. Every query runs as the person through
// RLS; nothing here can read another person's rows.

export type { ExploreItem, Item, Setup, Status, TodayItem } from "../shared/daily.ts";

export type Viewer = { id: string; email: string | null };

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const db = await userClient();
  const { data } = await db.auth.getUser();
  return data.user ? { id: data.user.id, email: data.user.email ?? null } : null;
});

export async function requireViewer() {
  const viewer = await getViewer();
  if (!viewer) redirect("/signin");
  return viewer;
}

export const getSetup = cache(async () => {
  const viewer = await requireViewer();
  return loadSetup(await userClient(), viewer.id);
});

export async function requireSetup() {
  const setup = await getSetup();
  if (!setup) redirect("/start");
  return setup;
}

export async function getToday() {
  const viewer = await requireViewer();
  const setup = await requireSetup();
  return loadToday(await userClient(), viewer.id, setup);
}

export async function getShelf() {
  await requireViewer();
  return loadShelf(await userClient());
}

export async function getProgress() {
  await requireViewer();
  const setup = await getSetup();
  return loadProgress(await userClient(), setup);
}

export async function getExplore(filter: Omit<ExploreFilter, "slug">) {
  await requireViewer();
  const setup = await requireSetup();
  const result = await loadExplore(await userClient(), {
    ...filter,
    slug: setup.path.slug,
  });
  return { setup, ...result };
}

export async function getAccount() {
  const viewer = await requireViewer();
  const setup = await getSetup();
  return { email: viewer.email, setup };
}

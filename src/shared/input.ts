import { z } from "zod";
import { paths } from "./paths.ts";
import { itemKinds } from "./ranking.ts";

// Input rules shared by the web app and the phone app. Every value a person
// sends is parsed with one of these before it reaches the database.

const pathSlugs = paths.map((p) => p.slug) as [string, ...string[]];

export const levels = ["new", "some", "deep"] as const;
export const minuteOptions = [15, 30, 60] as const;

export const levelLabels: Record<(typeof levels)[number], string> = {
  new: "Just starting",
  some: "Know the basics",
  deep: "Already deep in it",
};

const timeZone = z
  .string()
  .max(64)
  .refine((tz) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: tz });
      return true;
    } catch {
      return false;
    }
  });

export const pathChoice = z.object({
  path: z.enum(pathSlugs),
  level: z.enum(levels),
  minutes: z.coerce.number().pipe(z.union([z.literal(15), z.literal(30), z.literal(60)])),
  timeZone: timeZone.catch("UTC"),
});

export type PathChoice = z.infer<typeof pathChoice>;

export const pathSlug = z.enum(pathSlugs);
export const itemId = z.uuid();
export const progressEvent = z.enum(["started", "finished", "skipped"]);

export const signInEmail = z.string().trim().toLowerCase().max(254).pipe(z.email());

export const kindLabels: Record<(typeof itemKinds)[number], string> = {
  video: "Videos",
  episode: "Podcasts",
  book: "Books",
  audiobook: "Audiobooks",
  paper: "Research papers",
};

export const itemKind = z.enum(itemKinds);
export const kindChoice = z
  .array(itemKind)
  .min(1)
  .max(itemKinds.length)
  .transform((k) => [...new Set(k)]);

export const exploreQuery = z.object({
  kind: itemKind.nullable().catch(null),
  stage: z.coerce
    .number()
    .pipe(z.union([z.literal(1), z.literal(2), z.literal(3)]))
    .nullable()
    .catch(null),
  page: z.coerce.number().int().min(1).max(500).catch(1),
});

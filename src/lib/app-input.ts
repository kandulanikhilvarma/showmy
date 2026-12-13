import { z } from "zod";
import { paths } from "./site.ts";

// Every value that reaches a Server Action or route from the browser is
// parsed here first.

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

export function parsePathChoice(form: FormData) {
  return pathChoice.safeParse({
    path: form.get("path"),
    level: form.get("level"),
    minutes: form.get("minutes"),
    timeZone: form.get("timeZone") ?? "UTC",
  });
}

export const pathSlug = z.enum(pathSlugs);
export const itemId = z.uuid();
export const progressEvent = z.enum(["started", "finished", "skipped"]);

export const signInEmail = z.string().trim().toLowerCase().max(254).pipe(z.email());

// Only same-site paths are allowed as a post-sign-in destination.
export function safeNext(value: unknown, fallback = "/today") {
  return typeof value === "string" && /^\/[a-z/-]*$/.test(value) && !value.startsWith("//") ? value : fallback;
}

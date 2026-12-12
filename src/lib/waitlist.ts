import { z } from "zod";
import { paths } from "./site.ts";

const pathSlugs = paths.map((p) => p.slug) as [string, ...string[]];

export const waitlistSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()),
  path: z.enum(pathSlugs).optional(),
});

export type WaitlistInput = z.infer<typeof waitlistSchema>;

export type WaitlistState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; message: string };

export function parseWaitlist(form: FormData) {
  const path = form.get("path");
  return waitlistSchema.safeParse({
    email: form.get("email") ?? "",
    path: path === "" || path === null ? undefined : path,
  });
}

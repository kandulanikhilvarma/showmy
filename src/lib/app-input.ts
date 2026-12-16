import { exploreQuery, kindChoice, pathChoice } from "../shared/input.ts";

// Web-only input helpers. The schemas themselves live in src/shared/input.ts
// so the phone app parses exactly the same way.

export {
  itemId,
  kindLabels,
  levelLabels,
  levels,
  minuteOptions,
  pathChoice,
  pathSlug,
  progressEvent,
  signInEmail,
  type PathChoice,
} from "../shared/input.ts";

export function parsePathChoice(form: FormData) {
  return pathChoice.safeParse({
    path: form.get("path"),
    level: form.get("level"),
    minutes: form.get("minutes"),
    timeZone: form.get("timeZone") ?? "UTC",
  });
}

export function parseKinds(form: FormData) {
  return kindChoice.safeParse(form.getAll("kinds"));
}

export function parseExplore(params: Record<string, string | string[] | undefined>) {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return exploreQuery.parse({
    kind: one(params.kind) ?? null,
    stage: one(params.stage) ?? null,
    page: one(params.page) ?? 1,
  });
}

// Only same-site paths are allowed as a post-sign-in destination.
export function safeNext(value: unknown, fallback = "/today") {
  return typeof value === "string" && /^\/[a-z/-]*$/.test(value) && !value.startsWith("//") ? value : fallback;
}

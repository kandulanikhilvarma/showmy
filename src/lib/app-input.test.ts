import { test } from "node:test";
import assert from "node:assert/strict";
import { parsePathChoice, safeNext, signInEmail } from "./app-input.ts";

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

test("accepts a full path choice", () => {
  const r = parsePathChoice(form({ path: "founder", level: "new", minutes: "30", timeZone: "Europe/Berlin" }));
  assert.ok(r.success);
  assert.equal(r.data.minutes, 30);
  assert.equal(r.data.timeZone, "Europe/Berlin");
});

test("falls back to UTC for an unknown time zone", () => {
  const r = parsePathChoice(form({ path: "founder", level: "new", minutes: "15", timeZone: "Mars/Base" }));
  assert.ok(r.success);
  assert.equal(r.data.timeZone, "UTC");
});

test("rejects unknown paths, levels and minute counts", () => {
  assert.equal(parsePathChoice(form({ path: "astrology", level: "new", minutes: "15" })).success, false);
  assert.equal(parsePathChoice(form({ path: "founder", level: "expert", minutes: "15" })).success, false);
  assert.equal(parsePathChoice(form({ path: "founder", level: "new", minutes: "45" })).success, false);
});

test("only same-site paths pass as a redirect target", () => {
  assert.equal(safeNext("/shelf"), "/shelf");
  assert.equal(safeNext("//evil.example"), "/today");
  assert.equal(safeNext("https://evil.example"), "/today");
  assert.equal(safeNext("/today?x=1"), "/today");
  assert.equal(safeNext(null), "/today");
});

test("normalises sign-in email", () => {
  assert.equal(signInEmail.parse("  A@B.Co "), "a@b.co");
  assert.equal(signInEmail.safeParse("nope").success, false);
});

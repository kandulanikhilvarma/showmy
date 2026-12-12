import { test } from "node:test";
import assert from "node:assert/strict";
import { parseWaitlist } from "./waitlist.ts";

function form(fields: Record<string, string>) {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.set(k, v);
  return fd;
}

test("accepts an email and normalises case and whitespace", () => {
  const r = parseWaitlist(form({ email: "  Nik@Example.COM " }));
  assert.ok(r.success);
  assert.equal(r.data.email, "nik@example.com");
  assert.equal(r.data.path, undefined);
});

test("accepts a known path", () => {
  const r = parseWaitlist(form({ email: "a@b.co", path: "founder" }));
  assert.ok(r.success);
  assert.equal(r.data.path, "founder");
});

test("treats an empty path as no path", () => {
  const r = parseWaitlist(form({ email: "a@b.co", path: "" }));
  assert.ok(r.success);
  assert.equal(r.data.path, undefined);
});

test("rejects an unknown path", () => {
  assert.equal(parseWaitlist(form({ email: "a@b.co", path: "astrology" })).success, false);
});

test("rejects a malformed or missing email", () => {
  assert.equal(parseWaitlist(form({ email: "not-an-email" })).success, false);
  assert.equal(parseWaitlist(new FormData()).success, false);
});

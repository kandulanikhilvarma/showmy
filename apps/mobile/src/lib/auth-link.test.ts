/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { exchangeError, readSignInLink } from "./auth-link.ts";

test("takes the code from the link", () => {
  assert.deepEqual(readSignInLink({ code: "0b9f2c1e-7d3a-4c55-9a51-2f0c8b1d7e44" }), {
    code: "0b9f2c1e-7d3a-4c55-9a51-2f0c8b1d7e44",
  });
  assert.deepEqual(readSignInLink({ code: ["abcdefgh12", "other"] }), { code: "abcdefgh12" });
});

test("rejects odd codes and explains refusals", () => {
  assert.ok("error" in readSignInLink({ code: "x" }));
  assert.ok("error" in readSignInLink({ code: "<script>alert(1)</script>" }));
  const expired = readSignInLink({ error: "access_denied", error_description: "Email link is invalid or has expired" });
  assert.deepEqual(expired, { error: "That link has expired. Ask for a new one." });
  assert.ok("error" in readSignInLink({}));
});

test("names the other-device case", () => {
  assert.match(exchangeError("invalid request: both auth code and code verifier should be non-empty"), /phone/);
  assert.match(exchangeError("something else"), /didn't work/);
});

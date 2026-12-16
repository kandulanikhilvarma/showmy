/// <reference types="node" />
import { test } from "node:test";
import assert from "node:assert/strict";
import { chunkedStorage, type KeyValue } from "./chunked-storage.ts";

function memory() {
  const map = new Map<string, string>();
  const kv: KeyValue = {
    get: async (k) => map.get(k) ?? null,
    set: async (k, v) => void map.set(k, v),
    remove: async (k) => void map.delete(k),
  };
  return { map, kv };
}

test("round-trips a value larger than one entry", async () => {
  const { map, kv } = memory();
  const store = chunkedStorage(kv, 10);
  const value = JSON.stringify({ access_token: "x".repeat(95), user: { email: "a@b.co" } });
  await store.setItem("sb-auth", value);
  assert.equal(await store.getItem("sb-auth"), value);
  assert.ok([...map.values()].every((v) => v.length <= 10));
});

test("a shorter value replaces every old piece", async () => {
  const { map, kv } = memory();
  const store = chunkedStorage(kv, 4);
  await store.setItem("k", "abcdefghijkl");
  await store.setItem("k", "xy");
  assert.equal(await store.getItem("k"), "xy");
  assert.deepEqual([...map.keys()].sort(), ["k", "k.0"]);
});

test("remove clears the head and the pieces", async () => {
  const { map, kv } = memory();
  const store = chunkedStorage(kv, 3);
  await store.setItem("k", "abcdefg");
  await store.removeItem("k");
  assert.equal(map.size, 0);
  assert.equal(await store.getItem("k"), null);
});

test("empty strings survive, missing keys are null", async () => {
  const store = chunkedStorage(memory().kv);
  await store.setItem("e", "");
  assert.equal(await store.getItem("e"), "");
  assert.equal(await store.getItem("nope"), null);
});

test("a missing piece reads as no value", async () => {
  const { map, kv } = memory();
  const store = chunkedStorage(kv, 2);
  await store.setItem("k", "abcdef");
  map.delete("k.1");
  assert.equal(await store.getItem("k"), null);
});

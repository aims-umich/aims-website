import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_UPLOAD_BYTES } from "../supabase/rules.ts";
import { canSendAsIs, fitWithin } from "./scale.ts";

test("the longest side becomes 2560 and the shape stays", () => {
  assert.deepEqual(fitWithin({ width: 6000, height: 4000 }), { width: 2560, height: 1707 });
  assert.deepEqual(fitWithin({ width: 3024, height: 4032 }), { width: 1920, height: 2560 });
});

test("a small picture does not grow, and a very thin one keeps a pixel", () => {
  assert.deepEqual(fitWithin({ width: 800, height: 600 }), { width: 800, height: 600 });
  assert.deepEqual(fitWithin({ width: 2560, height: 2560 }), { width: 2560, height: 2560 });
  assert.deepEqual(fitWithin({ width: 20000, height: 2 }), { width: 2560, height: 1 });
});

test("a file goes as it is only when the server would take it", () => {
  const size = { width: 4000, height: 3000 };
  assert.equal(canSendAsIs("image/jpeg", MAX_UPLOAD_BYTES, size), true);
  assert.equal(canSendAsIs("image/jpeg", MAX_UPLOAD_BYTES + 1, size), false);
  assert.equal(canSendAsIs("image/heic", 1000, size), false);
  assert.equal(canSendAsIs("image/gif", 1000, size), false);
  assert.equal(canSendAsIs("", 1000, size), false);
  assert.equal(canSendAsIs("image/png", 1000, { width: 10000, height: 7000 }), false);
});

import assert from "node:assert/strict";
import { test } from "node:test";
import { fieldChanges, shownValue, timeAgo } from "./values.ts";

test("values read as people write them", () => {
  assert.deepEqual(shownValue("is_homepage", false), { kind: "text", text: "No" });
  assert.deepEqual(shownValue("interests", ["A", "B"]), { kind: "text", text: "A\nB" });
  for (const empty of [null, undefined, "", []])
    assert.deepEqual(shownValue("bio", empty), { kind: "nothing" });
});

test("only a picture of this site is shown as a picture", () => {
  assert.equal(shownValue("src", "/media/gallery/a.webp").kind, "picture");
  assert.equal(shownValue("src", "//other.example/a.webp").kind, "text");
  assert.equal(shownValue("src", "https://other.example/a.webp").kind, "text");
  assert.equal(shownValue("bio", "/media/gallery/a.webp").kind, "text");
});

test("a change lists its fields without the id", () => {
  const changes = fieldChanges(
    { id: "1", bio: "Old", tagline: null, url: null },
    { id: "1", bio: "New", tagline: "Hi", url: "" },
  );
  assert.deepEqual(
    changes.map(({ label, old, now }) => [label, old.kind, now.kind]),
    [
      ["Biography", "text", "text"],
      ["Tagline", "nothing", "text"],
    ],
  );
  assert.equal(fieldChanges({ id: "1", title: "Gone" }, null).length, 1);
  assert.deepEqual(fieldChanges(null, null), []);
});

test("times are told from now", () => {
  const now = Date.parse("2026-12-24T12:00:00Z");
  assert.equal(timeAgo("2026-12-24T11:59:40Z", now), "just now");
  assert.equal(timeAgo("2026-12-24T12:05:00Z", now), "just now");
  assert.equal(timeAgo("2026-12-24T11:57:00Z", now), "3 minutes ago");
  assert.equal(timeAgo("2026-12-23T11:00:00Z", now), "yesterday");
  assert.equal(timeAgo("2026-11-01T12:00:00Z", now), "last month");
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bySlug, flagged, homepagePhotos, inGroup } from "./rows.ts";

const ids = (rows: { id: string }[]) => rows.map(({ id }) => id);

describe("bySlug", () => {
  const rows = [
    { id: "1", slug: "ada", name: "Ada" },
    { id: "2", slug: "grace", name: "Grace" },
    { id: "3", slug: "twin", name: "One" },
    { id: "4", slug: "twin", name: "Other" },
  ];

  it("answers with the whole row", () => {
    assert.equal(bySlug(rows, "grace"), rows[1]);
  });

  it("answers null for a slug that is not there, or that two rows share", () => {
    assert.equal(bySlug(rows, "nobody"), null);
    assert.equal(bySlug(rows, "Ada"), null);
    assert.equal(bySlug(rows, "twin"), null);
    assert.equal(bySlug([], "ada"), null);
  });
});

describe("inGroup", () => {
  it("keeps the rows of the group in the order they came in", () => {
    const rows = [
      { id: "c", group_name: "controls" },
      { id: "a", group_name: "reactors" },
      { id: "d", group_name: null },
      { id: "b", group_name: "controls" },
    ];
    assert.deepEqual(ids(inGroup(rows, "controls")), ["c", "b"]);
    assert.deepEqual(inGroup(rows, "software"), []);
  });
});

describe("homepagePhotos", () => {
  const photo = (id: string, created_at: string | null, is_homepage: boolean | null = false) => ({
    id,
    created_at,
    is_homepage,
  });

  it("shows the flagged photos in the order of the gallery, however many there are", () => {
    const photos = Array.from({ length: 12 }, (_, i) => photo(`${i}`, `2025-01-${10 + i}`, i !== 3));
    const expected = ["0", "1", "2", "4", "5", "6", "7", "8", "9", "10", "11"];
    assert.deepEqual(ids(homepagePhotos(photos)), expected);
    assert.deepEqual(ids(flagged(photos)), expected);
  });

  it("falls back to the eight newest when none are flagged", () => {
    const photos = [3, 9, 1, 7, 5, 2, 8, 6, 4].map((day) =>
      photo(`${day}`, `2025-01-0${day}T12:00:00+00:00`, day === 5 ? null : false),
    );
    assert.deepEqual(ids(homepagePhotos(photos)), ["9", "8", "7", "6", "5", "4", "3", "2"]);
    // The table itself is shared by every reader, so it must not be sorted in place.
    assert.deepEqual(ids(photos), ["3", "9", "1", "7", "5", "2", "8", "6", "4"]);
  });

  it("sorts as the database does: no time first, then to the microsecond", () => {
    const photos = [
      photo("whole", "2025-01-01T00:00:00+00:00"),
      photo("later", "2025-01-01T00:00:00.123457+00:00"),
      photo("sooner", "2025-01-01T00:00:00.123456+00:00"),
      photo("none", null),
    ];
    assert.deepEqual(ids(homepagePhotos(photos)), ["none", "later", "sooner", "whole"]);
  });

  it("is empty for an empty gallery", () => {
    assert.deepEqual(homepagePhotos([]), []);
  });
});

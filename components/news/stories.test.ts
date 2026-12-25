import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { latest, type Story } from "./stories.ts";

describe("latest", () => {
  const story = (id: string, timestamp: number) => ({ id, timestamp }) as Story;

  it("is the five newest stories, newest first, as they are stored", () => {
    const stories = [30, 10, 60, 20, 50, 40].map((at) => story(`${at}`, at));
    assert.deepEqual(latest(stories), [60, 50, 40, 30, 20].map((at) => story(`${at}`, at)));
    assert.equal(stories[0].id, "30");
  });

  it("keeps the order of the table for stories of the same moment", () => {
    assert.deepEqual(
      latest([story("a", 1), story("b", 2), story("c", 1)]).map(({ id }) => id),
      ["b", "a", "c"],
    );
  });
});

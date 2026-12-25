import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { leadPapers } from "./papers.ts";

const paper = (id: string, year: number | null, figure = false, first: string | null = null) => ({
  id,
  year,
  image_url: figure ? "/media/figure.webp" : null,
  people: [{ name: "Somebody", slug: first }],
});
const ids = (papers: { id: string }[]) => papers.map(({ id }) => id).join("");

describe("leadPapers", () => {
  it("takes the newest, and of one year those with a figure and those they led", () => {
    const papers = [
      paper("a", 2025),
      paper("b", 2025, true),
      paper("c", 2025, true, "me"),
      paper("d", 2024, true, "me"),
      paper("e", null, true, "me"),
    ];
    const { shown, others } = leadPapers(papers, "me", 3);
    assert.equal(ids(shown), "cba");
    assert.equal(ids(others), "de");
  });

  it("keeps the order of the others, and every paper once", () => {
    const papers = [paper("a", 2025), paper("b", 2025), paper("c", 2025, true), paper("d", 2023)];
    const { shown, others } = leadPapers(papers, "me", 1);
    assert.equal(ids(shown) + ids(others), "cabd");
  });

  it("takes all of a short list", () => {
    assert.deepEqual(leadPapers([], "me", 4), { shown: [], others: [] });
    assert.equal(leadPapers([paper("a", 2020)], "me", 4).shown.length, 1);
  });
});

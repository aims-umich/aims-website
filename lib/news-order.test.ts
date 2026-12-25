import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { orderOf, writtenDay } from "./news-order.ts";

const noon = (year: number, month: number, day: number) => Date.UTC(year, month - 1, day, 12) / 1000;

describe("writtenDay", () => {
  it("reads the dates the form writes", () => {
    assert.equal(writtenDay("January 24, 2025"), noon(2025, 1, 24));
    assert.equal(writtenDay(" May 8, 2022 "), noon(2022, 5, 8));
  });

  it("reads short months, ordinals and a month alone", () => {
    assert.equal(writtenDay("Sept 6 2025"), noon(2025, 9, 6));
    assert.equal(writtenDay("Nov. 4th, 2025"), noon(2025, 11, 4));
    assert.equal(writtenDay("June 2024"), noon(2024, 6, 1));
  });

  it("leaves anything else alone", () => {
    for (const date of ["", "Fall 2024", "2025", "February 31, 2025", "Ma 3, 2025", "13/10/2024"])
      assert.equal(writtenDay(date), null, date);
  });
});

describe("orderOf", () => {
  it("keeps the stored order of a story whose timestamp is on its day", () => {
    // As the stories are stored: midnight in Michigan.
    const stored = Date.UTC(2025, 10, 4, 5) / 1000;
    assert.equal(orderOf("November 4, 2025", stored), stored);
  });

  it("keeps the moment of entry for a story of today, late in the evening too", () => {
    const lateEvening = Date.UTC(2026, 11, 25, 4, 30) / 1000;
    assert.equal(orderOf("December 24, 2026", lateEvening), lateEvening);
  });

  it("puts a story that is entered late on its written date", () => {
    const today = Date.UTC(2026, 11, 25, 15) / 1000;
    assert.equal(orderOf("January 2, 2022", today), noon(2022, 1, 2));
  });

  it("keeps the timestamp when the date cannot be read", () => {
    assert.equal(orderOf("Fall 2024", 1700000000), 1700000000);
    assert.equal(orderOf(undefined, 1700000000), 1700000000);
  });

  it("makes one up when none is sent", () => {
    const before = Math.floor(Date.now() / 1000);
    const made = orderOf("no date", undefined);
    assert.ok(made >= before && made <= before + 5);
    assert.equal(orderOf("January 2, 2022", "soon"), noon(2022, 1, 2));
  });
});

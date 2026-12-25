import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { coverPosition, formatCoverFocus, parseCoverFocus } from "./cover-focus.ts";

describe("parseCoverFocus", () => {
  it("reads two percentages from 0 to 100", () => {
    assert.deepEqual(parseCoverFocus("50% 30%"), { x: 50, y: 30 });
    assert.deepEqual(parseCoverFocus(" 0%   100% "), { x: 0, y: 100 });
    assert.deepEqual(parseCoverFocus("12.5% 33.3%"), { x: 12.5, y: 33.3 });
  });

  it("refuses everything else", () => {
    for (const stored of [
      null,
      undefined,
      "",
      50,
      { x: 50, y: 30 },
      "50%",
      "50 30",
      "50% 30",
      "50%30%",
      "50% 101%",
      "-5% 30%",
      "50% 30% 10%",
      "center top",
      "50% 30%; background: url(//x.example)",
      "50% 30%\n}",
    ])
      assert.equal(parseCoverFocus(stored), null, String(stored));
  });
});

describe("formatCoverFocus", () => {
  it("writes whole percentages inside the photo", () => {
    assert.equal(formatCoverFocus({ x: 49.6, y: 30.2 }), "50% 30%");
    assert.equal(formatCoverFocus({ x: -4, y: 130 }), "0% 100%");
  });

  it("writes what parseCoverFocus reads", () => {
    assert.deepEqual(parseCoverFocus(formatCoverFocus({ x: 12, y: 84 })), { x: 12, y: 84 });
  });
});

describe("coverPosition", () => {
  it("is the stored point, or a little above the middle", () => {
    assert.equal(coverPosition("50% 84%"), "50% 84%");
    assert.equal(coverPosition(undefined), "50% 42%");
    assert.equal(coverPosition("url(x) 10%"), "50% 42%");
  });
});

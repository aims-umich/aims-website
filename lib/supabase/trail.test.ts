import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { changedFields, summaryOf } from "./trail.ts";

describe("changedFields", () => {
  it("keeps only what differs, before and after", () => {
    assert.deepEqual(
      changedFields(
        { id: "1", bio: "Old", website: null, interests: ["AI"], degrees: ["BS"] },
        { id: "1", bio: "New", website: "", interests: ["AI"], degrees: ["BS", "MS"], role: "Lead" },
      ),
      {
        before: { bio: "Old", degrees: ["BS"], role: null },
        after: { bio: "New", degrees: ["BS", "MS"], role: "Lead" },
      },
    );
  });
});

describe("summaryOf", () => {
  it("names one field, two, or one and the number of the others", () => {
    assert.equal(summaryOf("update", "member", "Ann", ["bio"]), "Changed biography");
    assert.equal(summaryOf("update", "member", "Ann", ["bio", "github"]), "Changed biography and GitHub");
    assert.equal(
      summaryOf("update", "member", "Ann", ["bio", "github", "degrees"]),
      "Changed biography and 2 other fields",
    );
  });

  it("names the photo or the member", () => {
    assert.equal(summaryOf("delete", "gallery", " Lab BBQ ", ["id"]), 'Deleted the photo "Lab BBQ"');
    assert.equal(summaryOf("restore", "gallery", null, []), "Restored a photo");
    assert.equal(summaryOf("create", "member", "Ann", ["id"]), "Added the profile of Ann");
    assert.ok(summaryOf("create", "gallery", "x".repeat(300), []).length < 110);
  });
});

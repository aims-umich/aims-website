import assert from "node:assert/strict";
import { test } from "node:test";
import { ownProfileChanges } from "../../../lib/supabase/rules.ts";
import { type Member, schoolsOf } from "../member.ts";
import {
  changesOf,
  type Draft,
  draftOf,
  isChanged,
  keepOf,
  listsOf,
  placed,
  previewOf,
  problemsOf,
  rebase,
  resume,
  rowAfter,
} from "./draft.ts";
import { readDraftMessage, readPreviewMessage } from "./messages.ts";

const member = (fields: Partial<Member> = {}): Member => ({
  id: "1",
  slug: "ada",
  name: "Ada",
  email: "ada@umich.edu",
  status: "PhD",
  role: null,
  joined_date: null,
  image_url: "/media/people/ada.webp",
  hero_image_url: null,
  bio: "Hello.",
  interests: ["Reactors", "Control"],
  education: ["University of Michigan"],
  degrees: ["B.S.E in Data Science"],
  department: null,
  linkedin: null,
  website: null,
  tagline: null,
  github: null,
  scholar: null,
  hometown: null,
  cover_focus: null,
  ...fields,
});

/** The shapes in which education is stored today. */
const STORED: [string[], string[]][] = [
  [[], []],
  [["Michigan"], []],
  [["Michigan"], ["B.S.E in Data Science", "2027"]],
  [["Michigan"], ["B.S.E, 2021", "M.S.E, 2021"]],
  [["MIT", "UIUC", "UIUC", "JUST"], ["Postdoc", "PhD", "M.Sc.", "B.Sc."]],
  [["KAERI", "Minnesota", "KAIST", "KAIST", "KAIST"], ["Senior", "Postdoc", "PhD", "MS", "BS"]],
];

test("schools become two lists that the page reads the same way", () => {
  for (const [education, degrees] of STORED) {
    const before = member({ education, degrees });
    const lists = listsOf(draftOf(before).schools);
    const after = member({ education: lists.education, degrees: lists.degrees });
    assert.deepEqual(draftOf(after).schools, draftOf(before).schools);
    assert.equal(schoolsOf(after).length, schoolsOf(before).length);
  }
});

test("a school with several degrees is repeated, unless it is the last", () => {
  const { education, degrees, places } = listsOf([
    { school: "A", degrees: ["a1", "a2"] },
    { school: "B", degrees: ["b1", "b2"] },
  ]);
  assert.deepEqual(education, ["A", "A", "B"]);
  assert.deepEqual(degrees, ["a1", "a2", "b1", "b2"]);
  assert.deepEqual(places.education, ["schools.0", "schools.0", "schools.1"]);
  assert.deepEqual(places.degrees, ["schools.0.0", "schools.0.1", "schools.1.0", "schools.1.1"]);
});

test("an untouched draft sends nothing, whatever is stored", () => {
  for (const [education, degrees] of STORED) {
    const row = member({ education, degrees, website: "two https://a.example https://b.example" });
    const base = draftOf(row);
    assert.deepEqual(changesOf(draftOf(row), base), {});
    assert.equal(isChanged(base, base), false);
    assert.deepEqual(problemsOf(base, base, row), {});
  }
});

test("only what was changed is sent, and the two lists of education go together", () => {
  const row = member({ education: ["A", "A"], degrees: ["a1", "a2"] });
  const base = draftOf(row);
  assert.deepEqual(changesOf({ ...base, tagline: "Hi" }, base), { tagline: "Hi" });
  const draft: Draft = { ...base, schools: [{ school: "A", degrees: ["a1", "changed"] }] };
  assert.deepEqual(changesOf(draft, base), { education: ["A"], degrees: ["a1", "changed"] });
  const checked = ownProfileChanges(changesOf(draft, base), row);
  assert.equal(checked.ok, true);
});

test("clearing a field sends it empty, and a blank interest is nothing", () => {
  const base = draftOf(member());
  assert.deepEqual(changesOf({ ...base, bio: "", image_url: "" }, base), { bio: "", image_url: "" });
  assert.deepEqual(changesOf({ ...base, interests: [...base.interests, " "] }, base), {});
  assert.deepEqual(changesOf({ ...base, interests: [] }, base), { interests: [] });
});

test("errors come back to the line they are about", () => {
  const row = member();
  const base = draftOf(row);
  const draft: Draft = {
    ...base,
    interests: ["", "x".repeat(200)],
    schools: [
      { school: "A", degrees: ["a1", ""] },
      { school: "", degrees: ["b1"] },
    ],
    github: "javascript:alert(1)",
  };
  const problems = problemsOf(draft, base, row);
  assert.deepEqual(Object.keys(problems).sort(), [
    "github",
    "interests.1",
    "schools.0.1",
    "schools.1",
  ]);
  assert.deepEqual(placed({ degrees: "All", bio: "Long" }, draft), { schools: "All", bio: "Long" });
});

test("a photo that is not uploaded yet is no mistake, and is not remembered", () => {
  const row = member();
  const base = draftOf(row);
  const draft = { ...base, image_url: "blob:http://localhost/1", tagline: "Hi" };
  assert.deepEqual(problemsOf(draft, base, row), {});
  assert.equal(isChanged(draft, base), true);
  assert.deepEqual(keepOf(draft, base), { tagline: "Hi" });
});

test("after a save the draft is what is stored, except for what was typed meanwhile", () => {
  const row = member();
  const base = draftOf(row);
  const sent = { ...base, github: "github.com/ada", tagline: "  One " };
  const stored = draftOf(rowAfter(row, changesOf(sent, base)));
  assert.equal(stored.github, "https://github.com/ada");
  const now = rebase({ ...sent, tagline: "Two" }, sent, stored);
  assert.equal(now.github, "https://github.com/ada");
  assert.equal(now.tagline, "Two");
  assert.deepEqual(changesOf(now, stored), { tagline: "Two" });
});

test("a remembered draft is taken up over what is stored now, and nonsense is not", () => {
  const base = draftOf(member());
  const draft = { ...base, bio: "New", schools: [{ school: "A", degrees: ["a"] }] };
  assert.deepEqual(resume(base, JSON.parse(JSON.stringify(keepOf(draft, base)))), draft);
  assert.deepEqual(resume(base, { bio: 3, schools: [{}], interests: "x", email: "a@b.c" }), base);
  assert.deepEqual(resume(base, null), base);
});

test("the preview leaves out lines that are still blank", () => {
  const base = draftOf(member());
  const { education, degrees } = previewOf({
    ...base,
    schools: [
      { school: "A", degrees: ["", "a"] },
      { school: " ", degrees: ["lost"] },
      { school: "B", degrees: [""] },
    ],
  });
  assert.deepEqual([education, degrees], [["A", "B"], ["a", ""]]);
});

test("messages carry the fields of the draft and nothing else", () => {
  const profile = previewOf(draftOf(member()));
  const read = readDraftMessage({
    type: "aims-draft",
    section: "biography",
    profile: { ...profile, email: "x@y.z", name: "Eve" },
  });
  assert.deepEqual(read, { type: "aims-draft", section: "biography", profile });
  assert.equal(readDraftMessage({ type: "aims-draft", profile: { ...profile, bio: 1 } }), null);
  assert.equal(readDraftMessage({ type: "other", profile }), null);
  assert.equal(readDraftMessage(null), null);
  assert.deepEqual(readPreviewMessage({ type: "aims-ready" }), { type: "aims-ready" });
  assert.equal(readPreviewMessage({ type: "aims-edit", section: "email" }), null);
  assert.equal(readPreviewMessage("aims-ready"), null);
});

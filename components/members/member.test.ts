import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contactsOf, creditOf, type Member, schoolsOf } from "./member.ts";
import { orgData } from "./people-data.ts";
import { placeOf } from "./place.ts";

const memberWith = (fields: Partial<Member>) => ({ slug: "a", name: "A", ...fields }) as Member;
const contacts = (fields: Partial<Member>) =>
  contactsOf(memberWith(fields)).map(({ label, href }) => `${label} ${href}`);

describe("contactsOf", () => {
  it("lists every kind that is filled in", () => {
    assert.deepEqual(
      contacts({
        email: "a@umich.edu",
        linkedin: "https://www.linkedin.com/in/a/",
        website: "https://a.dev",
        github: "https://github.com/a",
        scholar: "https://scholar.google.com/citations?user=A&hl=en",
      }),
      [
        "Email mailto:a@umich.edu",
        "LinkedIn https://www.linkedin.com/in/a/",
        "Website https://a.dev",
        "GitHub https://github.com/a",
        "Google Scholar https://scholar.google.com/citations?user=A&hl=en",
      ],
    );
  });

  it("knows a GitHub or Google Scholar page that is kept as the website", () => {
    assert.deepEqual(contacts({ website: "https://github.com/a" }), ["GitHub https://github.com/a"]);
    assert.deepEqual(contacts({ website: "https://github.com/a", github: "https://github.com/a" }), [
      "GitHub https://github.com/a",
    ]);
  });

  it("leaves out what is not one address", () => {
    const spliced =
      "https://scholar.google.com/citations?user=m2ihttps://scholar.google.com/citations?user=t0ymJ1gAAAAJ&hl=enR6vcAAAAJ&hl=en";
    assert.ok(URL.canParse(spliced));
    assert.deepEqual(contacts({ website: spliced }), []);
    assert.deepEqual(contacts({ website: "https://a.dev https://b.dev" }), []);
    assert.deepEqual(contacts({ website: "coming soon", github: "@a", scholar: "" }), []);
    assert.deepEqual(contacts({ email: "@umich.edu" }), []);
  });

  it("completes an address without its protocol, and keeps one inside a path", () => {
    assert.deepEqual(contacts({ github: "github.com/a" }), ["GitHub https://github.com/a"]);
    const archived = "https://web.archive.org/web/2024/https://a.dev";
    assert.deepEqual(contacts({ website: archived }), [`Website ${archived}`]);
  });
});

describe("schoolsOf", () => {
  it("names a school once for the degrees that follow each other there", () => {
    const member = memberWith({
      education: ["MIT", "Illinois", "Illinois", "JUST"],
      degrees: ["Postdoc", "PhD", "M.Sc.", "B.Sc.", "2013", "Minor"],
    });
    assert.deepEqual(schoolsOf(member), [
      { school: "MIT", degrees: ["Postdoc"] },
      { school: "Illinois", degrees: ["PhD", "M.Sc."] },
      { school: "JUST", degrees: ["B.Sc., 2013", "Minor"] },
    ]);
  });
});

describe("creditOf", () => {
  it("is only for the slugs in its table", () => {
    assert.equal(creditOf({ slug: "jeremoon" }), "Designed and built this website");
    assert.equal(creditOf({ slug: "radaideh" }), undefined);
  });
});

describe("placeOf", () => {
  const roster = ["radaideh", "malradai", "jeremoon", "yjson", "myerspat", "tunkleo", "lprotche"].map(
    (slug) => memberWith({ slug, name: slug, role: null }),
  );
  const place = (slug: string) => placeOf(slug, orgData.leaders, roster);
  const slugs = (people: { slug: string }[] | undefined) => people?.map(({ slug }) => slug);

  it("goes up to the PI, the nearest first", () => {
    assert.deepEqual(slugs(place("yjson")?.mentors), ["jeremoon", "malradai", "radaideh"]);
    assert.deepEqual(slugs(place("jeremoon")?.mentees), ["yjson"]);
    assert.deepEqual(slugs(place("radaideh")?.mentors), []);
  });

  it("gives everybody the group of the lead above them, and the PI all three", () => {
    const groups = (slug: string) => place(slug)?.groups.map(({ name }) => name);
    assert.deepEqual(groups("yjson"), ["Computing"]);
    assert.deepEqual(groups("tunkleo"), ["Controls"]);
    assert.deepEqual(groups("radaideh"), ["Reactors", "Computing", "Controls"]);
  });

  it("knows who leads, and leaves out groups, machines and people without a page", () => {
    assert.equal(place("tunkleo")?.lead, "Controls Lead");
    assert.deepEqual(slugs(place("tunkleo")?.mentees), ["lprotche"]);
    assert.equal(place("myerspat")?.lead, "HPC Lead");
    assert.deepEqual(place("myerspat")?.groups, []);
    assert.deepEqual(place("myerspat")?.mentees, []);
  });

  it("is null for somebody who is not in the tree", () => {
    assert.equal(place("jacc"), null);
  });
});

import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canCurateHomepage,
  canEditProfile,
  canManageGallery,
  checkLink,
  galleryChanges,
  galleryFolder,
  type Identity,
  isOwnPicture,
  isPhotoId,
  LIMITS,
  MAX_UPLOADS_PER_DAY,
  mayUploadMore,
  memberForEmail,
  missingFields,
  ownProfileChanges,
  provenEmail,
  publicIdentity,
  returnPath,
} from "./rules.ts";

const rows = [
  { slug: "ann", email: "Ann@umich.edu " },
  { slug: "bob", email: "bob_b@gmail.com" },
  { slug: "twin-1", email: "twin@umich.edu" },
  { slug: "twin-2", email: "TWIN@umich.edu" },
  { slug: "blank-1", email: "@umich.edu" },
  { slug: "blank-2", email: "@umich.edu" },
  { slug: "none", email: null },
  { slug: "kim", email: "kim@umich.edu" },
];

const who = (slug: string | null, status = "PhD", admin = false): Identity => ({
  email: "someone@umich.edu",
  admin,
  member: slug === null ? null : { slug, name: slug, status },
});

const ann = {
  id: "ann-id",
  slug: "ann",
  name: "Ann",
  email: "ann@umich.edu",
  status: "PhD",
  role: "PhD Student",
  joined_date: "September 2024",
  department: "NERS",
  image_url: "/media/people/ann.jpg",
  hero_image_url: "",
  bio: " Old biography.\r\nTwo lines. ",
  interests: ["AI", "Physics"],
  education: ["Michigan"],
  degrees: ["B.S. in Physics", "2027"],
  linkedin: null,
  website: "https://a.dev/?u=xhttps://b.dev",
  tagline: null,
  github: null,
  scholar: null,
  hometown: null,
  cover_focus: null,
};

const accepted = (input: unknown, row: { slug: string } = ann) => {
  const result = ownProfileChanges(input, row);
  assert.ok(result.ok, JSON.stringify(result));
  return result.changes;
};
const refused = (input: unknown, row: { slug: string } = ann) => {
  const result = ownProfileChanges(input, row);
  assert.ok(!result.ok, `accepted: ${JSON.stringify(result)}`);
  return Object.keys(result.errors);
};

describe("provenEmail", () => {
  const google = { provider: "google", identity_data: { email: "ann@umich.edu", email_verified: true } };
  const user = { email: "Ann@umich.edu", email_confirmed_at: "2026-01-01", identities: [google] };

  it("takes the address that Google vouches for", () => {
    assert.equal(provenEmail(user), "ann@umich.edu");
  });

  it("refuses an address that Google does not vouch for", () => {
    const withIdentity = (identity_data: Record<string, unknown>, provider = "google") => ({
      ...user,
      identities: [{ provider, identity_data }],
    });
    assert.equal(provenEmail({ ...user, email: undefined }), null);
    assert.equal(provenEmail({ ...user, email_confirmed_at: undefined }), null);
    assert.equal(provenEmail({ ...user, identities: undefined }), null);
    assert.equal(provenEmail({ ...user, identities: [] }), null);
    assert.equal(provenEmail(withIdentity(google.identity_data, "email")), null);
    assert.equal(provenEmail(withIdentity({ ...google.identity_data, email_verified: false })), null);
    assert.equal(provenEmail(withIdentity({ email: "ann@umich.edu" })), null);
    // Signed up with Google as somebody else, then changed the address of the account.
    assert.equal(provenEmail(withIdentity({ email: "eve@gmail.com", email_verified: true })), null);
  });
});

describe("memberForEmail", () => {
  it("ignores case and outer spaces", () => {
    assert.equal(memberForEmail("ann@UMICH.edu", rows)?.slug, "ann");
    assert.equal(memberForEmail(" BOB_B@gmail.com", rows)?.slug, "bob");
  });

  it("gives nobody for an address on no profile, on two, or only half there", () => {
    assert.equal(memberForEmail("eve@gmail.com", rows), null);
    assert.equal(memberForEmail("twin@umich.edu", rows), null);
    assert.equal(memberForEmail("@umich.edu", rows), null);
    assert.equal(memberForEmail("", rows), null);
    assert.equal(memberForEmail("@umich.edu", [rows[4]]), null);
  });

  it("does not treat an address as a pattern or a lookalike", () => {
    assert.equal(memberForEmail("bobxb@gmail.com", rows), null);
    assert.equal(memberForEmail("%@umich.edu", [rows[0]]), null);
    assert.equal(memberForEmail("ann+x@umich.edu", rows), null);
    assert.equal(memberForEmail("ann@umich.edu.evil.com", rows), null);
    // The Kelvin sign is "k" in lower case.
    assert.equal(memberForEmail("\u212Aim@umich.edu", rows), null);
  });
});

describe("who may what", () => {
  it("lets a member edit their own page, alumni included", () => {
    assert.ok(canEditProfile(who("ann"), "ann"));
    assert.ok(canEditProfile(who("ann", "Alumni"), "ann"));
    assert.ok(canEditProfile(who("ann", "PhD", true), "ann"));
  });

  it("refuses everyone else, admins included", () => {
    assert.ok(!canEditProfile(null, "ann"));
    assert.ok(!canEditProfile(who(null), "ann"));
    assert.ok(!canEditProfile(who("bob"), "ann"));
    assert.ok(!canEditProfile(who("bob", "PhD", true), "ann"));
    assert.ok(!canEditProfile(who(null, "", true), "ann"));
  });

  it("opens the gallery to admins and current members only", () => {
    assert.ok(canManageGallery(who("ann")));
    assert.ok(canManageGallery(who(null, "", true)));
    assert.ok(canManageGallery(who("ann", "Alumni", true)));
    assert.ok(!canManageGallery(null));
    assert.ok(!canManageGallery(who(null)));
    assert.ok(!canManageGallery(who("ann", "Alumni")));
    assert.ok(!canManageGallery(who("ann", " alumni ")));
    assert.ok(!canManageGallery(who("ann", "")));
  });

  it("leaves the home page to the admins", () => {
    assert.ok(canCurateHomepage(who(null, "", true)));
    assert.ok(!canCurateHomepage(who("ann")));
    assert.ok(!canCurateHomepage(null));
  });

  it("tells the browser no address and no status", () => {
    assert.deepEqual(publicIdentity(who("ann")), {
      admin: false,
      member: { slug: "ann", name: "ann" },
      canManageGallery: true,
    });
  });
});

describe("ownProfileChanges", () => {
  it("returns the allowed fields, cleaned", () => {
    assert.deepEqual(
      accepted({
        tagline: "  Teaching\n reactors ",
        bio: "One.\r\n\r\nTwo.\u0000",
        interests: ["AI", " ", " Fusion  energy "],
        education: ["Michigan", "MIT"],
        degrees: ["B.S.", "Ph.D."],
        hometown: "Seoul",
        linkedin: "https://www.linkedin.com/in/ann/",
        website: "ann.dev",
        github: "https://github.com/ann",
        scholar: "https://scholar.google.com/citations?user=A&hl=en",
      }),
      {
        tagline: "Teaching reactors",
        bio: "One.\n\nTwo.",
        interests: ["AI", "Fusion energy"],
        education: ["Michigan", "MIT"],
        degrees: ["B.S.", "Ph.D."],
        hometown: "Seoul",
        linkedin: "https://www.linkedin.com/in/ann/",
        website: "https://ann.dev",
        github: "https://github.com/ann",
        scholar: "https://scholar.google.com/citations?user=A&hl=en",
      },
    );
  });

  it("finds nothing to change in a row that is sent back as it is", () => {
    assert.deepEqual(accepted(ann), {});
    // As educationOf joins the year, and as a form shows an empty field.
    assert.deepEqual(accepted({ degrees: ["B.S. in Physics, 2027"], linkedin: "", tagline: "" }), {});
    assert.deepEqual(accepted({ bio: "Old biography.\nTwo lines." }), {});
  });

  it("clears with an empty value or null, never with a missing one", () => {
    assert.deepEqual(accepted({ bio: "", interests: null, image_url: null, website: "" }), {
      bio: "",
      interests: [],
      image_url: "",
      website: "",
    });
    assert.deepEqual(accepted({ bio: undefined }), {});
  });

  it("drops every locked field and everything it does not know", () => {
    const smuggled = {
      id: "bob-id",
      slug: "bob",
      name: "Boss",
      email: "eve@gmail.com",
      status: "Principal Investigator",
      role: "Director",
      joined_date: "January 1999",
      department: "None",
      created_at: "1999-01-01",
      projects: [],
      is_admin: true,
      constructor: "x",
      hometown: "Seoul",
    };
    assert.deepEqual(accepted(smuggled), { hometown: "Seoul" });
    assert.deepEqual(accepted(JSON.parse('{"__proto__":{"bio":"x"},"email":"eve@gmail.com"}')), {});
    assert.deepEqual(accepted(Object.create({ bio: "inherited" })), {});
  });

  it("refuses links that are not one plain web address", () => {
    for (const link of [
      "javascript:alert(1)",
      " JaVaScRiPt:alert(1)",
      "java\nscript:alert(1)",
      "javascript://a.dev/%0aalert(1)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:x",
      "file:///etc/passwd",
      "mailto:a@b.dev",
      "//evil.example",
      "https:evil.example",
      "https://umich.edu@evil.example",
      "https://umich.edu\\@evil.example",
      "https://a.dev https://b.dev",
      "https://a.devhttps://b.dev",
      "https://localhost",
      "https://",
      "coming soon",
      `https://a.dev/${"x".repeat(LIMITS.link)}`,
      42,
      ["https://a.dev"],
      { href: "https://a.dev" },
    ]) {
      for (const field of ["linkedin", "website", "github", "scholar"])
        assert.deepEqual(refused({ [field]: link }), [field], String(link));
      assert.ok("error" in checkLink(link));
    }
  });

  it("refuses a picture that is not from the member's own folder", () => {
    const time = "1766600000000";
    const own = `/media/members/ann/portrait-${time}.webp`;
    assert.deepEqual(accepted({ image_url: own }), { image_url: own });
    for (const link of [
      `/media/members/bob/portrait-${time}.webp`,
      `/media/members/ann/cover-${time}.webp`,
      `/media/members/ann/../bob/portrait-${time}.webp`,
      `/media/members/ann/portrait-${time}.svg`,
      `/media/members/ann/portrait-${time}.webp?x`,
      `/media/members/ann/portrait-${time}.webp\n`,
      `/media/members/ann/portrait-.webp`,
      `/media/members/annx/portrait-${time}.webp`,
      "/media/people/bob.jpg",
      `https://evil.example${own}`,
      `//evil.example${own}`,
      "blob:https://aims-umich.com/x",
      "javascript:alert(1)",
      7,
    ])
      assert.deepEqual(refused({ image_url: link }), ["image_url"], String(link));
    assert.deepEqual(refused({ hero_image_url: own }), ["hero_image_url"]);
    assert.ok(!isOwnPicture("/media/members/../portrait-1766600000000.webp", "..", "portrait"));
  });

  it("takes two percentages as the focal point of the cover, and nothing else", () => {
    for (const cover_focus of ["50% 30%", "0% 100%", "33.3% 7.5%", "100.0% 0.0%"])
      assert.deepEqual(accepted({ cover_focus }), { cover_focus });
    const focused = { ...ann, cover_focus: "50% 30%" };
    for (const blank of ["", null])
      assert.deepEqual(accepted({ cover_focus: blank }, focused), { cover_focus: "" });
    for (const focus of [
      "center",
      "50% 30%; color:red",
      "150% 10%",
      "100.1% 10%",
      "50%",
      "50% 30% 10%",
      "50%  30%",
      " 50% 30%",
      "50% 30%\n",
      "50 30",
      "-5% 10%",
      "1e1% 10%",
      "33.33% 10%",
      "50px 30px",
      "url(x) 30%",
      50,
      ["50% 30%"],
    ])
      assert.deepEqual(refused({ cover_focus: focus }), ["cover_focus"], String(focus));
  });

  it("refuses what is too long, too many or of another kind", () => {
    assert.deepEqual(refused({ bio: "x".repeat(LIMITS.bio + 1) }), ["bio"]);
    assert.deepEqual(refused({ bio: " ".repeat(LIMITS.bio * 5) }), ["bio"]);
    assert.deepEqual(refused({ tagline: "x".repeat(LIMITS.tagline + 1) }), ["tagline"]);
    assert.deepEqual(refused({ hometown: "x".repeat(LIMITS.hometown + 1) }), ["hometown"]);
    assert.deepEqual(refused({ interests: Array(13).fill("AI") }), ["interests"]);
    assert.deepEqual(refused({ interests: ["AI", "x".repeat(81)] }), ["interests.1"]);
    assert.deepEqual(refused({ interests: ["AI", { a: 1 }] }), ["interests.1"]);
    assert.deepEqual(refused({ interests: "AI, Physics" }), ["interests"]);
    assert.deepEqual(refused({ bio: 5, tagline: {}, hometown: ["a"] }), ["tagline", "bio", "hometown"]);
    for (const input of [null, undefined, "bio", 7, [], [{ bio: "x" }]])
      assert.deepEqual(refused(input), ["form"]);
  });

  it("saves nothing at all when one field is wrong", () => {
    assert.deepEqual(refused({ bio: "Good", website: "javascript:x" }), ["website"]);
  });

  it("checks schools and degrees together", () => {
    const pair = (education: unknown, degrees: unknown) => ({ education, degrees });
    assert.deepEqual(accepted(pair(["A", "B"], ["BS", "MS", "PhD", "2030"])), {
      education: ["A", "B"],
      degrees: ["BS", "MS", "PhD, 2030"],
    });
    assert.deepEqual(accepted(pair([], [])), pair([], []));
    // A blank one would move every later degree to another school.
    assert.deepEqual(refused(pair(["A", "B"], ["", "MS", "PhD"])), ["degrees.0"]);
    assert.deepEqual(refused(pair(["A", null], ["BS", "MS"])), ["education.1"]);
    assert.deepEqual(refused(pair(["A", "B"], ["BS"])), ["degrees"]);
    assert.deepEqual(refused(pair([], ["BS"])), ["education"]);
    // One list alone is held against the stored other one.
    assert.deepEqual(refused({ education: ["A", "B"] }), ["degrees"]);
    assert.deepEqual(refused({ degrees: [] }), ["degrees"]);
    assert.deepEqual(accepted({ education: ["A"] }), { education: ["A"] });
  });

  it("never sends a field that the table has no column for", () => {
    const { tagline, github, scholar, hometown, cover_focus, ...old } = ann;
    assert.deepEqual(missingFields(old), [
      "cover_focus",
      "tagline",
      "hometown",
      "github",
      "scholar",
    ]);
    assert.deepEqual(missingFields(ann), []);
    assert.deepEqual(ownProfileChanges({ tagline: "Hi", github: "", hometown: null, bio: "New" }, old), {
      ok: true,
      changes: { bio: "New" },
      unavailable: ["tagline"],
    });
    assert.deepEqual(ownProfileChanges({ cover_focus: "50% 30%" }, old), {
      ok: true,
      changes: {},
      unavailable: ["cover_focus"],
    });
  });
});

describe("galleryChanges", () => {
  const photo = { id: "1", src: "/media/a.jpg", title: "Old", url: null, is_homepage: false };
  const member = who("ann");
  const admin = who(null, "", true);

  it("takes a caption and a link, and nothing else, from a member", () => {
    const input = { title: " New ", url: "a.dev", is_homepage: true, src: "/media/b.jpg", id: "2" };
    assert.deepEqual(galleryChanges(member, input, photo), {
      ok: true,
      changes: { title: "New", url: "https://a.dev" },
    });
    assert.deepEqual(galleryChanges(member, input, null), {
      ok: true,
      changes: { title: "New", url: "https://a.dev" },
    });
  });

  it("lets an admin choose for the home page", () => {
    assert.deepEqual(galleryChanges(admin, { is_homepage: true }, photo), {
      ok: true,
      changes: { is_homepage: true },
    });
    assert.ok(!galleryChanges(admin, { is_homepage: "yes" }, photo).ok);
  });

  it("changes nothing for a photo that is sent back as it is", () => {
    assert.deepEqual(galleryChanges(admin, { ...photo, url: "" }, photo), { ok: true, changes: {} });
  });

  it("refuses a missing caption, a long one and a bad link", () => {
    const errors = (input: unknown, row: object | null) => {
      const result = galleryChanges(member, input, row);
      return result.ok ? [] : Object.keys(result.errors);
    };
    assert.deepEqual(errors({}, null), ["title"]);
    assert.deepEqual(errors({ title: "  " }, photo), ["title"]);
    assert.deepEqual(errors({ title: new Blob() }, null), ["title"]);
    assert.deepEqual(errors({ title: "x".repeat(LIMITS.caption + 1) }, photo), ["title"]);
    assert.deepEqual(errors({ title: "A", url: "javascript:alert(1)" }, null), ["url"]);
    assert.deepEqual(errors(null, photo), ["form"]);
  });

  it("keeps everybody's uploads in a folder of their own", () => {
    assert.equal(galleryFolder(member), "gallery/ann");
    assert.equal(galleryFolder(admin), "gallery/admin");
    assert.equal(galleryFolder(who(null)), null);
    assert.equal(galleryFolder(who("../people")), null);
  });
});

describe("requests", () => {
  it("counts the uploads of the last day", () => {
    const now = 1766600000000;
    const names = (count: number, age: number) =>
      Array.from({ length: count }, (_, i) => `portrait-${now - age - i}.webp`);
    assert.ok(mayUploadMore([], now));
    assert.ok(mayUploadMore(names(MAX_UPLOADS_PER_DAY - 1, 0), now));
    assert.ok(!mayUploadMore(names(MAX_UPLOADS_PER_DAY, 0), now));
    assert.ok(mayUploadMore(names(MAX_UPLOADS_PER_DAY, 25 * 60 * 60 * 1000), now));
    assert.ok(!mayUploadMore(Array(MAX_UPLOADS_PER_DAY).fill(`${now}-1a2b3c4d.jpg`), now));
  });

  it("knows the id of a photo", () => {
    assert.ok(isPhotoId("0a699f57-0f7d-483c-8f83-1327b27b18cf"));
    for (const id of ["", "1", "0a699f57-0f7d-483c-8f83-1327b27b18cf,id.neq.1", null, {}, ["a"]])
      assert.ok(!isPhotoId(id));
  });

  it("returns only to a page of this site", () => {
    for (const path of ["/", "/members/ann", "/gallery?page=2#top"]) assert.equal(returnPath(path), path);
    for (const next of [
      "https://evil.example",
      "//evil.example",
      "/\\evil.example",
      "/.//evil.example",
      "/a/..//evil.example",
      "/\t/evil.example",
      "/a\r\nSet-Cookie: x=1",
      "@evil.example",
      ".evil.example",
      "javascript:alert(1)",
      "/auth/callback?code=x",
      "/x/../auth/callback",
      `/${"x".repeat(600)}`,
      "",
      null,
      undefined,
      { a: 1 },
    ])
      assert.equal(returnPath(next), "/", String(next));
  });
});

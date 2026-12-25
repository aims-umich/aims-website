import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { authorshipOf, authorsOf, memberNamed, mentionOf, nameOf } from "./matching.ts";

const roster = [
  { slug: "radaideh", name: "Majdi I. Radaideh" },
  { slug: "malradai", name: "Mohammed I. Radaideh" },
  { slug: "unabila", name: "Umme Mahbuba Nabila" },
  { slug: "abkamal", name: "Kamal Kayode Abdulraheem" },
  { slug: "ohwangkwon", name: "O Hwang Kwon" },
  { slug: "npanczyk", name: "Nataly Panczyk" },
  { slug: "tunkleo", name: "Leo Tunkle" },
  { slug: "lprotche", name: "Lada Protcheva" },
  { slug: "nucleai", name: "Logan Burnett" },
  { slug: "eaheart", name: "Meredith Eaheart" },
  { slug: "huawens", name: "Huawen Shen" },
  { slug: "jacc", name: "Jacob T. Cooper" },
  { slug: "jeremoon", name: "Jeremy Moon" },
  { slug: "myerspat", name: "Patrick A. Myers" },
  { slug: "vedajoynt", name: "Veda Joynt" },
  { slug: "asgala", name: "Andre Gala-Garza" },
  { slug: "hyungjki", name: "Dr. Hyungjun Kim" },
  { slug: "yjson", name: "Emma Son" },
];

const slugOf = (author: string, people = roster) => memberNamed(author, people)?.slug ?? null;

/** Everybody a story names, in the order of the roster. */
const named = (title: string, excerpt = "", content = "", people = roster) =>
  people
    .filter((person) => mentionOf({ title, excerpt, content }, person, people))
    .map(({ slug }) => slug);

describe("nameOf", () => {
  it("drops titles, suffixes, case, accents and punctuation", () => {
    assert.deepEqual(nameOf("Dr. Kamal K. Abdulraheem"), {
      given: "kamal",
      middle: ["k"],
      family: "abdulraheem",
    });
    assert.deepEqual(nameOf("  JOSÉ  Núñez, Jr. "), { given: "jose", middle: [], family: "nunez" });
  });

  it("has no parts for a single word", () => {
    assert.equal(nameOf("Radaideh"), null);
    assert.equal(nameOf("Dr. Radaideh"), null);
    assert.equal(nameOf(""), null);
  });
});

describe("the authors of a paper", () => {
  it("are found whatever their middle names", () => {
    assert.equal(slugOf("Majdi I. Radaideh"), "radaideh");
    assert.equal(slugOf("Majdi I Radaideh"), "radaideh");
    assert.equal(slugOf("Majdi Radaideh"), "radaideh");
    assert.equal(slugOf("Umme Nabila"), "unabila");
    assert.equal(slugOf("Kamal K. Abdulraheem"), "abkamal");
    assert.equal(slugOf("Nataly R. Panczyk"), "npanczyk");
    assert.equal(slugOf("Jacob Cooper"), "jacc");
    assert.equal(slugOf("O. Hwang Kwon"), "ohwangkwon");
    assert.equal(slugOf("Hyungjun Kim"), "hyungjki");
  });

  it("are found with or without a hyphen's dash", () => {
    assert.equal(slugOf("André Gala‐Garza"), "asgala");
  });

  it("are not somebody with the same family name", () => {
    assert.equal(slugOf("Mohammed I. Radaideh"), "malradai");
    assert.equal(slugOf("M. I. Radaideh"), null);
    assert.equal(slugOf("Qicang Shen"), null);
    assert.equal(slugOf("Radaideh"), null);
  });

  it("are not somebody with the same given name", () => {
    assert.equal(slugOf("Jacob C. Saldinger"), null);
    assert.equal(slugOf("Umme Mahbuba"), null);
  });

  it("are nobody when two members have the name", () => {
    const people = [...roster, { slug: "shen2", name: "Huawen B. Shen" }];
    assert.equal(slugOf("Huawen Shen", people), null);
  });

  it("are found by a name in the table of aliases", () => {
    assert.equal(slugOf("Mohammed Al-Radaideh"), "malradai");
    assert.equal(slugOf("Majdi Al-Radaideh"), null);
  });

  it("are given back as printed", () => {
    const authors = ["Dean Price", "Mohammed I. Radaideh", "Majdi I Radaideh"];
    assert.equal(authorshipOf(authors, roster[0], roster), "Majdi I Radaideh");
    assert.equal(authorshipOf(authors, roster[2], roster), null);
    assert.equal(authorshipOf(null, roster[0], roster), null);
  });

  it("are listed in their order, with the members among them", () => {
    assert.deepEqual(authorsOf(["Dean Price", "Leo Tunkle", "M. I. Radaideh"], roster), [
      { name: "Dean Price", slug: null },
      { name: "Leo Tunkle", slug: "tunkleo" },
      { name: "M. I. Radaideh", slug: null },
    ]);
    assert.deepEqual(authorsOf(null, roster), []);
  });
});

describe("the people in a news story", () => {
  it("are found by a given or a family name that is only theirs", () => {
    assert.deepEqual(
      named("Logan, Nabila, and Meredith presented in NURETH-21 in Busan, South Korea"),
      ["unabila", "nucleai", "eaheart"],
    );
    assert.deepEqual(named("Congratulations to Nabila’s team"), ["unabila"]);
  });

  it("are found by what the table of aliases says they are called", () => {
    assert.deepEqual(named("Leo, Nabila, and Lada attended the STAR☆FIRE 2025 workshop"), [
      "unabila",
      "tunkleo",
      "lprotche",
    ]);
    assert.deepEqual(named("O Hwang talks at the 2023 Rackham King Talks"), ["ohwangkwon"]);
  });

  it("are found by their full name, with initials and middle names", () => {
    assert.deepEqual(named("NSF fellowships", "Logan Burnett and Nataly R. Panczyk have won"), [
      "npanczyk",
      "nucleai",
    ]);
    assert.deepEqual(named("A paper", "", "It was led by Jacob Cooper and Umme Mahbuba Nabila."), [
      "unabila",
      "jacc",
    ]);
    assert.deepEqual(named("Jeremy Moon’s website"), ["jeremoon"]);
  });

  it("are nobody when two people share the name", () => {
    assert.deepEqual(named("Radaideh was recognized by the ANS"), []);
    const people = [...roster, { slug: "logan2", name: "Logan Smithson" }];
    assert.deepEqual(named("Logan wins", "", "", people), []);
    assert.deepEqual(named("Leo wins", "", "", [...roster, { slug: "x", name: "Leo Xu" }]), []);
  });

  it("are not found by a short name or an ordinary word", () => {
    assert.deepEqual(named("Reactors on the Moon"), []);
    assert.deepEqual(named("Restart of the Cooper Nuclear Station"), []);
    assert.deepEqual(named("Kim and Son present"), []);
  });

  it("are not found by a word that is not a name there", () => {
    assert.deepEqual(named("The meredith and loganberry festival"), []);
    assert.deepEqual(named("Loganberry season"), []);
  });

  it("are not somebody else with the same given or family name", () => {
    assert.deepEqual(named("Qicang Shen joins"), []);
    assert.deepEqual(named("A talk by Logan Paul"), []);
    assert.deepEqual(named("Jacob Saldinger, Patrick C. Stewart and Dr. Leo Messi visit"), []);
    assert.deepEqual(named("Mohammed I. Radaideh wins an award"), ["malradai"]);
  });

  it("are not made up of two people beside each other", () => {
    assert.deepEqual(named("Jeremy, Moon"), ["jeremoon"]); // by "Jeremy"
    assert.equal(
      mentionOf({ title: "Jacob, Cooper", excerpt: null, content: null }, roster[11], roster)?.full,
      false,
    );
  });

  it("count in the text of a story only by their full name", () => {
    assert.deepEqual(named("A workshop", "", "Logan and Nabila went."), []);
  });
});

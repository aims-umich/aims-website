import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { nameLines, openingOf, paragraphsOf } from "./words.ts";

describe("openingOf", () => {
  const joined = (text: string) => {
    const { opening, rest } = openingOf(text);
    return [opening, rest].filter(Boolean).join(" ");
  };

  it("takes the first sentence and keeps every word", () => {
    const text =
      "Dr. Radaideh began his tenure-track appointment as an Assistant Professor in January 2023. He leads the AIMS Lab.";
    assert.equal(
      openingOf(text).opening,
      "Dr. Radaideh began his tenure-track appointment as an Assistant Professor in January 2023.",
    );
    assert.equal(joined(text), text);
  });

  it("does not stop at an initial or a short form", () => {
    const text =
      "The group of Prof. Majdi I. Radaideh works on nuclear reactors, e.g. microreactors, at Michigan. It is new.";
    assert.match(openingOf(text).opening ?? "", /at Michigan\.$/);
  });

  it("takes the next sentence with a greeting", () => {
    const text = "Hi there! I have a passion for giving life to my ideas and building the digital world. More.";
    assert.match(openingOf(text).opening ?? "", /^Hi there! .*world\.$/);
  });

  it("has no opening when no sentence fits", () => {
    assert.deepEqual(openingOf("Short."), { opening: null, rest: "Short." });
    const endless = `${"word ".repeat(80)}end.`;
    assert.deepEqual(openingOf(endless), { opening: null, rest: endless });
  });
});

describe("paragraphsOf", () => {
  it("splits at blank lines only", () => {
    assert.deepEqual(paragraphsOf("One\nline\n\n \n\nTwo"), ["One\nline", "Two"]);
  });
});

describe("nameLines", () => {
  const lines = (name: string) => nameLines(name).lines;

  it("breaks where the longer line is shortest", () => {
    assert.deepEqual(lines("Majdi I. Radaideh"), ["Majdi I.", "Radaideh"]);
    assert.deepEqual(lines("Umme Mahbuba Nabila"), ["Umme Mahbuba", "Nabila"]);
    assert.deepEqual(lines(" Jeremy  Moon "), ["Jeremy", "Moon"]);
  });

  it("gives one word one line, and a very long name three", () => {
    assert.deepEqual(lines("Madonna"), ["Madonna"]);
    const long = "Maria Fernanda de la Cruz Rodriguez Santiago";
    assert.equal(lines(long).length, 3);
    assert.equal(lines(long).join(" "), long);
  });

  it("says how wide the longer line is", () => {
    assert.ok(nameLines("Maximilian Mustermann").width > nameLines("Leo Li").width);
  });
});

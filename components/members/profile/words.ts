// How a profile sets the texts it is given: which sentence is large, and where a name breaks.

/** Words that end in a period inside a sentence, and initials such as the I in "Majdi I.". */
const SHORT = /(?:^|[\s(])(?:Dr|Prof|Mr|Mrs|Ms|St|vs|etc|Inc|e\.g|i\.e|Ph\.D|M\.Sc|B\.Sc|Nov|Aug|Dec|\w)\.$/;

/** Shorter is a greeting, longer is a paragraph. Neither can be set large. */
const SHORTEST = 60;
const LONGEST = 300;

/**
 * The opening of a stored text, to set larger than the rest, and what follows it. Every
 * word stays, in its order. A greeting takes the next sentence with it. When the text has
 * no sentence of a fitting length, all of it is `rest`.
 */
export function openingOf(text: string): { opening: string | null; rest: string } {
  const whole = text.trim();
  const [paragraph] = whole.split(/\n\s*\n/);
  const ends = [...paragraph.matchAll(/[.!?]+["')\u2019\u201d]*(?=\s+[^a-z\s]|\s*$)/g)]
    .map((end) => end.index + end[0].length)
    .filter((end) => !SHORT.test(paragraph.slice(0, end)));
  const end = ends.find((at) => at >= SHORTEST);
  if (!end || end > LONGEST) return { opening: null, rest: whole };
  return { opening: whole.slice(0, end), rest: whole.slice(end).trim() };
}

export const paragraphsOf = (text: string) =>
  text.split(/\n\s*\n/).filter((paragraph) => paragraph.trim());

/** About how wide a line of a name is, in ems of the page's widest type. Never too narrow. */
const widthOf = (line: string) =>
  [...line].reduce((sum, letter) => {
    if (/[mwMW]/.test(letter)) return sum + 0.93;
    if (/[iIlj.' ]/.test(letter)) return sum + 0.32;
    return sum + (/\p{Lu}/u.test(letter) ? 0.76 : 0.62);
  }, 0);

/** Every way to set the words on this many lines, in their order. */
const breaksOf = (words: string[], count: number): string[][] =>
  count === 1
    ? [[words.join(" ")]]
    : words
        .slice(1, words.length - count + 2)
        .flatMap((_, i) =>
          breaksOf(words.slice(i + 1), count - 1).map((rest) => [
            words.slice(0, i + 1).join(" "),
            ...rest,
          ]),
        );

/** Wider than this on two lines, and the name would be small on a phone. */
const WIDEST = 10;

/**
 * A name on two lines, broken where the longer one is shortest, and how wide that is in
 * ems. One word has one line, and a very long name three.
 */
export function nameLines(name: string): { lines: string[]; width: number } {
  const words = name.trim().split(/\s+/);
  const best = (count: number) =>
    breaksOf(words, count)
      .map((lines) => ({ lines, width: Math.max(...lines.map(widthOf)) }))
      .reduce((a, b) => (b.width <= a.width ? b : a));
  const two = best(Math.min(2, words.length));
  return two.width > WIDEST && words.length > 2 ? best(3) : two;
}

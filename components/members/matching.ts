// Who a paper or a news story names. Pure functions without imports, so that
// `npm test` can load them; dossier.ts brings the data.
//
// A wrong name on somebody's page is worse than a missing one, so every rule here
// asks for an exact name that belongs to one person only. A real variant that the
// rules miss goes into ALIASES, one member at a time. The rules stay as strict as
// they are.

/** What the rules need to know about a member. */
export type Person = { slug: string; name: string };

/** The parts of a news story that can name somebody. */
export type StoryText = { title: string; excerpt: string | null; content: string | null };

/* -------------------------------------------------------------- The tables */

type Alias = {
  /** Other full names, as they are printed on a paper or in a story. */
  names?: string[];
  /** What headlines call them, when that is too short for the rule below. */
  called?: string[];
};

const ALIASES: Record<string, Alias> = {
  // Three letters. "Leo, Nabila, and Lada attended the STAR☆FIRE 2025 ..."
  tunkleo: { called: ["Leo"] },
  // His given name is one letter. "O Hwang talks about the possible successors ..."
  ohwangkwon: { called: ["O Hwang"] },
  // His name in the lab's own tree, in people-data.ts.
  malradai: { names: ["Mohammed Al-Radaideh"] },
};

/** The shortest given or family name that says who is meant by itself. */
const MIN_LETTERS = 4;

/**
 * Names that a headline also uses for something else: ordinary words, and in nuclear
 * news the Cooper power station and the Moon. Their owners are found by full name.
 */
const ORDINARY_WORDS = new Set(
  `april august autumn banks bell best black brown cash chase christian church cook cooper
  dawn dean early english faith field fields fisher ford forest foster frank french gold
  good grace grant gray green hall hand hill hope hunter july june justice king lane long
  love marsh miles moon north park parks pope price prince read reed rice rich rivers
  robin rose ruble sharp short small stone strong summer swift temple victor violet ward
  waters west white wise wood woods
  young`.split(/\s+/),
);

/* ------------------------------------------------------------------- Names */

const TITLES = new Set(["dr", "prof", "professor"]);
const SUFFIXES = new Set(["jr", "sr", "ii", "iii", "iv", "phd"]);

/** A word without case, accents and punctuation: "O." is "o" and "Gala-Garza" is "galagarza". */
const fold = (word: string) =>
  word
    .normalize("NFD")
    .replace(/[^\p{L}\p{N}]/gu, "")
    .toLowerCase();

type Name = { given: string; middle: string[]; family: string };

/** "Dr. Kamal K. Abdulraheem" as its parts. Null for a single word. */
export function nameOf(text: string): Name | null {
  const words = text.split(/\s+/).map(fold).filter(Boolean);
  while (TITLES.has(words[0])) words.shift();
  while (words.length > 2 && SUFFIXES.has(words[words.length - 1])) words.pop();
  if (words.length < 2) return null;
  return { given: words[0], middle: words.slice(1, -1), family: words[words.length - 1] };
}

const fullNames = ({ slug, name }: Person) =>
  [name, ...(ALIASES[slug]?.names ?? [])].map(nameOf).filter((parts) => parts !== null);

/** The only one of them, or nobody when there are more. */
const only = <T>(items: T[]) => (items.length === 1 ? items[0] : null);

/**
 * The member with this full name. The family name and the first given name have to be
 * equal; middle names and initials are not compared.
 */
export function memberNamed<P extends Person>(text: string, roster: readonly P[]): P | null {
  const wanted = nameOf(text);
  if (!wanted) return null;
  return only(
    roster.filter((person) =>
      fullNames(person).some(
        ({ given, family }) => given === wanted.given && family === wanted.family,
      ),
    ),
  );
}

/** The author, as printed on the paper, who is this member. */
export const authorshipOf = (
  authors: readonly string[] | null,
  person: Person,
  roster: readonly Person[],
) => authors?.find((author) => memberNamed(author, roster)?.slug === person.slug) ?? null;

/** Everybody who wrote a paper, in their order and as printed, with the members among them. */
export const authorsOf = (
  authors: readonly string[] | null,
  roster: readonly Person[],
): { name: string; slug: string | null }[] =>
  (authors ?? []).map((name) => ({ name, slug: memberNamed(name, roster)?.slug ?? null }));

/* ----------------------------------------------------------------- Stories */

type Word = {
  /** As written, without a possessive "'s". */
  raw: string;
  key: string;
  capital: boolean;
  /** "Meredith's Award": the next word does not belong to the name. */
  possessive: boolean;
  /** Only a space, or an initial's period and a space, stands before the word. */
  joined: boolean;
};

function wordsOf(text: string): Word[] {
  const words: Word[] = [];
  let end = 0;
  for (const { 0: found, index } of text.matchAll(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu)) {
    const gap = text.slice(end, index);
    const before = words.at(-1);
    const abbreviated =
      before !== undefined && (before.key.length === 1 || TITLES.has(before.key));
    const raw = found.replace(/['’]s$/, "");
    words.push({
      raw,
      key: fold(raw),
      capital: /^\p{Lu}/u.test(raw),
      possessive: raw !== found,
      joined: /^\s+$/.test(gap) || (abbreviated && /^\.\s*$/.test(gap)),
    });
    end = index + found.length;
  }
  return words;
}

const written = (words: Word[]) => words.map(({ raw }) => raw).join(" ");

/** The full name in running text. Between its ends only their own middle names and initials may stand. */
function fullNameIn(words: Word[], person: Person, roster: readonly Person[]) {
  for (const { given, middle, family } of fullNames(person)) {
    for (const [start, first] of words.entries()) {
      if (first.key !== given || !first.capital || first.possessive) continue;
      let end = start + 1;
      while (
        words[end]?.joined &&
        words[end].capital &&
        words[end].key !== family &&
        (words[end].key.length === 1 || middle.includes(words[end].key))
      )
        end++;
      if (!words[end]?.joined || !words[end].capital || words[end].key !== family) continue;
      const name = written(words.slice(start, end + 1));
      if (memberNamed(name, roster)?.slug === person.slug) return name;
    }
  }
  return null;
}

/** Whether anybody else on the roster has this as a given or a family name too. */
const isShared = (key: string, person: Person, roster: readonly Person[]) =>
  roster.some(
    (other) =>
      other.slug !== person.slug &&
      fullNames(other).some(({ given, family }) => given === key || family === key),
  );

/**
 * A given or a family name that stands alone. Next to a capitalised word that is not
 * theirs it is part of another name: "Qicang Shen" is not Huawen Shen, and "Jacob
 * Saldinger" is not Jacob Cooper.
 */
function shortNameIn(words: Word[], person: Person, roster: readonly Person[]) {
  const names = fullNames(person);
  const own = new Set(names.flatMap(({ given, middle, family }) => [given, ...middle, family]));
  const clear = (key: string) =>
    key.length >= MIN_LETTERS && !ORDINARY_WORDS.has(key) && !isShared(key, person, roster);

  const givens = [
    ...names.map(({ given }) => [given]).filter(([key]) => clear(key)),
    ...(ALIASES[person.slug]?.called ?? [])
      .map((called) => called.split(" ").map(fold))
      .filter((keys) => keys.length > 1 || !isShared(keys[0], person, roster)),
  ];
  const families = names.map(({ family }) => [family]).filter(([key]) => clear(key));

  const isOther = (word: Word | undefined) =>
    word !== undefined && word.capital && !own.has(word.key) && !TITLES.has(word.key);

  for (const start of words.keys()) {
    const found = (keys: string[]) =>
      keys.every((key, i) => {
        const word = words[start + i];
        return word?.key === key && word.capital && (i === 0 || word.joined);
      });

    const given = givens.find(found);
    if (given) {
      const last = words[start + given.length - 1];
      const next = words[start + given.length];
      if (last.possessive || !next?.joined || !isOther(next))
        return written(words.slice(start, start + given.length));
    }
    if (families.some(found)) {
      const before = words[start - 1];
      if (!words[start].joined || before?.possessive || !isOther(before)) return words[start].raw;
    }
  }
  return null;
}

/**
 * How a story names this member, in the story's own words, or null. The full name counts
 * anywhere. A given or family name alone counts in the title and the excerpt, when it is
 * long enough, not an ordinary word, and nobody else's on the roster of members and alumni.
 */
export function mentionOf(
  { title, excerpt, content }: StoryText,
  person: Person,
  roster: readonly Person[],
): { words: string; in: "title" | "excerpt" | "content"; full: boolean } | null {
  const parts = [
    ["title", wordsOf(title)],
    ["excerpt", wordsOf(excerpt ?? "")],
    ["content", wordsOf(content ?? "")],
  ] as const;
  for (const [part, words] of parts) {
    const name = fullNameIn(words, person, roster);
    if (name) return { words: name, in: part, full: true };
  }
  for (const [part, words] of parts.slice(0, 2)) {
    const name = shortNameIn(words, person, roster);
    if (name) return { words: name, in: part, full: false };
  }
  return null;
}

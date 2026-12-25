/**
 * Who may change what, and what a change may contain. Every server action asks this file,
 * and it asks nobody: no imports, no database, so `npm test` can hold it to its refusals.
 * The browser may import it too, for the limits, the messages and the types.
 */

/* --------------------------------------------------------------- Answers */

export type RefusalReason =
  /** Nobody is signed in, or the session does not prove an address. */
  | "signed-out"
  /** Signed in, but this is not theirs to do. */
  | "not-allowed"
  /** The input is wrong. `fields` says where. */
  | "invalid"
  /** What it was about is gone. */
  | "not-found"
  /** The server is not set up for it: a missing key, table or column. */
  | "unavailable"
  /** The database or the storage did not do it. Trying again may help. */
  | "failed";

/** Messages by field. One item of a list is `degrees.1`, counted from 0; the whole list is `degrees`. */
export type FieldErrors = Record<string, string>;

export type Refusal = { ok: false; reason: RefusalReason; message: string; fields?: FieldErrors };
export type Result<Data extends object = object> = ({ ok: true } & Data) | Refusal;

export const refuse = (reason: RefusalReason, message: string, fields?: FieldErrors): Refusal =>
  fields ? { ok: false, reason, message, fields } : { ok: false, reason, message };

/* -------------------------------------------------------------- Identity */

export type Identity = {
  /** Proven by Google and lower case. Never sent to the browser. */
  email: string;
  admin: boolean;
  /** The one profile that has this email. */
  member: { slug: string; name: string; status: string } | null;
};

/** What the browser may know about the person who is signed in. */
export type PublicIdentity = {
  admin: boolean;
  member: { slug: string; name: string } | null;
  canManageGallery: boolean;
};

const FULL_ADDRESS = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)+$/;

/**
 * An email in the form in which two are compared, or null when it is not a full address.
 * Only plain letters pass, because some others turn into plain ones in lower case.
 */
export function normalEmail(email: unknown): string | null {
  if (typeof email !== "string") return null;
  const address = email.trim();
  return FULL_ADDRESS.test(address) ? address.toLowerCase() : null;
}

/**
 * The address that Google vouches for, from the user record of the auth server. The
 * address of the account alone is not enough: Supabase lets its owner ask for another one,
 * and other ways to sign in could be turned on. `user_metadata` is the user's own text.
 */
export function provenEmail(user: {
  email?: string;
  email_confirmed_at?: string;
  identities?: { provider: string; identity_data?: Record<string, unknown> }[];
}): string | null {
  const email = normalEmail(user.email);
  if (!email || !user.email_confirmed_at) return null;
  const vouched = user.identities?.some(
    ({ provider, identity_data }) =>
      provider === "google" &&
      identity_data?.email_verified === true &&
      normalEmail(identity_data.email) === email,
  );
  return vouched ? email : null;
}

/**
 * The one member with this email. Nobody when two share it, and nobody when either side is
 * not a full address: some members are stored with only "@umich.edu".
 */
export function memberForEmail<Row extends { email: string | null }>(
  email: string,
  rows: readonly Row[],
): Row | null {
  const wanted = normalEmail(email);
  if (!wanted) return null;
  const found = rows.filter((row) => normalEmail(row.email) === wanted);
  return found.length === 1 ? found[0] : null;
}

/* ---------------------------------------------------------- Who may what */

/**
 * Only the member whose page it is, alumni included. An admin gets no say here: they have
 * the member form, which reaches every profile and every field. An admin who is also a
 * member edits their own page like any other member.
 */
export const canEditProfile = (identity: Identity | null, slug: string): boolean =>
  Boolean(identity?.member && identity.member.slug === slug);

/** Admins, and every member who is not an alumnus. Without a status, nobody can say, so no. */
export function canManageGallery(identity: Identity | null): boolean {
  if (!identity) return false;
  if (identity.admin) return true;
  const status = identity.member?.status?.trim().toLowerCase();
  return Boolean(status) && status !== "alumni";
}

/** The home page is curated by the admins. */
export const canCurateHomepage = (identity: Identity | null): boolean => identity?.admin === true;

export const publicIdentity = (identity: Identity): PublicIdentity => ({
  admin: identity.admin,
  member: identity.member && { slug: identity.member.slug, name: identity.member.name },
  canManageGallery: canManageGallery(identity),
});

/** An admin of whom nothing else is known. See `getIdentity`. */
export const ADMIN_ALONE: PublicIdentity = { admin: true, member: null, canManageGallery: true };

/* --------------------------------------------------------------- Limits */

/**
 * Per picture. The host refuses a request over 4.5 MB before the site sees it, so a larger
 * photo has to be scaled down in the browser first. 2560 pixels is all that is kept anyway.
 */
export const MAX_UPLOAD_BYTES = 4_000_000;
export const MAX_UPLOAD_PIXELS = 60_000_000;
/** By one member into one folder, in 24 hours. */
export const MAX_UPLOADS_PER_DAY = 60;

export const LIMITS = {
  tagline: 120,
  bio: 3000,
  hometown: 80,
  link: 300,
  interests: { items: 12, length: 80 },
  education: { items: 8, length: 160 },
  degrees: { items: 12, length: 200 },
  caption: 300,
} as const;

/* ------------------------------------------------------------ The values */

/** An empty field may be stored as null, "" or an empty list. They all mean the same. */
const isBlank = (value: unknown) =>
  value === null ||
  value === undefined ||
  (typeof value === "string" && value.trim() === "") ||
  (Array.isArray(value) && value.length === 0);

/** True when changing one into the other would change nothing. */
export function sameValue(a: unknown, b: unknown): boolean {
  if (isBlank(a) || isBlank(b)) return isBlank(a) && isBlank(b);
  if (Array.isArray(a) && Array.isArray(b))
    return a.length === b.length && a.every((item, i) => item === b[i]);
  return a === b || (typeof a === "object" && JSON.stringify(a) === JSON.stringify(b));
}

/** Control characters, halves of characters, and marks that turn the text around them. */
const UNPRINTABLE = /[\p{Cc}\p{Cs}\u202A-\u202E\u2066-\u2069]/gu;

const cleanLine = (text: string) => text.replace(/\s+/g, " ").replace(UNPRINTABLE, "").trim();

const cleanText = (text: string) =>
  text
    .replace(/\r\n?/g, "\n")
    .replace(/\t/g, " ")
    .split("\n")
    .map((line) => line.replace(UNPRINTABLE, ""))
    .join("\n")
    .trim();

type Checked<Value> = { value: Value } | { error: string };

const tooLong = (length: number, most: number) =>
  `This is ${length} characters long. The most is ${most}.`;

function checkText(input: unknown, most: number, clean: (text: string) => string): Checked<string> {
  if (input === null) return { value: "" };
  if (typeof input !== "string") return { error: "This has to be text." };
  // Measured before it is cleaned as well, so that a huge text costs nothing.
  if (input.length > most * 4) return { error: tooLong(input.length, most) };
  const value = clean(input);
  return value.length > most ? { error: tooLong(value.length, most) } : { value };
}

/**
 * One web address. It becomes an href, so only http and https pass. A missing "https://" is
 * added. What the profile could not show as a link (see contactsOf) is refused here.
 */
export function checkLink(input: unknown): Checked<string> {
  const wrong = { error: "Enter one full web address, starting with https://" };
  if (input === null) return { value: "" };
  if (typeof input !== "string") return wrong;
  if (input.length > LIMITS.link * 4) return { error: tooLong(input.length, LIMITS.link) };
  const text = input.trim();
  if (!text) return { value: "" };
  const address = /^[\w-]+(\.[\w-]+)+(\/|$)/.test(text) ? `https://${text}` : text;
  if (address.length > LIMITS.link) return { error: tooLong(address.length, LIMITS.link) };
  if (!/^https?:\/\/[^\s\p{Cc}\\]+$/iu.test(address)) return wrong;
  if (/[^/=]https?:\/\//i.test(address) || !URL.canParse(address)) return wrong;
  const { protocol, hostname, username, password } = new URL(address);
  if (protocol !== "http:" && protocol !== "https:") return wrong;
  // "https://umich.edu@other.example" is a page of other.example.
  if (username || password || !hostname.includes(".")) return wrong;
  return { value: address };
}

/**
 * A point on a picture, "50% 30%". It becomes the object-position of a style attribute, so
 * nothing but two percentages passes, with one decimal at most.
 */
export function checkFocus(input: unknown): Checked<string> {
  if (input === null || input === "") return { value: "" };
  const percent = "(?:100(?:\\.0)?|(?:0|[1-9]\\d?)(?:\\.\\d)?)%";
  return typeof input === "string" && new RegExp(`^${percent} ${percent}$`).test(input)
    ? { value: input }
    : { error: "Choose a point on the cover photo." };
}

/* ------------------------------------------------------------ Own profile */

/** Everything a member may change on their own page. What is not here belongs to the admins. */
export type OwnProfile = {
  image_url: string;
  hero_image_url: string;
  /** The point of the cover that is never cropped away, as "x% y%". */
  cover_focus: string;
  tagline: string;
  bio: string;
  interests: string[];
  education: string[];
  degrees: string[];
  hometown: string;
  linkedin: string;
  website: string;
  github: string;
  scholar: string;
};
export type OwnField = keyof OwnProfile;

export const OWN_FIELDS = [
  "image_url",
  "hero_image_url",
  "cover_focus",
  "tagline",
  "bio",
  "interests",
  "education",
  "degrees",
  "hometown",
  "linkedin",
  "website",
  "github",
  "scholar",
] as const satisfies readonly OwnField[];

/** What the form sends: any of the fields. One that is left out stays as it is, "" or [] clears it. */
export type OwnProfileInput = Partial<{ [Key in OwnField]: OwnProfile[Key] | null }>;

/** Fields the table has no column for yet, because the owner has not run the SQL that adds it. */
export const missingFields = (row: object): OwnField[] =>
  OWN_FIELDS.filter((field) => !Object.hasOwn(row, field));

export type PictureKind = "portrait" | "cover";
const PICTURE_FIELDS: Partial<Record<OwnField, PictureKind>> = {
  image_url: "portrait",
  hero_image_url: "cover",
};
export const PICTURE_EXTENSIONS = ["jpg", "png", "webp"] as const;
export type PictureExtension = (typeof PICTURE_EXTENSIONS)[number];

export const isPictureKind = (kind: unknown): kind is PictureKind =>
  kind === "portrait" || kind === "cover";

/** A slug becomes a folder name. All of them are this plain today. */
const isPlainSlug = (slug: string) => /^[A-Za-z0-9_-]+$/.test(slug);

/** The folder in the media bucket for a member's own pictures. */
export const ownFolder = (slug: string): string | null =>
  isPlainSlug(slug) ? `members/${slug}` : null;

export const ownPictureName = (kind: PictureKind, time: number, extension: PictureExtension) =>
  `${kind}-${time}.${extension}`;

/** True for a link that uploadOwnImage made for this member and this kind of picture. */
export function isOwnPicture(link: string, slug: string, kind: PictureKind): boolean {
  const folder = ownFolder(slug);
  if (!folder || !link.startsWith(`/media/${folder}/${kind}-`)) return false;
  const rest = link.slice(`/media/${folder}/${kind}-`.length);
  return new RegExp(`^\\d{13}\\.(${PICTURE_EXTENSIONS.join("|")})$`).test(rest);
}

/** Some degrees were stored split at the comma before the year. Joined as educationOf shows them. */
const joinYears = (degrees: readonly string[]) =>
  degrees.reduce<string[]>((all, degree) => {
    if (/^\d{4}$/.test(degree) && all.length > 0) all.push(`${all.pop()}, ${degree}`);
    else all.push(degree);
    return all;
  }, []);

type ListField = "interests" | "education" | "degrees";
const BLANK_ITEM: Partial<Record<ListField, string>> = {
  education: "Enter the school, or remove this line.",
  degrees: "Enter the degree, or remove this line.",
};

function checkList(field: ListField, input: unknown, errors: FieldErrors): string[] | null {
  const { items, length } = LIMITS[field];
  if (input === null) return [];
  if (!Array.isArray(input)) {
    errors[field] = "This has to be a list.";
    return null;
  }
  if (input.length > items) {
    errors[field] = `This has ${input.length} entries. The most is ${items}.`;
    return null;
  }
  const list: string[] = [];
  let isGood = true;
  for (let i = 0; i < input.length; i++) {
    const checked = checkText(input[i] ?? "", length, cleanLine);
    // A blank interest is left out. A blank school or degree is an error: without it, every
    // later degree would move to another school.
    const error =
      "error" in checked ? checked.error : checked.value ? undefined : BLANK_ITEM[field];
    if (error) {
      errors[`${field}.${i}`] = error;
      isGood = false;
    } else if ("value" in checked && checked.value) list.push(checked.value);
  }
  if (!isGood) return null;
  return field === "degrees" ? joinYears(list) : list;
}

const listOf = (value: unknown): string[] => (Array.isArray(value) ? value : []);

export type OwnProfileChanges =
  | {
      ok: true;
      /** Only what differs from the stored row, ready to be stored. */
      changes: Partial<OwnProfile>;
      /** Filled in, but the table has no column for it yet. Not part of `changes`. */
      unavailable: OwnField[];
    }
  | { ok: false; errors: FieldErrors };

/**
 * What a member's own save may write, from input nobody has looked at. Only the fields of
 * OwnProfile are read; anything else in the input is never looked at. A field that equals
 * the stored one passes unchecked, so an old value that breaks a rule blocks nobody.
 */
export function ownProfileChanges(input: unknown, row: { slug: string }): OwnProfileChanges {
  if (typeof input !== "object" || input === null || Array.isArray(input))
    return { ok: false, errors: { form: "Nothing could be read from this form." } };

  const sent = input as Record<string, unknown>;
  const stored = row as Record<string, unknown>;
  const errors: FieldErrors = {};
  const changes: Record<string, unknown> = {};
  const unavailable: OwnField[] = [];

  for (const field of OWN_FIELDS) {
    if (!Object.hasOwn(sent, field)) continue;
    const value = sent[field];
    if (value === undefined || sameValue(value, stored[field])) continue;
    if (!Object.hasOwn(stored, field)) {
      unavailable.push(field);
      continue;
    }

    const kind = PICTURE_FIELDS[field];
    if (field === "interests" || field === "education" || field === "degrees") {
      const list = checkList(field, value, errors);
      const now = field === "degrees" ? joinYears(listOf(stored[field])) : stored[field];
      if (list && !sameValue(list, now)) changes[field] = list;
      continue;
    }

    let checked: Checked<string>;
    if (kind) {
      if (value === null || value === "") checked = { value: "" };
      else if (typeof value === "string" && isOwnPicture(value, row.slug, kind))
        checked = { value };
      else checked = { error: "Upload the picture here first." };
    } else if (field === "bio") checked = checkText(value, LIMITS.bio, cleanText);
    else if (field === "tagline" || field === "hometown")
      checked = checkText(value, LIMITS[field], cleanLine);
    else if (field === "cover_focus") checked = checkFocus(value);
    else checked = checkLink(value);

    if ("error" in checked) errors[field] = checked.error;
    else {
      const now = stored[field];
      const same =
        field === "bio" && typeof now === "string" ? cleanText(now) === checked.value : false;
      if (!same && !sameValue(checked.value, now)) changes[field] = checked.value;
    }
  }

  // Two parallel lists: the first degree belongs to the first school, and those left over
  // to the last one. So they are checked as they would be stored, whichever was sent.
  const isListed = (key: string) => key.startsWith("education") || key.startsWith("degrees");
  if (("education" in changes || "degrees" in changes) && !Object.keys(errors).some(isListed)) {
    const schools = (changes.education as string[]) ?? listOf(stored.education);
    const degrees = (changes.degrees as string[]) ?? joinYears(listOf(stored.degrees));
    if (schools.length === 0 && degrees.length > 0)
      errors.education = "Add the school that the degree is from.";
    else if (degrees.length < schools.length)
      errors.degrees = "Every school needs a degree, in the same order.";
  }

  return Object.keys(errors).length > 0
    ? { ok: false, errors }
    : { ok: true, changes: changes as Partial<OwnProfile>, unavailable };
}

/* --------------------------------------------------------------- Gallery */

export type GalleryFields = { title: string; url: string | null; is_homepage: boolean };

/** What the gallery form sends. Leave a field out to keep it. `is_homepage` counts for admins only. */
export type GalleryInput = { title?: string; url?: string | null; is_homepage?: boolean };

export type GalleryChanges =
  | { ok: true; changes: Partial<GalleryFields> }
  | { ok: false; errors: FieldErrors };

/**
 * What may be written to a photo. `row` is the stored photo, or null for a new one. The
 * picture itself is not among the fields: a new one is a new photo.
 */
export function galleryChanges(
  identity: Identity,
  input: unknown,
  row: object | null,
): GalleryChanges {
  if (typeof input !== "object" || input === null || Array.isArray(input))
    return { ok: false, errors: { form: "Nothing could be read from this form." } };

  const sent = input as Record<string, unknown>;
  const stored = (row ?? {}) as Record<string, unknown>;
  const errors: FieldErrors = {};
  const changes: Partial<GalleryFields> = {};
  const isSent = (key: string) =>
    Object.hasOwn(sent, key) &&
    sent[key] !== undefined &&
    (row === null || !sameValue(sent[key], stored[key]));

  if (isSent("title") || row === null) {
    const title = checkText(sent.title ?? "", LIMITS.caption, cleanLine);
    if ("error" in title) errors.title = title.error;
    else if (!title.value) errors.title = "Enter a title or caption.";
    else if (title.value !== stored.title) changes.title = title.value;
  }
  if (isSent("url")) {
    const url = checkLink(sent.url);
    if ("error" in url) errors.url = url.error;
    else changes.url = url.value || null;
  }
  if (isSent("is_homepage") && canCurateHomepage(identity)) {
    if (typeof sent.is_homepage !== "boolean") errors.is_homepage = "This has to be yes or no.";
    else changes.is_homepage = sent.is_homepage;
  }

  return Object.keys(errors).length > 0 ? { ok: false, errors } : { ok: true, changes };
}

/** The folder in the media bucket for the photos this person adds. */
export function galleryFolder(identity: Identity): string | null {
  if (!identity.member) return identity.admin ? "gallery/admin" : null;
  return isPlainSlug(identity.member.slug) ? `gallery/${identity.member.slug}` : null;
}

/** Counts the uploads of the last 24 hours by the time in their names. */
export function mayUploadMore(names: readonly string[], now: number): boolean {
  const recent = names.filter((name) => {
    const time = Number(/(?:^|-)(\d{13})(?=[-.])/.exec(name)?.[1]);
    return time > now - 24 * 60 * 60 * 1000;
  });
  return recent.length < MAX_UPLOADS_PER_DAY;
}

/** Ids of photos are UUIDs. Anything else is refused before the database sees it. */
export const isPhotoId = (id: unknown): id is string =>
  typeof id === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id);

/* --------------------------------------------------------------- Sign-in */

/** Where to go after sign-in: a page of this site, or "/" for anything else. */
export function returnPath(next: unknown): string {
  if (typeof next !== "string" || next.length > 512) return "/";
  if (!/^\/(?![/\\])/.test(next) || /[\\\s\p{Cc}]/u.test(next)) return "/";
  const site = "https://site.invalid";
  if (!URL.canParse(next, site)) return "/";
  const { origin, pathname, search, hash } = new URL(next, site);
  // The sign-in pages themselves are no place to return to. "/.//other.example" is
  // "//other.example" once its dots are resolved.
  if (origin !== site || pathname.startsWith("//") || /^\/auth(\/|$)/.test(pathname)) return "/";
  return pathname + search + hash;
}

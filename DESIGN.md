---
name: AIMS Lab
description: Deep Michigan navy, white type and rationed maize, with the lab's reactor and methods as the spectacle.
colors:
  navy-abyss: "#00152b"
  navy-deep: "#001a35"
  navy: "#00274c"
  navy-raised: "#0a3a6c"
  navy-line: "#1d4a7a"
  navy-line-strong: "#4577ad"
  navy-soft: "#c3d7ec"
  maize: "#ffcb05"
  maize-bright: "#ffd94a"
  alert: "#ffab9b"
  white: "#ffffff"
typography:
  display:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(2.8rem, 5.25vw, 6rem)"
    fontWeight: 560
    lineHeight: 0.98
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 114"
  display-stacked:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(2.3rem, 10.4vw, 3.6rem)"
    fontWeight: 560
    lineHeight: 0.98
    letterSpacing: "-0.035em"
    fontVariation: "'wdth' 114"
  display-name:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "min(clamp(5.4rem, 9.4vw, 10.5rem), calc(100cqi / var(--ems)))"
    fontWeight: 560
    lineHeight: 0.92
    letterSpacing: "-0.04em"
    fontVariation: "'wdth' 114"
  heading:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(2.05rem, 4.7vw, 4.5rem)"
    fontWeight: 560
    lineHeight: 1.02
    letterSpacing: "-0.028em"
    fontVariation: "'wdth' 112"
  title:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(2rem, 3.7vw, 3.6rem)"
    fontWeight: 560
    lineHeight: 1.04
    letterSpacing: "-0.028em"
    fontVariation: "'wdth' 112"
  subheading:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(1.5rem, 2vw, 1.9rem)"
    fontWeight: 560
    lineHeight: 1.12
    letterSpacing: "-0.018em"
    fontVariation: "'wdth' 112"
  display-long:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(2.1rem, 3.95vw, 4.3rem)"
    fontWeight: 560
    lineHeight: 1.05
    letterSpacing: "-0.028em"
    fontVariation: "'wdth' 112"
  row-title:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(1.1rem, 1.55vw, 1.4rem)"
    fontWeight: 560
    lineHeight: 1.25
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 106"
  prose:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(1.06rem, 1.25vw, 1.19rem)"
    fontWeight: 400
    lineHeight: 1.62
  lead:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(1.2rem, 1.75vw, 1.65rem)"
    fontWeight: 400
    lineHeight: 1.42
  body:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "clamp(1.06rem, 1.3vw, 1.25rem)"
    fontWeight: 400
    lineHeight: 1.5
  base:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.55
  button:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "16px"
    fontWeight: 580
    lineHeight: 1.55
  label:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "15px"
    fontWeight: 560
    lineHeight: 1.55
  caption:
    fontFamily: "Mona Sans, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.45
rounded:
  control: "3px"
spacing:
  site-bar: "72px"
  site-gutter: "max(clamp(20px, 3.4vw, 56px), calc((100vw - 1760px) / 2))"
  column-gap: "32px"
  section-block: "clamp(64px, 8vw, 120px)"
components:
  button-secondary:
    backgroundColor: "rgb(0 21 43 / 0.72)"
    textColor: "{colors.white}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 clamp(15px, 1.6vw, 22px)"
    height: "50px"
  button-secondary-hover:
    backgroundColor: "{colors.navy}"
  button-primary:
    backgroundColor: "{colors.maize}"
    textColor: "{colors.navy}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    padding: "0 clamp(15px, 1.6vw, 22px)"
    height: "50px"
  button-primary-hover:
    backgroundColor: "{colors.maize-bright}"
  button-danger:
    textColor: "{colors.alert}"
    typography: "{typography.button}"
    rounded: "{rounded.control}"
    height: "50px"
  button-danger-confirm:
    backgroundColor: "{colors.alert}"
    textColor: "{colors.navy}"
  field:
    backgroundColor: "rgb(0 21 43 / 0.55)"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "10px 14px"
    height: "48px"
  plate:
    backgroundColor: "{colors.white}"
  view-switch-active:
    backgroundColor: "{colors.navy-raised}"
    textColor: "{colors.white}"
  choice-chip:
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "0 14px"
    height: "44px"
  choice-chip-selected:
    backgroundColor: "{colors.navy-raised}"
  header:
    backgroundColor: "{colors.navy-abyss}"
    textColor: "{colors.white}"
    height: "{spacing.site-bar}"
---

# Design System: AIMS Lab

## Overview

**Creative North Star: "Deep Navy Cinematic"**

The page is a dark Michigan navy field where the lab's own subject matter is the picture: a reactor core the visitor can operate, schematics of real methods, a globe of where members come from, and photos of the people.
Everything around those pictures stays quiet: white and blue-tinted text, one-pixel rules, square-edged pictures, and very little maize.

Every page is built this way, and so are the site header and footer (`components/site/`) and the admin's dialogs.
What they share is one kit in `components/ui/`, and `/kit` shows every part of it in every state.

It refuses the pale lab template of centered headings on white.

**Key Characteristics:**

- Full-width navy bands that alternate between two grounds, separated by hairlines.
- Left-aligned headings in one wide-set sans family, with the page title always the largest.
- A narrow name column beside wide content, or a heading and its intro split at the middle of the page.
- Maize only where something is active, chosen, or to be pressed.
- Visuals drawn from the science, labelled "Illustrative" unless they show real data.
- Flat surfaces: depth comes from ground color, not shadow.

## Colors

Four steps of navy, two line blues, one pale blue for text, white, and maize.
The tokens are in the `@theme static` block of `app/globals.css`, so each exists both as a variable (`var(--color-navy-deep)`) and as a Tailwind utility (`bg-navy-deep`, `text-navy-soft`).

### Primary

- **Maize** (`maize`, #ffcb05): the primary button, the current or chosen item, the absorber arcs, the focus ring, and small arrows and icons.
- **Maize Bright** (`maize-bright`, #ffd94a): hover state of maize fills only.

### Neutral

- **Navy Abyss** (`navy-abyss`, #00152b): header, footer, hero, page heads, gallery viewer, and the ground behind the page.
- **Navy Deep** (`navy-deep`, #001a35): the darker of the two section grounds (`ground="deep"`), and the backing of photos still loading.
- **Navy** (`navy`, #00274c): Michigan blue, the default section ground, and the text color on maize.
- **Navy Raised** (`navy-raised`, #0a3a6c): the selected plate in a switch or chip, hover on the lab app links, and loading placeholders.
- **Navy Line** (`navy-line`, #1d4a7a): hairlines between sections, rows and columns, and frame borders.
- **Navy Line Strong** (`navy-line-strong`, #4577ad): borders of controls, resting underlines, and connecting lines in the people tree.
- **Navy Soft** (`navy-soft`, #c3d7ec): paragraphs, captions, and inactive navigation (at least 10:1 on all three grounds).
- **White** (`white`, #ffffff): headings, names, and active text.

### Feedback

- **Alert** (`alert`, #ffab9b): the border and text of a field with an error, and buttons that delete.
  Nothing else uses it.

### Data and picture colors

- Relative power uses one ramp from dark blue to white: `RAMP`, `ramp(v)` and `rampGradient` in `components/research/schematics/core-model.ts` (rgb(9 48 92), rgb(14 84 158), rgb(47 134 219), rgb(150 203 250), white).
  The hero, its legend, and the schematics share it.
- The picture tint is #cfe1f5, or #eaf3fd for diagrams on white, multiplied over the image by `Frame`.
- Light sheets for artwork are true white (`Plate`, `.sponsors-wall`, `.paper-plate`), so a figure drawn on white melts into its sheet.

### Named Rules

**The Rationed Maize Rule.** Maize marks one primary action per view, the active or selected state, and the absorber and selection markers in the schematics and globe.
The other standing uses are the focus ring, text selection, hover and progress highlights (link underlines, portrait borders, the lit path in the people tree, the line under the Research Focus tabs), small arrows and icons, the slider thumb, the skip link, the video play key, and the open place and prompt in the join form.
It is never a section ground, a heading color, or decoration.

**The Alternating Grounds Rule.** Consecutive sections switch between `ground="navy"` and `ground="deep"`; navy abyss is kept for the hero, the page head, the header and the footer.

## Typography

**Display and Body Font:** Mona Sans with sans-serif fallback (`--font-mona`, loaded with its width axis in `app/layout.tsx`).
**Math Font:** STIX Two Text (`--font-stix`), used only for variables and equations inside the schematics.

One family does everything.
Headings are set slightly wide (`font-stretch` 112% to 114%) with tight tracking, and text is set at normal width, so the width axis separates display from reading.

### Hierarchy

- **Display** (`.ui-display`, 560, 0.98): the page title, once per page, at most 11.2em wide.
  It takes the `display` size from 1080px, and from 720px in landscape; below that it takes `display-stacked`.
  A title that is a sentence, such as a news headline, takes `data-long` (`display-long`, at most 21em); on that page an h2 is `.ui-title` or smaller.
- **Name** (`.member-name`, 560, 0.92): the title of a member's profile, and the one title larger than Display.
  See The Name Is the Picture Rule.
- **Heading** (`.ui-heading`, 560, 1.02): a section's h2 when it spans the page or heads a `SectionHead`, at most 17em wide.
- **Title** (`.ui-title`, 560, 1.04): a section's h2 in the narrow name column of a `Ledger`, and large h3s such as research group names and course codes.
- **Subheading** (`.ui-subheading`, 560, 1.12): h3 for a story, paper, or list, and the h2s of a member's profile, where up to four sections stand side by side.
- **Row title** (`.ui-row-title`, 560, 1.25): the name of one record in a list of many.
- **Lead** (`.ui-lead`, 400, 1.42): the opening statement of a section, in navy soft, at most 34em wide.
- **Body** (`.ui-body`, 400, 1.5): section intros and descriptions, in navy soft, at most 36em wide.
- **Prose** (`.ui-prose`, 400, 1.62): long text, at most 30em wide, which keeps every line under 75 characters.
- **Base** (`.ui-page`, 17px, 1.55): the default for everything on a navy page.
- **Label** (`.ui-label`, 15px, 560): a section name in the name column, or the name under a photo.
- **Caption** (`.ui-caption`, 14px, 1.45): schematic captions, hints and counts.

Numbers that change in place or line up in a column use `font-variant-numeric: tabular-nums`.
Dates in `Facts` do not, because it gives Mona Sans a slashed zero.

### Named Rules

**The Title Is Largest Rule.** No h2 is larger than `.ui-display` at any width: use `.ui-heading` across the page and `.ui-title` in the name column, and add no other h2 size.
On a member's profile, where several short sections stand side by side, an h2 is `.ui-subheading`, and the one over the interests, under the name, is `.ui-label`.

**The Name Is the Picture Rule.** On a member's profile the name is set far larger than any other title, because it is short and it is what the page is about.
It is as large as its column allows: at most 7rem on phones, 10.5rem from 960px, and 11.5rem when the member has no cover photo.
`nameLines` in `components/members/profile/words.ts` breaks it into two lines, or three when it is very long, and says how wide it is.
No other page uses this size, and nothing else on the profile is larger than `.ui-title`.

**The Lab's Own Words Rule.** Headings and paragraphs on every page are the principal investigator's wording and stay verbatim; only short functional labels (buttons, alt text, captions, filter names) may be added.

## Layout

Sections are full-width bands (`Section` in `components/ui/primitives.tsx`), and `.ui-wrap` gives their content the page gutter.
The gutter (`--site-gutter`) grows with the window and caps content at 1760px.
Most sections use `padding-block: clamp(64px, 8vw, 120px)`, which `pad` on `Section` sets; the compact Affiliations band uses `clamp(48px, 5vw, 80px)`.

Two grids start the content of every section head:

- **`Ledger`** (`.ui-ledger`): a 3fr name column beside 9fr of content, from 1080px.
  `data-side="left"` on `.ui-ledger` puts the name column on the right.
- **`SectionHead`** (`.ui-halves`): the heading on the left and the intro starting at the middle of the page, from 900px.
  Content below that should share the start takes `ui-halves` too.

The names `control`, `column-gap` and `section-block` in this file's frontmatter are labels for values written out in the stylesheets, not CSS variables.

Both grids have a 32px column gap when split, collapse to one column below their breakpoint, and align the first lines of text (`.ui-head`).

**The Page Edge Rule.** Photos may run to the page edge, and figures stay inside the gutters.
In a page head that is `photo` against `visual`.
The one exception is a phone, where a wide figure runs from edge to edge because every pixel helps.

Shared breakpoints are 720px, 900px and 1080px, with 1200px and 1360px for the widest sponsor and people layouts.
The header switches from the menu button to the full navigation at 1080px.

### Starting a new page

- Wrap the page in `Page` (`components/ui/primitives.tsx`), which renders `<main class="ui-page">`.
  It clears the fixed 72px header (`--site-bar`), sets the abyss ground, the navy text color, the font, the focus ring and the selection color, and removes the margin above the footer.
- Open with `PageHead`, then put everything else inside `Section`, or `Directory` inside a `Section` without `pad`.
- `components/ui/ui.css` is loaded once by `app/layout.tsx`, before every page's own stylesheet.
  Never import it again, and add to it only what more than one page needs.
- A page's own classes go in a stylesheet beside the page or its components, under a prefix of their own, and are not in a cascade layer, so they win over Tailwind utilities that set the same property on the same element.
- A stylesheet of one page never restyles a `ui-` part to make it look different there.
  If a part does not fit, change the part.
- Use the navy tokens, not the older `blue-michigan` and `yellow-maize` utilities or the shadcn variables in `app/globals.css`, which no page uses any more.
- A module that a second page needs moves out of the first page's folder: into `components/ui/` when it is a part, or into the folder of the page whose subject it is.
- Research groups always come in the order Reactors, Computing, Controls, Software and Datasets, as in `components/site/nav.ts`.

## Elevation & Depth

Surfaces are flat.
Depth is tonal: abyss, deep, navy, raised, each one step lighter.

### Shadow Vocabulary

- **Submenu** (`box-shadow: 0 24px 48px -12px rgb(0 8 18 / 0.7)`): the Research menu in the header, the only surface that casts a shadow.
  A dialog is set off by its backdrop (rgb(0 8 18 / 0.76)) and a navy line strong border instead.
- **Active edge** (`box-shadow: inset 0 -2px 0 var(--color-maize)`): the maize line under the current header link and the active view in a switch.
  It is a mark, not depth.

### Motion

- State changes take `--time-quick` (160ms), and content fades take `--time-settle` (280ms).
- Movement uses `--ease-settle` (cubic-bezier(0.23, 1, 0.32, 1)): arrows slide in 220ms, buttons press to 0.98 in 140ms, and the values wheel turns in 520ms.
- With reduced motion, transitions drop to 1ms, schematics hold their finished frame (`still` in `mechanisms.ts`), the Research Focus section does not pin, and the back-to-top atom becomes a still image.
- The canvas and WebGL scenes stop drawing when they are off screen.

## Shapes

Edges are square or nearly so.
Buttons, switches, chips, portraits and the sponsor sheet have a 3px radius; photos, the paper figure's sheet, frames, sections, menus and the video key have none.
Lines are one pixel: navy line to divide content, navy line strong to outline a control.
Hairlines are decorative, so a control or state is never shown by navy line alone.
Selection is a two-pixel maize edge or a maize border.
Icons are Lucide outlines (stroke mostly 1.5 to 2) or the lab's own 24px marks in `components/site/Glyphs.tsx`, where each research group has a miniature of its schematic.

## Components

Everything named here without a path is in `components/ui/`, and `/kit` shows it.
The home page's own parts are in `components/home/`, and each inner page has a folder of its own.

### Page head

`PageHead` opens every inner page on navy abyss, with the title at the same height on all of them.
There are two exceptions.
The gallery's head is a single compact row (`.life-gallery-head`), so that the first screen is mostly photographs.
A member's profile has an opening of its own, described under Member profile.
A title and an intro are enough; a hairline runs under the title and the intro starts at the middle of the page.

- `actions` go under the intro, and `meta` (`Facts`, a date) under the title on the left.
- `visual` puts a `Frame` or `Plate` in the right half, inside the gutter.
- `photo` fills the right half to the page edge and the whole height of the head, or the width of a phone under the words.
- `behind` runs a wide picture behind the words, or below them on phones.
- `back` takes a `BackLink`, which sits in the space above the title and does not move it.
- `long` is for a headline.
- `admin` takes the Add or Edit button, on a line of its own under the title.
- A list of the page's parts, as links or buttons that jump there, goes in `meta` as `ui-rows ui-index`.

### Directory

`Directory` is a searchable list: a bar with a `SearchField`, one or two `Choices` and a `RecordsViewSwitch`, then a count, then the results.

- The bar sticks under the header while its results are on screen.
  Below 1200px it has more than one line, and the search line leaves first; it comes back when it has the focus.
  Below 720px one row of filters stays, so the first of two leaves with the search line.
- `--under-bar` on the `Directory` is where the bar ends, measured as it wraps, for whatever sticks among the results.
  Never write that height down anywhere else.
- On phones the filters are one line that scrolls sideways and fades at the edge, without icons, so a choice is cut there and shows that more follow.
- The count is in sentence case with "Showing" first, and a hairline follows it.
- With no results, `EmptyState` offers one full-size button, "Reset filters".
- A change of filter or search returns to the start of the results.

### Records

`Records` and `Record` show publications, software, datasets, news and people with the same parts: `media`, `meta`, `title`, text, `actions`.

- `view="rows"` sets them between hairlines on the columns of a `Ledger`; `view="grid"` stacks them, with the parts lined up across each row.
- `shape` is the box the pictures share: `figure` (16:9), `photo` (3:2) or `portrait` (square).
- `href` makes the title a link that covers the record; links inside it still work.
- `RecordBones` holds their place while they load, and `EmptyState` says that there are none.
- Actions stand at the top of a row.
  In portrait rows they are up to three quiet icons at the right edge, in a column of fixed width, so the words start on one line in every row.
- The publications on a research group page are the short form: no abstract and no DOI, which the directory has.

`RecordGroup` puts records under the name of their year or career stage, with the count on a line of its own in caption size.
The name stays in view beside its records while they scroll past.

- `layout="column"` puts a short name, such as a year, in the empty first column of the rows.
- `layout="beside"` puts a longer name in the name column of a `Ledger`, for rows or a grid.
- `layout="line"` is one line for a group that is not on the page, with the button that shows it.

### Prose

`Prose` styles plain paragraphs, headings, lists and links, and splits stored text at blank lines.
`PullQuote` sets the professor's words large between hairlines, and `Testimonial` puts a member's portrait and name beside their words.
With `href`, the portrait and the name are one link to that member's page; the words are never a link.
Neither has quotation marks, a colored bar or a dash before the name.

### Tabs

`TabSet` is a row of names on a hairline with a maize edge under the active one; arrow keys, Home and End move between them.
`GroupTabs` (`components/research/GroupNav.tsx`) looks alike but holds links between the four group pages, so it is a `<nav>`.

### Wheel

`Wheel` sets names 24 degrees apart on the rim of a wheel, with a maize arc that marks the chosen one.
The page gives `--rim`, `--index`, `--name` and a height, and decides what each name is: a tab on the home page, a link on the culture page.

### Small parts

- `Tags` are keywords and can never be pressed.
- `Facts` and `Fact` are label and value rows.
- `Folded` is long text that stands in full where there is room, and on a phone is cut after six lines until it is asked for.
  Use it for a text that is much longer than that.
- `More` is text that opens in place, and with `wide` it holds the rest of a list; `Disclosure` is its label alone, in a row of buttons, for text that opens under the whole row.
- `IconButton` and `IconLink` are 48px with a border, 44px when `small`, and 44px without a border when `quiet`, for a list where a bordered one on every record would shout.
- `BackLink` and `Pagination` lead back and onward.
  `PaginationWithSize` adds the range shown and a per-page chooser; offer sizes that are multiples of the grid's column counts, so a full page never ends in a ragged row.
- Every one that repeats in a list takes `about`, which finishes its name for screen readers.

### Dialog

`Dialog` is a native `<dialog>` with a fixed title and foot and a body that scrolls between them; it fills a phone's screen unless it is `small`.
Opening it focuses the title, and Escape, Close and a press outside close it.
The main button is last, and one that deletes stands apart on the left (`data-start`).
`DialogShell` is the same behavior without the layout, as in the gallery viewer.

### Admin controls

`AdminWrapper` adds one button, navy abyss with a maize icon.
Admins see it, and `allow` names who else does: on the gallery, the members of the lab.
Its `position` says where:

- `header`: always on a line of its own under the heading, so a heading of any length has room.
- `top-right`: over a large picture.
- `row`: after the words of a story, whose picture it then leaves alone.
- `inline`: wherever it is put.

In a `Record` it goes in the `admin` slot, without children, and the record decides where it stands, so that it never covers a face or a small picture.
In a grid it is at the foot of the picture, and on a portrait only its pencil is left, in the corner.
In rows it follows the words, or has the top corner of a large picture.

`AdminModal` puts a form in a `Dialog`, on the same navy as the page, with Save Changes, Cancel and a confirmed Delete.
The forms (`components/admin/forms/`) are built from `Fields.tsx`: a `FieldStack` of fields, a `FieldPair` where two belong side by side, and a `FieldGroup` with a heading where a form has parts.
A member's form for a photo (`components/gallery/PhotoEditor.tsx`) has the same frame, says what is wrong beside its field, and leaves the choice for the home page to the admins.

### Buttons

Compact and square-shouldered.
`ButtonLink` goes somewhere and `Button` does something; both render `.ui-button`: at least 50px tall, 3px radius, 16px text at weight 580.

- **Secondary** (default): translucent abyss with a navy line strong border; on hover the border turns white and the fill turns navy.
- **Primary** (`primary`): maize with navy text; on hover maize bright.
- **Danger** (`danger` on `Button`): alert border and text where a deletion is offered, filled with alert where it is confirmed.
- **Small** (`small`): 44px, for the links of one record or beside other 44px controls.
- **Busy or disabled:** transparent, navy line border, navy soft text.
- **Focus:** 2px maize outline, offset 3px, as everywhere on navy.
- **Active:** scales to 0.98.
- **Not ready** (`aria-disabled`, in `JoinDraft`): transparent with a navy line border and navy soft text; pressing it moves focus to the missing field.

### Text links

`TextLink` renders `.ui-link`: weight 560, at least 44px tall, underlined in navy line strong, with a maize arrow.
On hover the underline turns maize and the arrow moves 4px.
Links that leave the site get a diagonal arrow, open in a new tab, and say so to screen readers; `about` completes the name of repeated links such as "Read more".

`TextButton` looks the same without an arrow, for something that happens on the page.
`GlyphLink` is a quieter link that an icon or a group's glyph begins, in the type of the text around it.

### Rows

`.ui-rows` lists links or facts between hairlines.
The news list, the affiliations, the paper record and the folding people groups all follow this pattern instead of cards.

### Frame and light sheets

`Frame` is a square, hairline-bordered picture box.

- `tint` cools stock art at rest, and `tint="light"` does the same for a diagram drawn on white.
- True color returns on hover or focus, and `.ui-reveal` makes a picture and its link one target so either reveals it.
- Screens without hover always show true color.
- Without `tint` the picture is shown as it is, as in the news photos.

Artwork drawn for white paper sits on a white sheet, whole and untinted: `Plate` everywhere, and on the home page the sponsor logos on `.sponsors-wall` and the paper figure on `.paper-plate`.
A logo that stands in for a photo, as in some news stories, takes `Plate` too, because a transparent file disappears on navy.
Artwork made on a dark ground keeps that ground: the Reactors core map sits on black, and the department marks sit on a navy plate (`.home-affiliations-plate`) inside their deep section.
Logos are never recolored to match a section.

### Inputs

- **Fields** (`Fields.tsx`): `TextField`, `SearchField`, `TextArea`, `SelectField`, `CheckboxField`, `FileField` and `ImageField`.
  A 48px box with a navy line strong border, the label above it, and a hint below that an error replaces.
  On focus the border turns maize and doubles.
- **Image field** (`ImageField`): a picture that is uploaded or given by its address, with the picture beside the address and buttons to upload and remove it.
- **Name field** (`.join-name`): the join form's one large bare field with a bottom rule; it is not a pattern for other forms.
- **Choices** (`Choices`, and `.join-open fieldset label`): 44px radio labels with a navy line strong border; the chosen one has a maize border on navy raised.
- **View switch** (`ViewSwitch`): two or three joined buttons; a navy raised plate with a maize bottom edge slides under the active one.
- **Slider** (`.home-drum`): a ruled track with a narrow maize thumb and a small dial that shows the drum turning.

### Navigation

- **Header** (`components/site/Header.tsx`): fixed, 72px, abyss, with a hairline below.
  Links are navy soft at 15.5px, white on hover, and white with a maize bottom edge when current.
  Studio and Dashboard sit apart at the right as `LabApps`, on navy, because they leave the site.
- **Signed in** (`components/site/Account.tsx`): one small bordered chip beside the logo, with the member's first name or "Admin" and a shield, that opens My page, Activity and Sign out.
  It is never maize, and it moves no link of the navigation; where the room is short it is only its icon.
  Somebody whose address is on no profile gets one line under the header that says so, with Sign out.
  The mobile menu ends with the same choices.
- **Sign-in** is quiet: a line at the foot of each profile and "Member sign-in" beside the copyright, both gone once somebody is signed in.
- **Mobile menu:** a full-height panel of 58px rows; the current page is maize.
- **Footer** (`components/site/Footer.tsx`): abyss, with the large logo, contact facts, page links and `LabApps`.
- **Logo** (`components/site/Logo.tsx`): `cut="wordmark"` in the header and `cut="lockup"` in the footer and mobile menu.
  Both are reversed cuts of the original artwork, in `public/brand/`.

### Signature: operable science

- **Hero core** (`Hero.tsx`, `core-scene.ts`): a 3D microreactor whose control drums the visitor turns by dragging or with the slider; fuel color follows the legend.
  A still image (`HeroPoster`) is served first and stays if WebGL is missing.
- **Research Focus** (`ResearchFocus.tsx`, `mechanisms.ts`): from 1080px wide and 620px tall, the section pins and scrolling steps through four groups; one set of cells rearranges into each schematic, and a maize line under each tab shows progress.
  Elsewhere the groups are a plain stack.
- **Group schematics** (`components/research/schematics/`): the same drawings, one in the head of each group page and of Software and Datasets, with `SchematicCaption` under it.
  `MechanismCanvas` reads its ground color from `--ground`, which `Section` and `PageHead` set, and its labels grow with its width.
- **Values wheel** (`ValuesWheel.tsx`, `components/culture/ValuesNav.tsx`): a `Wheel` as a vertical tab list on the home page, and as the way to each value on the culture page.
- **People** (`PeopleViews.tsx`): one person row used in two views, by status and as a tree; pointing at a person lights the path above them in maize.
- **Globe** (`WhereGlobe.tsx`): places and connections, always paired with a full text list of the same places.
- **Figure wall** (`components/research/directory/FigureWall.tsx`): the figures of the latest work, whole on white, each leading to its record.
  It has the same cells whatever the directory holds and ignores the list's filters, and it never compares one year's count with another's.
- **Photo timeline** (`components/news/Timeline.tsx`): every story as a mark on one line of time; dragging along it goes through their pictures.
- **Photo wall** (`components/gallery/`): photos in rows that always fill the width, in the admins' order, each as wide as its shape asks for, and `PhotoViewer` with keys, swipes and the neighbours loaded ahead.

One such device opens a page, it is made from the page's own content, and the same content is always there as text or as a list.

### Member profile

`MemberProfile` (`components/members/profile/`) sets one member like a feature in a magazine.
Every row is the same two columns, 8fr and 4fr from 960px: the story on the left, and a rail with the portrait, the facts and the news on the right.
It renders the `Dossier` it is given and fetches nothing, so an editor can render it from a draft inside a `Page`.

- The cover photo runs from edge to edge and dissolves into navy abyss, where the name begins.
  The portrait stands on the line that ends the opening, and never covers more than the lower 40% of the cover's height from 960px.
- Without a cover, or when its file is missing, the portrait takes the corner of the page instead, up to the header.
- A cover is cropped to a wide strip, so each member has a focus (`cover_focus`), two percentages that become its `object-position`.
  Read and write it only with `components/members/profile/cover-focus.ts`, which gives the usual part, 50% 42%, for anything that is not two percentages.
- No portrait or name may cover a face in the cover, and a face stays whole.
  Only a close selfie whose face is taller than the strip cannot do both; its focus then goes to the scene around it, because the portrait beside it shows the face.
- The first sentence of a biography or a quote is set larger than the rest, and every word stays in its order.
- Four publications are one large figure with three beside it, and fewer share the width.
  A phone shows three publications and two stories, and the rest open in place.
- In a list of authors, those who are members link to their profiles.
  The list has 24px lines, or 28px on a touch screen, and each name is a target as tall as its line, so that two never overlap; a tap beside a name does nothing.
- A section without content is left out, and the grounds still alternate.
- `ProfileBar`, above the opening, is there only for the owner of the page and for admins.

### Member editor

`/members/[slug]/edit` (`components/members/editor/`) is a tool, so it has no site header or footer and it fills the window.
The fields are on the left in the order of the page, and the real `MemberProfile` is on the right in an iframe, because its layout follows the width of its window.

- The preview gets the draft in a message after every change, and a press on a part of it brings the fields of that part.
- Desktop is a 1280px window scaled to the room there is, and Phone is 390px in a frame.
- Below 900px the fields and the preview take turns, and a bar at the foot holds the switch and Save.
- Save is the one maize action, and the focal point on the cover photo is the only other maize mark.
- The bar at the foot always says where things stand: no changes, unsaved changes, uploading, saving or saved.
- An error is beside its field: too much text at once, a wrong address when its line is left, and a blank line on Save.
- A refused save says why above the buttons and keeps every word that was typed.
- What members cannot change is listed at the end as facts, not as disabled fields.

### Activity

`/activity` (`components/activity/`) is the trail of changes, for admins.
Each change is one hairline row: when, who, what, and Restore where a deleted photo can come back.
The time is a short one, and the exact one appears over it on hover and focus.
What changed opens under its row as a table with before and after side by side, or one above the other on a phone, and pictures as thumbnails.

### Back to top

`Page` ends with `BackToTop` (`components/site/`), a tab on the right edge with the lab's atom.
It appears after 300px, and where the margin is too narrow for it, only while the visitor scrolls up.

### Loading

`Bone` fills a box or stands in for lines of text on navy raised.
Loading layouts keep the size of the finished ones so nothing moves when content arrives.

## Do's and Don'ts

### Do:

- **Do** build new pages from the kit in `components/ui/` before writing new classes, and look at `/kit` first.
- **Do** add a part or a state to `/kit` when you add it to the kit.
- **Do** keep every existing image when a page is rebuilt.
  Its treatment is free: re-encode, resize, crop, frame or tint it to fit the design.
- **Do** show photos of people in true color at all times.
- **Do** tint stock art and diagrams at rest, and show their true color on hover or focus.
- **Do** show logos, and figures whose colors are data, untinted on a light plate, or on their own dark ground when the file was made on one.
- **Do** make every scientific visual accurate, and label each schematic "Illustrative" unless it shows real data.
- **Do** link stored images as `/media/<path>`, using `toMediaUrl` from `lib/images/media.ts`.
- **Do** use the logo through `components/site/Logo.tsx` on navy.
- **Do** give every interactive element a visible maize focus ring, and aim for targets of at least 44px.
- **Do** give every animated or WebGL visual a still, reduced-motion state.

### Don't:

- **Don't** redraw, recolor or retype the logo; the reversed cuts come from the original paths.
- **Don't** put more than one maize primary button in a view.
- **Don't** rewrite the principal investigator's headings or paragraphs.
- **Don't** stack a small label above a heading; put it in the name column, or use it as the caption of a photo.
- **Don't** link an image by its Supabase URL; ESLint rejects `getPublicUrl` and the build fails.
- **Don't** wrap content in shadowed or rounded cards; use hairline rows and columns.
- **Don't** use STIX Two outside mathematics.
- **Don't** place two sections with the same ground next to each other.

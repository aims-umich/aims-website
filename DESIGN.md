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

The home page (`app/page.tsx`) and the site header and footer (`components/site/`) are built this way.
The inner pages (`/culture`, `/news`, `/research`, `/members`, `/teaching`, `/gallery`) still use the old white design and are to be rebuilt on this system.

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

- **Navy Abyss** (`navy-abyss`, #00152b): header, footer, hero, gallery viewer, and the ground behind the page.
- **Navy Deep** (`navy-deep`, #001a35): the darker of the two section grounds (`ground="deep"`), and the backing of photos still loading.
- **Navy** (`navy`, #00274c): Michigan blue, the default section ground, and the text color on maize.
- **Navy Raised** (`navy-raised`, #0a3a6c): the selected plate in a switch or chip, hover on the lab app links, and loading placeholders.
- **Navy Line** (`navy-line`, #1d4a7a): hairlines between sections, rows and columns, and frame borders.
- **Navy Line Strong** (`navy-line-strong`, #4577ad): borders of controls, resting underlines, and connecting lines in the people tree.
- **Navy Soft** (`navy-soft`, #c3d7ec): paragraphs, captions, and inactive navigation (at least 10:1 on all three grounds).
- **White** (`white`, #ffffff): headings, names, and active text.

### Data and picture colors

- Relative power uses one ramp from dark blue to white: `RAMP`, `ramp(v)` and `rampGradient` in `components/home/core-model.ts` (rgb(9 48 92), rgb(14 84 158), rgb(47 134 219), rgb(150 203 250), white).
  The hero, its legend, and the schematics share it.
- The picture tint is #cfe1f5, or #eaf3fd for diagrams on white, multiplied over the image by `Frame`.
- Light sheets for artwork are white (`.sponsors-wall`, `.paper-plate`).
  A general `Plate` wrapper (`.ui-plate`, #f4f8fc) is defined in `components/home/ui.tsx`, but no section uses it yet.

### Named Rules

**The Rationed Maize Rule.** Maize marks one primary action per view, the active or selected state, and the absorber and selection markers in the schematics and globe.
The other standing uses are the focus ring, text selection, hover and progress highlights (link underlines, portrait borders, the lit path in the people tree, the line under the Research Focus tabs), small arrows and icons, the slider thumb, the skip link, the video play key, and the open place and prompt in the join form.
It is never a section ground, a heading color, or decoration.

**The Alternating Grounds Rule.** Consecutive sections switch between `ground="navy"` and `ground="deep"`; navy abyss is kept for the hero, the header and the footer.

## Typography

**Display and Body Font:** Mona Sans with sans-serif fallback (`--font-mona`, loaded with its width axis in `app/layout.tsx`).
**Math Font:** STIX Two Text (`--font-stix`), used only for variables and equations inside the schematics.

One family does everything.
Headings are set slightly wide (`font-stretch` 112% to 114%) with tight tracking, and text is set at normal width, so the width axis separates display from reading.

### Hierarchy

- **Display** (`.ui-display`, 560, 0.98): the page title, once per page, at most 11.2em wide.
  It takes the `display` size from 1080px, and from 720px in landscape; below that it takes `display-stacked`.
- **Heading** (`.ui-heading`, 560, 1.02): a section's h2 when it spans the page or heads a `SectionHead`, at most 17em wide.
- **Title** (`.ui-title`, 560, 1.04): a section's h2 in the narrow name column of a `Ledger`, and large h3s such as research group names and course codes.
- **Subheading** (`.ui-subheading`, 560, 1.12): h3 for a story, paper, or list.
- **Lead** (`.ui-lead`, 400, 1.42): the opening statement of a section, in navy soft, at most 34em wide.
- **Body** (`.ui-body`, 400, 1.5): section intros and descriptions, in navy soft, at most 36em wide.
- **Base** (`.ui-section`, 17px, 1.55): the default for everything inside a section.
- **Label** (`.ui-label`, 15px, 560): a section name in the name column, or the name under a photo.
- **Caption** (`.ui-caption`, 14px, 1.45): schematic captions, hints and counts.

Numbers that change or line up use `font-variant-numeric: tabular-nums`.

### Named Rules

**The Title Is Largest Rule.** No h2 is larger than `.ui-display` at any width: use `.ui-heading` across the page and `.ui-title` in the name column, and add no other h2 size.

**The Lab's Own Words Rule.** Headings and paragraphs on the home page are the principal investigator's wording and stay verbatim; only short functional labels (buttons, alt text, captions, filter names) may be added.

## Layout

Sections are full-width bands (`Section` in `components/home/ui.tsx`), and `.ui-wrap` gives their content the page gutter.
The gutter (`--site-gutter`) grows with the window and caps content at 1760px.
Most sections use `padding-block: clamp(64px, 8vw, 120px)`; the compact Affiliations band uses `clamp(48px, 5vw, 80px)`.

Two grids start the content of every section head:

- **`Ledger`** (`.ui-ledger`): a 3fr name column beside 9fr of content, from 1080px.
  `data-side="left"` on `.ui-ledger` puts the name column on the right.
- **`SectionHead`** (`.ui-halves`): the heading on the left and the intro starting at the middle of the page, from 900px.
  Content below that should share the start takes `ui-halves` too.

The names `control`, `column-gap` and `section-block` in this file's frontmatter are labels for values written out in the stylesheets, not CSS variables.

Both grids have a 32px column gap when split, collapse to one column below their breakpoint, and align the first lines of text (`.ui-head`).
Large photos and videos leave the gutter and run to the page edge on small screens; the group photo does so at every width.

Shared breakpoints are 720px, 900px and 1080px, with 1200px and 1360px for the widest sponsor and people layouts.
The header switches from the menu button to the full navigation at 1080px.

### Starting a new page

- The primitives live in `components/home/ui.tsx` and `components/home/home.css`, and today only `app/page.tsx` imports that stylesheet.
  A new navy page imports `@/components/home/home.css` itself.
- Give the page's `<main>` the class `home`.
  It clears the fixed 72px header (`--site-bar`), sets the abyss ground behind the page, and removes the margin above the footer.
- Put everything inside `Section`.
  The navy text color, font, focus ring and selection color are set on `.ui-section`, not on the page.
- These stylesheets are not in a cascade layer, so they win over Tailwind utilities that set the same property on the same element.
- Use the navy tokens, not the older `blue-michigan` and `yellow-maize` utilities or the shadcn variables, which belong to the white pages.

## Elevation & Depth

Surfaces are flat.
Depth is tonal: abyss, deep, navy, raised, each one step lighter.

### Shadow Vocabulary

- **Submenu** (`box-shadow: 0 24px 48px -12px rgb(0 8 18 / 0.7)`): the Research menu in the header, the only surface that floats over content.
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

### Buttons

Compact and square-shouldered.
`ButtonLink` renders `.ui-button`: at least 50px tall, 3px radius, 16px text at weight 580.

- **Secondary** (default): translucent abyss with a navy line strong border; on hover the border turns white and the fill turns navy.
- **Primary** (`primary`): maize with navy text; on hover maize bright.
- **Focus:** 2px maize outline, offset 3px, as everywhere on navy.
- **Active:** scales to 0.98.
- **Not ready** (`aria-disabled`, in `JoinDraft`): transparent with a navy line border and navy soft text; pressing it moves focus to the missing field.

### Text links

`TextLink` renders `.ui-link`: weight 560, at least 44px tall, underlined in navy line strong, with a maize arrow.
On hover the underline turns maize and the arrow moves 4px.
Links that leave the site get a diagonal arrow, open in a new tab, and say so to screen readers; `about` completes the name of repeated links such as "Read more".

### Rows

`.ui-rows` lists links or facts between hairlines.
The news list, the affiliations, the paper record and the folding people groups all follow this pattern instead of cards.

### Frame and light sheets

`Frame` is a square, hairline-bordered picture box.

- `tint` cools stock art at rest, and `tint="light"` does the same for a diagram drawn on white.
- True color returns on hover or focus, and `.ui-reveal` makes a picture and its link one target so either reveals it.
- Screens without hover always show true color.
- Without `tint` the picture is shown as it is, as in the news photos.

Artwork drawn for white paper sits on a light sheet, whole and untinted: sponsor logos on `.sponsors-wall` and the paper figure on `.paper-plate`.
Artwork made on a dark ground keeps that ground: the Reactors core map sits on black, and the department marks sit on a navy plate (`.home-affiliations-plate`) inside their deep section.
Logos are never recolored to match a section.

### Inputs

- **Text field** (`.join-name`): a bare 44px field with a bottom rule; on focus the rule turns maize and thickens.
- **Choice chips** (`.join-open fieldset label`): 44px radio labels with a navy line strong border; the chosen one has a maize border on navy raised.
- **View switch** (`.people-switch`): two joined buttons; a navy raised plate with a maize bottom edge slides under the active one.
- **Slider** (`.home-drum`): a ruled track with a narrow maize thumb and a small dial that shows the drum turning.

### Navigation

- **Header** (`components/site/Header.tsx`): fixed, 72px, abyss, with a hairline below.
  Links are navy soft at 15.5px, white on hover, and white with a maize bottom edge when current.
  Studio and Dashboard sit apart at the right as `LabApps`, on navy, because they leave the site.
- **Mobile menu:** a full-height panel of 58px rows; the current page is maize.
- **Footer** (`components/site/Footer.tsx`): abyss, with the large logo, contact facts, page links and `LabApps`.
- **Logo** (`components/site/Logo.tsx`): `cut="wordmark"` in the header and `cut="lockup"` in the footer and mobile menu.
  Both are reversed cuts of the original artwork, in `public/brand/`.

### Signature: operable science

- **Hero core** (`Hero.tsx`, `core-scene.ts`): a 3D microreactor whose control drums the visitor turns by dragging or with the slider; fuel color follows the legend.
  A still image (`HeroPoster`) is served first and stays if WebGL is missing.
- **Research Focus** (`ResearchFocus.tsx`, `mechanisms.ts`): from 1080px wide and 620px tall, the section pins and scrolling steps through four groups; one set of cells rearranges into each schematic, and a maize line under each tab shows progress.
  Elsewhere the groups are a plain stack.
- **Values wheel** (`ValuesWheel.tsx`): a vertical tab list on the rim of a wheel, with a maize arc marking the chosen name.
- **People** (`PeopleViews.tsx`): one person row used in two views, by status and as a tree; pointing at a person lights the path above them in maize.
- **Globe** (`WhereGlobe.tsx`): places and connections, always paired with a full text list of the same places.

### Loading

`Bone` fills a box or stands in for lines of text on navy raised.
Loading layouts keep the size of the finished ones so nothing moves when content arrives.

## Do's and Don'ts

### Do:

- **Do** build new pages from `Section`, `SectionHead`, `Ledger`, `TextLink`, `ButtonLink` and `Frame` before writing new classes.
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

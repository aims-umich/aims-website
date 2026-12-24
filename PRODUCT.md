# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Three audiences carry equal weight on the home page (confirmed by the owner, 2026-12-23).

- Prospective members: undergraduates, MS and PhD students, and postdocs deciding whether to join the lab.
- Sponsors and funders: federal agencies, national laboratories, and industry partners judging impact and credibility.
- Academic peers: collaborators and reviewers looking for publications, software, datasets, and tools.

## Product Purpose

The public website of the AIMS Lab (Artificial Intelligence and Multiphysics Simulations) at the University of Michigan, led by Professor Majdi Radaideh in the Department of Nuclear Engineering and Radiological Sciences.
It presents the lab's research, people, news, culture, teaching, and gallery, and gives lab admins an authenticated way to edit that content in place.
Success means a visitor understands what the lab does, trusts the quality of its work, and can reach the people, papers, software, and tools they came for.

## Positioning

The lab works at the intersection of nuclear engineering and computer science.
It runs physics simulations of complex systems such as nuclear reactors, trains AI surrogates and agents on them, and uses those to optimize, control, and assess safety.
(The second sentence is a synthesis from the lab's publications, not PI-approved copy; do not print it on the site.)

## Operating Context

- Research is organized on the site as Reactors, Computing, Controls, and Software & Datasets (owner's choice for "the four groups").
  The people tree additionally has an HPC team that looks after the lab's compute machines.
- Two companion web apps exist and must be linked from the header: NuclearDiffusion Studio (`https://studio.aims-umich.com`) and the Nuclear Sentiment Dashboard (`https://dashboard.aims-umich.com`).
- Content for news, recent research, map connections, and gallery photos is read from Supabase and edited through in-page admin controls.

## Capabilities and Constraints

- Home page copy was decided by the PI and stays verbatim.
  New text is limited to short functional labels: navigation labels, button text, filter names, stat labels, image captions.
- Every existing image stays in use, including the two stock Research Focus images.
  The pictures themselves are kept, but their treatment is free: they may be re-encoded, resized, cropped, framed, tinted or re-lit to fit the design (owner, 2026-12-24).
  Additional imagery, including 3D elements, may be added.
- The same copy rule applies to the inner pages (Culture, News, Research, Members, Teaching, Gallery): existing headings and paragraphs stay word for word, while their order, grouping and presentation are free (owner, 2026-12-24).
- Every existing home page section stays present; presentation may change.
- The admin edit controls on News, Recent Research, Where We Come From, and Gallery must keep working.
- Stored images are linked as `/media/<path>` and never by Supabase URL (see `AGENTS.md`).
- Counts shown on the page must come from live data or verifiable sources, never invented.

## Brand Commitments

- University of Michigan identity: white, maize (`#FFCB05`), and Michigan blue (`#00274C`).
- The AIMS name and logo.
- Five core values, in the lab's words: Welcome, Support, Compete, Respect, Listen.

## Evidence on Hand

- Group photo, member portraits, core-values photos, research figures, sponsor logos, department marks, and gallery photos under `public/` and in Supabase storage.
- Two YouTube videos: "Meet Professor Majdi" and "Meet the Team".
- Publications, software, and datasets in `data/` (migration seed) and Supabase (live).
- No testimonials, rankings, or funding totals are on hand; none may be fabricated.

## Product Principles

- The science is the brand: visuals should come from what the lab actually studies.
- People are as important as papers; the lab recruits on its culture.
- Credible first, impressive second: nothing on the page may overstate the work.
- Editable by the lab without a developer.

## Accessibility & Inclusion

Keyboard access, visible focus, sufficient contrast, and a reduced-motion experience are required for all new interactive and animated elements.

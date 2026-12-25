# aims-website

Canonical entry document for this project.
`CLAUDE.md` delegates here, so read this first.

## Shared Memory Workspace

Use `../../wiki/index.md` as shared long-term memory when relevant; follow only relevant links and its write workflow for durable facts, decisions, and relationships. This project's files remain authoritative for current project state.

## What this is

The public-facing website for the AIMS Lab (Artificial Intelligence and Multiphysics Simulations) at the University of Michigan, served at `aims-umich.com`.
It presents the lab's research, members, news, gallery, and teaching, with an authenticated admin area for editing content.

- Remote: `git@github.com:aims-umich/aims-website.git` (branch `main`).
- Stack: Next.js 16 (App Router, Turbopack), React 19, TypeScript 6, Tailwind CSS 4, Supabase (auth, Postgres, storage).
- Node 20.9 or newer is required.

## Layout

- `app/` - App Router routes: `research/` (`computing`, `controls`, `reactors`, `software-datasets`), `members/[slug]`, `members/[slug]/edit` (a member's own editor, with its `preview/`), `activity/` (the trail of changes, for admins), `news/[slug]`, `gallery/`, `culture/`, `teaching/`, `kit/` (every part of the shared kit, not indexed), `media/` (stored images), and `auth/` (`callback`, `auth-code-error`).
- `components/` - React components:
  - `ui/` - the shared kit every page is built from, styled by `ui/ui.css` and shown in full at `/kit`.
  - `site/` - the header, footer, logo, group glyphs and back-to-top tab, which every page has.
  - `home/` - the home page and nothing else.
    What another page needs too lives in that page's folder.
  - `research/` (`directory/`, `group/`, `software/`, `schematics/`), `members/` (`profile/` is one member's page, `editor/` is where its owner changes it), `news/`, `culture/`, `teaching/`, `gallery/` - one folder per page, each with its own stylesheets.
  - `activity/` - the trail of changes.
  - `admin/` - the edit buttons, their dialog and the forms, and `useIdentity.ts`, which knows in the browser who is signed in.
- `data/` - typed content sources: `members.ts`, `news.ts`, `research.ts`, `software-datasets.ts`.
- `lib/` - `supabase/` (`client.ts`, `server.ts`, `proxy.ts`, `content.ts`, `rows.ts`, `actions.ts`, `actions/`), `images/` (`media.ts`, `optimize.ts`, and `scale.ts` for the browser), `seo.ts`, `dev-door.ts`.
- `proxy.ts` - Supabase session refresh on each request (Next 16's name for `middleware.ts`).
- `app/globals.css` - Tailwind 4 theme and config; there is no `tailwind.config.ts`.

## Setup and run

1. `npm install`.
2. Create `.env.local` with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`.
3. `npm run dev` for the local dev server; `npm run build` then `npm run start` for a production build; `npm run lint` to lint.

## Conventions and gotchas

- Prefer server components; keep client components small and marked with `"use client"`.
- Supabase access goes through the helpers in `lib/supabase/` (server client for server code, browser client for client code); session handling runs in `proxy.ts`.
- Public content is read only through `readContent` in `lib/supabase/content.ts`, which the `get*` functions in `lib/supabase/actions/` use.
  It keeps each table whole for 300 seconds under a tag of its own, so the public pages are prebuilt, a page view does not read Supabase, and the site shows its last known content when Supabase refuses.
  A read that fails throws: never turn it into `[]`, `null` or `notFound()`, because that would be stored or shown as if it were the content.
  Every action that writes to one of these tables calls `refreshContent` for it right after the write succeeds; there is no `revalidatePath` to add.
  Do not use the cookie client (`lib/supabase/server.ts`), `cookies()` or `headers()` in a public page: it would make the page dynamic, which the route table of `npm run build` shows as `ƒ`.
- Who can change what: admins change everything, a member changes the content of their own page, and members who are in the lab today manage the gallery.
  The rules, the audit trail and the setup steps are in `lib/supabase/README.md`; read it before touching a server action, a form or `/activity`.
  Whatever the browser hides or shows is only a convenience, because every action checks again.
- To see the editor or `/activity` without signing in, run `next dev` and add `?door=open` on `http://localhost` (`lib/dev-door.ts`).
  It opens the page and nothing else: every save, upload and read of the trail still refuses.
- Stored images are always linked as `/media/<path>`, never by their Supabase URL, because the Free plan allows only 5 GB of cached egress a month and stops the whole site when it is exceeded.
  `app/media/[...path]/route.ts` serves them from the Vercel CDN in production and from `~/.cache/aims-website/media` locally, so image loads in test runs cost no egress after the first one.
  ESLint rejects `getPublicUrl`, and `npm run build` runs ESLint first, so a deployment fails on it; use `toMediaUrl` from `lib/images/media.ts`.
- Uploads go through `optimizeImage` (`lib/images/optimize.ts`).
  Paths are cached for a year, so never overwrite a stored image; give a changed image a new path.
- If images reach the bucket or database another way, run `npx tsx scripts/optimize_media.ts` (dry run), then again with `--apply`.
- Site content lives in `data/*.ts`, not hardcoded in components.
- The service-role key is server-only. Never import it into client components or expose it to the browser.
- Next.js docs for the installed version are in `node_modules/next/dist/docs/`; check them before using an API from memory.
- Held back on purpose: `eslint` 9 and `typescript` 6 (limits of `eslint-config-next`), and `@types/node` 24 (match the deployed Node version).
- If `package.json` or `package-lock.json` is missing from the working tree, restore them with `git checkout -- package.json package-lock.json` before installing. They are tracked in git.

## Inherited guidelines

Jeremy's global guidelines apply: no em dash (use a plain dash), never auto-add an agent as commit co-author, reproduce bugs end-to-end before fixing, and fix lint or test issues you notice along the way.
Be obsessed with pixel-perfect UI: if something looks off, even if unrelated to the current task, get it fixed along the way.
Prefer quality, simplicity, and long-term maintainability over minimizing development cost.

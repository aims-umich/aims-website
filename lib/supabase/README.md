# Who can change what

A session proves one thing: an email address that Google vouches for.
Anyone with a Google account can get a session, so every action asks `whoAmI()` again and then a rule in `rules.ts`.

| Who | What | Written with | Audit trail |
| --- | --- | --- | --- |
| Admin (email in `admins`) | everything, with the admin forms | their own session | best effort, after the change |
| Member (email on exactly one profile) | the profile content of their own page | service client | strict, before the change |
| Member who is not an alumnus | any gallery photo: add, caption, link, delete | service client | strict, before the change |
| Admin on the gallery actions | the same, "show on homepage", restore | their own session | best effort, after the change |
| Anyone else | nothing | - | - |

Name, role, status, email, joined date, department and page address belong to the admins.
Strict means that a change without an entry in the trail is not made.

The admin forms ask only `isAdmin` (`admin.ts`): the address of the account is in `admins`.
`whoAmI()` asks for more, because a member's rights hang on the address alone: Google itself has to vouch for it.
`getIdentity()`, which tells the browser what to show, therefore falls back to `isAdmin`, so an admin never loses the admin buttons to the stricter check.

## Files

- `rules.ts`: the whole policy, pure and tested (`npm test`). The browser may import it.
- `trail.ts`: what an audit entry says, pure and tested.
- `identity.ts`, `service.ts`, `audit.ts`, `picture.ts`: marked `server-only`, so a client component that imports one fails the build.
- `actions.ts` and `actions/`: public endpoints. Every export of these files can be called by anyone with any argument.

## What the owner sets up

1. Run `supabase/migrations/audit_log.sql` in Supabase. Without it, members cannot save.
2. Run `supabase/migrations/member_profile_fields.sql`. Without it, tagline, hometown, GitHub, Google Scholar and the focal point of the cover cannot be saved.
3. Set `SUPABASE_SERVICE_ROLE_KEY` in the host's environment, never with a `NEXT_PUBLIC_` name. Without it, members cannot save and nothing is recorded.
4. In Supabase, Authentication, URL Configuration: the allowed redirect URLs include the site's `/auth/callback`.
5. In Supabase, Authentication, Providers: Google is the only one that is on. The admin check trusts the address of the account.
6. Run `supabase/migrations/admins_read_own_row.sql`. Without it, anyone who signs in can read the list of admins.

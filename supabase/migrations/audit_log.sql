-- The audit trail: who changed which member profile or gallery photo, when, and what it
-- was before. The admins read it on the website, at /activity.
-- How to run: Supabase dashboard -> the AIMS project -> SQL Editor -> New query,
-- paste this whole file, press Run.
-- Safe to run more than once: a table that is already there is kept with its entries, and
-- no member, photo or other data is touched.
-- Until this has run, members cannot save anything (each of their changes needs an entry
-- first). Admins can, but their changes are not recorded.

-- Before: no rows on the first run, one row on any later one.
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND tablename = 'audit_log';

CREATE TABLE IF NOT EXISTS public.audit_log (
  id          bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at          timestamptz NOT NULL DEFAULT now(),
  actor_email text NOT NULL,
  actor_slug  text,
  actor_kind  text NOT NULL CHECK (actor_kind IN ('admin', 'member')),
  action      text NOT NULL CHECK (action IN ('create', 'update', 'delete', 'restore')),
  entity      text NOT NULL CHECK (entity IN ('member', 'gallery')),
  entity_id   text NOT NULL,
  summary     text NOT NULL,
  before      jsonb,
  after       jsonb,
  failed      boolean NOT NULL DEFAULT false
);

COMMENT ON TABLE public.audit_log IS 'Changes to member profiles and gallery photos made on the website.';
COMMENT ON COLUMN public.audit_log.actor_email IS 'The Google address the person was signed in with.';
COMMENT ON COLUMN public.audit_log.actor_slug IS 'Their profile. Empty for an admin who has none.';
COMMENT ON COLUMN public.audit_log.before IS 'The changed fields as they were, and the id. Empty for something new.';
COMMENT ON COLUMN public.audit_log.after IS 'The changed fields as they became, and the id. Empty for a deletion.';
COMMENT ON COLUMN public.audit_log.failed IS 'True when the change was written down here but then could not be made.';

-- Newest first, and everything about one member or photo.
CREATE INDEX IF NOT EXISTS audit_log_newest ON public.audit_log (at DESC, id DESC);
CREATE INDEX IF NOT EXISTS audit_log_entity ON public.audit_log (entity, entity_id, at DESC);

-- Nobody reaches the table from a browser: row security is on and there is no policy.
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.audit_log FROM anon, authenticated;

-- The website's server may add entries and read them. Of an entry that is there, it may
-- only set "failed". It cannot rewrite or delete one; you can, here in the SQL Editor.
REVOKE ALL ON public.audit_log FROM service_role;
GRANT SELECT, INSERT ON public.audit_log TO service_role;
GRANT UPDATE (failed) ON public.audit_log TO service_role;

-- Lets the website see the new table at once.
NOTIFY pgrst, 'reload schema';

-- After: one row with rowsecurity "true", then no rows (there must be no policy).
SELECT tablename, rowsecurity FROM pg_tables
WHERE schemaname = 'public' AND tablename = 'audit_log';

SELECT policyname, roles, cmd FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'audit_log';

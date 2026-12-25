-- Who the admins are is nobody else's business. Until now anyone signed in with a Google
-- account could read the whole list. After this, a signed-in user reads their own row and
-- no other.
-- That is all the site needs: the admin check (lib/supabase/admin.ts) and the write rules
-- of the other tables each ask only "is my own address in the list?".
-- How to run: Supabase dashboard -> the AIMS project -> SQL Editor -> New query,
-- paste this whole file, press Run.
-- Safe to run more than once. No row of any table is touched.

BEGIN;

DROP POLICY IF EXISTS "Allow read for authenticated" ON public.admins;
DROP POLICY IF EXISTS "Read own admin row" ON public.admins;

CREATE POLICY "Read own admin row" ON public.admins
  FOR SELECT TO authenticated
  USING (email = (auth.jwt() ->> 'email'));

COMMIT;

-- After: one row, "Read own admin row", for authenticated, with the comparison above.
SELECT policyname, cmd, roles, qual FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'admins';

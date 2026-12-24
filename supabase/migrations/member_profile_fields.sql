-- Four optional profile fields for the members: a one-line tagline, a GitHub address,
-- a Google Scholar address and a hometown.
-- How to run: Supabase dashboard -> the AIMS project -> SQL Editor -> New query,
-- paste this whole file, press Run.
-- Safe to run more than once: a column that is already there is left as it is, and no
-- member's data is changed. All four start empty. The site works before and after this;
-- once it has run, the member form can save the four fields.

-- Before: no rows on the first run, four rows on any later one.
SELECT column_name, data_type, is_nullable FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'members'
  AND column_name IN ('tagline', 'github', 'scholar', 'hometown')
ORDER BY column_name;

ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS tagline text,
  ADD COLUMN IF NOT EXISTS github text,
  ADD COLUMN IF NOT EXISTS scholar text,
  ADD COLUMN IF NOT EXISTS hometown text;

COMMENT ON COLUMN public.members.tagline IS 'One line under the name on the profile.';
COMMENT ON COLUMN public.members.github IS 'Full address of the GitHub profile.';
COMMENT ON COLUMN public.members.scholar IS 'Full address of the Google Scholar profile.';
COMMENT ON COLUMN public.members.hometown IS 'City and state or country, as the member writes it.';

-- After: this should list four rows, each with the type "text" and nullable "YES".
SELECT column_name, data_type, is_nullable FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'members'
  AND column_name IN ('tagline', 'github', 'scholar', 'hometown')
ORDER BY column_name;

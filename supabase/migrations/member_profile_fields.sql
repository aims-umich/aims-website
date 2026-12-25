-- Five optional profile fields for the members: a one-line tagline, a GitHub address,
-- a Google Scholar address, a hometown, and which part of the cover photo stays in view.
-- How to run: Supabase dashboard -> the AIMS project -> SQL Editor -> New query,
-- paste this whole file, press Run.
-- Safe to run more than once: a column that is already there is left as it is, and a
-- value that somebody has set is never changed. All five start empty; part 2 then fills
-- in the last one for eight cover photos. The site works before and after this; once it
-- has run, the member form can save the five fields.

-- Before: no rows on the first run, five rows on any later one.
SELECT column_name, data_type, is_nullable FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'members'
  AND column_name IN ('tagline', 'github', 'scholar', 'hometown', 'cover_focus')
ORDER BY column_name;

-- 1. The columns.
ALTER TABLE public.members
  ADD COLUMN IF NOT EXISTS tagline text,
  ADD COLUMN IF NOT EXISTS github text,
  ADD COLUMN IF NOT EXISTS scholar text,
  ADD COLUMN IF NOT EXISTS hometown text,
  ADD COLUMN IF NOT EXISTS cover_focus text;

COMMENT ON COLUMN public.members.tagline IS 'One line under the name on the profile.';
COMMENT ON COLUMN public.members.github IS 'Full address of the GitHub profile.';
COMMENT ON COLUMN public.members.scholar IS 'Full address of the Google Scholar profile.';
COMMENT ON COLUMN public.members.hometown IS 'City and state or country, as the member writes it.';
COMMENT ON COLUMN public.members.cover_focus IS
  'The part of the cover photo that stays in view: from the left and from the top, such as "50% 30%". Empty is "50% 42%".';

-- After: this should list five rows, each with the type "text" and nullable "YES".
SELECT column_name, data_type, is_nullable FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'members'
  AND column_name IN ('tagline', 'github', 'scholar', 'hometown', 'cover_focus')
ORDER BY column_name;

-- 2. The cover photos whose subject the usual crop would cut or cover. Each is set only
--    while the member still has that photo and has not chosen a part of it.
UPDATE public.members AS m
SET cover_focus = f.focus
FROM (VALUES
  ('cfruble',  'cfruble-4fcec6089f',   '50% 0%'),
  ('hyungjki', 'hyungjki-b715c55749',  '50% 58%'),
  ('jeremoon', 'jeremoon-58065fa15c',  '50% 72%'),
  ('qasiddiq', 'qasiddiq.jpg',         '50% 53%'),
  ('radaideh', 'radaideh-4515c53cfa',  '50% 55%'),
  ('sarmiento', 'sarmiento-a7885ad4ab', '50% 72%'),
  ('shahyug',  'shahyug-98366f631c',   '50% 58%'),
  ('sshamant', 'sshamant-7aa3f97143',  '50% 52%')
) AS f (slug, photo, focus)
WHERE m.slug = f.slug
  AND strpos(m.hero_image_url, '/' || f.photo) > 0
  AND coalesce(m.cover_focus, '') = '';

-- This should list eight rows.
SELECT slug, hero_image_url, cover_focus FROM public.members
WHERE coalesce(cover_focus, '') <> '' ORDER BY slug;

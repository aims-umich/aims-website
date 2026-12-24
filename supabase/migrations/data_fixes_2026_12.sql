-- Three small data fixes for the live database.
-- How to run: Supabase dashboard -> the AIMS project -> SQL Editor -> New query,
-- paste this whole file, press Run. Each part shows the rows before and after.
-- Every part is safe to run more than once.

-- 1. Globe markers: two places are stored at the wrong latitude.
--    Jakarta is south of the equator (stored as +6.19) and Paris is at about
--    48.86 (stored as 45.86).
SELECT country, lat, lng FROM map_locations
WHERE country ILIKE 'Jakarta%' OR country ILIKE 'Paris%';

UPDATE map_locations SET lat = -6.2088, lng = 106.8456 WHERE country ILIKE 'Jakarta%';
UPDATE map_locations SET lat = 48.8566, lng = 2.3522 WHERE country ILIKE 'Paris%';

SELECT country, lat, lng FROM map_locations
WHERE country ILIKE 'Jakarta%' OR country ILIKE 'Paris%';

-- 2. Member keywords: two typos ("Mathods", "Simuation").
SELECT name, interests FROM members
WHERE interests::text LIKE '%Mathods%' OR interests::text LIKE '%Simuation%';

DO $$
DECLARE
  column_type text;
BEGIN
  SELECT CASE WHEN udt_name = '_text' THEN 'text[]' ELSE udt_name END
    INTO column_type
  FROM information_schema.columns
  WHERE table_schema = 'public' AND table_name = 'members' AND column_name = 'interests';

  EXECUTE format(
    'UPDATE public.members
       SET interests = replace(replace(interests::text, %L, %L), %L, %L)::%s
     WHERE interests::text LIKE %L OR interests::text LIKE %L',
    'Monte Carlo Mathods', 'Monte Carlo Methods',
    'Reactor Design and Simuation', 'Reactor Design and Simulation',
    column_type, '%Mathods%', '%Simuation%'
  );
END $$;

SELECT name, interests FROM members
WHERE interests::text LIKE '%Monte Carlo Methods%'
   OR interests::text LIKE '%Reactor Design and Simulation%';

-- 3. Home page gallery: mark the eight photos the home page showed before the
--    gallery moved to Supabase. Today no photo is marked, so the home page
--    shows the newest eight instead. That works, but the first photo an admin
--    adds with "show on home page" ticked would shrink the home gallery to
--    that one photo. Marking these eight prevents that.
UPDATE gallery_items
SET is_homepage = TRUE
WHERE src ~ '/gallery/(3_Majdi-Engaging-Style|4_Leo-Nabila-Sleeping|6_Nabila-Japan|7_Idaho-Smiles|15_Jacob-Out|17_Lada-Loyality-Photo|20_RisingStars|29_Student)';

-- This should list eight rows.
SELECT src, title FROM gallery_items WHERE is_homepage ORDER BY src;

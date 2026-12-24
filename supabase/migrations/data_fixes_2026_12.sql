-- Five small data fixes for the live database.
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

-- 4. Member cover photos: five profiles point to a file that does not exist,
--    so they show no cover. Four have their photo under /heroImages with a
--    different folder or extension; the fifth has no photo, so it is cleared.
SELECT slug, hero_image_url FROM members
WHERE slug IN ('jacc', 'jelenes', 'lprotche', 'njotwani', 'shomas') ORDER BY slug;

UPDATE members SET hero_image_url = '/heroImages/jacc.jpg'
  WHERE slug = 'jacc' AND hero_image_url = '/hero/jacc.jpg';
UPDATE members SET hero_image_url = '/heroImages/jelenes.jpeg'
  WHERE slug = 'jelenes' AND hero_image_url = '/hero/jelenes.jpg';
UPDATE members SET hero_image_url = '/heroImages/lprotche.jpg'
  WHERE slug = 'lprotche' AND hero_image_url = '/hero/lprotche.jpg';
UPDATE members SET hero_image_url = '/heroImages/njotwani.jpeg'
  WHERE slug = 'njotwani' AND hero_image_url = '/heroImages/njotwani.jpg';
UPDATE members SET hero_image_url = NULL
  WHERE slug = 'shomas' AND hero_image_url = '/heroImages/shomas.jpg';

SELECT slug, hero_image_url FROM members
WHERE slug IN ('jacc', 'jelenes', 'lprotche', 'njotwani', 'shomas') ORDER BY slug;

-- 5. Member education: three typos ("Libearal", "Enviroment", "Mechanincal").
--    Leave this part out if the members should correct their own entries.
SELECT slug, education, degrees FROM members
WHERE education::text ~ 'Libearal' OR degrees::text ~ 'Enviroment|Mechanincal';

DO $$
DECLARE
  fix record;
  column_type text;
BEGIN
  FOR fix IN
    SELECT * FROM (VALUES
      ('education', 'Libearal Arts', 'Liberal Arts'),
      ('degrees', 'B.A in Enviroment and', 'B.A in Environment and'),
      ('degrees', 'Mechanincal Engineering', 'Mechanical Engineering')
    ) AS t(col, wrong, corrected)
  LOOP
    SELECT CASE WHEN udt_name = '_text' THEN 'text[]' ELSE udt_name END
      INTO column_type
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'members' AND column_name = fix.col;

    EXECUTE format(
      'UPDATE public.members SET %I = replace(%I::text, %L, %L)::%s WHERE %I::text LIKE %L',
      fix.col, fix.col, fix.wrong, fix.corrected, column_type, fix.col, '%' || fix.wrong || '%'
    );
  END LOOP;
END $$;

SELECT slug, education, degrees FROM members
WHERE slug IN ('vedajoynt', 'shomas', 'almulhim') ORDER BY slug;

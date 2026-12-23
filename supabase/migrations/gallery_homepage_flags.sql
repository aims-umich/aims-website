-- Re-flag the eight photos that the home page gallery showed before the
-- gallery moved to Supabase. No row is currently flagged, which left the
-- home page gallery empty. Run once in the Supabase SQL editor.
UPDATE gallery_items
SET is_homepage = TRUE
WHERE src ~ '/gallery/(3_Majdi-Engaging-Style|4_Leo-Nabila-Sleeping|6_Nabila-Japan|7_Idaho-Smiles|15_Jacob-Out|17_Lada-Loyality-Photo|20_RisingStars|29_Student)';

-- Check the result: this should list eight rows.
SELECT src, title FROM gallery_items WHERE is_homepage ORDER BY src;

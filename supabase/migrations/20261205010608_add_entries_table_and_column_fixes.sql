/*
# Add entries table and align riders/races columns with the data-import jobs

1. Plain-English explanation
   The backend data-import jobs revealed three mismatches with the first
   migration: they also record which riders enter each race (a missing
   "entries" table), riders are keyed by their RacerX slug, race classes
   ("250"/"450") are stored as text rather than true/false, and rider numbers
   are whole numbers. This migration adds those pieces.

2. New Tables
   - `entries`: one row per rider entered into a race
     - `id` (uuid, primary key)
     - `partition_key` (text)
     - `race` (text) - the race's id
     - `rider` (text) - the rider's RacerX slug
     - `class` (text) - "250" or "450"
     - `created_at` (timestamp)

3. Modified Tables
   - `riders`: added `rider` (text) column holding the RacerX slug the import
     jobs use as the rider's identity; unique index on it. Changed `number`
     from text to integer.
   - `races`: changed `lites` from boolean to text so it can hold the class
     name ("250"/"450"). Both tables are empty (fresh migration), so no data
     is affected.

4. Security
   - RLS enabled on `entries` with the same intentionally-shared
     anon + authenticated CRUD policies and grants as the other tables.
*/

CREATE TABLE IF NOT EXISTS entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  race text NOT NULL,
  rider text NOT NULL,
  class text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_entries_partition ON entries (partition_key);
CREATE INDEX IF NOT EXISTS idx_entries_race ON entries (race);
CREATE INDEX IF NOT EXISTS idx_entries_rider ON entries (rider);

ALTER TABLE riders ADD COLUMN IF NOT EXISTS rider text;
CREATE UNIQUE INDEX IF NOT EXISTS idx_riders_slug ON riders (rider);
ALTER TABLE riders ALTER COLUMN number TYPE integer USING NULLIF(number, '')::integer;
ALTER TABLE races ALTER COLUMN lites TYPE text USING lites::text;

ALTER TABLE entries ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_entries" ON entries;
CREATE POLICY "anon_select_entries" ON entries FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_entries" ON entries;
CREATE POLICY "anon_insert_entries" ON entries FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_entries" ON entries;
CREATE POLICY "anon_update_entries" ON entries FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_entries" ON entries;
CREATE POLICY "anon_delete_entries" ON entries FOR DELETE
TO anon, authenticated USING (true);

GRANT SELECT, INSERT, UPDATE, DELETE ON entries TO anon, authenticated;

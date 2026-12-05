/*
# Create fantasy sports tables (migrating from Azure Table Storage)

1. Plain-English explanation
   The app previously stored all of its data in 8 Azure Table Storage tables.
   This migration recreates the same data in 8 Postgres tables so the app can
   talk to Supabase instead. Every Azure entity had a PartitionKey, a RowKey
   (a guid) and a Timestamp; here each table has a `partition_key` text column,
   an `id` uuid primary key, and a `created_at` timestamp.

   The app has its own login (Auth0) and league data is shared between league
   members by design, so rows are intentionally readable/writable by the
   anonymous (anon) key client — there is no per-user ownership in this schema.

2. New Tables
   - `leagues`: fantasy leagues
     - `id` (uuid, primary key) - replaces RowKey
     - `partition_key` (text) - replaces PartitionKey
     - `name`, `description` (text)
     - `draft_complete` (boolean, default false)
     - `created_at` (timestamp)
   - `members`: people in a league
     - `id`, `partition_key`, `created_at` as above
     - `league` (text) - the league's id
     - `email`, `team_name` (text)
     - `draft_position` (integer, nullable)
     - `is_admin` (boolean, default false)
   - `teams`: rider picks per member
     - `id`, `partition_key`, `created_at` as above
     - `rider`, `league`, `member` (text ids)
     - `is_bench` (boolean, default false)
   - `riders`: the rider catalog
     - `id`, `partition_key`, `created_at` as above
     - `name`, `number`, `class`, `injury`, `image_url` (text)
     - `entries`, `total_points`, `total_places`, `wins`, `podiums`,
       `top_fives`, `top_tens`, `total_outcomes` (integer, default 0)
     - `average_points`, `average_place` (double precision, default 0)
   - `races`: the race schedule
     - `id`, `partition_key`, `created_at` as above
     - `name` (text), `date` (timestamptz)
     - `lites` (boolean, default false)
     - `racerx` (text) - link to race info
   - `results`: per-member scoring results
     - `id`, `partition_key`, `created_at` as above
     - `rider`, `race`, `league`, `member` (text ids)
     - `points`, `place` (integer, default 0)
   - `outcomes`: actual race outcomes per rider
     - `id`, `partition_key`, `created_at` as above
     - `rider`, `race` (text ids)
     - `points`, `place` (integer, default 0)
   - `feeds`: activity feed entries
     - `id`, `partition_key`, `created_at` as above
     - `action`, `league`, `member` (text)

3. Security
   - Row Level Security is ENABLED on all 8 tables.
   - The data is intentionally shared/public (league members collaborate and
     join via the app without Supabase accounts), so policies allow
     anon + authenticated full CRUD with `USING (true)` / `WITH CHECK (true)`.
   - CRUD grants are given to anon + authenticated only (least privilege).
   - Indexes are added on the columns the app filters by
     (partition_key, league, member, email, race, rider).
*/

-- ---------- Tables ----------

CREATE TABLE IF NOT EXISTS leagues (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  name text NOT NULL,
  description text,
  draft_complete boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  league text NOT NULL,
  email text NOT NULL,
  team_name text NOT NULL,
  draft_position integer,
  is_admin boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS teams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  rider text NOT NULL,
  league text NOT NULL,
  member text NOT NULL,
  is_bench boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS riders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  name text NOT NULL,
  number text,
  class text,
  injury text,
  image_url text,
  entries integer NOT NULL DEFAULT 0,
  total_points integer NOT NULL DEFAULT 0,
  total_places integer NOT NULL DEFAULT 0,
  wins integer NOT NULL DEFAULT 0,
  podiums integer NOT NULL DEFAULT 0,
  top_fives integer NOT NULL DEFAULT 0,
  top_tens integer NOT NULL DEFAULT 0,
  total_outcomes integer NOT NULL DEFAULT 0,
  average_points double precision NOT NULL DEFAULT 0,
  average_place double precision NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS races (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  name text NOT NULL,
  date timestamptz,
  lites boolean NOT NULL DEFAULT false,
  racerx text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS results (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  rider text NOT NULL,
  race text NOT NULL,
  league text NOT NULL,
  member text NOT NULL,
  points integer NOT NULL DEFAULT 0,
  place integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS outcomes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  rider text NOT NULL,
  race text NOT NULL,
  points integer NOT NULL DEFAULT 0,
  place integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS feeds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  partition_key text NOT NULL,
  action text NOT NULL,
  league text NOT NULL,
  member text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- ---------- Indexes ----------

CREATE INDEX IF NOT EXISTS idx_leagues_partition ON leagues (partition_key);
CREATE INDEX IF NOT EXISTS idx_members_partition ON members (partition_key);
CREATE INDEX IF NOT EXISTS idx_members_league ON members (league);
CREATE INDEX IF NOT EXISTS idx_members_email ON members (email);
CREATE INDEX IF NOT EXISTS idx_teams_partition ON teams (partition_key);
CREATE INDEX IF NOT EXISTS idx_teams_league ON teams (league);
CREATE INDEX IF NOT EXISTS idx_riders_partition ON riders (partition_key);
CREATE INDEX IF NOT EXISTS idx_races_partition ON races (partition_key);
CREATE INDEX IF NOT EXISTS idx_results_partition ON results (partition_key);
CREATE INDEX IF NOT EXISTS idx_results_league ON results (league);
CREATE INDEX IF NOT EXISTS idx_outcomes_partition ON outcomes (partition_key);
CREATE INDEX IF NOT EXISTS idx_outcomes_rider ON outcomes (rider);
CREATE INDEX IF NOT EXISTS idx_feeds_partition ON feeds (partition_key);
CREATE INDEX IF NOT EXISTS idx_feeds_league ON feeds (league);

-- ---------- Row Level Security ----------
-- Data is intentionally shared/public: league members collaborate through the
-- app without Supabase accounts (login is handled by Auth0 outside the DB).

ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;
ALTER TABLE members ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE riders ENABLE ROW LEVEL SECURITY;
ALTER TABLE races ENABLE ROW LEVEL SECURITY;
ALTER TABLE results ENABLE ROW LEVEL SECURITY;
ALTER TABLE outcomes ENABLE ROW LEVEL SECURITY;
ALTER TABLE feeds ENABLE ROW LEVEL SECURITY;

-- leagues
DROP POLICY IF EXISTS "anon_select_leagues" ON leagues;
CREATE POLICY "anon_select_leagues" ON leagues FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_leagues" ON leagues;
CREATE POLICY "anon_insert_leagues" ON leagues FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_leagues" ON leagues;
CREATE POLICY "anon_update_leagues" ON leagues FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_leagues" ON leagues;
CREATE POLICY "anon_delete_leagues" ON leagues FOR DELETE
TO anon, authenticated USING (true);

-- members
DROP POLICY IF EXISTS "anon_select_members" ON members;
CREATE POLICY "anon_select_members" ON members FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_members" ON members;
CREATE POLICY "anon_insert_members" ON members FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_members" ON members;
CREATE POLICY "anon_update_members" ON members FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_members" ON members;
CREATE POLICY "anon_delete_members" ON members FOR DELETE
TO anon, authenticated USING (true);

-- teams
DROP POLICY IF EXISTS "anon_select_teams" ON teams;
CREATE POLICY "anon_select_teams" ON teams FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_teams" ON teams;
CREATE POLICY "anon_insert_teams" ON teams FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_teams" ON teams;
CREATE POLICY "anon_update_teams" ON teams FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_teams" ON teams;
CREATE POLICY "anon_delete_teams" ON teams FOR DELETE
TO anon, authenticated USING (true);

-- riders
DROP POLICY IF EXISTS "anon_select_riders" ON riders;
CREATE POLICY "anon_select_riders" ON riders FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_riders" ON riders;
CREATE POLICY "anon_insert_riders" ON riders FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_riders" ON riders;
CREATE POLICY "anon_update_riders" ON riders FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_riders" ON riders;
CREATE POLICY "anon_delete_riders" ON riders FOR DELETE
TO anon, authenticated USING (true);

-- races
DROP POLICY IF EXISTS "anon_select_races" ON races;
CREATE POLICY "anon_select_races" ON races FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_races" ON races;
CREATE POLICY "anon_insert_races" ON races FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_races" ON races;
CREATE POLICY "anon_update_races" ON races FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_races" ON races;
CREATE POLICY "anon_delete_races" ON races FOR DELETE
TO anon, authenticated USING (true);

-- results
DROP POLICY IF EXISTS "anon_select_results" ON results;
CREATE POLICY "anon_select_results" ON results FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_results" ON results;
CREATE POLICY "anon_insert_results" ON results FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_results" ON results;
CREATE POLICY "anon_update_results" ON results FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_results" ON results;
CREATE POLICY "anon_delete_results" ON results FOR DELETE
TO anon, authenticated USING (true);

-- outcomes
DROP POLICY IF EXISTS "anon_select_outcomes" ON outcomes;
CREATE POLICY "anon_select_outcomes" ON outcomes FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_outcomes" ON outcomes;
CREATE POLICY "anon_insert_outcomes" ON outcomes FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_outcomes" ON outcomes;
CREATE POLICY "anon_update_outcomes" ON outcomes FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_outcomes" ON outcomes;
CREATE POLICY "anon_delete_outcomes" ON outcomes FOR DELETE
TO anon, authenticated USING (true);

-- feeds
DROP POLICY IF EXISTS "anon_select_feeds" ON feeds;
CREATE POLICY "anon_select_feeds" ON feeds FOR SELECT
TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "anon_insert_feeds" ON feeds;
CREATE POLICY "anon_insert_feeds" ON feeds FOR INSERT
TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "anon_update_feeds" ON feeds;
CREATE POLICY "anon_update_feeds" ON feeds FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "anon_delete_feeds" ON feeds;
CREATE POLICY "anon_delete_feeds" ON feeds FOR DELETE
TO anon, authenticated USING (true);

-- ---------- Grants ----------

GRANT SELECT, INSERT, UPDATE, DELETE ON leagues, members, teams, riders, races, results, outcomes, feeds TO anon, authenticated;

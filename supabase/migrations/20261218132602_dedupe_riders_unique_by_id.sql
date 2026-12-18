/*
# Deduplicate riders table and make rider id the unique key

1. Purpose
- The riders table held 598 rows: every rider id existed twice, once per legacy
  season tag ("1" and "2"). All real data (name, number, class, injury, image,
  stats) is identical between the two copies of each pair, so one copy per
  rider is kept and the duplicate is removed. No rider information is lost.

2. Modified tables
- `riders`:
  - Deletes the duplicate copy of each rider pair (keeps one row per id;
    598 rows become 299).
  - Replaces the old primary key (id, partition_key) with a primary key on
    id alone, so the database itself now enforces one row per rider.
  - Drops the two legacy season indexes (idx_riders_partition,
    idx_riders_rider_partition) that only served the old per-season model.
  - The legacy partition_key column itself is NOT dropped (irreversible);
    the app already ignores it.

3. Security
- No policy, grant, or RLS changes; row counts only.

4. Notes
- The app reads riders and never inserts, updates, or deletes them, so no
  write path is affected. Team/results references are by rider id, and every
  id survives the dedupe.
*/

DELETE FROM riders a
USING riders b
WHERE a.id = b.id
  AND a.partition_key > b.partition_key;

ALTER TABLE riders DROP CONSTRAINT riders_pkey;
ALTER TABLE riders ADD CONSTRAINT riders_pkey PRIMARY KEY (id);

DROP INDEX IF EXISTS idx_riders_rider_partition;
DROP INDEX IF EXISTS idx_riders_partition;

/*
# Change riders.id from uuid to text

1. Plain-English explanation
- Rider rows in this app are identified by name slugs (for example "joey-savatgy"),
  not UUIDs. Every other table (teams, results, outcomes, entries) references riders
  by these slug strings, and the app looks riders up by slug.
- The riders table was created with a uuid id column, which cannot store slugs.
  The table is empty, so changing the column type now loses no data.

2. Modified tables
- `riders`: id column changed from uuid to text. The automatic uuid default is
  removed because riders are provided with slug identifiers on insert.

3. Security changes
- None. Row level security, grants, and policies are unchanged.

4. Important notes
- Safe because the riders table currently has zero rows.
*/

ALTER TABLE riders ALTER COLUMN id DROP DEFAULT;
ALTER TABLE riders ALTER COLUMN id TYPE text USING id::text;

# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature and a riders dataset (sortable by name).
- Migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.
- Domain features: leagues, a draft, user profiles, riders — a fantasy-style league game where members draft riders into rosters.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred beyond the Vue-based client app.

## Decisions, constraints & rationale

- Root-level startup forwards to the client app so the preview boots the Vue dev server from `client/`. Dependencies must be installed inside `client/`.
- **Environment resets wipe `client/` dependencies between sessions.** Startup wrapper auto-restores from an in-project dependency cache (~10s); falls back to full install.
- **Preview serves the live Vite dev server output** (`npm --prefix client run serve`), per user preference — user rejected a static pre-built server. Static server, if used, is pinned to port 3000.
- Dev server uses **hash-based routing**; no routing config needed for static serving.
- Dev-server start commands time out normally when the server keeps running — not an error.
- **Vite upgraded from a 2021-era version to modern Vite** to fix a preview crash from blocked install scripts. Avoid dependencies requiring postinstall scripts.
- Production build passes; only an informational bundle-size warning.
- **Deployment via GitHub Actions** building only the `client` folder. **Supabase connection info is embedded in the client build as public fallback config** (anon-style values), with env vars as overrides for local builds. User must push to GitHub to redeploy.
- Since preview is live dev output, code changes appear immediately — no rebuild needed for preview.
- Recurring "slow load → white screen" diagnosed as dependency wipe mid-session breaking the module graph; not data-related.
- **Auth is via Auth0**; logged-in user's email is read in leagues list, league pages, profile, draft, NavBar, manage-league.
- **Local/preview auth bypass uses the Vite dev-mode flag, not a URL check** (a `localhost` check failed behind the preview proxy). Dev mode ⇒ automatic fake sign-in; production ⇒ real Auth0 flow. Bypass lives only in the auth wrapper; do not reintroduce per-component identity overrides (previously reverted as unreliable).
- **Data model (user-defined, 2026+): partitions are season-scoped and apply ONLY to the leagues and races tables.** All other tables (members, teams, results, feeds, riders, outcomes, entries) are relative to a league and are filtered by league/race/rider — not by partition. The client was updated to follow this model; no rows were modified.
- **Legacy partition-key columns remain in the database** on non-partition tables (user declined physical column drops as irreversible); the app simply ignores them. Historical per-key distributions are no longer meaningful except for leagues/races.
- **Active partition is user-decided via config, currently key 3 (2027).** The race store reads only the configured partition; the earlier year-from-league-name carousel filtering was removed at user request. Set the configured partition value when the season changes.
- **Recurring bug: home page league list doesn't load on first open** (only appears after navigating away and back). Fix has been applied multiple times but keeps reverting when Bolt fails to save — re-apply on request.
- **Roster ownership is via team records**: teams map league + member + rider; rider records hold only rider attributes (name, class). Roster limit is a configured value; points/bench/matchup logic ties to the filtered roster.
- **Riders table dedup (planned, pending implementation in build mode):** table had 598 rows = 299 riders × 2 identical copies differing only by a legacy "season" tag; uniqueness was id + season. Plan: delete one copy per pair (no real data loss), change uniqueness to **id alone**, drop obsolete "season" indexes on riders. App only reads riders, so no write-path breakage. Client-side roster dedup safety logic kept for now.
- A plan to fix roster counting (250/450 summary counts, duplicate roster entries, duplicate available choices) was proposed but **not yet implemented**; no DB rows need changing.

## Open questions & assumptions

- Assume the root forwarding package persists despite interruptions/resets.
- Assume the environment continues to block install scripts.
- Assume Supabase anon/public key exposure in client bundle is acceptable (standard with RLS); RLS status unverified.
- Unconfirmed whether the deployed site loads after the user pushes the deploy fix.
- Unverified whether the dev-mode auth bypass works on next preview reload.
- Whether the home-page league fix survives the next session is uncertain given repeated reverts.
- Riders dedup: user asked to drop the legacy "season" tag with the deleted copy and whether to simplify client-side roster dedup — awaiting confirmation; plan not yet implemented.
- Roster-count fix is planned but unapplied; unclear whether dedup should prefer a specific duplicate team row (e.g., latest season) or any single row per rider ID.
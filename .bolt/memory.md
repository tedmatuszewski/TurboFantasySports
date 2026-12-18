# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature and a riders dataset (sortable by name).
- Migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.
- Domain features: leagues, a draft, user profiles, riders.
- Data organized by partition keys (1/2/3) representing seasons/leagues; each table row carries a partition key from source CSVs. Key 1 = older season; key 2 = 2026 ("Casing Singles 2026"); key 3 = 2027 races.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred beyond the Vue-based client app.

## Decisions, constraints & rationale

- Root-level startup forwards to the client app so the preview boots the Vue dev server from `client/`. Dependencies must be installed inside `client/`.
- **Environment resets wipe `client/` dependencies between sessions.** Startup wrapper auto-restores from an in-project dependency cache (~10s); falls back to full install.
- **Preview serves the live Vite dev server output** (`npm --prefix client run serve`), per user preference — user rejected a static pre-built server as overly complicated. Static server, if used, is pinned to port 3000.
- Dev server uses **hash-based routing**; no routing config needed for static serving.
- Dev-server start commands time out normally when the server keeps running — not an error.
- **Vite upgraded from a 2021-era version to modern Vite** to fix a preview crash from blocked install scripts. Avoid dependencies requiring postinstall scripts.
- Production build passes; only output is an informational bundle-size warning.
- **Deployment via GitHub Actions** building only the `client` folder. **Supabase connection info is embedded in the client build as public fallback config** (anon-style values), with env vars as overrides for local builds. User must push to GitHub to redeploy.
- Since preview is live dev output, code changes appear immediately — no rebuild needed for preview.
- Recurring "slow load → white screen" diagnosed as dependency wipe mid-session breaking the module graph; not data-related.
- **Auth is via Auth0**; logged-in user's email is read in leagues list, league pages, profile, draft, NavBar, manage-league.
- **Local/preview auth bypass uses the Vite dev-mode flag, not a URL check** (a `localhost` check failed behind the preview proxy). Dev mode ⇒ automatic fake sign-in as Ted Matuszewski's profile; production ⇒ real Auth0 flow. Bypass lives only in the auth wrapper; do not reintroduce per-component identity overrides (previously reverted as unreliable).
- **Partition keys restored from source CSVs** (an earlier import had overwritten all rows to "2"). Distribution per key 1/2/3: Leagues 3/3/1; Members 10/11/2; Races 17/17/17; Riders 297 under key 1; Entries 1,738/1,640; Outcomes 748/2,068; Results 1,086/2,416; Teams 66/73/12; Feeds 170/372/14.
- **Season/race selection per league:** the race carousel previously loaded only the global partition setting (key 2, the 2026 races), so leagues for other years showed wrong schedules. Fixed by loading **all** races (all partitions, 51 total) and filtering the carousel by the year parsed from the league's name (e.g. "Casing Singles 2027" → 2027 races from key 3).
- App config still defaults to partition key "2" for other data contexts; older seasons (key 1) remain invisible.
- **Recurring bug: home page league list doesn't load on first open** (only appears after navigating away and back). Fix has been applied multiple times but keeps reverting when Bolt fails to save — re-apply on request.

## Open questions & assumptions

- Assume the root forwarding package persists despite interruptions/resets.
- Assume the environment continues to block install scripts.
- Assume Supabase anon/public key exposure in client bundle is acceptable (standard with RLS); RLS status unverified.
- Unconfirmed whether the deployed site loads after the user pushes the deploy fix.
- Unverified whether the dev-mode auth bypass works on next preview reload.
- Unverified whether the year-from-league-name filtering is robust if league names lack a year or a future league spans years.
- User hasn't decided on a partition-key/season switcher.
- Whether the home-page league fix survives the next session is uncertain given repeated reverts.
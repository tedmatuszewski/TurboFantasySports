# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature and a riders dataset (sortable by name).
- Migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.
- Domain features: leagues, a draft, user profiles, riders — a fantasy-style league game ("Turbo Fantasy Sports") where members draft riders into rosters and accrue points from race results.
- User installs the app as a PWA on their phone and uses it there; mobile experience matters.

## Brand personality & voice

- Brand mark is a "T" for Turbo Fantasy Sports; should be crisp and recognizable at small icon sizes without tiny text.

## Visual design & UX direction

- Standings UI includes a personal "place" heading; when no results exist yet, it shows a shared tie for first (e.g. "1st") rather than blank — prefer meaningful empty states over empty indicators.
- **PWA icon/loading-screen fix IMPLEMENTED**: placeholder artwork replaced with a sharp vector Turbo "T" used consistently across app icon, favicon/browser tab, PWA install icons (full set of phone sizes), and the startup loading screen. Avoid generic Vue placeholders.

## Decisions, constraints & rationale

- Root-level startup forwards to the client app so the preview boots the Vue dev server from `client/`. Dependencies must be installed inside `client/`.
- **Environment resets wipe `client/` dependencies between sessions.** Startup wrapper auto-restores from an in-project dependency cache (~10s); falls back to full install.
- **Preview serves the live Vite dev server output** (`npm --prefix client run serve`), per user preference — user rejected a static pre-built server. Static server, if used, is pinned to port 3000.
- Dev server uses **hash-based routing**; no routing config needed for static serving.
- Dev-server start commands time out normally when the server keeps running — not an error.
- **Vite upgraded from a 2021-era version to modern Vite** to fix a preview crash from blocked install scripts. Avoid dependencies requiring postinstall scripts.
- Production build passes; only an informational bundle-size warning. No typecheck command is configured.
- **Deployment via GitHub Actions** building only the `client` folder. **Supabase connection info is embedded in the client build as public fallback config** (anon-style values), with env vars as overrides for local builds. User must push to GitHub to redeploy.
- Since preview is live dev output, code changes appear immediately — no rebuild needed for preview.
- Recurring "slow load → white screen" diagnosed as dependency wipe mid-session breaking the module graph; not data-related.
- **Auth is via Auth0**; logged-in user's email is read in leagues list, league pages, profile, draft, NavBar, manage-league. Auth credentials must live only in secure storage — never commit or store them in project files or memory.
- **Local/preview auth bypass uses the Vite dev-mode flag, not a URL check** (a `localhost` check failed behind the preview proxy). Dev mode ⇒ automatic fake sign-in; production ⇒ real Auth0 flow. Bypass lives only in the auth wrapper; do not reintroduce per-component identity overrides (previously reverted as unreliable).
- **Member email matching is case-insensitive — IMPLEMENTED.** Emails are trimmed + lowercased on member save; the member store normalizes emails as records load, so legacy capitalized entries match without DB edits. Never require manual DB email fixes again.
- **Data model (user-defined, 2026+): partitions are season-scoped and apply ONLY to the leagues and races tables.** All other tables (members, teams, results, feeds, riders, outcomes, entries) are relative to a league and are filtered by league/race/rider — not by partition. No rows were modified.
- **Legacy partition-key columns remain in the database** on non-partition tables (user declined physical column drops as irreversible); the app ignores them.
- **Active partition is user-decided via config, currently key 3 (2027).** The race store reads only the configured partition; year-from-league-name carousel filtering was removed at user request.
- **Recurring bug: home page league list doesn't load on first open** (only after navigating away and back). Fix applied multiple times but keeps reverting when Bolt fails to save — re-apply on request.
- **Roster ownership is via team records**: teams map league + member + rider; rider records hold only rider attributes (name, class). Roster limit is a configured value; points/bench/matchup logic ties to the filtered roster.
- **Riders table dedup: COMPLETED.** Duplicates deleted (598 → 299); uniqueness enforced on rider id alone. Legacy "season" column remains physically but unused; client-side roster dedup safety logic retained.
- **Standings with no results: FIXED.** Rank includes all league members seeded at zero points; all-zero standings treated as shared first-place tie.
- **PWA icon fix: COMPLETED.** Crisp vector "T" applied to app icon, favicon, install icons (multiple phone sizes), and loading screen; build passes, preview clean. If an installed phone shortcut shows the old icon, user must uninstall and reinstall the PWA to clear the cached icon.

## Open questions & assumptions

- Assume the root forwarding package persists despite interruptions/resets.
- Assume the environment continues to block install scripts.
- Assume Supabase anon/public key exposure in client bundle is acceptable (standard with RLS); RLS status unverified.
- Unconfirmed whether the deployed site loads after the user pushes the deploy fix.
- Unverified whether the dev-mode auth bypass works on next preview reload.
- Whether the home-page league fix survives the next session is uncertain given repeated reverts.
- Whether to simplify/remove the now-redundant client-side roster dedup safety logic — not yet requested.
- Case-insensitive email fix implemented; not yet user-verified with capitalized member input.
- PWA icon fix awaiting user verification on their phone after reinstall — not yet confirmed the cached-icon issue is resolved or which devices/launchers they tested on.
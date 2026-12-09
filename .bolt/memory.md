# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature and a riders dataset (sortable by name).
- App was migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.
- Domain features include leagues, a draft, and user profiles.
- Data is organized by partition keys (1/2/3) representing seasons/leagues; each table row carries a partition key from source CSVs. Key "2" is the active one ("Casing Singles 2026" league); keys 1 and 3 hold older seasons.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred beyond the Vue-based client app.

## Decisions, constraints & rationale

- Project root originally had no runnable app; root-level startup forwards to the client app so the preview boots the Vue dev server from `client/`.
- Client dependencies must be installed inside `client/`; root install alone is insufficient.
- **Environment resets wipe `client/` dependencies between sessions.** Startup wrapper auto-restores dependencies from an in-project dependency cache (~10s) before launching; falls back to full install if cache is missing.
- **Preview serves the live Vite dev server output** (`npm --prefix client run serve`), per user preference — user rejected the earlier zero-dependency static-server serving pre-built output as overly complicated; startup wrapper does dependency self-heal only.
- Dev server uses **hash-based routing** — static serving needs no routing config (relevant if a static approach returns).
- Static server pinned to port 3000 (preview expects it); `PORT` override only if explicitly set.
- Dev-server start commands time out normally when a server keeps running — not an error.
- **Vite upgraded from a 2021-era version to modern Vite** (old CLI/PWA packages removed) to fix a preview crash from blocked install scripts.
- Production build passes; only output is an informational bundle-size warning.
- **Deployment is via GitHub Actions** building only the `client` folder. **Supabase connection info is embedded in the client build as public fallback config** (anon-style values), with env vars as overrides for local builds. User must push to GitHub to trigger redeployment.
- Since preview is live dev output, code changes appear immediately — no rebuild needed for preview (rebuild only for deploys).
- Recurring "slow load → white screen" was diagnosed as dependency wipe mid-session breaking the running server's module graph; not caused by data.
- **Auth is via Auth0**; the logged-in user's email is read in several places (leagues list, league pages, profile, draft, NavBar, manage-league).
- **Local/preview auth bypass uses the Vite dev-mode flag, not a URL check.** An earlier `localhost` URL check failed in the preview (proxied address), falling back to real Auth0. Now: dev mode ⇒ automatic fake sign-in as Ted Matuszewski's profile; deployed production ⇒ real Auth0 flow.
- An earlier preview identity override helper pinned to a fixed profile across all consumers was reverted as unreliable; the current bypass lives in the auth wrapper only. Do not reintroduce per-component identity wiring.
- **Partition keys restored from source CSVs** (an earlier import had overwritten all rows to "2"). Current distribution: Leagues 3/3/1; Members 10/11/2; Races 17/17/17; Riders 297 under key 1; Entries 1,738/1,640; Outcomes 748/2,068; Results 1,086/2,416; Teams 66/73/12; Feeds 170/372/14 (per key 1/2/3).
- **App config points at partition key "2"** — older seasons under keys 1/3 exist in DB but are invisible in the app; offered a season switcher, user hasn't responded yet.

## Open questions & assumptions

- Unconfirmed whether the dev-server preview remains reliable across sessions (dependency wipes were the past failure mode; cache restore is the mitigation).
- Cache restore path treated as fragile — if the cache itself is wiped, full install fallback applies.
- Assume the root forwarding package persists; earlier attempts were lost to interruptions/environment resets.
- Assume the environment continues to block install scripts — avoid dependencies requiring postinstall scripts.
- Assume Supabase anon/public key exposure in client bundle is acceptable (standard with RLS); RLS status unverified.
- Unconfirmed whether the deployed site loads after the user pushes the deploy fix.
- Unverified whether the dev-mode auth bypass works as expected on the user's next preview reload.
- User has not yet decided whether to add a partition-key/season switcher in the app.
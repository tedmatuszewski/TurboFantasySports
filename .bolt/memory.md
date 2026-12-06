# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature and a riders dataset (sortable by name).
- App was migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.
- Domain features include leagues, a draft, and user profiles.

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
- Since preview is now live dev output, code changes appear immediately — no rebuild needed for preview (rebuild only for deploys).
- Recurring "slow load → white screen" was diagnosed as dependency wipe mid-session breaking the running server's module graph; not caused by data (database contents verified clean).
- **Auth is via Auth0**; the logged-in user's email is read in several places (leagues list, league pages, profile, draft, NavBar, manage-league).
- **Preview identity override implemented:** in dev/preview mode, a shared auth helper returns a profile pinned to ted.matuszewski@outlook.com (profile entry added to the app's config file) instead of raw Auth0. All consumers (leagues list, league/draft pages, profile, manage-league, NavBar) were refactored to use this single helper; raw Auth0 usage removed. Production builds are untouched — real Auth0 sign-in applies.
- The preview override applies to all preview viewers (not browser-specific), which is acceptable for dev.
- Known limitation: the preview cannot perform actions requiring a real Auth0 token.

## Open questions & assumptions

- Unconfirmed whether the dev-server preview remains reliable for the user across sessions (dependency wipes were the past failure mode; cache restore is the mitigation).
- Cache restore path treated as fragile — if the cache itself is wiped, full install fallback applies.
- Assume the root forwarding package persists; earlier attempts were lost to interruptions/environment resets.
- Assume the environment continues to block install scripts — avoid dependencies requiring postinstall scripts.
- Assume Supabase anon/public key exposure in client bundle is acceptable (standard with RLS); RLS status unverified.
- Unconfirmed whether the deployed site loads after the user pushes the deploy fix.
- Verify the pinned profile actually renders the user's data (name, picture, leagues, draft history) in the preview.
- If the profile entry added to config for the override doesn't match real data (e.g., missing ID fields), preview actions beyond reading may fail — unverified.
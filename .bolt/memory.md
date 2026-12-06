# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature and a riders dataset (sortable by name).
- App was migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred beyond the Vue-based client app.

## Decisions, constraints & rationale

- Project root originally had no runnable app; root-level package/startup forwards to the client app so the preview boots the Vue dev server from `client/`.
- Client dependencies must be installed inside `client/`; root install alone is insufficient.
- **Environment resets wipe `client/` dependencies between sessions.** Startup script restores dependencies from an in-project dependency cache (~10s) instead of a full reinstall; cold start verified under 15 seconds.
- Production build passes; only output is an informational bundle-size warning.
- Dev-server start commands time out normally because the server keeps running — not an error.
- **Vite upgraded from a 2021-era version to modern Vite** to fix a preview crash caused by blocked install scripts. Old CLI/PWA packages removed; installs smaller and faster.
- Dev server pinned to port 3000 (preview expects it; modern Vite defaults to 5173).
- **Deployment is via GitHub Actions** building only the `client` folder. **Supabase connection info is embedded in the client build as public fallback config** (anon-style values), with env vars as overrides for local builds. User must push to GitHub to trigger redeployment.
- **Recurring "slow load → white screen" pattern diagnosed:** dependency wipe mid-session causes the preview to spend a long time "picking up where it left off" while the running server has a broken module graph, ending in a plain white screen. Fix is cache restore + rebuild. Not caused by data (database contents verified clean, incl. no blank rider names).
- A prior preview failure had two layers: cache restore failure on preview side, then the old-Vite crash. Cache was rebuilt with the smaller install and re-verified.

## Open questions & assumptions

- **Unconfirmed whether the white-screen fix holds for the user** — if the slow-load-then-white-screen pattern recurs, it's likely the same dependency-wipe cause; a fresh preview session should fix it.
- Unconfirmed whether the deployed site loads after the user pushes the deploy fix.
- Cache restore failed once on the preview side despite working locally — treat the restore path as fragile; fall back to full install if the cache is wiped.
- Assume the root forwarding package persists; earlier attempts were lost to interruptions/environment resets.
- Assume the environment continues to block install scripts — avoid dependencies requiring postinstall scripts.
- Assume Supabase anon/public key exposure in client bundle is acceptable (standard with RLS); RLS status unverified.
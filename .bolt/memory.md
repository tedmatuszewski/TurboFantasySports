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
- **Environment resets wipe `client/` dependencies between sessions.** Startup script restores dependencies from an in-project dependency cache (~10s) instead of a full reinstall.
- **Macro fix applied: preview no longer installs or requires any libraries.** A zero-dependency Node static server serves the pre-built app output (same files deployed to production), eliminating the wipe failure mode entirely. Start is immediate; rebuild only if built files are missing.
- Hash-based routing confirmed — static serving needs no special routing config; server returns the app page for unknown paths.
- Static server pinned to port 3000 (preview expects it); `PORT` override only if explicitly set.
- Dev-server start commands time out normally when a server keeps running — not an error.
- **Vite upgraded from a 2021-era version to modern Vite** (old CLI/PWA packages removed) to fix a preview crash from blocked install scripts.
- Production build passes; only output is an informational bundle-size warning.
- **Deployment is via GitHub Actions** building only the `client` folder. **Supabase connection info is embedded in the client build as public fallback config** (anon-style values), with env vars as overrides for local builds. User must push to GitHub to trigger redeployment.
- **Preview now shows the built output, not a live-editing view** — after code changes, a rebuild must be requested before changes appear in preview.
- Recurring "slow load → white screen" was diagnosed as dependency wipe mid-session breaking the running server's module graph; not caused by data (database contents verified clean).

## Open questions & assumptions

- **Unconfirmed whether the static-server preview fix resolves the white screen for the user** — awaiting their refresh result.
- Dependencies were wiped again mid-session during the fix; cache restore + rebuild worked, reconfirming the setup.
- Unconfirmed whether the deployed site loads after the user pushes the deploy fix.
- Cache restore path treated as fragile; the static-server approach makes it moot for preview, but builds still need deps restored from cache (fall back to full install if cache is wiped).
- Assume the root forwarding package persists; earlier attempts were lost to interruptions/environment resets.
- Assume the environment continues to block install scripts — avoid dependencies requiring postinstall scripts.
- Assume Supabase anon/public key exposure in client bundle is acceptable (standard with RLS); RLS status unverified.
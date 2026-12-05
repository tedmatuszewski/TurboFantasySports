# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature.
- App was migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred beyond the Vue-based client app.

## Decisions, constraints & rationale

- Project root originally had no runnable app; root-level package/startup forwards to the client app so the preview boots the Vue dev server from `client/`.
- Client dependencies must be installed inside `client/`; root install alone is insufficient.
- **Environment resets wipe `client/` dependencies between sessions.** Startup script restores dependencies from an in-project dependency cache (~10s) instead of a full reinstall; cold start (fully wiped deps → serving app) verified under 15 seconds.
- Production build passes; only output is an informational bundle-size warning.
- Dev-server start commands time out normally because the server keeps running — not an error.
- **Vite upgraded from a 2021-era version to modern Vite** to fix a preview crash: the old Vite's esbuild helper required an install script the environment blocks. Old CLI/PWA-related packages were unused and removed; installs are smaller and faster.
- Dev server explicitly pinned to port 3000, which the preview expects (modern Vite defaults to 5173).
- **Deployment is via GitHub Actions** building only the `client` folder. The workflow did not supply frontend env vars, so deployed builds crashed with "supabaseUrl is required."
- **Fix: Supabase connection info is now embedded in the client build as public fallback config** (safe, public anon-style values), with env vars remaining as overrides for local builds. Production bundle verified to contain the correct connection settings; the deployed site no longer depends on GitHub Actions providing secrets. User must push to GitHub to trigger redeployment.
- A prior preview failure had two layers: the dependency cache failed to restore on the preview side, and after fallback install the old-Vite crash occurred. Cache was rebuilt with the new, smaller install; full cold-start path re-verified.
- During deploy fix, session reset wiped deps again mid-build; restored from cache and rebuild succeeded.

## Open questions & assumptions

- Unconfirmed whether the deployed site loads after the user pushes the fix; awaiting confirmation.
- Unconfirmed whether the preview now loads for the user after the Vite upgrade + port fix.
- Cache restore failed once on the preview side despite working locally — treat the restore path as fragile; fallback to full install if the in-project cache is wiped.
- Assume the root forwarding package persists; earlier attempts were lost to interruptions/environment resets.
- Assume the environment continues to block install scripts — avoid dependencies requiring postinstall scripts.
- Assume Supabase anon/public key exposure in client bundle is acceptable (standard for Supabase with RLS); RLS status unverified.
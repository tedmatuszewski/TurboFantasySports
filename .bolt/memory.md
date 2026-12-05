# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature.
- App was migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred beyond the Vue-based client app.

## Decisions, constraints & rationale

- Project root originally had no runnable app; preview fails because root-level `npm install` doesn't cover the `client/` app.
- Root-level package/startup forwards to the client app so the preview boots the Vue dev server from `client/` (port 3000).
- Client dependencies must be installed inside `client/`; root install alone is insufficient.
- **Environment resets wipe `client/` dependencies between sessions**, and a fresh `npm install` takes ~55s — longer than the preview's startup timeout.
- Root-level auto-install step removed (was failing with an odd exit code); on-demand install handled by the startup script.
- **Startup script now restores dependencies from a dependency cache stored inside the project (~10s) instead of a full reinstall**, then launches the dev server. Cold start (fully wiped deps → serving app) verified under 15 seconds.
- Production build passes; only output is an informational bundle-size warning.
- Dev-server start commands time out normally because the server keeps running — not an error.

## Open questions & assumptions

- Unconfirmed whether the preview now loads for the user — latest cold-start fix was applied and verified, but user hasn't confirmed yet.
- Assume the in-project dependency cache persists across environment resets; if it too gets wiped, cold start falls back to the slower path (script should still handle it).
- Assume root forwarding package persists; earlier attempts were lost to interruptions/environment resets and had to be recreated.
- Monitor the cache-restore path for reliability on future preview starts.
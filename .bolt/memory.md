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
- Dev server host settings opened up to accept the preview's host.
- Client dependencies must be installed inside `client/`; root install alone is insufficient.
- **Environment resets wipe `client/` dependencies between sessions** — reinstalling once isn't enough. Startup script now self-heals: checks for missing dependencies and auto-installs them on each preview start.
- Removed an auto-install step from root install (was failing with an odd exit code); on-demand install in startup script is the relied-upon path.
- Full build verified passing after setup; dev server verified serving HTTP 200.
- Note: dev-server start commands time out normally because the server keeps running — not an error.

## Open questions & assumptions

- Unconfirmed whether the preview now loads for the user (fix applied but user hasn't confirmed; asked to refresh).
- Assume root forwarding package persists; earlier attempts were lost to interruptions/environment resets and had to be recreated.
- Startup self-heal script is new — monitor that it reliably catches dependency wipes on future preview starts.
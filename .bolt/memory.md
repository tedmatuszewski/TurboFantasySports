# Project memory

## Product intent & audience

- Web app lives in `client/` (Vue), backed by Supabase with 8 data tables; includes an import-jobs feature.
- App was migrated from Azure to Supabase; only residual Azure reference is an optional analytics key, not data storage.

## Brand personality & voice

- Not yet inferred.

## Visual design & UX direction

- Not yet inferred beyond the Vue-based client app.

## Decisions, constraints & rationale

- Project root originally had no runnable app; preview failed because root-level `npm install` didn't cover the `client/` app.
- Added a root-level package/startup that forwards to the client app so the preview boots the Vue dev server from `client/`.
- Dev server host settings were opened up to accept the preview's host so the preview browser can connect.
- Client dependencies must be installed inside `client/` (dev server included); root install alone is insufficient.
- Full build verified passing after setup.

## Open questions & assumptions

- Assume root forwarding package persists; earlier attempt was lost to an interruption and had to be recreated.
- If preview still errors, a refresh may be needed after first dependency install — confirm preview works for the user.
# Changelist: D1 Binding Name Fallback

## Summary

- Fixed deployed Worker failing to find D1 because `wrangler.toml` used `director_avatar` while code expected `DB`.

## Files Changed

- `worker/src/index.ts`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-2057-d1-binding-name-fallback.md`

## Behavior Changed

- Worker now accepts either D1 binding name:
  - `DB`
  - `director_avatar`
- Health route reports D1 bound when either binding exists.
- Reindex and chat retrieval use the same fallback D1 resolver.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed and showed `env.director_avatar` bound.

## Known Gaps

- Production Worker must be redeployed before this fix is live.

# Changelist: Dev Rules And Logs

## Summary

- Added repository development rules.
- Added change logging convention.
- Created initial `logs/` changelist.

## Files Changed

- `AGENTS.md`
- `logs/2026-05-25-1333-dev-rules-and-logs.md`

## Behavior Changed

- Future development now follows project-specific rules for architecture, AI behavior, MVP priority, and changelists.
- Future change batches must add a Markdown changelist under `logs/`.

## Tests/Checks Run

- Confirmed `AGENTS.md` exists.
- Confirmed `logs/` exists.
- Confirmed changelist file exists.
- Confirmed key AGENTS rules for D1, Pinecone, approved-only Output Mode, no invented decisions, and changelists.
- Confirmed only docs/rules/log files exist; no app source implementation changed.

## Known Gaps

- No app scaffold exists yet.
- No automated tests exist yet.

# Changelist: Rule CSV Delete Sync

## Summary

- Made rule CSV import mirror the CSV file instead of only updating rows.
- Deleting rule rows from CSV now deletes those rules from D1 on import.

## Files Changed

- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-1706-rule-csv-delete-sync.md`

## Behavior Changed

- CSV import still updates/inserts rows by `id`.
- After import, any D1 rule whose `id` is missing from the CSV is deleted.
- Import can now accept a header-only CSV and delete all rules.
- Import status now shows saved row count and deleted row count.
- Export after import should no longer bring back deleted CSV rows.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- No preview/confirmation step before destructive CSV sync yet.
- Deleted rules are hard-deleted, not archived.

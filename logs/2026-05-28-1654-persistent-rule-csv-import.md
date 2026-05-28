# Changelist: Persistent Rule CSV Import

## Summary

- Made CSV rule import stricter so exported rule edits save back onto the same D1 rows.
- Improved import response so the UI refreshes from saved D1 data immediately.

## Files Changed

- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-1654-persistent-rule-csv-import.md`

## Behavior Changed

- CSV import now normalizes headers, including UTF-8 BOM headers from spreadsheet tools.
- CSV import now requires `id`, `title`, `content`, and `status`.
- Rows without `id` are rejected instead of creating accidental duplicate rules.
- Imported rules now get a fresh `updated_at` timestamp when saved.
- Import response returns the latest D1 rule list.
- Frontend replaces rule state from the saved D1 response before refreshing.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- No row-by-row preview before import yet.
- CSV import cannot create new rules without ids yet; this avoids accidental duplicates during manual edits.

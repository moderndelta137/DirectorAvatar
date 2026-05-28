# Changelist: Rule CSV Import Export Buttons

## Summary

- Added UI buttons to export and import direction rules as CSV.
- Added Worker CSV routes that keep D1 as source of truth.

## Files Changed

- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `PROJECT_STATUS.md`
- `logs/2026-05-27-1658-rule-csv-import-export-buttons.md`

## Behavior Changed

- Approval Queue now has `Export CSV` and `Import CSV` controls.
- Export downloads all rules from D1 as `director-avatar-rules.csv`.
- Import validates CSV rows and updates/inserts D1 rules by `id`.
- Import requires `title`, `content`, and valid `status`.
- Import never deletes D1 rows that are missing from CSV.
- Rejected rules remain rejected; CSV import does not turn rejection into opposite direction.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Local live route smoke test was blocked by desktop command policy.
- CSV import does not yet show row-by-row preview before applying.
- Rule edit button is still placeholder.

# Changelist: Edit Approved Rules

## Summary

- Made approved direction rules editable from Learning Mode.
- Reused the existing D1 rule edit route for both proposed and approved rules.

## Files Changed

- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-1819-edit-approved-rules.md`

## Behavior Changed

- Approved rules now show an `Edit` button while the app is in Learning Mode.
- Editing an approved rule opens the same title/category/content form used by proposed rules.
- Saving an approved rule updates its D1 row and keeps it approved.
- Worker rule update now preserves approved status and `approved_by` correctly when status is omitted or unchanged.
- Output Mode does not show edit buttons for approved rules.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Approved-rule edit flow has not been browser smoke tested yet.
- No edit history/version diff yet.

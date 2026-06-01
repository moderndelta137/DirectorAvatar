# Changelist: Approved Rules Panel Cleanup

## Summary

- Removed visible Pending Review UI from the console.
- Added Remove buttons for approved rules in Learning Mode.
- Moved rule CSV import/export controls below the right-side direction panel.

## Files changed

- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `worker/src/index.ts`
- `logs/2026-06-01-1758-approved-rules-panel-cleanup.md`

## Behavior changed

- Right-side panel now shows approved rules and Approval Queue only, with no duplicate Pending Review surface.
- Approved rules can be archived through a Remove button, which hides them from approved direction without deleting the D1 row.
- Export CSV and Import CSV controls sit below the direction panel instead of between approved rules and Approval Queue.

## Tests/checks run

- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run check:worker`; TypeScript Worker check passed.
- Checked local Vite root at `http://127.0.0.1:5173/`; returned HTTP 200.
- Checked local Worker health at `http://127.0.0.1:8787/api/health`; returned `ok: true` with D1 bound.
- Checked `POST /api/rules/not_a_real_rule/archive`; returned expected 404 without mutating data.
- Source scan confirmed no rendered Pending Review section remains, and Remove/archive wiring is present.

## Known gaps

- Browser plugin QA was attempted twice, but the in-app browser runtime failed with `windows sandbox failed: spawn setup refresh`.

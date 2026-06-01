# Changelist: Right Rail Tabs And Fixed Page

## Summary

- Converted the right-side Approved Rules and Approval Queue sections into tabs.
- Fixed approved-rule Edit and Remove buttons so they sit on one row.
- Prevented document-level page scrolling; main panels now scroll internally.

## Files changed

- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `logs/2026-06-01-1901-right-rail-tabs-fixed-page.md`

## Behavior changed

- Right rail has `Approved rules` and `Approval Queue` tabs.
- Approved rule actions use same-row button layout.
- Page shell stays locked to viewport height instead of creating empty body scroll space.

## Tests/checks run

- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run check:worker`; TypeScript Worker check passed.
- Checked local Vite root at `http://127.0.0.1:5173/`; returned HTTP 200.
- Checked local Worker health at `http://127.0.0.1:8787/api/health`; returned `ok: true` with D1 bound.
- Source scan confirmed tab controls, same-row action wrapper, and viewport overflow lock are present.

## Known gaps

- Browser plugin QA was attempted, but the in-app browser runtime failed with `windows sandbox failed: spawn setup refresh`.

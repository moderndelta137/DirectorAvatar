# Changelist: Editable Approval Queue

## Summary

- Added editable proposed-rule flow for Learning Mode approval.
- Reduced unwanted rule creation by allowing Gemini to return `None` for non-rule learning turns.

## Files Changed

- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-1743-editable-approval-queue.md`

## Behavior Changed

- Approval Queue `Edit` now opens a form for title, category, and rule content.
- Saving the edit updates the D1 `rules` row.
- Proposed rules can then be approved or rejected after editing.
- Added `POST /api/rules/:id` route for rule edits.
- Learning prompt now tells Gemini to write `None` when director input should not become a stable rule.
- Worker no longer creates a Gemini proposed rule when `Proposed Learned Rule` is `None`.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Proposed-rule edit flow has not been browser smoke tested yet.
- Learning Mode still supports one proposed rule per answer, not multiple proposed rules.

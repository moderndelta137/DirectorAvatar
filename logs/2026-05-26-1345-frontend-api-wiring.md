# Changelist: Frontend API Wiring

## Summary

- Connected frontend shell to Worker API and local D1 data.
- Added chat submit, rule refresh, and approve/reject API flows.

## Files Changed

- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `logs/2026-05-26-1345-frontend-api-wiring.md`

## Behavior Changed

- Frontend now loads rules and review items from `/api/rules` and `/api/review-items`.
- Sending a chat message calls `/api/chat`, stores D1 records through Worker, and appends the answer to the UI.
- Approval queue actions call `/api/rules/:id/approve` and `/api/rules/:id/reject`, then refresh D1-backed data.
- Status counts now reflect API-loaded data.
- Error, empty, and disabled states now have visible styling.

## Tests/Checks Run

- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.
- Started Worker and Vite temporarily.
- Checked `http://127.0.0.1:5173/`; returned `200`.
- Checked Vite proxy `GET http://127.0.0.1:5173/api/rules`; returned `ok: true`.
- Checked Vite proxy `POST http://127.0.0.1:5173/api/chat`; returned `ok: true`.
- Stopped temporary Worker and Vite processes after smoke test.

## Known Gaps

- Frontend still starts with local starter messages before live chat responses.
- Edit button is visual only.
- Report UI is not wired yet.

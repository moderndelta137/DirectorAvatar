# Changelist: Worker API Foundation

## Summary

- Added mock Worker API routes for the MVP surface.
- Added consistent JSON responses, CORS headers, method errors, and route parsing.

## Files Changed

- `worker/src/index.ts`
- `logs/2026-05-25-1433-worker-api-foundation.md`

## Behavior Changed

- Worker now serves mock routes:
  - `GET /api/health`
  - `POST /api/chat`
  - `GET /api/rules`
  - `POST /api/rules/:id/approve`
  - `POST /api/rules/:id/reject`
  - `GET /api/review-items`
  - `POST /api/report`
- Mock Output Mode answers include confidence and related approved direction.
- Mock Learning Mode answers return a proposed rule id and approval need.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.
- Started Worker temporarily and checked:
  - `GET /api/health`
  - `GET /api/rules`
  - `GET /api/rules?status=approved`
  - `GET /api/review-items`
  - `POST /api/chat`
  - `POST /api/rules/rule_003/approve`
  - `POST /api/rules/rule_003/reject`
  - `POST /api/report`
- Stopped temporary Worker process after smoke check.

## Known Gaps

- Routes use in-memory mock data only.
- Approval/rejection responses do not persist between requests.
- D1 schema and real storage come next.

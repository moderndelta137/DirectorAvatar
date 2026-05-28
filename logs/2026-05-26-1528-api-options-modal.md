# Changelist: API Options Modal

## Summary

- Added bottom-left API options button and modal.
- Added browser-local API key/model storage and connection probes.

## Files Changed

- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `worker/src/index.ts`
- `PROJECT_STATUS.md`
- `logs/2026-05-26-1528-api-options-modal.md`

## Behavior Changed

- Frontend shows a fixed `API` button in the bottom-left corner.
- Modal stores Gemini and Pinecone settings in browser `localStorage`.
- Chat requests include browser-local API options so Gemini can run without `.dev.vars`.
- Worker accepts request-scoped API options without saving keys to D1.
- Worker adds `POST /api/test-connection` for Gemini and Pinecone probes.
- Gemini probe calls `generateContent`.
- Pinecone probe calls `describe_index_stats`.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.
- Started Worker temporarily and checked `POST /api/chat`; returned `ok: true` with fallback provider.
- Checked `POST /api/test-connection` without keys; Gemini and Pinecone returned expected `400` missing-key responses.
- Confirmed temporary Worker stopped after smoke test.

## Known Gaps

- Real Gemini and Pinecone probes still need actual keys from the user.
- Keys are stored in browser localStorage, which is suitable for local testing but not production secret storage.
- Pinecone is only probed, not used for retrieval yet.

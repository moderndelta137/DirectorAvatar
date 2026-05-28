# Changelist: Readable Answer Detail Toggle

## Summary

- Made AI answers easier to read.
- Added concise summary rendering plus a `Show detail` toggle with reasoning and evidence.

## Files Changed

- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `PROJECT_STATUS.md`
- `logs/2026-05-27-1302-readable-answer-detail-toggle.md`

## Behavior Changed

- `/api/chat` now returns `summary`, `details`, and `evidence` in addition to raw Markdown answer.
- Gemini prompts now ask for shorter, clearer first answers.
- Frontend renders Director Avatar messages as concise answer cards.
- Detail section shows formatted reasoning and evidence excerpts.
- Evidence lists source title, source path, heading, and excerpt from official D1 chunks.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.
- Started Worker temporarily and checked `POST /api/chat`; response included summary, details, and 5 evidence items.
- Confirmed temporary Worker stopped after smoke test.

## Known Gaps

- Evidence ranking is still keyword-based until Pinecone is implemented.
- Raw Markdown is still stored in D1; frontend renders a cleaner derived view.

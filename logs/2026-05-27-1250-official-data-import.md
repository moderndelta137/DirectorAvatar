# Changelist: Official Data Import

## Summary

- Imported `data/` folder as official D1 document database.
- Added reusable data import script.
- Updated Worker prompts to include official document chunks.

## Files Changed

- `package.json`
- `scripts/import-data.mjs`
- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `run-dev.bat`
- `PROJECT_STATUS.md`
- `logs/2026-05-27-1250-official-data-import.md`

## Behavior Changed

- `npm.cmd run data:import:local` imports supported `data/*.md` and `data/*.csv` files into `documents` and `document_chunks`.
- `npm.cmd run data:import:remote` can import the same official data to remote D1 after Cloudflare database id is configured.
- `run-dev.bat` now imports official data before starting servers.
- `GET /api/documents` returns official imported documents and chunk counts.
- Chat prompt context now includes approved D1 rules plus keyword-ranked official document chunks.
- Frontend shows imported document count in the sidebar and composer status.
- `npm.cmd run db:counts:local` now includes document counts.

## Tests/Checks Run

- Ran `npm.cmd run data:import:local`; imported 8 official data files.
- Ran `npm.cmd run db:counts:local`; confirmed 8 documents and 147 document chunks.
- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.
- Started Worker temporarily and checked `GET /api/documents`; returned 8 documents.
- Checked `POST /api/chat`; returned `ok: true` with fallback provider.
- Confirmed temporary Worker stopped after smoke test.

## Known Gaps

- Relevance is simple keyword ranking until Pinecone is wired.
- Import script supports top-level files in `data/`; nested data folders are not imported yet.
- Chat answers still depend on Gemini key or fallback behavior.

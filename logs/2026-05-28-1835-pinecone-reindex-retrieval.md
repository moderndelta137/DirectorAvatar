# Changelist: Pinecone Reindex Retrieval

## Summary

- Added Pinecone REST indexing and query-time retrieval path.
- Kept D1 as source of truth and D1 keyword fallback when Pinecone is unavailable.

## Files Changed

- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-1835-pinecone-reindex-retrieval.md`

## Behavior Changed

- Added Gemini embedding call through `text-embedding-004`.
- Added Pinecone REST upsert for active document chunks and approved rules.
- Added `POST /api/pinecone/reindex`.
- API Options Pinecone card now has `Reindex D1 Data`.
- Chat retrieval now tries Pinecone query when Gemini and Pinecone config are available.
- Pinecone ids are resolved back through D1 before prompt use, so D1 remains source of truth.
- If Pinecone config, query, or D1-backed matches are missing, chat falls back to current D1 keyword retrieval.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Not live-tested with real Pinecone index/key in this batch.
- Reindex is full upsert only; no delete stale Pinecone vectors yet.
- Pinecone query failure or empty match results silently fall back to D1 keyword retrieval.

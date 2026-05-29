# Changelist: Incremental D1 Pinecone Sync

## Summary

- Added incremental D1 document sync by content hash.
- Added incremental Pinecone sync using D1-tracked vector state.

## Files Changed

- `migrations/0003_pinecone_index_state.sql`
- `scripts/import-data.mjs`
- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `deploy-cloudflare.bat`
- `CLOUDFLARE_DEPLOYMENT.md`
- `Director_Avatar_Design_Document.md`
- `Director_Avatar_Production_Plan.md`
- `PROJECT_STATUS.md`
- `data/gdd/GDD_index.md`
- `logs/2026-05-29-1038-incremental-d1-pinecone-sync.md`

## Behavior Changed

- `data:import:*` now scans `data/` recursively.
- D1 document import no longer deletes/recreates every document by default.
- Unchanged documents keep existing chunks.
- Changed documents replace their chunks based on `content_hash`.
- Removed documents are deleted from D1.
- New `pinecone_index_state` table tracks vector ids, source ids, and content hashes.
- `POST /api/pinecone/reindex` defaults to incremental sync.
- Incremental Pinecone sync upserts changed document chunks and changed approved rules only.
- Removed documents/rules delete stale Pinecone vectors tracked in D1.
- API panel now has `Sync Changed D1 Data`.

## Tests/Checks Run

- Ran `npm.cmd run db:migrate:local`; local migration applied.
- Ran `npm.cmd run data:import:local`; recursive incremental import passed.
- Ran `npm.cmd run db:counts:local`; local D1 showed 17 documents and 171 chunks.
- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Incremental Pinecone sync needs live production verification with real Pinecone index.
- First sync after this change may still behave like a full sync because `pinecone_index_state` starts empty.
- If Pinecone already contains stale vectors from before this state table existed, manually clear/recreate the Pinecone index, then run `Sync Changed D1 Data`.

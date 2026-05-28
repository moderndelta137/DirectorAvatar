# Changelist: Gemini Embedding 2 Fix

## Summary

- Fixed Pinecone reindex embedding failure caused by deprecated/stale embedding model name.

## Files Changed

- `worker/src/index.ts`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-2015-gemini-embedding-2-fix.md`

## Behavior Changed

- Reindex now calls `gemini-embedding-2` instead of `text-embedding-004`.
- Embedding output dimensionality is fixed to `768`.
- Query embeddings and document embeddings both use the same model and dimension.
- Text is prefixed as query or document passage because Gemini Embedding 2 does not use the old `taskType` parameter.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Needs live reindex retry with real Gemini and Pinecone keys.
- Embedding model/dimension are not UI-selectable yet.

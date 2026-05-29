# Changelist: Documentation Refresh

## Summary

- Updated project docs to match current deployed Cloudflare Worker + D1 state.
- Added current document maintenance workflow for GDD files.

## Files Changed

- `PROJECT_STATUS.md`
- `CLOUDFLARE_DEPLOYMENT.md`
- `Director_Avatar_Design_Document.md`
- `Director_Avatar_Production_Plan.md`
- `data/gdd/GDD_index.md`
- `logs/2026-05-28-2102-documentation-refresh.md`

## Behavior Changed

- No runtime behavior changed.
- Docs now reference the live Worker URL.
- Docs now describe Worker Static Assets as primary hosting.
- Docs now describe D1 documents/document chunks, CSV rule sync, Gemini Embedding 2, Pinecone reindex/query, and D1 binding fallback.
- GDD index now explains how to update local/remote D1 and reindex Pinecone after document changes.

## Tests/Checks Run

- Not run; documentation-only change.

## Known Gaps

- Docs still note remaining product gaps: auth/password gate, output hardening, report navigation, and final Pinecone retrieval quality verification.

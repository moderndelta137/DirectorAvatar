# Changelist: Gemini Integration

## Summary

- Added Gemini REST integration for chat answers.
- Kept local development working without an API key through fallback answers.

## Files Changed

- `.env.example`
- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `PROJECT_STATUS.md`
- `logs/2026-05-26-1409-gemini-integration.md`

## Behavior Changed

- Worker reads optional `GEMINI_API_KEY` and `GEMINI_MODEL`.
- `/api/chat` now builds Learning Mode and Output Mode prompts.
- If `GEMINI_API_KEY` exists, Worker calls Gemini `generateContent`.
- If no key exists, Worker uses existing fallback answers and returns `aiProvider: "fallback"`.
- Learning Mode creates proposed D1 rules from Gemini answer sections when Gemini is active.
- Frontend shows current provider in composer status text.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.
- Started Worker temporarily and checked `POST /api/chat`; returned `ok: true`, `aiProvider: fallback`, and `confidence: Strong Inference`.
- Confirmed temporary Worker stopped after smoke test.

## Known Gaps

- Real Gemini response not tested because no `GEMINI_API_KEY` is configured.
- Gemini output is Markdown, not strict JSON.
- Learning Mode rule extraction is simple section parsing.

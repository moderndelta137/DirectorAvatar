# Changelist: Gemini Model List

## Summary

- Added Gemini 3.1 Flash Lite preview to the frontend API model selector.
- Removed Gemini Pro model options from the selector.

## Files changed

- `frontend/src/main.jsx`
- `logs/2026-06-01-1749-gemini-model-list.md`

## Behavior changed

- API Options now offers `gemini-3.1-flash-lite-preview`.
- API Options no longer offers `gemini-3.5-pro` or `gemini-2.5-pro`.

## Tests/checks run

- Ran `npm.cmd run build:frontend`; Vite production build passed.

## Known gaps

- Live Gemini probe still needs a real Gemini API key.

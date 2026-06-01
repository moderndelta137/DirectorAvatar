# Changelist: Japanese English Toggle

## Summary

- Added a top-right language tab control for English and Japanese.
- Added Japanese translations for visible app chrome, controls, empty states, starter messages, API modal text, and local status messages.

## Files changed

- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `logs/2026-06-01-1059-japanese-english-toggle.md`

## Behavior changed

- Users can switch page UI text between English and Japanese from the top-right tabs.
- Starter chat examples, mode names, buttons, labels, panel headings, metrics, placeholders, and API modal text update with the selected language.
- Dynamic rule content, imported data, model names, provider names, and AI-generated answers remain as returned by their source.

## Tests/checks run

- `npm.cmd run build:frontend` passed.
- Source scan found only brand/model strings left untranslated: `Gemini`, `Pinecone`, and Gemini model IDs.
- Browser QA attempted through in-app Browser, but runtime failed with `windows sandbox failed: spawn setup refresh`.

## Known gaps

- Browser visual QA still needs a working in-app Browser runtime.

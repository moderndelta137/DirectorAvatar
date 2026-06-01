# Changelist: Output Default Learning Dark

## Summary

- Defaulted app startup to Output Mode.
- Added dark theme styling when Learning Mode is active.

## Files changed

- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `logs/2026-06-01-1047-output-default-learning-dark.md`

## Behavior changed

- First app load now opens Output Mode instead of Learning Mode.
- Switching to Learning Mode applies a dark UI theme across shell, panels, chat, cards, forms, and controls.
- Output Mode keeps existing light theme.

## Tests/checks run

- `npm.cmd run build:frontend` passed.
- Browser QA attempted through in-app Browser twice, but runtime failed with `windows sandbox failed: spawn setup refresh`.

## Known gaps

- Visual browser check still pending because Browser runtime could not start.

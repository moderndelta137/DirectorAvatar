# Changelist: Mode Rules And Layout

## Summary

- Updated Japanese copy to use `ディレクション` instead of `方針`.
- Removed starter chat messages and hid seed placeholder proposal/review items.
- Added a separate dark theme for Output Mode.
- Restricted Output Mode proposal actions to edit/discard only for team-member-created proposals.
- Moved rule CSV import/export below the approved rules list and made it Learning Mode only.

## Files changed

- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `migrations/0004_remove_placeholder_review_seed.sql`
- `logs/2026-06-01-1424-mode-rules-and-layout.md`

## Behavior changed

- Japanese UI now says ディレクション for direction concepts.
- Chat starts empty in both modes.
- Seed placeholder proposed rule and pending review items are filtered from the UI and removed by migration.
- Output Mode has its own dark green/teal theme separate from Learning Mode blue dark theme.
- Learning Mode approval queue can approve, edit, or reject proposed rules.
- Output Mode approval queue does not expose approve/reject; it only shows team-member-created proposals for edit or discard.
- CSV import/export controls sit under Approved Rules and only appear in Learning Mode.

## Tests/checks run

- `npm.cmd run build:frontend` passed.
- `npm.cmd run check:worker` passed.
- `rg -n "方針|Approval Queue|Export CSV|Import CSV|approve\)|reject\)" frontend/src/main.jsx frontend/src/styles.css migrations/0004_remove_placeholder_review_seed.sql` found no remaining Japanese `方針` strings; only English dictionary labels remain.
- Browser QA attempted through in-app Browser, but runtime failed with `windows sandbox failed: spawn setup refresh`.

## Known gaps

- Browser visual QA pending.

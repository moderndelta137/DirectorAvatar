# Changelist: Output Team Proposal Confirmation

## Summary

- Added Output Mode flow for team members to turn compatible ideas into proposals after confirmation.
- Added backend API to create a team proposal rule and a pending director review item.

## Files changed

- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `worker/src/index.ts`
- `logs/2026-06-01-1448-output-team-proposal-confirmation.md`

## Behavior changed

- Output Mode prompt now asks the model to identify concrete, reasonable team ideas as proposal candidates.
- Assistant responses can show a confirmation card asking whether to submit the idea for director review.
- Confirming creates a `proposed` rule with `created_by = team_member` and an open `review_items` row for the director.
- Discarding dismisses the confirmation card locally.
- Submitted team proposals appear in the Output Mode approval queue for edit/discard.

## Tests/checks run

- `npm.cmd run build:frontend` passed.
- `npm.cmd run check:worker` passed.
- Source check confirmed proposal candidate, confirmation UI, and `/api/proposals` route are present.

## Known gaps

- Browser visual QA pending.

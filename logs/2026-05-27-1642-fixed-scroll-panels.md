# Changelist: Fixed Scroll Panels

## Summary

- Made chat and approval areas fixed-height with internal scrolling.

## Files Changed

- `frontend/src/styles.css`
- `logs/2026-05-27-1642-fixed-scroll-panels.md`

## Behavior Changed

- Chat panel now keeps a stable viewport-based height.
- Chat message list scrolls inside the panel instead of growing the page.
- Context panel stays bounded to viewport height.
- Approval queue keeps a fixed maximum height and scrolls long rule text internally.

## Tests/Checks Run

- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.

## Known Gaps

- Not browser-verified in this batch.
- Approval edit action remains placeholder.

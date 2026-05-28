# Changelist: Multi Rule Learning Proposals

## Summary

- Let one Learning Mode answer create multiple proposed rules when Gemini returns a bulleted or numbered rule list.

## Files Changed

- `worker/src/index.ts`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-1830-multi-rule-learning-proposals.md`

## Behavior Changed

- Learning prompt now tells Gemini to put multiple stable rules as separate bullets.
- Worker parses bulleted or numbered lines under `Proposed Learned Rule`.
- Each parsed bullet becomes its own proposed D1 rule.
- API response now includes `proposedRuleIds` plus the old first `proposedRuleId` for compatibility.
- If Gemini writes `None`, no proposed rule is created.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Multiple rules are only split when Gemini uses bullet or numbered lines.
- Approval Queue still shows one proposed rule at a time; approving/rejecting the first reveals the next.

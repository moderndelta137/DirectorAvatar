# Changelist: Chat Context Refresh Enter

## Summary

- Added bounded conversation context to chat prompts.
- Added fresh-conversation reset button.
- Changed composer keyboard behavior to Enter-send and Ctrl+Enter-newline.

## Files Changed

- `worker/src/index.ts`
- `frontend/src/main.jsx`
- `frontend/src/styles.css`
- `PROJECT_STATUS.md`
- `logs/2026-05-28-2110-chat-context-refresh-enter.md`

## Behavior Changed

- Worker now loads the last 8 prior messages from the active conversation.
- Prompt includes a `Recent conversation context` section.
- Each prior message is normalized and capped to reduce prompt overload.
- Current user message remains separate from prior context.
- Chat header has `Refresh`, which clears current mode conversation id and resets visible messages.
- Enter submits the message.
- Ctrl+Enter keeps textarea newline behavior.

## Tests/Checks Run

- Ran `npm.cmd run check:worker`; Worker TypeScript check passed.
- Ran `npm.cmd run build:frontend`; Vite production build passed.
- Ran `npm.cmd run dry:worker`; Wrangler dry-run passed.

## Known Gaps

- Conversation context behavior has not been browser smoke tested yet.
- Context is simple recent-message memory, not summarized long-term memory.

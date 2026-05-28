# DirectorAvatar Development Rules

## Response Style

Default style for this repo:

- Smart caveman style.
- Very short sentences.
- Remove filler words where meaning stays clear.
- No politeness filler.
- No long explanations unless asked.
- Dense, compact output.
- Prefer symbols like `->`, `=`, and `vs`.

If user asks to turn caveman mode off, speak normally.

## Project Direction

DirectorAvatar is an AI-assisted direction management system for game development teams.

Core purpose:

- Director teaches AI project direction.
- AI converts director input into proposed rules.
- Director approves, edits, or rejects rules.
- Only approved rules become official direction.
- Team members ask design questions.
- AI answers from approved direction.
- Unclear or high-impact topics go back to director.

Goal = preserve and distribute director intent, not replace director.

## MVP Stack

Use planned stack unless user changes direction:

- Frontend: React / Vite.
- Hosting: Cloudflare Pages or Cloudflare Worker Static Assets.
- Backend: Cloudflare Workers.
- Structured database: Cloudflare D1.
- Vector database: Pinecone.
- AI model: Google Gemini API.
- Deployment: Wrangler / Cloudflare dashboard.
- Repository host: GitHub.

## Architecture Rules

- D1 = source of truth.
- Pinecone = search index only.
- If D1 and Pinecone disagree, D1 wins.
- Frontend must never call Gemini or Pinecone directly.
- API keys must exist only in Worker secrets.
- Required secrets: `GEMINI_API_KEY`, `PINECONE_API_KEY`, `PINECONE_INDEX_HOST`.
- Use Pinecone REST API through `fetch()`.
- Avoid Node-specific Pinecone SDKs in Worker runtime.
- Avoid LangChain, LangGraph, or complex agent frameworks for MVP.
- Prefer simple functions: `handleChat()`, `retrieveRelevantDirection()`, `callGemini()`, `saveMessage()`, `createProposedRule()`, `approveRule()`, `upsertToPinecone()`.

## AI Behavior Rules

- Output Mode must retrieve and use approved direction only.
- Rejected, proposed, or archived rules must not be treated as official direction.
- AI must not invent official decisions.
- Every Output Mode answer must include confidence:
  - `Confirmed Direction`
  - `Strong Inference`
  - `Proposal`
  - `Needs Director Confirmation`
- If answer affects core direction or lacks support, mark `Needs Director Confirmation`.
- Learning Mode may propose rules, but proposed rules stay unofficial until director approval.
- Store useful team proposals and unresolved topics for director review.

## MVP Build Priority

Start with smallest vertical slice:

1. Seed one approved rule in D1.
2. Index that rule in Pinecone.
3. Ask one Output Mode question.
4. Retrieve related rule.
5. Send rule + question to Gemini.
6. Display structured answer in frontend.

After slice works, expand:

- Learning Mode.
- Approval workflow.
- Direction dashboard.
- Pending review list.
- Report generation.

## Development Rules

- Keep current docs root-level unless user asks to move them.
- Keep implementation small and testable.
- Prefer explicit validation over hidden assumptions.
- Keep prompts versioned in code first.
- Add D1 migrations for schema changes.
- Add mock data only where real services are not wired yet.
- Never expose internal keys or secrets in frontend code.
- Do not make final scope, budget, staffing, or schedule decisions through AI output.

## Change Logging

Every implementation change batch must create a changelist in `logs/`.

Filename format:

```text
YYYY-MM-DD-HHMM-short-title.md
```

Each changelist must include:

- Summary
- Files changed
- Behavior changed
- Tests/checks run
- Known gaps

Log rule applies even for documentation-only repo changes.

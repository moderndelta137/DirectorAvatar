# DirectorAvatar Project Status

## Direction

DirectorAvatar is an AI direction-management system for game teams.

Goal:

- Director teaches project direction.
- AI proposes direction rules.
- Director approves, edits, or rejects rules.
- Team asks design questions.
- AI answers using approved direction only.
- Unclear topics go to director review.

## Implementation Roadmap

Status legend:

- Done = implemented and checked locally.
- Current = next implementation target.
- Later = planned after core vertical slice works.

### Phase 0: Repo Rules And Local Scaffold

Status: Done.

- Create `AGENTS.md` with development rules.
- Create `logs/` and changelist rule.
- Scaffold React/Vite frontend.
- Scaffold Cloudflare Worker backend.
- Add `run-dev.bat` for local startup.
- Add local Wrangler config workaround through `XDG_CONFIG_HOME=.wrangler-config`.

### Phase 1: Local Vertical Slice

Status: Done.

- Add D1 schema and migrations.
- Add seed data migration.
- Wire Worker routes to D1.
- Wire frontend to Worker API.
- Add chat, rules, documents, review list, and reports endpoints.
- Add Gemini API call path with local no-key fallback.
- Add API Options modal for local testing keys and model choice.
- Add `data/` import script.
- Import uploaded `data/` documents as official D1 document database.
- Retrieve official D1 document chunks for chat context.
- Show concise answer first, with `Show detail` for reasoning and evidence.
- Add rule CSV export/import buttons for manual review and controlled D1 updates.
- Add editable Learning Mode approval queue for proposed rules.
- Add Learning Mode edits for already approved rules.
- Add multi-rule Learning Mode proposal creation from bullet lists.

### Phase 2: Learning Mode Approval Loop

Status: In progress.

Goal:

- Director asks AI to learn direction.
- AI proposes one or more direction rules.
- Proposed rules stay unofficial.
- Director can edit, approve, or reject.
- Approved rules become official Output Mode direction.

Tasks:

1. Parse Gemini Learning Mode response into proposed rule text. Done.
2. Store proposed rules in D1 with `status = proposed`. Done.
3. Show proposed rules in approval queue. Done.
4. Add rule edit form before approval. Done.
5. Approve rule -> set `status = approved`. Done.
6. Reject rule -> set `status = rejected`. Done.
7. Ensure Output Mode ignores proposed/rejected rules. Done.
8. Stop creating proposed rules when Gemini writes `None`. Done.
9. Improve multi-rule proposal handling. Done.
10. Add tests/smoke checks for proposed -> edit -> approved flow. Remaining.

### Phase 3: Pinecone Search Index

Status: Implemented, pending final live retrieval verification.

Goal:

- Pinecone improves retrieval.
- D1 remains source of truth.
- If Pinecone and D1 disagree, D1 wins.

Tasks:

1. Add embedding call path. Done.
2. Add Pinecone REST upsert for document chunks and approved rules. Done.
3. Add Pinecone REST query for chat retrieval. Done.
4. Fetch matched source records from D1 after Pinecone returns ids. Done.
5. Add fallback to D1 keyword search when Pinecone keys missing or query fails. Done.
6. Add reindex command or endpoint. Done.
7. Add smoke checks for indexed chunks and retrieval. Remaining.

### Phase 4: Output Mode Hardening

Status: Partially done.

Already done:

- Output answers use official D1 document chunks.
- Output answers include confidence labels.
- Answer UI shows summary, details, and evidence.

Remaining:

- Enforce stricter answer JSON/schema from Gemini.
- Improve confidence detection.
- Add "Needs Director Confirmation" review item creation for unsupported/high-impact answers.
- Add citation/evidence quality checks.
- Add empty-evidence behavior that refuses official decisions.

### Phase 5: Director Review Workspace

Status: Not started.

Tasks:

- Build stronger pending review list.
- Add unresolved topic records.
- Add director decision history.
- Add report generation UI.
- Add rule/document search UI.
- Add filters by source, status, confidence, and date.

### Phase 6: Production Readiness

Status: In progress.

Tasks:

- Replace local browser API key workflow with Worker secrets only.
- Configure real remote D1 database id in `wrangler.toml`. Done.
- Add auth.
- Add team/project separation.
- Add deploy workflow. Done for Cloudflare Worker primary deploy; GitHub Pages manual fallback exists.
- Add backup/export path.
- Add basic automated tests.

## Current Status

Done:

- Step 1: React/Vite frontend and Cloudflare Worker scaffold.
- Step 2: Static mock UI with mode switch, chat, approved rules, approval queue, and review list.
- Step 3: Worker mock API foundation.
- Step 4: D1 schema and migrations.
- Step 5: Worker routes wired to D1 for rules, chat records, review items, reports, and rule approval/rejection.
- Step 6: Frontend reads D1-backed API data and sends chat/approval requests through Worker.
- Step 7: Gemini REST integration added with local no-key fallback.
- Step 8: API Options modal added for browser-local Gemini/Pinecone keys, model selection, and connection probes.
- Step 9: `data/` folder imported as official D1 document database and chat prompts use relevant document chunks.
- Step 10: Chat response UI now shows concise answer first, with Show detail for reasoning and evidence.
- Step 11: Rules can be exported to CSV and imported back into D1 from the UI, with required ids, full-list sync deletion, and immediate D1 refresh after import.
- Step 12: Approval Queue now supports editing proposed rule title, category, and content before approval.
- Step 13: Learning Mode can edit approved rule title, category, and content.
- Step 14: Learning Mode can create multiple proposed rules from one bulleted `Proposed Learned Rule` response.
- Step 15: Pinecone REST reindex and query-time retrieval path added, using Gemini Embedding 2 at 768 dimensions with D1 keyword fallback.
- Step 16: GitHub Pages deployment workflow added for static frontend.
- Step 17: Cloudflare Worker deployment workflow and deployment guide added.
- Step 18: Worker now accepts either `DB` or `director_avatar` D1 binding name.
- Step 19: Remote Cloudflare Worker + D1 deployment completed and live app is available.
- Step 20: Chat now includes bounded recent conversation context, with Refresh and Enter/Ctrl+Enter composer behavior.
- Step 21: Added `deploy-cloudflare.bat` for one-command Cloudflare deployment.
- Step 22: Added incremental D1 document sync and incremental Pinecone vector sync.

Live app:

```text
https://director-avatar.steam-analyzer.workers.dev
```

Current mock API routes:

- `GET /api/health`
- `POST /api/chat`
- `POST /api/test-connection`
- `POST /api/pinecone/reindex`
- `GET /api/documents`
- `GET /api/rules`
- `POST /api/rules/:id/approve`
- `POST /api/rules/:id/reject`
- `POST /api/rules/:id`
- `GET /api/rules/export`
- `POST /api/rules/import`
- `GET /api/review-items`
- `POST /api/report`

Current D1 tables:

- `documents`
- `document_chunks`
- `rules`
- `decisions`
- `conversations`
- `messages`
- `team_proposals`
- `review_items`
- `reports`
- `pinecone_index_state`

Next:

1. Browser-test proposed/approved rule edit -> refresh persistence flow.
2. Browser-test conversation context, Refresh, Enter send, and Ctrl+Enter newline.
3. Test Pinecone reindex/retrieval with real Gemini + Pinecone keys.
4. Harden Output Mode confidence/review-item behavior.
5. Add auth or password gate before using sensitive production data.

## How To Resume

Read in this order:

1. `AGENTS.md`
2. `PROJECT_STATUS.md`
3. `Director_Avatar_Design_Document.md`
4. `Director_Avatar_Production_Plan.md`
5. Latest changelist in `logs/`

Then run:

```powershell
npm.cmd install --cache .\.npm-cache
npm.cmd run build:frontend
npm.cmd run check:worker
npm.cmd run dry:worker
npm.cmd run db:migrate:local
npm.cmd run db:tables:local
npm.cmd run db:counts:local
npm.cmd run data:import:local
```

For local manual testing:

```powershell
.\run-dev.bat
```

For Cloudflare deployment:

```powershell
.\deploy-cloudflare.bat
```

## Known Gaps

- Remote D1 exists and current binding in `wrangler.toml` is `director_avatar`; Worker also supports legacy `DB`.
- GitHub Pages deploys frontend only; Cloudflare Worker is now the primary deploy path.
- GitHub Pages API calls need repo variable `VITE_API_BASE_URL` set to deployed Worker origin.
- Pinecone is wired with Gemini Embedding 2 at 768 dimensions; final live retrieval quality still needs user verification.
- Chat answers use fallback only if Worker secret or browser-local Gemini key is missing.
- Output Mode uses Pinecone retrieval when Gemini/Pinecone keys exist; otherwise it falls back to D1 keyword-ranked retrieval.
- Frontend still uses local starter messages before live chat responses.
- Report screen navigation is not wired yet.
- Browser-local API keys are convenient for local testing, not production secret storage.
- Evidence uses Pinecone-matched D1 chunks when Pinecone retrieval succeeds; otherwise it uses keyword-ranked D1 chunks.
- D1 document import is now incremental by content hash and recursive under `data/`.
- Pinecone sync tracks indexed vectors in D1 and only updates changed docs/rules.
- Learning Mode creates multiple proposed rules only when Gemini uses bullet/numbered lines.
- Proposed/approved rule edit flow has build/type checks, but not browser smoke verification yet.
- Conversation context sends only the last 8 prior messages and caps each message to avoid prompt overload.
- CSV import treats the file as the full rule list: rows missing from the CSV are deleted from D1.

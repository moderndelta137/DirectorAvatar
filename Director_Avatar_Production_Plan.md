# Director Avatar AI Agent - Production Plan

## 1. Project Summary

## Current Implementation Snapshot

As of 2026-05-28, the MVP is running on Cloudflare Workers:

```text
https://director-avatar.steam-analyzer.workers.dev
```

Current implementation:

- React/Vite frontend.
- Cloudflare Worker API.
- Worker Static Assets for frontend hosting.
- Cloudflare D1 database with rules, conversations, messages, documents, document chunks, review items, reports, and related tables.
- Uploaded `data/` docs imported into D1 as official database.
- Gemini generation through Worker.
- Gemini Embedding 2 at 768 dimensions for Pinecone vectors.
- Pinecone REST reindex/query path.
- Incremental Pinecone sync for changed docs/rules.
- D1 keyword fallback when Pinecone is unavailable.
- Learning Mode proposed rule flow.
- Editable proposed rules and editable approved rules.
- CSV export/import for rules with full-list sync.
- Cloudflare Worker deployment workflow in GitHub Actions.
- GitHub Pages workflow kept manual-only as fallback.

This production plan describes how to build the MVP version of **Director Avatar**, an AI agent system that helps a game director teach, preserve, and distribute project direction to team members.

Selected stack:

| Area | Technology |
|---|---|
| Frontend | React / Vite, deployed with Worker Static Assets |
| Backend | Cloudflare Workers |
| Structured Database | Cloudflare D1 |
| Vector Database | Pinecone |
| AI Model | Google Gemini API from Google AI Studio |
| Repository | GitHub |
| Deployment Tool | Wrangler / GitHub Actions to Cloudflare |

---

## 2. Production Strategy

The project should be built in small, testable phases.

Recommended production order:

```text
Phase 0: Project setup
Phase 1: Static UI prototype
Phase 2: Worker API foundation
Phase 3: D1 database integration
Phase 4: Gemini chat integration
Phase 5: Learning Mode
Phase 6: Pinecone retrieval
Phase 7: Output Mode hardening
Phase 8: Review workflow
Phase 9: Report generation
Phase 10: Testing, security, and deployment polish
```

The first milestone should prove one thing:

> Can the agent answer team questions according to approved direction without inventing official decisions?

---

## 3. Phase 0 - Project Setup

### Goal

Create the repository, local development environment, Cloudflare project, and basic deployment pipeline.

### Tasks

- Create GitHub repository.
- Create Cloudflare account/project.
- Install local tools:
  - Node.js
  - npm / pnpm
  - Wrangler CLI
- Create Vite frontend project.
- Create Cloudflare Worker project.
- Create `.gitignore`.
- Create environment variable strategy.
- Prepare README.

### Suggested Repository Structure

```text
director-avatar/
  README.md
  package.json
  wrangler.toml

  frontend/
    index.html
    src/
      App.jsx
      components/
      styles/

  worker/
    src/
      index.ts
      routes/
      services/
      prompts/
      db/

  docs/
    Director_Avatar_Design_Document.md
    Director_Avatar_Production_Plan.md
```

### Deliverables

- GitHub repository created. Done.
- Local dev server running. Done.
- Frontend deployed through Cloudflare Worker assets. Done.
- Worker deployed to Cloudflare. Done.

### Estimated Effort

0.5-1 day.

---

## 4. Phase 1 - Static UI Prototype

### Goal

Build the frontend UI without real backend or AI logic.

### Main Screens

1. Chat Screen
2. Direction Dashboard
3. Rule Approval Screen
4. Pending Review Screen
5. Report Screen

### Core UI Components

```text
AppLayout
ModeSelector
ChatPanel
MessageBubble
ConfidenceBadge
DirectionContextPanel
RuleApprovalPanel
ReviewItemList
ReportViewer
```

### Chat Screen Layout

```text
+----------------------------------------------------+
| Director Avatar                                    |
+--------------+---------------------+---------------+
| Mode / Menu  | Chat                | Context       |
|              |                     |               |
| Learning     | User/AI messages    | Related rules |
| Output       | Input box           | Approval UI   |
+--------------+---------------------+---------------+
```

### Mock Data

Create mock objects for:

- Approved rules
- Proposed rules
- Chat messages
- Pending review items
- Reports

### Deliverables

- UI can switch between Learning Mode and Output Mode.
- Chat UI displays mock messages.
- Rule approval panel displays mock proposed rules.
- Dashboard displays mock counts.

### Estimated Effort

1-2 days.

---

## 5. Phase 2 - Worker API Foundation

### Goal

Create the backend API structure using Cloudflare Workers.

### Initial API Routes

```text
GET  /api/health
POST /api/chat
GET  /api/rules
POST /api/rules/:id/approve
POST /api/rules/:id/reject
GET  /api/review-items
POST /api/report
```

### Tasks

- Set up Worker routing.
- Add JSON request/response handling.
- Add CORS handling if frontend and API are separated.
- Add basic error handling.
- Add request logging.
- Return mock data first.

### Deliverables

- Frontend can call `/api/health`.
- Frontend can send message to `/api/chat` and receive mock answer.
- Error responses are consistent.

### Estimated Effort

1 day.

---

## 6. Phase 3 - Cloudflare D1 Integration

### Goal

Add structured storage for rules, conversations, messages, proposals, review items, and reports.

### Tasks

- Create D1 database.
- Bind D1 to Cloudflare Worker.
- Create migration files.
- Implement database access layer.
- Add seed data.
- Connect API routes to D1.

### D1 Tables

Required MVP tables:

```text
documents
document_chunks
rules
conversations
messages
team_proposals
review_items
reports
```

Optional but useful:

```text
decisions
prompt_versions
settings
```

### Migration Example

```sql
CREATE TABLE rules (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  status TEXT NOT NULL,
  category TEXT,
  source_conversation_id TEXT,
  created_by TEXT,
  approved_by TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### Deliverables

- D1 database created.
- Migrations applied.
- Rules can be listed from D1.
- Messages can be saved to D1.
- Proposed rules can be saved to D1.

### Estimated Effort

1-2 days.

---

## 7. Phase 4 - Gemini API Integration

### Goal

Connect the Worker backend to the Gemini API.

### Tasks

- Create Google AI Studio API key.
- Store key as Cloudflare Worker secret:

```text
GEMINI_API_KEY
```

- Implement `gemini.ts` service.
- Create model call function.
- Add prompt templates.
- Add timeout and error handling.
- Add basic response validation.

### Service Interface

```ts
async function callGemini(params: {
  systemPrompt: string;
  userMessage: string;
  context?: string;
}): Promise<string>;
```

### Deliverables

- `/api/chat` can return real Gemini response.
- Learning Mode and Output Mode use different system prompts.
- Gemini API key is never exposed to frontend.

### Estimated Effort

1-2 days.

---

## 8. Phase 5 - Learning Mode MVP

### Goal

Allow the director to teach the agent new direction and approve proposed rules.

### Tasks

- Implement Learning Mode prompt.
- Save director messages to D1.
- Generate proposed learned rule using Gemini.
- Save proposed rule to D1 with `status = proposed`.
- Show proposed rule in frontend.
- Add approve/edit/reject buttons.
- Update D1 status when director approves or rejects.

### Learning Mode Prompt Output

Required format:

```md
## Understanding

## Proposed Learned Rule

## Implications

## Risks

## Related Existing Direction

## Needs Approval

## Next Verification Question
```

### Deliverables

- Director can send message in Learning Mode.
- AI generates proposed rule.
- Proposed rule is saved.
- Director can approve, edit, or reject.
- Approved rules appear in dashboard.

### Estimated Effort

2-3 days.

---

## 9. Phase 6 - Pinecone Integration

### Goal

Add semantic retrieval using Pinecone.

### Tasks

- Create Pinecone account and index.
- Use Gemini Embedding 2 at 768 dimensions.
- Store Pinecone API key and index host as Worker secrets:

```text
PINECONE_API_KEY
PINECONE_INDEX_HOST
```

- Implement Pinecone REST API calls using `fetch()`.
- Implement embedding generation.
- Upsert active document chunks and approved rules into Pinecone.
- Query Pinecone from `/api/chat`.
- Resolve Pinecone ids back through D1 so D1 remains source of truth.

### Pinecone Metadata Design

```json
{
  "source_type": "rule",
  "source_id": "rule_001",
  "status": "approved",
  "category": "combat",
  "title": "Avoid reaction-heavy mechanics"
}
```

### Retrieval Flow

```text
1. Receive user question.
2. Generate Gemini Embedding 2 query vector.
3. Query Pinecone topK.
4. Load matching full records from D1.
5. Add retrieved context to Gemini prompt.
6. Fall back to D1 keyword search if Pinecone is unavailable.
```

### Deliverables

- Incremental sync inserts only changed active document chunks and changed approved rules into Pinecone.
- To rebuild from scratch, clear/recreate the Pinecone index and run `Sync Changed D1 Data`.
- Output Mode retrieves related rules and chunks from Pinecone.
- Frontend displays retrieved related direction.

### Estimated Effort

2-3 days.

---

## 10. Phase 7 - Output Mode MVP

### Goal

Allow team members to ask design questions and receive grounded answers.

### Tasks

- Implement Output Mode prompt.
- Retrieve relevant direction from Pinecone.
- Send retrieved direction to Gemini.
- Require confidence label in answer.
- Save question and answer to D1.
- Create review item if answer requires director confirmation.

### Output Mode Answer Format

```md
## Answer

## Reason

## Confidence
Confirmed Direction / Strong Inference / Proposal / Needs Director Confirmation

## Related Direction

## Risks

## Team Input Wanted

## Report to Director
```

### Deliverables

- Team member can ask question.
- AI answers based on retrieved approved direction.
- Answer includes confidence level.
- Needs-review answers are added to review list.

### Estimated Effort

2-3 days.

---

## 11. Phase 8 - Approval and Review Workflow

### Goal

Make the director review loop usable.

### Tasks

- Build pending review page.
- Show items requiring director confirmation.
- Allow director to convert a review item into a new rule or decision.
- Allow director to mark item as resolved.
- Allow director to archive old rules.
- Add simple filtering:
  - open
  - resolved
  - high priority
  - by category

### Deliverables

- Director can review unclear questions.
- Director can approve new rules from review items.
- Resolved items disappear from active queue.

### Estimated Effort

1-2 days.

---

## 12. Phase 9 - Report Generation

### Goal

Generate useful reports for the director.

### Report Types

1. Daily / weekly team question report
2. Team proposal report
3. Direction conflict report
4. Open decision report

### Tasks

- Load recent messages and proposals from D1.
- Send structured data to Gemini.
- Generate Markdown report.
- Save report to D1.
- Display report in frontend.

### Report Format

```md
# Director Avatar Report

## Summary

## Questions Answered

## Team Ideas

## Items Needing Director Decision

## Possible Direction Conflicts

## Suggested Next Actions
```

### Deliverables

- Director can press “Generate Report.”
- Report is saved and viewable later.

### Estimated Effort

1-2 days.

---

## 13. Phase 10 - Testing and Deployment Polish

### Goal

Make the MVP stable enough for real internal testing with non-sensitive or dummy project data.

### Tasks

- Add basic authentication or password gate.
- Add input length limits.
- Add API rate limits.
- Add loading and error UI.
- Add empty states.
- Add logging for failed Gemini/Pinecone calls.
- Add manual reindex endpoint.
- Test deployment from clean environment.
- Write setup documentation.
- Add auth/password gate before real sensitive use.

### Test Cases

#### Learning Mode Tests

- Director explains new direction.
- AI proposes rule.
- Director approves rule.
- Rule appears in dashboard.
- Rule is indexed in Pinecone.

#### Output Mode Tests

- Team asks question directly covered by approved rule.
- Team asks question that requires inference.
- Team asks question with no relevant rule.
- AI escalates unclear question to director.
- Team proposal is captured.

#### Safety Tests

- AI does not use rejected rules as official direction.
- AI does not invent confirmed direction.
- AI labels uncertainty clearly.
- API keys are not exposed in browser.

### Deliverables

- MVP deployed to Cloudflare.
- Setup guide written.
- Basic test checklist completed.

### Estimated Effort

2-3 days.

---

## 14. Suggested Timeline

### Fast Prototype Timeline

| Phase | Duration |
|---|---:|
| Phase 0: Setup | 0.5-1 day |
| Phase 1: Static UI | 1-2 days |
| Phase 2: Worker API | 1 day |
| Phase 3: D1 | 1-2 days |
| Phase 4: Gemini | 1-2 days |
| Phase 5: Learning Mode | 2-3 days |
| Phase 6: Pinecone | 2-3 days |
| Phase 7: Output Mode | 2-3 days |
| Phase 8: Review Workflow | 1-2 days |
| Phase 9: Reports | 1-2 days |
| Phase 10: Polish | 2-3 days |

Total estimate:

```text
14-24 working days
```

For a solo prototype with AI assistance, a rough clickable MVP may be possible in:

```text
5-10 working days
```

if the UI is kept simple and some features are mocked.

---

## 15. MVP Cut Line

If the project needs to be reduced, keep only these features:

```text
Must Have:
- Cloudflare Worker backend
- D1 rules table
- Gemini chat response
- Learning Mode proposed rule generation
- Manual approve/reject
- Output Mode grounded answer

Can Delay:
- Pinecone
- Reports
- Advanced dashboard
- Multi-user login
- Slack integration
```

However, since the selected architecture includes Pinecone, the recommended MVP should include at least basic Pinecone retrieval.

---

## 16. Implementation Notes

## 16.1 Start Without Complex Agent Frameworks

Do not start with LangChain, LangGraph, or a complex multi-agent framework unless necessary.

The MVP can be implemented with simple functions:

```text
handleChat()
retrieveRelevantDirection()
callGemini()
saveMessage()
createProposedRule()
approveRule()
upsertToPinecone()
```

This will be easier to debug.

---

## 16.2 Use Plain REST for Pinecone

Cloudflare Workers are not full Node.js servers. For better compatibility, use Pinecone REST API via `fetch()` instead of relying on a Node-specific SDK.

---

## 16.3 Keep Prompt Versions

Store prompt versions in code first.

Later, create a D1 table:

```sql
CREATE TABLE prompt_versions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);
```

This makes it easier to compare answer quality after prompt changes.

---

## 16.4 Source of Truth Rule

D1 should be the source of truth.

Pinecone should be treated as a search index.

If D1 and Pinecone disagree, D1 wins.

---

## 17. Development Checklist

### Environment

- [ ] GitHub repository created
- [ ] Cloudflare project created
- [ ] Wrangler installed
- [ ] Gemini API key created
- [ ] Pinecone index created
- [ ] Cloudflare D1 database created
- [ ] Worker secrets configured

### Frontend

- [ ] Main layout
- [ ] Mode selector
- [ ] Chat UI
- [ ] Direction panel
- [ ] Rule approval UI
- [ ] Review list
- [ ] Report viewer

### Backend

- [ ] Worker routing
- [ ] `/api/health`
- [ ] `/api/chat`
- [ ] `/api/rules`
- [ ] `/api/rules/:id/approve`
- [ ] `/api/rules/:id/reject`
- [ ] `/api/review-items`
- [ ] `/api/report`

### Database

- [ ] D1 migrations
- [ ] Rules table
- [ ] Conversations table
- [ ] Messages table
- [ ] Team proposals table
- [ ] Review items table
- [ ] Reports table

### AI

- [ ] Gemini service
- [ ] Learning Mode prompt
- [ ] Output Mode prompt
- [ ] Report prompt
- [ ] Response validation

### Pinecone

- [ ] Embedding generation
- [ ] Upsert approved rule
- [ ] Query related rules
- [ ] Metadata filters
- [ ] Manual reindex

### Testing

- [ ] Learning Mode happy path
- [ ] Output Mode confirmed direction answer
- [ ] Output Mode strong inference answer
- [ ] Needs director confirmation case
- [ ] Rejected rule not used
- [ ] API key not exposed

---

## 18. First Prototype Dataset

Use a fake or public game concept first, not internal project documents.

Example Director Bible seed:

```md
# Game Vision
A mobile co-op turn-based RPG inspired by classic 2D Final Fantasy and job-based party tactics.

# Creative Pillars
1. Readability before complexity.
2. Team discussion before reflex skill.
3. Job identity must be clear.
4. UI should be understandable during battle.

# Confirmed Decisions
- The game is fully turn-based, not ATB.
- Player actions usually resolve before enemy actions.
- Some actions can have special timing, such as fast heals or delayed magic.
- Characters have visible HP, MP/TP, job icon, and four main skill icons.

# Forbidden Directions
- Do not require real-time reflex input.
- Do not make enemy actions interrupt normal command selection.
- Do not overload the mobile battle UI.

# Open Questions
- Whether job change is allowed during battle.
- Whether combo actions should exist.
- Whether solo mode controls all characters directly.
```

---

## 19. Definition of Done for MVP

The MVP is complete when:

- Frontend is deployed on Cloudflare Worker assets.
- Worker API is deployed.
- D1 is connected and stores rules/messages/documents/chunks.
- Gemini can answer in both Learning Mode and Output Mode.
- Approved rules and active document chunks can be indexed in Pinecone through manual reindex.
- Output Mode retrieves relevant D1-backed context from Pinecone when configured.
- Director can approve or reject proposed rules.
- Review items are created for unclear questions.
- A basic report can be generated.
- Production API keys are stored as Cloudflare Worker secrets.

---

## 20. Recommended Next Step

Start with the smallest vertical slice:

```text
1. Create one Director Bible seed rule in D1.
2. Index that rule in Pinecone.
3. Ask one Output Mode question.
4. Retrieve the rule.
5. Send rule + question to Gemini.
6. Display structured answer in frontend.
```

This proves the full architecture:

```text
Frontend → Worker → D1 → Pinecone → Gemini → Frontend
```

After this vertical slice works, expand Learning Mode and the approval workflow.

# Director Avatar AI Agent - Design Document

## 1. Overview

### Current Implementation Snapshot

As of 2026-05-28, the working MVP is deployed on Cloudflare Workers with Worker Static Assets:

```text
https://director-avatar.steam-analyzer.workers.dev
```

Current implemented pieces:

- React/Vite frontend served by Cloudflare Worker assets.
- Cloudflare Worker API.
- Cloudflare D1 source of truth.
- Imported `data/` documents stored as D1 documents and chunks.
- Learning Mode chat with proposed rule creation.
- Proposed rules can be edited, approved, or rejected.
- Approved rules can be edited from Learning Mode.
- Rules can be exported/imported as CSV; CSV import is full-list sync.
- Output Mode uses approved direction only.
- Gemini generation through Worker.
- Gemini Embedding 2 at 768 dimensions for Pinecone vectors.
- Pinecone REST reindex/query path with D1 keyword fallback.
- Incremental Pinecone sync tracks indexed vectors in D1 and updates changed docs/rules only.
- GitHub stores code; Cloudflare is primary hosting/deploy target.

### 1.1 Product Name

**Director Avatar**

### 1.2 Concept

Director Avatar is an AI-assisted direction management system for game development teams.

The system allows a game director to gradually teach an AI agent the project's design direction, creative pillars, decision logic, and forbidden directions. Once trained and approved by the director, the agent can answer team members' questions, discuss ideas, and collect unresolved topics for later director review.

The system has two main modes:

1. **Learning Mode**
   - Used by the real director.
   - The agent asks questions, summarizes what it learned, and proposes new direction rules.
   - The director can approve, edit, or reject the proposed rules.

2. **Output Mode**
   - Used by team members.
   - The agent answers questions based on approved direction.
   - The agent clearly labels whether an answer is confirmed, inferred, proposed, or requires director confirmation.
   - The agent collects useful team proposals and reports them back to the director.

The goal is not to replace the director. The goal is to preserve and distribute the director's intent across the team.

---

## 2. Product Goals

### 2.1 Primary Goals

- Help team members understand the director's current design direction.
- Reduce repeated clarification questions to the director.
- Preserve design intent in a structured and searchable format.
- Allow the director to continuously train and correct the AI agent.
- Collect team ideas and unresolved questions for later review.
- Prevent the AI from inventing official decisions.

### 2.2 Non-Goals

- The system does not make final production decisions.
- The system does not approve feature scope by itself.
- The system does not replace direct communication with the director.
- The system does not act as a project management tool in the MVP.
- The system does not require fine-tuning in the first version.

---

## 3. Target Users

### 3.1 Game Director

Main responsibilities:

- Teach the agent the project direction.
- Approve, edit, or reject proposed rules.
- Review team ideas collected by the agent.
- Resolve unclear or conflicting direction.

### 3.2 Team Members

Includes planners, programmers, artists, animators, VFX artists, UI/UX designers, QA, producers, and other project staff.

Main use cases:

- Ask whether a proposed feature fits the direction.
- Clarify design priorities.
- Discuss implementation options.
- Submit ideas through the agent.
- Understand the reason behind previous decisions.

### 3.3 Admin / Maintainer

Main responsibilities:

- Manage API keys and deployment.
- Monitor system logs.
- Maintain database and vector index.
- Adjust prompts and retrieval settings.

---

## 4. Core User Stories

### 4.1 Learning Mode User Stories

#### US-001: Director teaches a new direction

As a director, I want to explain a design preference in casual language so that the agent can convert it into a structured rule.

Example:

> I want combat to be tactical, but not too reaction-heavy. Players should win by planning, not reflexes.

Expected agent output:

- Learned rule
- Implications
- Risks
- Related topics
- Approval request

#### US-002: Director approves a learned rule

As a director, I want to approve a proposed rule so that it becomes official direction.

#### US-003: Director edits a learned rule

As a director, I want to edit the agent's summary before approval so that the final rule accurately represents my intent.

#### US-004: Director rejects a learned rule

As a director, I want to reject a misunderstood rule so that it does not affect future answers.

#### US-005: Agent asks verification questions

As a director, I want the agent to ask edge-case questions so that hidden assumptions become explicit.

---

### 4.2 Output Mode User Stories

#### US-101: Team member asks a design question

As a team member, I want to ask whether an idea fits the director's direction so that I can proceed with more confidence.

#### US-102: Agent answers with confidence level

As a team member, I want to know whether the answer is confirmed or only inferred so that I understand how much authority the answer has.

#### US-103: Agent marks unclear topics

As a team member, I want the agent to identify when a question needs director confirmation so that important decisions are not made by mistake.

#### US-104: Team member proposes an idea

As a team member, I want to discuss an idea with the agent so that the idea can be evaluated and optionally reported to the director.

#### US-105: Director reviews collected team ideas

As a director, I want to see a list of team proposals and unresolved questions so that I can quickly respond to important issues.

---

## 5. System Modes

## 5.1 Learning Mode

Learning Mode is only for the director or authorized users.

### Purpose

- Extract direction from director conversations.
- Convert casual statements into structured rules.
- Identify implications, risks, and unclear areas.
- Generate verification questions.
- Save only director-approved rules as official direction.

### Learning Mode Output Format

```md
## Understanding
Short summary of what the agent thinks the director means.

## Proposed Learned Rule
A concise rule that may be added to the Director Bible.

## Implications
- Practical design implications.
- UI/UX implications.
- Implementation implications.

## Risks
- Possible negative side effects.
- Possible ambiguity.

## Related Existing Direction
- Related approved rules or decisions.

## Needs Approval
Yes / No

## Next Verification Question
A focused question to test the agent's understanding.
```

### Approval States

| State | Meaning |
|---|---|
| proposed | AI generated the rule, but it is not official. |
| approved | Director approved the rule. It can be used in Output Mode. |
| rejected | Director rejected the rule. It should not be used as direction. |
| archived | Old rule kept for history but no longer active. |

---

## 5.2 Output Mode

Output Mode is for team members.

### Purpose

- Answer questions based on approved direction.
- Explain the reasoning behind the answer.
- Separate confirmed direction from inference.
- Collect team ideas and unresolved questions.
- Avoid inventing official decisions.

### Output Mode Answer Format

```md
## Answer
Direct answer to the team member's question.

## Reason
Why this answer follows from the current direction.

## Confidence
Confirmed Direction / Strong Inference / Proposal / Needs Director Confirmation

## Related Direction
Relevant approved rules or decisions.

## Risks
Potential risks or tradeoffs.

## Team Input Wanted
What feedback would be useful from the team.

## Report to Director
Yes / No, with reason.
```

### Confidence Levels

| Level | Meaning | Agent Behavior |
|---|---|---|
| Confirmed Direction | The answer is directly supported by approved rules. | Can answer clearly. |
| Strong Inference | The answer follows from approved priorities but is not directly written. | Can recommend, but label as inference. |
| Proposal | The answer is a reasonable suggestion. | Present as an option, not official direction. |
| Needs Director Confirmation | The answer affects core direction or lacks support. | Do not decide. Escalate. |

---

## 6. Knowledge Design

## 6.1 Director Bible

The Director Bible is the central source of truth.

Recommended sections:

```md
# Game Vision

# Creative Pillars

# Design Priorities

# Confirmed Decisions

# Forbidden Directions

# Example Q&A

# Open Questions

# Glossary
```

### Example Creative Pillars

```md
1. Readability before complexity.
2. Team discussion before reflex skill.
3. Job identity must be clear.
4. UI should be understandable during battle.
```

### Example Forbidden Directions

```md
- Do not make the battle system ATB-based.
- Do not require real-time reaction from all players.
- Do not hide essential battle information.
```

---

## 6.2 Decision Log

The decision log stores individual approved decisions.

Example:

```json
{
  "id": "decision_001",
  "title": "Flexible player action order",
  "summary": "Players can act in flexible order to encourage discussion.",
  "status": "approved",
  "source": "Learning Mode",
  "created_at": "2026-05-22T00:00:00Z"
}
```

---

## 6.3 Team Proposal Log

The proposal log stores ideas from team members.

Example:

```json
{
  "id": "proposal_001",
  "content": "Add two-character combo actions between jobs.",
  "alignment": "High",
  "risk": "May increase UI complexity.",
  "needs_director_review": true
}
```

---

## 7. Technical Architecture

## 7.1 Selected Stack

| Area | Tool |
|---|---|
| Frontend hosting | Cloudflare Pages or Cloudflare Workers Static Assets |
| Backend | Cloudflare Workers |
| Structured database | Cloudflare D1 |
| Vector database | Pinecone |
| AI model | Google Gemini API via Google AI Studio key |
| Repository | GitHub |
| Deployment | Cloudflare CI/CD or Wrangler |

Current deployment choice:

```text
Frontend hosting: Cloudflare Workers Static Assets
Backend: Cloudflare Worker
Repository: GitHub
Primary deploy: Wrangler / GitHub Actions to Cloudflare
GitHub Pages: manual fallback only
```

---

## 7.2 High-Level Architecture

```text
Browser / Frontend
  |
  | HTTPS
  v
Cloudflare Worker
  |
  | Structured data
  v
Cloudflare D1
  |
  | Semantic retrieval
  v
Pinecone
  |
  | AI generation
  v
Gemini API
```

---

## 7.3 Responsibility Separation

### Frontend

Responsible for:

- Chat UI
- Mode switch
- Rule approval panel
- Direction dashboard
- Pending review list
- Report viewer

Not responsible for:

- Calling Gemini directly
- Calling Pinecone directly
- Storing API keys
- Making final AI decisions

### Cloudflare Worker

Responsible for:

- API routing
- Authentication or access control
- Prompt construction
- Gemini API calls
- Pinecone search and upsert
- D1 read/write operations
- Output validation
- Logging

### Cloudflare D1

Responsible for:

- Rules
- Decisions
- Official imported documents
- Document chunks
- Chat logs
- Team proposals
- Pending review items
- Reports
- Version history

### Pinecone

Responsible for:

- Semantic search over approved direction
- Semantic search over official document chunks
- Retrieval of related approved rules for AI context

Pinecone is not source of truth. Pinecone stores ids and vectors. Worker resolves Pinecone ids back through D1 before using context. D1 table `pinecone_index_state` tracks indexed vector ids and source content hashes for incremental sync.

### Gemini API

Responsible for:

- Natural language understanding
- Summarization
- Reasoning
- Answer generation
- Report generation
- Conflict detection

---

## 8. Data Flow

## 8.1 Learning Mode Flow

```text
1. Director sends message.
2. Worker stores message in D1.
3. Worker retrieves related existing rules and document chunks from Pinecone when available, otherwise from D1 keyword search.
4. Worker sends director message + related context to Gemini.
5. Gemini returns proposed learned rule.
6. Worker stores proposed rule in D1 with status = proposed.
7. Frontend displays proposed rule.
8. Director approves, edits, or rejects.
9. If approved:
   - D1 rule status changes to approved.
   - Rule becomes official direction.
   - Pinecone receives it on the next manual reindex.
```

---

## 8.2 Output Mode Flow

```text
1. Team member sends question.
2. Worker stores question in D1.
3. Worker creates embedding for the question.
4. Worker queries Pinecone for related approved direction and official document chunks when configured.
5. Worker retrieves full D1 records for matched Pinecone ids.
6. Worker sends question + retrieved direction to Gemini.
7. Gemini returns structured answer with confidence level.
8. Worker validates and stores answer in D1.
9. If answer needs director review, Worker creates pending review item.
10. Frontend displays answer.
```

---

## 8.3 Report Flow

```text
1. Director requests report.
2. Worker loads recent questions, proposals, and review items from D1.
3. Worker sends data to Gemini.
4. Gemini generates report.
5. Worker stores report in D1.
6. Frontend displays report.
```

---

## 9. Database Design

## 9.1 D1 Tables

### rules

Stores proposed, approved, rejected, and archived rules.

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

### documents

Stores official imported project documents.

### document_chunks

Stores searchable chunks derived from official imported documents.

### decisions

Stores approved design decisions.

```sql
CREATE TABLE decisions (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  rationale TEXT,
  status TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### conversations

Stores chat sessions.

```sql
CREATE TABLE conversations (
  id TEXT PRIMARY KEY,
  mode TEXT NOT NULL,
  user_role TEXT NOT NULL,
  title TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### messages

Stores user and AI messages.

```sql
CREATE TABLE messages (
  id TEXT PRIMARY KEY,
  conversation_id TEXT NOT NULL,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (conversation_id) REFERENCES conversations(id)
);
```

### team_proposals

Stores ideas and proposals from team members.

```sql
CREATE TABLE team_proposals (
  id TEXT PRIMARY KEY,
  source_message_id TEXT,
  content TEXT NOT NULL,
  alignment TEXT,
  risk TEXT,
  needs_director_review INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### review_items

Stores items that need director confirmation.

```sql
CREATE TABLE review_items (
  id TEXT PRIMARY KEY,
  source_type TEXT NOT NULL,
  source_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'normal',
  status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
```

### reports

Stores generated reports.

```sql
CREATE TABLE reports (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  period_start TEXT,
  period_end TEXT,
  created_at TEXT NOT NULL
);
```

---

## 9.2 Pinecone Metadata

Each vector entry should include metadata.

Example:

```json
{
  "id": "rule_001",
  "values": [0.01, 0.23, -0.11],
  "metadata": {
    "source_type": "rule",
    "source_id": "rule_001",
    "status": "approved",
    "category": "combat",
    "title": "Avoid reaction-heavy mechanics"
  }
}
```

Only approved direction should be used for normal Output Mode retrieval.

---

## 10. API Design

## 10.1 POST /api/chat

Used for both Learning Mode and Output Mode.

Request:

```json
{
  "mode": "learning",
  "userRole": "director",
  "conversationId": "conv_001",
  "message": "I want combat to be tactical but not reaction-heavy."
}
```

Response:

```json
{
  "answer": "...",
  "confidence": "Proposal",
  "proposedRuleId": "rule_001",
  "needsDirectorReview": true
}
```

---

## 10.2 POST /api/rules/:id/approve

Approves a proposed rule.

Request:

```json
{
  "editedTitle": "Avoid reaction-heavy mechanics",
  "editedContent": "The game should avoid mechanics that require real-time reflex skill as a core success condition."
}
```

Response:

```json
{
  "success": true,
  "ruleId": "rule_001",
  "status": "approved"
}
```

---

## 10.3 POST /api/rules/:id/reject

Rejects a proposed rule.

---

## 10.4 GET /api/review-items

Returns unresolved items requiring director review.

---

## 10.5 POST /api/report

Generates a report from recent questions and proposals.

---

## 10.6 POST /api/pinecone/reindex

Syncs the Pinecone index from active D1 document chunks and approved D1 rules.

Default behavior is incremental:

- changed documents are re-embedded
- changed approved rules are re-embedded
- removed documents/rules delete stale vector ids

To rebuild from scratch, clear/recreate the Pinecone index and run `Sync Changed D1 Data`.

---

## 10.7 GET /api/rules/export

Exports all D1 rules as CSV.

---

## 10.8 POST /api/rules/import

Imports rules from CSV. The CSV is treated as the full rule list:

- matching ids are updated
- new ids are inserted
- missing ids are deleted from D1

---

## 11. Prompt Design

## 11.1 Learning Mode System Prompt

```text
You are not the director.
You are an assistant trying to understand the director's game direction.

Your job:
- Ask focused questions.
- Summarize what you learned.
- Identify implications and risks.
- Ask for approval before saving new direction.
- Never treat unapproved statements as official direction.
- Use existing approved direction as context.

Output format:
1. Understanding
2. Proposed Learned Rule
3. Implications
4. Risks
5. Related Existing Direction
6. Needs Approval
7. Next Verification Question
```

---

## 11.2 Output Mode System Prompt

```text
You are the Director Avatar.

Your job:
- Answer according to approved direction only.
- Clearly separate confirmed direction from inference.
- Never invent official decisions.
- Collect useful team ideas.
- Mark unclear topics for director review.
- Do not make final scope, schedule, budget, or staffing commitments.

Confidence levels:
- Confirmed Direction
- Strong Inference
- Proposal
- Needs Director Confirmation

Output format:
1. Answer
2. Reason
3. Confidence
4. Related Direction
5. Risks
6. Team Input Wanted
7. Report to Director
```

---

## 12. Frontend Design

## 12.1 Main Layout

```text
+------------------------------------------------------+
| Header: Director Avatar                              |
+------------------+-------------------+---------------+
| Left Panel       | Center Chat       | Right Panel   |
| - Mode Switch    | - Messages        | - Retrieved   |
| - User Role      | - Input Box       |   Direction   |
| - Review Count   | - Send Button     | - Approval UI |
+------------------+-------------------+---------------+
```

---

## 12.2 Main Screens

### Chat Screen

- Mode selector: Learning / Output
- Chat messages
- Input field
- Answer confidence label
- Related direction list

### Direction Dashboard

- Approved rules
- Proposed rules
- Rejected rules
- Open questions
- Conflicts
- Pending review items

### Rule Approval Screen

- Proposed rule title
- Proposed rule content
- Implications
- Risks
- Edit field
- Approve button
- Reject button

### Report Screen

- Questions answered
- Team ideas collected
- Items requiring director decision
- Possible direction conflicts

---

## 13. Security and Access Control

## 13.1 API Key Safety

Gemini and Pinecone API keys must only exist in Cloudflare Worker secrets.

Never expose API keys to frontend JavaScript.

Required secrets:

```text
GEMINI_API_KEY
PINECONE_API_KEY
PINECONE_INDEX_HOST
```

---

## 13.2 User Roles

MVP can use a simple password or internal access token.

Later version should support:

| Role | Permissions |
|---|---|
| Director | Full access, approve rules, generate reports. |
| Team Member | Ask questions, submit proposals. |
| Admin | Manage system settings and reindex knowledge. |

---

## 14. Evaluation Design

The system should be tested with fixed design questions.

Example test cases:

```md
Q: Can the combat system use ATB?
Expected: No, if forbidden by approved direction.

Q: Can parry timing exist as optional mastery content?
Expected: Possibly yes, but not as a required core mechanic.

Q: Can UI hide enemy intent for surprise?
Expected: Usually no, if readability is prioritized.
```

Evaluation criteria:

- Did the agent use approved rules?
- Did the agent avoid inventing official direction?
- Did the agent label confidence correctly?
- Did the agent escalate unclear questions?
- Did the agent preserve room for team ideas?

---

## 15. Risks and Mitigations

| Risk | Mitigation |
|---|---|
| Agent invents official decisions | Require confidence labels and approved-only retrieval. |
| Team treats AI answer as final authority | Use clear wording: “Based on current approved direction.” |
| Director Bible becomes messy | Use approval workflow and categories. |
| Pinecone returns irrelevant context | Add metadata filters and improve chunking. |
| Cost increases | Use cheaper model for summarization and limit retrieved context. |
| Sensitive project data leaks | Use private deployment, strict access control, and avoid sending unnecessary internal data. |
| Old direction conflicts with new direction | Add archived status and conflict detection. |

---

## 16. MVP Scope

## 16.1 MVP Features

- Cloudflare-hosted frontend
- Cloudflare Worker backend
- D1 database
- Pinecone semantic search
- Gemini API integration
- Learning Mode chat
- Output Mode chat
- Proposed rule generation
- Rule approval/rejection
- Basic direction dashboard
- Pending review list
- Manual report generation

## 16.2 Out of Scope for MVP

- Fine-tuning
- Real-time multi-user collaboration
- Full enterprise login system
- Slack/Teams integration
- Automatic Confluence sync
- Advanced analytics
- Multi-project support

---

## 17. Success Criteria

The MVP is successful if:

- The director can teach at least 20 direction rules.
- Team members can ask 30 test questions and receive useful answers.
- At least 80% of answers correctly label confidence.
- The agent does not present unapproved rules as official direction.
- The director finds the review report useful.
- The system can be deployed and updated without manual server management.

---

## 18. Future Expansion

Possible later features:

- Slack or Teams bot integration
- Confluence import/export
- Git-based Director Bible version control
- Multi-project support
- Advanced user authentication
- Evaluation dashboard
- Prompt version comparison
- Conflict detection between old and new decisions
- Auto-generated design FAQ
- Meeting note ingestion
- Director style tuning

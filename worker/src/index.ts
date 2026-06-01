export interface Env {
  ASSETS?: Fetcher;
  DB?: D1Database;
  director_avatar?: D1Database;
  GEMINI_API_KEY?: string;
  GEMINI_MODEL?: string;
  PINECONE_API_KEY?: string;
  PINECONE_INDEX_HOST?: string;
}

type Confidence =
  | "Confirmed Direction"
  | "Strong Inference"
  | "Proposal"
  | "Needs Director Confirmation";

type RuleStatus = "approved" | "proposed" | "rejected" | "archived";
type Mode = "learning" | "output";
type UserRole = "director" | "team_member" | "admin";

interface RuleRow {
  id: string;
  title: string;
  content: string;
  status: RuleStatus;
  category: string | null;
  source_document_id: string | null;
  source_chunk_id: string | null;
  source_conversation_id: string | null;
  created_by: string | null;
  approved_by: string | null;
  created_at: string;
  updated_at: string;
}

interface DocumentRow {
  id: string;
  title: string;
  source_path: string | null;
  content_hash: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  chunk_count: number;
}

interface DocumentChunkRow {
  id: string;
  document_id: string;
  chunk_index: number;
  heading: string | null;
  content: string;
  token_estimate: number | null;
  status: string;
  created_at: string;
  updated_at: string;
  title: string;
  source_path: string | null;
}

interface ReviewItemRow {
  id: string;
  source_type: string;
  source_id: string;
  title: string;
  content: string;
  priority: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface MessageRow {
  id: string;
  conversation_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  confidence: Confidence | null;
  created_at: string;
}

interface PineconeIndexStateRow {
  vector_id: string;
  source_type: "document" | "rule";
  source_id: string;
  content_hash: string;
  updated_at: string;
}

interface ReportRow {
  id: string;
  title: string;
  content: string;
  period_start: string | null;
  period_end: string | null;
  created_at: string;
}

interface ChatAnswer {
  answer: string;
  summary: string;
  details: string;
  evidence: Array<{
    title: string;
    sourcePath: string | null;
    heading: string | null;
    excerpt: string;
  }>;
  confidence: Confidence;
  needsDirectorReview: boolean;
  relatedDirection: ReturnType<typeof toRule>[];
  echo: string;
  aiProvider: "gemini" | "fallback";
  proposalCandidate?: ProposalCandidate | null;
}

interface ProposalCandidate {
  title: string;
  content: string;
}

interface ApiOptions {
  geminiApiKey?: string;
  geminiModel?: string;
  pineconeApiKey?: string;
  pineconeIndexHost?: string;
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
}

interface GeminiEmbeddingResponse {
  embedding?: {
    values?: number[];
  };
}

interface PineconeQueryResponse {
  matches?: Array<{
    id?: string;
    score?: number;
  }>;
}

const confidenceLevels: Confidence[] = [
  "Confirmed Direction",
  "Strong Inference",
  "Proposal",
  "Needs Director Confirmation"
];

const geminiBaseUrl = "https://generativelanguage.googleapis.com/v1beta/models";
const ruleCsvColumns = [
  "id",
  "title",
  "content",
  "status",
  "category",
  "source_document_id",
  "source_chunk_id",
  "source_conversation_id",
  "created_by",
  "approved_by",
  "created_at",
  "updated_at"
];
const ruleStatuses: RuleStatus[] = ["proposed", "approved", "rejected", "archived"];

const corsHeaders = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET,POST,OPTIONS",
  "access-control-allow-headers": "content-type"
};

const json = (body: unknown, init: ResponseInit = {}) =>
  new Response(JSON.stringify(body, null, 2), {
    ...init,
    headers: {
      ...corsHeaders,
      "content-type": "application/json; charset=utf-8",
      ...init.headers
    }
  });

const csv = (content: string, filename: string) =>
  new Response(content, {
    headers: {
      ...corsHeaders,
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`
    }
  });

const notFound = () =>
  json(
    {
      ok: false,
      error: "Not found"
    },
    { status: 404 }
  );

const methodNotAllowed = () =>
  json(
    {
      ok: false,
      error: "Method not allowed"
    },
    { status: 405 }
  );

const dbUnavailable = () =>
  json(
    {
      ok: false,
      error: "D1 database binding is unavailable"
    },
    { status: 503 }
  );

function getDb(env: Env) {
  return env.DB ?? env.director_avatar ?? null;
}

async function readJson(request: Request): Promise<Record<string, unknown>> {
  const contentType = request.headers.get("content-type") ?? "";

  if (!contentType.includes("application/json")) {
    return {};
  }

  const body = await request.json();
  return body && typeof body === "object" && !Array.isArray(body)
    ? (body as Record<string, unknown>)
    : {};
}

function asMode(value: unknown): Mode {
  return value === "learning" ? "learning" : "output";
}

function asUserRole(value: unknown, mode: Mode): UserRole {
  if (value === "director" || value === "team_member" || value === "admin") {
    return value;
  }

  return mode === "learning" ? "director" : "team_member";
}

function asOptionalString(value: unknown): string | null {
  return typeof value === "string" && value.trim() ? value.trim() : null;
}

function readApiOptions(body: Record<string, unknown>): ApiOptions {
  const raw = body.apiOptions;

  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }

  const options = raw as Record<string, unknown>;

  return {
    geminiApiKey: asOptionalString(options.geminiApiKey) ?? undefined,
    geminiModel: asOptionalString(options.geminiModel) ?? undefined,
    pineconeApiKey: asOptionalString(options.pineconeApiKey) ?? undefined,
    pineconeIndexHost: normalizePineconeHost(
      asOptionalString(options.pineconeIndexHost)
    )
  };
}

function normalizePineconeHost(host: string | null) {
  if (!host) {
    return undefined;
  }

  return host.startsWith("http://") || host.startsWith("https://")
    ? host
    : `https://${host}`;
}

function toRule(row: RuleRow) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    status: row.status,
    category: row.category,
    sourceDocumentId: row.source_document_id,
    sourceChunkId: row.source_chunk_id,
    sourceConversationId: row.source_conversation_id,
    createdBy: row.created_by,
    approvedBy: row.approved_by,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function escapeCsvCell(value: string | null | undefined) {
  const text = value ?? "";
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function parseCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      cell += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      row.push(cell);
      cell = "";
      continue;
    }

    if ((char === "\n" || char === "\r") && !inQuotes) {
      if (char === "\r" && next === "\n") {
        index += 1;
      }

      row.push(cell);
      if (row.some((value) => value.trim())) {
        rows.push(row);
      }
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  row.push(cell);
  if (row.some((value) => value.trim())) {
    rows.push(row);
  }

  return rows;
}

function csvRowToRule(headers: string[], row: string[], index: number) {
  const values = new Map<string, string>();

  headers.forEach((header, headerIndex) => {
    values.set(normalizeCsvHeader(header), row[headerIndex]?.trim() ?? "");
  });

  const id = values.get("id") ?? "";
  const status = values.get("status") as RuleStatus | undefined;

  if (!id) {
    throw new Error(`Row ${index}: id is required so CSV edits update saved rules`);
  }

  if (!status || !ruleStatuses.includes(status)) {
    throw new Error(
      `Row ${index}: status must be one of ${ruleStatuses.join(", ")}`
    );
  }

  const title = values.get("title") ?? "";
  const content = values.get("content") ?? "";

  if (!title || !content) {
    throw new Error(`Row ${index}: title and content are required`);
  }

  return {
    id,
    title,
    content,
    status,
    category: values.get("category") || null,
    sourceDocumentId: values.get("source_document_id") || null,
    sourceChunkId: values.get("source_chunk_id") || null,
    sourceConversationId: values.get("source_conversation_id") || null,
    createdBy: values.get("created_by") || null,
    approvedBy: status === "approved" ? values.get("approved_by") || "director" : null,
    createdAt: values.get("created_at") || now(),
    updatedAt: now()
  };
}

function normalizeCsvHeader(header: string) {
  return header.replace(/^\uFEFF/, "").trim().toLowerCase();
}

function toReviewItem(row: ReviewItemRow) {
  return {
    id: row.id,
    sourceType: row.source_type,
    sourceId: row.source_id,
    title: row.title,
    content: row.content,
    priority: row.priority,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function toDocument(row: DocumentRow) {
  return {
    id: row.id,
    title: row.title,
    sourcePath: row.source_path,
    contentHash: row.content_hash,
    status: row.status,
    chunkCount: row.chunk_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

function toReport(row: ReportRow) {
  return {
    id: row.id,
    title: row.title,
    content: row.content,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    createdAt: row.created_at
  };
}

async function listRules(db: D1Database, status: string | null) {
  const query = status
    ? db
        .prepare(
          "SELECT * FROM rules WHERE status = ? ORDER BY updated_at DESC, title ASC"
        )
        .bind(status)
    : db.prepare("SELECT * FROM rules ORDER BY updated_at DESC, title ASC");

  const result = await query.all<RuleRow>();
  return (result.results ?? []).map(toRule);
}

async function exportRulesCsv(db: D1Database) {
  const rules = await listRules(db, null);
  const rows = [
    ruleCsvColumns.join(","),
    ...rules.map((rule) =>
      [
        rule.id,
        rule.title,
        rule.content,
        rule.status,
        rule.category,
        rule.sourceDocumentId,
        rule.sourceChunkId,
        rule.sourceConversationId,
        rule.createdBy,
        rule.approvedBy,
        rule.createdAt,
        rule.updatedAt
      ]
        .map(escapeCsvCell)
        .join(",")
    )
  ];

  return rows.join("\r\n");
}

async function importRulesCsv(db: D1Database, text: string) {
  const rows = parseCsv(text);

  if (!rows.length) {
    throw new Error("CSV must include a header row");
  }

  const headers = rows[0].map(normalizeCsvHeader);
  const missingColumns = ["id", "title", "content", "status"].filter(
    (column) => !headers.includes(column)
  );

  if (missingColumns.length) {
    throw new Error(`CSV missing required columns: ${missingColumns.join(", ")}`);
  }

  let imported = 0;
  const importedIds: string[] = [];

  for (let index = 1; index < rows.length; index += 1) {
    const rule = csvRowToRule(headers, rows[index], index + 1);

    await db
      .prepare(
        `INSERT INTO rules (
          id, title, content, status, category, source_document_id,
          source_chunk_id, source_conversation_id, created_by, approved_by,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          title = excluded.title,
          content = excluded.content,
          status = excluded.status,
          category = excluded.category,
          source_document_id = excluded.source_document_id,
          source_chunk_id = excluded.source_chunk_id,
          source_conversation_id = excluded.source_conversation_id,
          created_by = excluded.created_by,
          approved_by = excluded.approved_by,
          updated_at = excluded.updated_at`
      )
      .bind(
        rule.id,
        rule.title,
        rule.content,
        rule.status,
        rule.category,
        rule.sourceDocumentId,
        rule.sourceChunkId,
        rule.sourceConversationId,
        rule.createdBy,
        rule.approvedBy,
        rule.createdAt,
        rule.updatedAt
      )
      .run();

    imported += 1;
    importedIds.push(rule.id);
  }

  let deleted = 0;

  if (importedIds.length) {
    const placeholders = importedIds.map(() => "?").join(", ");
    const result = await db
      .prepare(`DELETE FROM rules WHERE id NOT IN (${placeholders})`)
      .bind(...importedIds)
      .run();
    deleted = result.meta?.changes ?? 0;
  } else {
    const result = await db.prepare("DELETE FROM rules").run();
    deleted = result.meta?.changes ?? 0;
  }

  return { imported, deleted };
}

async function getRule(db: D1Database, id: string) {
  const row = await db
    .prepare("SELECT * FROM rules WHERE id = ?")
    .bind(id)
    .first<RuleRow>();

  return row ? toRule(row) : null;
}

async function updateRuleStatus(
  db: D1Database,
  id: string,
  status: RuleStatus,
  approvedBy: string | null
) {
  const existing = await getRule(db, id);

  if (!existing) {
    return null;
  }

  await db
    .prepare(
      "UPDATE rules SET status = ?, approved_by = ?, updated_at = ? WHERE id = ?"
    )
    .bind(status, status === "approved" ? approvedBy ?? "director" : null, now(), id)
    .run();

  return getRule(db, id);
}

async function updateRuleDetails(
  db: D1Database,
  id: string,
  body: Record<string, unknown>
) {
  const existing = await getRule(db, id);

  if (!existing) {
    return null;
  }

  const title = asOptionalString(body.title);
  const content = asOptionalString(body.content);
  const category = asOptionalString(body.category);
  const status = asOptionalString(body.status) as RuleStatus | null;

  if (!title || !content) {
    throw new Error("Rule title and content are required");
  }

  if (status && !ruleStatuses.includes(status)) {
    throw new Error(`Rule status must be one of ${ruleStatuses.join(", ")}`);
  }

  const nextStatus = status ?? existing.status;

  await db
    .prepare(
      "UPDATE rules SET title = ?, content = ?, category = ?, status = ?, approved_by = ?, updated_at = ? WHERE id = ?"
    )
    .bind(
      title,
      content,
      category,
      nextStatus,
      nextStatus === "approved" ? existing.approvedBy ?? "director" : null,
      now(),
      id
    )
    .run();

  return getRule(db, id);
}

async function listReviewItems(db: D1Database) {
  const result = await db
    .prepare(
      "SELECT * FROM review_items WHERE status = 'open' ORDER BY CASE priority WHEN 'high' THEN 0 WHEN 'normal' THEN 1 ELSE 2 END, created_at DESC"
    )
    .all<ReviewItemRow>();

  return (result.results ?? []).map(toReviewItem);
}

async function listApprovedRules(db: D1Database) {
  const result = await db
    .prepare(
      "SELECT * FROM rules WHERE status = 'approved' ORDER BY updated_at DESC, title ASC"
    )
    .all<RuleRow>();

  return (result.results ?? []).map(toRule);
}

async function listDocuments(db: D1Database) {
  const result = await db
    .prepare(
      "SELECT d.*, COUNT(c.id) AS chunk_count FROM documents d LEFT JOIN document_chunks c ON c.document_id = d.id WHERE d.status = 'active' GROUP BY d.id ORDER BY d.title ASC"
    )
    .all<DocumentRow>();

  return (result.results ?? []).map(toDocument);
}

async function listActiveDocumentRows(db: D1Database) {
  const result = await db
    .prepare("SELECT * FROM documents WHERE status = 'active' ORDER BY title ASC")
    .all<DocumentRow>();

  return result.results ?? [];
}

async function listRelevantDocumentChunks(db: D1Database, query: string) {
  const result = await db
    .prepare(
      "SELECT c.*, d.title, d.source_path FROM document_chunks c JOIN documents d ON d.id = c.document_id WHERE c.status = 'active' AND d.status = 'active' ORDER BY d.title ASC, c.chunk_index ASC"
    )
    .all<DocumentChunkRow>();
  const chunks = result.results ?? [];
  const terms = Array.from(
    new Set(
      query
        .toLowerCase()
        .split(/[^a-z0-9]+/)
        .filter((term) => term.length >= 3)
    )
  );

  return chunks
    .map((chunk) => ({
      chunk,
      score: scoreChunk(chunk, terms)
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10)
    .map(({ chunk }) => chunk);
}

async function listAllActiveDocumentChunks(db: D1Database) {
  const result = await db
    .prepare(
      "SELECT c.*, d.title, d.source_path FROM document_chunks c JOIN documents d ON d.id = c.document_id WHERE c.status = 'active' AND d.status = 'active' ORDER BY d.title ASC, c.chunk_index ASC"
    )
    .all<DocumentChunkRow>();

  return result.results ?? [];
}

async function listActiveDocumentChunksByDocumentIds(db: D1Database, ids: string[]) {
  if (!ids.length) {
    return [];
  }

  const placeholders = ids.map(() => "?").join(", ");
  const result = await db
    .prepare(
      `SELECT c.*, d.title, d.source_path FROM document_chunks c JOIN documents d ON d.id = c.document_id WHERE c.document_id IN (${placeholders}) AND c.status = 'active' AND d.status = 'active' ORDER BY d.title ASC, c.chunk_index ASC`
    )
    .bind(...ids)
    .all<DocumentChunkRow>();

  return result.results ?? [];
}

async function getDocumentChunksByIds(db: D1Database, ids: string[]) {
  if (!ids.length) {
    return [];
  }

  const placeholders = ids.map(() => "?").join(", ");
  const result = await db
    .prepare(
      `SELECT c.*, d.title, d.source_path FROM document_chunks c JOIN documents d ON d.id = c.document_id WHERE c.id IN (${placeholders}) AND c.status = 'active' AND d.status = 'active'`
    )
    .bind(...ids)
    .all<DocumentChunkRow>();
  const chunks = result.results ?? [];

  return ids
    .map((id) => chunks.find((chunk) => chunk.id === id))
    .filter((chunk): chunk is DocumentChunkRow => Boolean(chunk));
}

async function getApprovedRulesByIds(db: D1Database, ids: string[]) {
  if (!ids.length) {
    return [];
  }

  const placeholders = ids.map(() => "?").join(", ");
  const result = await db
    .prepare(
      `SELECT * FROM rules WHERE id IN (${placeholders}) AND status = 'approved'`
    )
    .bind(...ids)
    .all<RuleRow>();
  const rules = (result.results ?? []).map(toRule);

  return ids
    .map((id) => rules.find((rule) => rule.id === id))
    .filter((rule): rule is ReturnType<typeof toRule> => Boolean(rule));
}

function scoreChunk(chunk: DocumentChunkRow, terms: string[]) {
  const haystack = `${chunk.title} ${chunk.heading ?? ""} ${chunk.content}`.toLowerCase();

  if (!terms.length) {
    return 0;
  }

  return terms.reduce((score, term) => {
    const matches = haystack.split(term).length - 1;
    return score + matches;
  }, 0);
}

async function ensureConversation(
  db: D1Database,
  conversationId: string | null,
  mode: Mode,
  userRole: UserRole
) {
  if (conversationId) {
    const existing = await db
      .prepare("SELECT id FROM conversations WHERE id = ?")
      .bind(conversationId)
      .first<{ id: string }>();

    if (existing) {
      return conversationId;
    }
  }

  const id = conversationId ?? `conv_${crypto.randomUUID()}`;

  await db
    .prepare(
      "INSERT INTO conversations (id, mode, user_role, title) VALUES (?, ?, ?, ?)"
    )
    .bind(id, mode, userRole, mode === "learning" ? "Learning Mode" : "Output Mode")
    .run();

  return id;
}

async function saveMessage(
  db: D1Database,
  conversationId: string,
  role: "user" | "assistant" | "system",
  content: string,
  confidence: Confidence | null
) {
  const id = `msg_${crypto.randomUUID()}`;

  await db
    .prepare(
      "INSERT INTO messages (id, conversation_id, role, content, confidence) VALUES (?, ?, ?, ?, ?)"
    )
    .bind(id, conversationId, role, content, confidence)
    .run();

  await db
    .prepare("UPDATE conversations SET updated_at = ? WHERE id = ?")
    .bind(now(), conversationId)
    .run();

  return id;
}

async function listRecentMessages(db: D1Database, conversationId: string, limit = 8) {
  const result = await db
    .prepare(
      `SELECT * FROM (
        SELECT * FROM messages
        WHERE conversation_id = ?
        ORDER BY created_at DESC
        LIMIT ?
      ) ORDER BY created_at ASC`
    )
    .bind(conversationId, limit)
    .all<MessageRow>();

  return result.results ?? [];
}

async function createProposedRule(db: D1Database, conversationId: string) {
  return insertProposedRule(db, conversationId, {
    title: "Trace answers to approved direction",
    content:
      "Team-facing answers should identify whether they come from confirmed direction, inference, proposal, or need director confirmation."
  });
}

async function createProposedRulesFromAnswer(
  db: D1Database,
  conversationId: string,
  answer: string
) {
  const proposedRules = extractProposedRules(answer);

  const ids: string[] = [];

  for (const proposedRule of proposedRules) {
    ids.push(await insertProposedRule(db, conversationId, proposedRule));
  }

  return ids;
}

async function insertProposedRule(
  db: D1Database,
  conversationId: string,
  proposedRule: { title: string; content: string },
  options: { category?: string; createdBy?: UserRole | "director" } = {}
) {
  const id = `rule_${crypto.randomUUID()}`;

  await db
    .prepare(
      "INSERT INTO rules (id, title, content, status, category, source_conversation_id, created_by) VALUES (?, ?, ?, 'proposed', ?, ?, ?)"
    )
    .bind(
      id,
      proposedRule.title.slice(0, 180),
      proposedRule.content,
      options.category ?? "learned",
      conversationId,
      options.createdBy ?? "director"
    )
    .run();

  return id;
}

async function createTeamProposal(
  db: D1Database,
  body: Record<string, unknown>
) {
  const title = asOptionalString(body.title);
  const content = asOptionalString(body.content);
  const conversationId = asOptionalString(body.conversationId);

  if (!title || !content || !conversationId) {
    throw new Error("Proposal title, content, and conversationId are required");
  }

  const ruleId = await insertProposedRule(
    db,
    conversationId,
    { title, content },
    { category: "team-proposal", createdBy: "team_member" }
  );
  const reviewId = `review_${crypto.randomUUID()}`;

  await db
    .prepare(
      "INSERT INTO review_items (id, source_type, source_id, title, content, priority, status) VALUES (?, 'proposal', ?, ?, ?, 'normal', 'open')"
    )
    .bind(
      reviewId,
      ruleId,
      `Team proposal: ${title}`.slice(0, 180),
      content
    )
    .run();

  return {
    rule: await getRule(db, ruleId),
    reviewItem: (await listReviewItems(db)).find((item) => item.id === reviewId) ?? null
  };
}

function extractProposedRules(answer: string) {
  const section = extractSection(answer, "Proposed Learned Rule").trim();

  if (!section || /^(none|no new rule|no rule|n\/a)\.?$/i.test(section)) {
    return [];
  }

  const rawLines = section.split(/\r?\n/);
  const bulletRules = rawLines
    .filter((line) => /^(\d+[.)]\s*|[-*]\s*)/.test(line.trim()))
    .map((line) => line.replace(/^(\d+[.)]\s*|[-*]\s*)/, "").trim())
    .filter((line) => line.length >= 12);

  if (bulletRules.length > 1) {
    return bulletRules.map((line) => ({
      title: line,
      content: line
    }));
  }

  const lines = section
    .split(/\r?\n/)
    .map((line) => line.replace(/^(\d+[.)]\s*|[-*]\s*)/, "").trim())
    .filter(Boolean);
  const title = lines[0] || "Proposed learned direction";

  return [{
    title,
    content: section
  }];
}

async function createReport(db: D1Database) {
  const reviewItems = await listReviewItems(db);
  const id = `report_${crypto.randomUUID()}`;
  const content = [
    "# Director Avatar Report",
    "",
    "## Summary",
    `Open director review items: ${reviewItems.length}.`,
    "",
    "## Items Needing Director Decision",
    ...reviewItems.map((item) => `- ${item.title} (${item.priority})`)
  ].join("\n");

  await db
    .prepare("INSERT INTO reports (id, title, content) VALUES (?, ?, ?)")
    .bind(id, "Director Avatar Report", content)
    .run();

  const row = await db
    .prepare("SELECT * FROM reports WHERE id = ?")
    .bind(id)
    .first<ReportRow>();

  if (!row) {
    throw new Error("Report creation failed");
  }

  return toReport(row);
}

async function reindexPinecone(
  env: Env,
  apiOptions: ApiOptions,
  sourceLimit = 2
) {
  const db = getDb(env);
  const config = readPineconeConfig(env, apiOptions);

  if (!db) {
    throw new Error("D1 database binding is unavailable");
  }

  if (!config) {
    throw new Error("Missing Pinecone API key or index host");
  }

  const documents = await listActiveDocumentRows(db);
  const approvedRules = await listApprovedRules(db);
  const state = await listPineconeIndexState(db);
  const ruleHashes = new Map<string, string>();

  for (const rule of approvedRules) {
    ruleHashes.set(
      rule.id,
      await hashText(`${rule.title}\n${rule.category ?? ""}\n${rule.content}`)
    );
  }

  const activeDocumentIds = new Set(documents.map((doc) => doc.id));
  const activeRuleIds = new Set(approvedRules.map((rule) => rule.id));
  const staleState = state.filter(
    (row) =>
      (row.source_type === "document" && !activeDocumentIds.has(row.source_id)) ||
      (row.source_type === "rule" && !activeRuleIds.has(row.source_id))
  );
  const allChangedDocumentIds = documents
    .filter((doc) => {
      const rows = state.filter(
        (row) => row.source_type === "document" && row.source_id === doc.id
      );
      return !rows.length || rows.some((row) => row.content_hash !== doc.content_hash);
    })
    .map((doc) => doc.id);
  const allChangedRuleIds = approvedRules
    .filter((rule) => {
      const hash = ruleHashes.get(rule.id) ?? "";
      const rows = state.filter(
        (row) => row.source_type === "rule" && row.source_id === rule.id
      );
      return !rows.length || rows.some((row) => row.content_hash !== hash);
    })
    .map((rule) => rule.id);
  const staleSourceKeys = Array.from(
    new Set(staleState.map((row) => `${row.source_type}:${row.source_id}`))
  );
  const sourceBudget = Math.max(1, Math.min(sourceLimit, 8));
  let remainingBudget = sourceBudget;
  const staleSourcesToProcess = staleSourceKeys.slice(0, remainingBudget);
  remainingBudget -= staleSourcesToProcess.length;
  const changedDocumentIds = allChangedDocumentIds.slice(0, remainingBudget);
  remainingBudget -= changedDocumentIds.length;
  const changedRuleIds = allChangedRuleIds.slice(0, remainingBudget);
  const chunks = await listActiveDocumentChunksByDocumentIds(db, changedDocumentIds);
  const rulesToIndex = approvedRules.filter((rule) => changedRuleIds.includes(rule.id));
  const oldVectorIds = [
    ...staleState
      .filter((row) => staleSourcesToProcess.includes(`${row.source_type}:${row.source_id}`))
      .map((row) => row.vector_id),
    ...state
      .filter(
        (row) =>
          (row.source_type === "document" && changedDocumentIds.includes(row.source_id)) ||
          (row.source_type === "rule" && changedRuleIds.includes(row.source_id))
      )
      .map((row) => row.vector_id)
  ];
  const items = [
    ...chunks.map((chunk) => ({
      id: `chunk:${chunk.id}`,
      text: `${chunk.title}\n${chunk.heading ?? ""}\n${chunk.content}`,
      sourceType: "document" as const,
      sourceId: chunk.document_id,
      contentHash:
        documents.find((doc) => doc.id === chunk.document_id)?.content_hash ?? "",
      metadata: {
        kind: "chunk",
        sourceId: chunk.id,
        title: chunk.title,
        sourcePath: chunk.source_path ?? ""
      }
    })),
    ...rulesToIndex.map((rule) => ({
      id: `rule:${rule.id}`,
      text: `${rule.title}\n${rule.category ?? ""}\n${rule.content}`,
      sourceType: "rule" as const,
      sourceId: rule.id,
      contentHash: ruleHashes.get(rule.id) ?? "",
      metadata: {
        kind: "rule",
        sourceId: rule.id,
        title: rule.title,
        status: rule.status
      }
    }))
  ];
  let upserted = 0;
  let deleted = 0;

  for (let index = 0; index < oldVectorIds.length; index += 100) {
    const ids = Array.from(new Set(oldVectorIds.slice(index, index + 100)));

    if (ids.length) {
      await pineconeRequest(env, apiOptions, "/vectors/delete", { ids });
      deleted += ids.length;
    }
  }

  for (let index = 0; index < items.length; index += 25) {
    const batch = items.slice(index, index + 25);
    const vectors = [];

    for (const item of batch) {
      const values = await callGeminiEmbedding(
        env,
        item.text,
        apiOptions,
        "RETRIEVAL_DOCUMENT"
      );

      if (!values) {
        throw new Error("Missing Gemini API key for document embeddings");
      }

      vectors.push({
        id: item.id,
        values,
        metadata: item.metadata
      });
    }

    await pineconeRequest(env, apiOptions, "/vectors/upsert", { vectors });
    upserted += vectors.length;
  }

  await replacePineconeIndexState(
    db,
    Array.from(new Set(oldVectorIds)),
    items.map((item) => ({
      vectorId: item.id,
      sourceType: item.sourceType,
      sourceId: item.sourceId,
      contentHash: item.contentHash
    }))
  );

  return {
    upserted,
    deleted,
    chunks: chunks.length,
    rules: rulesToIndex.length,
    hasMore:
      staleSourceKeys.length > staleSourcesToProcess.length ||
      allChangedDocumentIds.length > changedDocumentIds.length ||
      allChangedRuleIds.length > changedRuleIds.length,
    remainingSources:
      Math.max(0, staleSourceKeys.length - staleSourcesToProcess.length) +
      Math.max(0, allChangedDocumentIds.length - changedDocumentIds.length) +
      Math.max(0, allChangedRuleIds.length - changedRuleIds.length),
    mode: "incremental",
    indexHost: config.host
  };
}

async function listPineconeIndexState(db: D1Database) {
  const result = await db
    .prepare("SELECT * FROM pinecone_index_state ORDER BY source_type, source_id")
    .all<PineconeIndexStateRow>();

  return result.results ?? [];
}

async function replacePineconeIndexState(
  db: D1Database,
  oldVectorIds: string[],
  rows: Array<{
    vectorId: string;
    sourceType: "document" | "rule";
    sourceId: string;
    contentHash: string;
  }>
) {
  for (const id of oldVectorIds) {
    await db
      .prepare("DELETE FROM pinecone_index_state WHERE vector_id = ?")
      .bind(id)
      .run();
  }

  for (const row of rows) {
    await db
      .prepare(
        "INSERT INTO pinecone_index_state (vector_id, source_type, source_id, content_hash, updated_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT(vector_id) DO UPDATE SET source_type = excluded.source_type, source_id = excluded.source_id, content_hash = excluded.content_hash, updated_at = excluded.updated_at"
      )
      .bind(row.vectorId, row.sourceType, row.sourceId, row.contentHash, now())
      .run();
  }
}

async function hashText(value: string) {
  const encoded = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

function buildFallbackChatAnswer(
  mode: Mode,
  message: string,
  relatedDirection: Awaited<ReturnType<typeof listApprovedRules>>
): ChatAnswer {
  if (mode === "learning") {
    return {
      answer:
        "## Understanding\nDirector wants direction captured as explicit rules.\n\n## Proposed Learned Rule\nTeam-facing answers should identify whether they come from confirmed direction, inference, proposal, or need director confirmation.\n\n## Implications\n- Answers need source rules.\n- Unclear topics need review.\n\n## Risks\n- Weak source data can create false confidence.\n\n## Related Existing Direction\n- Approved rules only become official.\n\n## Needs Approval\nYes\n\n## Next Verification Question\nShould inferred answers be allowed when no direct approved rule exists?",
      summary:
        "Proposed rule: team-facing answers should show whether they are confirmed, inferred, proposed, or need director review.",
      details:
        "The director-facing learning flow should keep new direction unofficial until approval. This keeps team answers traceable and prevents the AI from inventing final decisions.",
      evidence: [],
      confidence: "Proposal" satisfies Confidence,
      needsDirectorReview: true,
      relatedDirection: [],
      echo: message,
      aiProvider: "fallback",
      proposalCandidate: null
    };
  }

  const proposalCandidate = buildFallbackProposalCandidate(message);

  return {
    answer:
      "## Answer\nPossible, if optional and not required for core success.\n\n## Reason\nApproved direction favors planning over mandatory reflex skill.\n\n## Confidence\nStrong Inference\n\n## Related Direction\n- Avoid reaction-heavy combat\n- Readable battle information\n\n## Risks\nOptional timing can become expected mastery content if rewards are too strong.\n\n## Team Input Wanted\nClarify reward size and failure penalty.\n\n## Report to Director\nYes, if this becomes a core combat feature.",
    summary: proposalCandidate
      ? "This idea may fit current direction. Confirm if you want to submit it as a proposal for director review."
      : "Possible as optional mastery content, but it should not be required for core success.",
    details:
      "Current approved direction favors planning, readability, and team discussion over mandatory reflex timing. If timing mechanics provide major rewards or become expected for progression, they risk conflicting with that direction.",
    evidence: [],
    confidence: "Strong Inference" satisfies Confidence,
    needsDirectorReview: false,
    relatedDirection,
    echo: message,
    aiProvider: "fallback",
    proposalCandidate
  };
}

function buildFallbackProposalCandidate(message: string): ProposalCandidate | null {
  const trimmed = normalizeInlineMarkdown(message).slice(0, 1000);

  if (
    !/\b(propose|proposal|new idea|new job|add|introduce|suggest)\b/i.test(trimmed)
  ) {
    return null;
  }

  return {
    title: inferProposalTitle(trimmed),
    content: trimmed
  };
}

function inferProposalTitle(message: string) {
  const jobMatch = message.match(/\b(?:new\s+)?job[,:\s]+(?:the\s+)?([A-Z][A-Za-z0-9 -]{2,60})/);

  if (jobMatch?.[1]) {
    return jobMatch[1].trim();
  }

  return message
    .replace(/^(i want to|we should|can we|could we|please)\s+/i, "")
    .slice(0, 80)
    .trim() || "Team proposal";
}

function buildLearningPrompt(
  message: string,
  relatedDirection: ReturnType<typeof toRule>[],
  documentChunks: DocumentChunkRow[],
  recentMessages: MessageRow[]
) {
  return [
    "You are not the director.",
    "You are an assistant trying to understand the director's game direction.",
    "",
    "Rules:",
    "- Ask focused questions.",
    "- Summarize what you learned.",
    "- Identify implications and risks.",
    "- Ask for approval before saving new direction.",
    "- Never treat unapproved statements as official direction.",
    "- Use existing approved direction as context.",
    "- Keep Understanding short.",
    "- Proposed Learned Rule should include only stable reusable direction.",
    "- If there are multiple stable rules, write each rule as a separate bullet under Proposed Learned Rule.",
    "- If the director is asking a question, brainstorming, or giving unclear input, write `None` under Proposed Learned Rule.",
    "- Keep Implications and Risks concise.",
    "",
    "Output exactly these Markdown sections:",
    "## Understanding",
    "## Proposed Learned Rule",
    "## Implications",
    "## Risks",
    "## Related Existing Direction",
    "## Needs Approval",
    "## Next Verification Question",
    "",
    "Existing approved direction:",
    formatRulesForPrompt(relatedDirection),
    "",
    "Official project database excerpts:",
    formatDocumentChunksForPrompt(documentChunks),
    "",
    "Recent conversation context:",
    formatRecentMessagesForPrompt(recentMessages),
    "",
    "Director message:",
    message
  ].join("\n");
}

function buildOutputPrompt(
  message: string,
  relatedDirection: ReturnType<typeof toRule>[],
  documentChunks: DocumentChunkRow[],
  recentMessages: MessageRow[]
) {
  return [
    "You are the Director Avatar.",
    "",
    "Rules:",
    "- Answer according to approved direction only.",
    "- Clearly separate confirmed direction from inference.",
    "- Never invent official decisions.",
    "- Collect useful team ideas.",
    "- Mark unclear topics for director review.",
    "- If the team proposes a concrete idea and it appears compatible with approved direction, say that it may fit and ask whether they want to submit it as a proposal for director review.",
    "- Do not submit the proposal yourself. Wait for team confirmation.",
    "- Do not make final scope, schedule, budget, or staffing commitments.",
    "- Keep Answer to 1-3 short sentences.",
    "- Put supporting explanation in Reason/Risks, not Answer.",
    "- Related Direction must cite source titles from the official excerpts when possible.",
    "- Proposal Candidate must be `Yes` only when the team idea is concrete and reasonably compatible with approved direction. Otherwise write `No`.",
    "- Proposal Draft must restate the team idea as a concise proposed rule or design proposal when Proposal Candidate is `Yes`. Otherwise write `None`.",
    "",
    "Confidence levels:",
    "- Confirmed Direction",
    "- Strong Inference",
    "- Proposal",
    "- Needs Director Confirmation",
    "",
    "Output exactly these Markdown sections:",
    "## Answer",
    "## Reason",
    "## Confidence",
    "## Related Direction",
    "## Risks",
    "## Team Input Wanted",
    "## Report to Director",
    "## Proposal Candidate",
    "## Proposal Draft",
    "",
    "Approved direction:",
    formatRulesForPrompt(relatedDirection),
    "",
    "Official project database excerpts:",
    formatDocumentChunksForPrompt(documentChunks),
    "",
    "Recent conversation context:",
    formatRecentMessagesForPrompt(recentMessages),
    "",
    "Team question:",
    message
  ].join("\n");
}

function formatRulesForPrompt(rules: ReturnType<typeof toRule>[]) {
  if (!rules.length) {
    return "- No approved direction available.";
  }

  return rules
    .map(
      (rule) =>
        `- ${rule.title} [${rule.category ?? "uncategorized"}]: ${rule.content}`
    )
    .join("\n");
}

function formatDocumentChunksForPrompt(chunks: DocumentChunkRow[]) {
  if (!chunks.length) {
    return "- No official document chunks imported.";
  }

  return chunks
    .map((chunk) =>
      [
        `### ${chunk.title} / ${chunk.heading ?? `chunk ${chunk.chunk_index + 1}`}`,
        `Source: ${chunk.source_path ?? chunk.document_id}`,
        chunk.content.slice(0, 1800)
      ].join("\n")
    )
    .join("\n\n");
}

function formatRecentMessagesForPrompt(messages: MessageRow[]) {
  if (!messages.length) {
    return "- No previous messages in this conversation.";
  }

  return messages
    .slice(-8)
    .map((message) => {
      const role =
        message.role === "assistant"
          ? "Director Avatar"
          : message.role === "user"
            ? "User"
            : "System";
      return `- ${role}: ${normalizeInlineMarkdown(message.content).slice(0, 700)}`;
    })
    .join("\n");
}

async function retrieveRelevantContext(
  env: Env,
  apiOptions: ApiOptions,
  mode: Mode,
  message: string
) {
  const db = getDb(env);

  if (!db) {
    throw new Error("D1 database binding is unavailable");
  }

  if (!readPineconeConfig(env, apiOptions)) {
    return {
      rules: mode === "output" ? await listApprovedRules(db) : [],
      chunks: await listRelevantDocumentChunks(db, message),
      retrieval: "d1-keyword" as const
    };
  }

  try {
    const vector = await callGeminiEmbedding(
      env,
      message,
      apiOptions,
      "RETRIEVAL_QUERY"
    );

    if (!vector) {
      throw new Error("Missing Gemini API key for query embedding");
    }

    const response = await pineconeRequest(env, apiOptions, "/query", {
      vector,
      topK: 12,
      includeMetadata: false
    });

    if (!response) {
      throw new Error("Missing Pinecone configuration");
    }

    const payload = (await response.json()) as PineconeQueryResponse;
    const ids = (payload.matches ?? [])
      .map((match) => match.id ?? "")
      .filter(Boolean);
    const chunkIds = ids
      .filter((id) => id.startsWith("chunk:"))
      .map((id) => id.slice("chunk:".length));
    const ruleIds = ids
      .filter((id) => id.startsWith("rule:"))
      .map((id) => id.slice("rule:".length));
    const rules = mode === "output" ? await getApprovedRulesByIds(db, ruleIds) : [];
    const chunks = await getDocumentChunksByIds(db, chunkIds);

    if (!rules.length && !chunks.length) {
      throw new Error("Pinecone returned no D1-backed matches");
    }

    return {
      rules,
      chunks,
      retrieval: "pinecone" as const
    };
  } catch {
    return {
      rules: mode === "output" ? await listApprovedRules(db) : [],
      chunks: await listRelevantDocumentChunks(db, message),
      retrieval: "d1-keyword" as const
    };
  }
}

async function callGemini(env: Env, prompt: string, apiOptions: ApiOptions) {
  const apiKey = apiOptions.geminiApiKey || env.GEMINI_API_KEY;

  if (!apiKey) {
    return null;
  }

  const model = apiOptions.geminiModel || env.GEMINI_MODEL || "gemini-3.5-flash";
  const response = await fetch(
    `${geminiBaseUrl}/${encodeURIComponent(model)}:generateContent`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-goog-api-key": apiKey
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.2
        }
      })
    }
  );

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gemini request failed: ${response.status} ${text.slice(0, 240)}`);
  }

  const payload = (await response.json()) as GeminiGenerateContentResponse;
  const text =
    payload.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? "";

  if (!text) {
    throw new Error("Gemini returned empty response");
  }

  return text;
}

async function callGeminiEmbedding(
  env: Env,
  text: string,
  apiOptions: ApiOptions,
  taskType: "RETRIEVAL_DOCUMENT" | "RETRIEVAL_QUERY"
) {
  const apiKey = apiOptions.geminiApiKey || env.GEMINI_API_KEY;

  if (!apiKey) {
    return null;
  }

  const embeddingText =
    taskType === "RETRIEVAL_QUERY"
      ? `Search query: ${text}`
      : `Document passage for retrieval: ${text}`;
  const response = await fetch(`${geminiBaseUrl}/gemini-embedding-2:embedContent`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-goog-api-key": apiKey
    },
    body: JSON.stringify({
      model: "models/gemini-embedding-2",
      content: {
        parts: [{ text: embeddingText.slice(0, 30000) }]
      },
      output_dimensionality: 768
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Gemini embedding failed: ${response.status} ${errorText.slice(0, 240)}`
    );
  }

  const payload = (await response.json()) as GeminiEmbeddingResponse;
  const values = payload.embedding?.values;

  if (!values?.length) {
    throw new Error("Gemini embedding returned empty vector");
  }

  return values;
}

function readPineconeConfig(env: Env, apiOptions: ApiOptions) {
  const apiKey = apiOptions.pineconeApiKey || env.PINECONE_API_KEY;
  const host =
    apiOptions.pineconeIndexHost ||
    normalizePineconeHost(env.PINECONE_INDEX_HOST ?? null);

  return apiKey && host ? { apiKey, host } : null;
}

async function pineconeRequest(
  env: Env,
  apiOptions: ApiOptions,
  path: string,
  body: unknown
) {
  const config = readPineconeConfig(env, apiOptions);

  if (!config) {
    return null;
  }

  const response = await fetch(`${config.host}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "Api-Key": config.apiKey
    },
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(
      `Pinecone request failed: ${response.status} ${errorText.slice(0, 240)}`
    );
  }

  return response;
}

async function buildChatAnswer(
  env: Env,
  apiOptions: ApiOptions,
  mode: Mode,
  message: string,
  recentMessages: MessageRow[]
): Promise<ChatAnswer> {
  const context = await retrieveRelevantContext(env, apiOptions, mode, message);
  const relatedDirection = context.rules;
  const documentChunks = context.chunks;
  const prompt =
    mode === "learning"
      ? buildLearningPrompt(message, relatedDirection, documentChunks, recentMessages)
      : buildOutputPrompt(message, relatedDirection, documentChunks, recentMessages);
  const geminiAnswer = await callGemini(env, prompt, apiOptions);

  if (!geminiAnswer) {
    const fallback = buildFallbackChatAnswer(mode, message, relatedDirection);
    return {
      ...fallback,
      evidence: buildEvidence(documentChunks)
    };
  }

  return {
    answer: geminiAnswer,
    summary: extractSummary(geminiAnswer, mode),
    details: buildDetails(geminiAnswer, mode),
    evidence: buildEvidence(documentChunks),
    confidence: extractConfidence(geminiAnswer, mode),
    needsDirectorReview:
      mode === "learning" ||
      extractConfidence(geminiAnswer, mode) === "Needs Director Confirmation" ||
      /report to director\s*\n\s*yes/i.test(geminiAnswer),
    relatedDirection,
    echo: message,
    aiProvider: "gemini",
    proposalCandidate:
      mode === "output"
        ? extractProposalCandidate(geminiAnswer, message)
        : null
  };
}

function extractProposalCandidate(
  answer: string,
  originalMessage: string
): ProposalCandidate | null {
  const candidate = extractSection(answer, "Proposal Candidate");
  const draft = extractSection(answer, "Proposal Draft");

  if (!/^(yes|true|reasonable|submit)/i.test(candidate.trim()) || !draft.trim()) {
    return null;
  }

  const normalizedDraft = normalizeInlineMarkdown(draft);

  return {
    title: inferProposalTitle(normalizedDraft || originalMessage),
    content: normalizedDraft || normalizeInlineMarkdown(originalMessage)
  };
}

function extractSummary(answer: string, mode: Mode) {
  const section =
    mode === "learning"
      ? extractSection(answer, "Proposed Learned Rule") ||
        extractSection(answer, "Understanding")
      : extractSection(answer, "Answer");

  return normalizeInlineMarkdown(section || answer).slice(0, 420);
}

function buildDetails(answer: string, mode: Mode) {
  const sections =
    mode === "learning"
      ? [
          ["Understanding", extractSection(answer, "Understanding")],
          ["Implications", extractSection(answer, "Implications")],
          ["Risks", extractSection(answer, "Risks")],
          ["Related Direction", extractSection(answer, "Related Existing Direction")],
          ["Next Question", extractSection(answer, "Next Verification Question")]
        ]
      : [
          ["Reason", extractSection(answer, "Reason")],
          ["Risks", extractSection(answer, "Risks")],
          ["Related Direction", extractSection(answer, "Related Direction")],
          ["Team Input Wanted", extractSection(answer, "Team Input Wanted")],
          ["Report to Director", extractSection(answer, "Report to Director")]
        ];

  return sections
    .filter(([, content]) => content.trim())
    .map(([title, content]) => `## ${title}\n${content.trim()}`)
    .join("\n\n");
}

function buildEvidence(chunks: DocumentChunkRow[]) {
  return chunks.slice(0, 5).map((chunk) => ({
    title: chunk.title,
    sourcePath: chunk.source_path,
    heading: chunk.heading,
    excerpt: normalizeInlineMarkdown(chunk.content).slice(0, 520)
  }));
}

function normalizeInlineMarkdown(value: string) {
  return value
    .replace(/^#+\s*/gm, "")
    .replace(/\*\*/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractConfidence(answer: string, mode: Mode): Confidence {
  if (mode === "learning") {
    return "Proposal";
  }

  const confidenceSection = extractSection(answer, "Confidence");
  const text = confidenceSection || answer;
  return confidenceLevels.find((level) => text.includes(level)) ?? "Proposal";
}

function extractSection(markdown: string, sectionTitle: string) {
  const pattern = new RegExp(
    `##\\s*${escapeRegExp(sectionTitle)}\\s*\\n([\\s\\S]*?)(?=\\n##\\s|$)`,
    "i"
  );
  return markdown.match(pattern)?.[1]?.trim() ?? "";
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function now() {
  return new Date().toISOString();
}

async function handleChat(request: Request, env: Env, db: D1Database) {
  const body = await readJson(request);
  const apiOptions = readApiOptions(body);
  const mode = asMode(body.mode);
  const userRole = asUserRole(body.userRole, mode);
  const message = asOptionalString(body.message) ?? "";
  const conversationId = await ensureConversation(
    db,
    asOptionalString(body.conversationId),
    mode,
    userRole
  );

  const recentMessages = await listRecentMessages(db, conversationId);
  const userMessageId = await saveMessage(db, conversationId, "user", message, null);
  const answer = await buildChatAnswer(
    env,
    apiOptions,
    mode,
    message,
    recentMessages
  );
  const proposedRuleIds =
    mode === "learning"
      ? answer.aiProvider === "gemini"
        ? await createProposedRulesFromAnswer(db, conversationId, answer.answer)
        : [await createProposedRule(db, conversationId)]
      : [];
  const assistantMessageId = await saveMessage(
    db,
    conversationId,
    "assistant",
    answer.answer,
    answer.confidence
  );

  return json({
    ok: true,
    mode,
    conversationId,
    userMessageId,
    assistantMessageId,
    answer: answer.answer,
    summary: answer.summary,
    details: answer.details,
    evidence: answer.evidence,
    confidence: answer.confidence,
    proposalCandidate: answer.proposalCandidate ?? null,
    proposedRuleId: proposedRuleIds[0] ?? null,
    proposedRuleIds,
    relatedDirection: answer.relatedDirection,
    needsDirectorReview: answer.needsDirectorReview,
    echo: answer.echo,
    aiProvider: answer.aiProvider
  });
}

async function handleTestConnection(request: Request, env: Env) {
  const body = await readJson(request);
  const provider = asOptionalString(body.provider);
  const apiOptions = readApiOptions(body);

  if (provider === "gemini") {
    const text = await callGemini(
      env,
      "Reply with exactly: Director Avatar Gemini probe ok",
      apiOptions
    );

    if (!text) {
      return json(
        {
          ok: false,
          provider,
          error: "Missing Gemini API key"
        },
        { status: 400 }
      );
    }

    return json({
      ok: true,
      provider,
      model: apiOptions.geminiModel || env.GEMINI_MODEL || "gemini-3.5-flash",
      responsePreview: text.slice(0, 160)
    });
  }

  if (provider === "pinecone") {
    const apiKey = apiOptions.pineconeApiKey || env.PINECONE_API_KEY;
    const host = apiOptions.pineconeIndexHost || normalizePineconeHost(env.PINECONE_INDEX_HOST ?? null);

    if (!apiKey || !host) {
      return json(
        {
          ok: false,
          provider,
          error: "Missing Pinecone API key or index host"
        },
        { status: 400 }
      );
    }

    const response = await fetch(`${host}/describe_index_stats`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "Api-Key": apiKey
      },
      body: JSON.stringify({})
    });

    if (!response.ok) {
      const text = await response.text();
      return json(
        {
          ok: false,
          provider,
          error: `Pinecone probe failed: ${response.status} ${text.slice(0, 180)}`
        },
        { status: 400 }
      );
    }

    const payload = await response.json();
    return json({
      ok: true,
      provider,
      host,
      responsePreview: JSON.stringify(payload).slice(0, 200)
    });
  }

  return json(
    {
      ok: false,
      error: "Unknown provider"
    },
    { status: 400 }
  );
}

async function handleApi(request: Request, env: Env) {
  const url = new URL(request.url);
  const { pathname } = url;

  if (request.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (pathname === "/api/health") {
    return request.method === "GET"
      ? json({
          ok: true,
          service: "director-avatar-worker",
          d1Bound: Boolean(getDb(env)),
          assetsBound: Boolean(env.ASSETS)
        })
      : methodNotAllowed();
  }

  const db = getDb(env);

  if (!db) {
    return dbUnavailable();
  }

  if (pathname === "/api/chat") {
    return request.method === "POST"
      ? handleChat(request, env, db)
      : methodNotAllowed();
  }

  if (pathname === "/api/test-connection") {
    return request.method === "POST"
      ? handleTestConnection(request, env)
      : methodNotAllowed();
  }

  if (pathname === "/api/pinecone/reindex") {
    if (request.method !== "POST") {
      return methodNotAllowed();
    }

    const body = await readJson(request);
    return json({
      ok: true,
      reindex: await reindexPinecone(
        env,
        readApiOptions(body),
        Number(body.limit) || 2
      )
    });
  }

  if (pathname === "/api/rules") {
    if (request.method !== "GET") {
      return methodNotAllowed();
    }

    return json({
      ok: true,
      rules: await listRules(db, url.searchParams.get("status"))
    });
  }

  if (pathname === "/api/rules/export") {
    if (request.method !== "GET") {
      return methodNotAllowed();
    }

    return csv(await exportRulesCsv(db), "director-avatar-rules.csv");
  }

  if (pathname === "/api/rules/import") {
    if (request.method !== "POST") {
      return methodNotAllowed();
    }

    const result = await importRulesCsv(db, await request.text());
    return json({ ok: true, ...result, rules: await listRules(db, null) });
  }

  const updateRuleMatch = pathname.match(/^\/api\/rules\/([^/]+)$/);
  if (updateRuleMatch) {
    if (request.method !== "POST") {
      return methodNotAllowed();
    }

    const rule = await updateRuleDetails(db, updateRuleMatch[1], await readJson(request));
    return rule ? json({ ok: true, rule }) : notFound();
  }

  if (pathname === "/api/proposals") {
    if (request.method !== "POST") {
      return methodNotAllowed();
    }

    const result = await createTeamProposal(db, await readJson(request));
    return json({
      ok: true,
      ...result,
      rules: await listRules(db, null),
      reviewItems: await listReviewItems(db)
    });
  }

  if (pathname === "/api/documents") {
    return request.method === "GET"
      ? json({ ok: true, documents: await listDocuments(db) })
      : methodNotAllowed();
  }

  const approveMatch = pathname.match(/^\/api\/rules\/([^/]+)\/approve$/);
  if (approveMatch) {
    if (request.method !== "POST") {
      return methodNotAllowed();
    }

    const body = await readJson(request);
    const rule = await updateRuleStatus(
      db,
      approveMatch[1],
      "approved",
      asOptionalString(body.approvedBy)
    );
    return rule ? json({ ok: true, rule }) : notFound();
  }

  const rejectMatch = pathname.match(/^\/api\/rules\/([^/]+)\/reject$/);
  if (rejectMatch) {
    if (request.method !== "POST") {
      return methodNotAllowed();
    }

    const rule = await updateRuleStatus(db, rejectMatch[1], "rejected", null);
    return rule ? json({ ok: true, rule }) : notFound();
  }

  const archiveMatch = pathname.match(/^\/api\/rules\/([^/]+)\/archive$/);
  if (archiveMatch) {
    if (request.method !== "POST") {
      return methodNotAllowed();
    }

    const rule = await updateRuleStatus(db, archiveMatch[1], "archived", null);
    return rule ? json({ ok: true, rule }) : notFound();
  }

  if (pathname === "/api/review-items") {
    return request.method === "GET"
      ? json({ ok: true, reviewItems: await listReviewItems(db) })
      : methodNotAllowed();
  }

  if (pathname === "/api/report") {
    return request.method === "POST"
      ? json({ ok: true, report: await createReport(db) })
      : methodNotAllowed();
  }

  return notFound();
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname.startsWith("/api/")) {
      try {
        return await handleApi(request, env);
      } catch (error) {
        return json(
          {
            ok: false,
            error: error instanceof Error ? error.message : "Unexpected error"
          },
          { status: 500 }
        );
      }
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response("Director Avatar Worker", {
      headers: { "content-type": "text/plain; charset=utf-8" }
    });
  }
};

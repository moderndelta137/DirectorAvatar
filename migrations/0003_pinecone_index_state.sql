CREATE TABLE IF NOT EXISTS pinecone_index_state (
  vector_id TEXT PRIMARY KEY,
  source_type TEXT NOT NULL CHECK (source_type IN ('document', 'rule')),
  source_id TEXT NOT NULL,
  content_hash TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_pinecone_index_state_source
ON pinecone_index_state(source_type, source_id);

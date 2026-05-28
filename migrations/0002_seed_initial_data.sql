-- Seed local/remote MVP starter data.
-- Safe to apply once through D1 migrations. Existing ids are ignored.

INSERT OR IGNORE INTO rules (
  id,
  title,
  content,
  status,
  category,
  created_by,
  approved_by,
  created_at,
  updated_at
) VALUES
(
  'rule_001',
  'Avoid reaction-heavy combat',
  'Players should win through planning and team discussion, not mandatory reflex timing.',
  'approved',
  'combat',
  'seed',
  'director',
  '2026-05-25T00:00:00Z',
  '2026-05-25T00:00:00Z'
),
(
  'rule_002',
  'Readable battle information',
  'Essential battle state, enemy intent, and character role information must stay visible.',
  'approved',
  'ui',
  'seed',
  'director',
  '2026-05-25T00:00:00Z',
  '2026-05-25T00:00:00Z'
),
(
  'rule_003',
  'Combo actions need clarity',
  'Combo actions may fit if they reinforce job identity and do not overload mobile UI.',
  'proposed',
  'systems',
  'seed',
  NULL,
  '2026-05-25T00:00:00Z',
  '2026-05-25T00:00:00Z'
);

INSERT OR IGNORE INTO review_items (
  id,
  source_type,
  source_id,
  title,
  content,
  priority,
  status,
  created_at,
  updated_at
) VALUES
(
  'review_001',
  'message',
  'seed_message_001',
  'Job change during battle',
  'Team asked whether jobs can change during battle. Current approved direction does not decide this.',
  'high',
  'open',
  '2026-05-25T00:00:00Z',
  '2026-05-25T00:00:00Z'
),
(
  'review_002',
  'proposal',
  'seed_proposal_001',
  'Two-character combo actions',
  'Team proposed combo actions. Needs director review because UI complexity risk is unclear.',
  'normal',
  'open',
  '2026-05-25T00:00:00Z',
  '2026-05-25T00:00:00Z'
);

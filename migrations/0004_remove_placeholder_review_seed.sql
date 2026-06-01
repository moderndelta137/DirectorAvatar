-- Remove early placeholder proposal/review rows from MVP seed data.

DELETE FROM rules
WHERE id = 'rule_003'
  AND status = 'proposed'
  AND created_by = 'seed';

DELETE FROM review_items
WHERE id IN ('review_001', 'review_002')
  AND source_id IN ('seed_message_001', 'seed_proposal_001');

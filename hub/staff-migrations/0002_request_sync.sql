-- Keep the cutoff fixed across later edits and retries. On an existing installation
-- start with the completion of the launch checklist, otherwise start at rollout.
CREATE TABLE staff_sync_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  since TEXT NOT NULL,
  last_checked_at TEXT,
  last_failed_at TEXT
);
INSERT INTO staff_sync_state (id, since)
SELECT 1, CASE WHEN COUNT(*) = 15 THEN MAX(updated_at)
               ELSE strftime('%Y-%m-%dT%H:%M:%fZ', 'now') END
FROM staff_tasks WHERE sequence BETWEEN 1 AND 15 AND status = 'done';

-- Keep these even after a task is edited, completed or removed.
CREATE TABLE staff_request_receipts (request_key TEXT PRIMARY KEY NOT NULL);

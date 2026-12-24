-- Run after creating the task schema in the dedicated staff database.
INSERT INTO staff_tasks (project, priority, title, notes) VALUES
  ('studio', 'high', 'Check the live Staff Hub',
    'Open /admin/staff on a phone. Create a test task, change its status, reload and remove it. Check the Requests and Directory links, then sign out and confirm the dashboard is private.'),
  ('studio', 'high', 'Verify owner sign-in on naser.trade',
    'The login endpoint accepts requests again. Sign in privately with the existing owner password and verify access to the dashboard. Keep passwords and verification codes out of tasks and chat.');

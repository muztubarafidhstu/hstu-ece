-- Run this ONLY if you already deployed the first version of the site:
--   npx wrangler d1 execute hstu_ece --remote --file=migrate-v2.sql
ALTER TABLE users ADD COLUMN photo_thumb_id TEXT;
UPDATE users SET photo_thumb_id = photo_id WHERE photo_thumb_id IS NULL;
UPDATE users SET role = 'super_admin' WHERE id = (SELECT MIN(id) FROM users WHERE role = 'admin');
CREATE TABLE IF NOT EXISTS login_failures (ip TEXT NOT NULL, at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS idx_login_failures ON login_failures(ip, at);

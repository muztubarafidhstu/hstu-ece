-- Run this ONLY if your database was created before this update
-- (it makes the mobile number optional and adds WhatsApp, LinkedIn, Facebook and emergency contact).
--   npx wrangler d1 execute hstu_ece --remote --file=migrate-v3.sql
-- All existing members and their data are kept.
CREATE TABLE users_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  student_id TEXT NOT NULL UNIQUE,
  batch TEXT NOT NULL,
  phone TEXT UNIQUE,
  email TEXT,
  password_hash TEXT NOT NULL DEFAULT '',
  salt TEXT NOT NULL DEFAULT '',
  address TEXT,
  district TEXT,
  sector TEXT,
  profession TEXT,
  company TEXT,
  position TEXT,
  experience REAL DEFAULT 0,
  bio TEXT,
  whatsapp TEXT,
  linkedin TEXT,
  facebook TEXT,
  emergency_name TEXT,
  emergency_phone TEXT,
  photo_id TEXT,
  photo_thumb_id TEXT,
  role TEXT NOT NULL DEFAULT 'member',
  status TEXT NOT NULL DEFAULT 'pending',
  created_at INTEGER NOT NULL
);
INSERT INTO users_new (id, name, student_id, batch, phone, email, password_hash, salt, address, district, sector,
  profession, company, position, experience, bio, photo_id, photo_thumb_id, role, status, created_at)
SELECT id, name, student_id, batch, NULLIF(phone, ''), email, password_hash, salt, address, district, sector,
  profession, company, position, experience, bio, photo_id, photo_thumb_id, role, status, created_at
FROM users;
DROP TABLE users;
ALTER TABLE users_new RENAME TO users;
CREATE INDEX IF NOT EXISTS idx_users_batch ON users(batch);

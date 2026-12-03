-- ONE-TIME upgrade for databases created before the November 2026 update.
-- Run it ONCE, right after `npm run db:remote`:
--   npx wrangler d1 execute hstu_ece --remote --file=migrate-v3.sql
-- It is also safe on a brand-new empty database. All existing members are kept.
-- Do NOT run it again later: it would reset WhatsApp/LinkedIn/Facebook/privacy fields.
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
  home_address TEXT,
  home_district TEXT,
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
  show_phone INTEGER NOT NULL DEFAULT 1,
  show_email INTEGER NOT NULL DEFAULT 1,
  show_whatsapp INTEGER NOT NULL DEFAULT 1,
  show_address INTEGER NOT NULL DEFAULT 1,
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

-- vacancies posted by alumni
CREATE TABLE IF NOT EXISTS job_posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  company TEXT NOT NULL,
  location TEXT,
  job_type TEXT,
  deadline TEXT,
  description TEXT NOT NULL,
  apply TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  place TEXT,
  event_date TEXT NOT NULL,   -- YYYY-MM-DD or YYYY-MM-DDTHH:MM
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS event_rsvps (
  event_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (event_id, user_id)
);

-- site settings, e.g. the WhatsApp group link
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT
);

-- Teachers' Corner (managed by super admins, visible to everyone)
CREATE TABLE IF NOT EXISTS teachers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  designation TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'current',   -- current | former
  research TEXT,
  email TEXT,
  profile_url TEXT,
  phone TEXT,
  note1 TEXT,                               -- two short notices / information written by the teacher
  note2 TEXT,
  notes_updated_at INTEGER,
  password_hash TEXT NOT NULL DEFAULT '',   -- teacher login (email + password set by a super admin)
  salt TEXT NOT NULL DEFAULT '',
  photo_id TEXT,
  photo_thumb_id TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

-- teacher logins
CREATE TABLE IF NOT EXISTS teacher_sessions (
  token TEXT PRIMARY KEY,
  teacher_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

-- In Memoriam: alumni, teachers and staff who have passed away (super admins manage, everyone can view)
CREATE TABLE IF NOT EXISTS memorial (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  kind TEXT NOT NULL DEFAULT 'alumni',   -- alumni | teacher | staff | student
  batch TEXT,
  designation TEXT,
  born TEXT,                             -- year or YYYY-MM-DD
  died TEXT,
  tribute TEXT,
  photo_id TEXT,
  photo_thumb_id TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

-- class updates posted by teachers: "20, 22 Batch - Dulal Sir - 10-11" (kept 30 days)
CREATE TABLE IF NOT EXISTS class_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  teacher_id INTEGER,
  batch TEXT NOT NULL,
  time TEXT NOT NULL,
  day TEXT NOT NULL,          -- YYYY-MM-DD (Bangladesh time)
  created_at INTEGER NOT NULL
);

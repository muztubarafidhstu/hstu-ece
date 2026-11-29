-- HSTU ECE Alumni database schema (Cloudflare D1 / SQLite)

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  student_id TEXT NOT NULL UNIQUE,
  batch TEXT NOT NULL,
  phone TEXT NOT NULL UNIQUE,
  email TEXT,
  password_hash TEXT NOT NULL DEFAULT '',  -- only admins have a password
  salt TEXT NOT NULL DEFAULT '',
  address TEXT,
  district TEXT,
  sector TEXT,          -- govt | private | business | abroad | higher_study | job_seeking | other
  profession TEXT,      -- engineer | teacher | researcher | officer | entrepreneur | other
  company TEXT,
  position TEXT,
  experience REAL DEFAULT 0,
  bio TEXT,
  photo_id TEXT,        -- full-quality photo (files table)
  photo_thumb_id TEXT,  -- small copy for lists
  role TEXT NOT NULL DEFAULT 'member',     -- member | admin | super_admin (max 2)
  status TEXT NOT NULL DEFAULT 'pending',  -- pending | approved
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS files (
  id TEXT PRIMARY KEY,
  owner_id INTEGER,
  mime TEXT NOT NULL,
  name TEXT,
  data BLOB NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  cv_id TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS notices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  pinned INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  body TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_batch ON users(batch);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);

-- failed login attempts, used to block guessing (10 failures per 15 minutes per IP)
CREATE TABLE IF NOT EXISTS login_failures (
  ip TEXT NOT NULL,
  at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_login_failures ON login_failures(ip, at);

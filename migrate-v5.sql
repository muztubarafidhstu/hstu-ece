-- Adds teacher login, mobile number and 2 short notices to the Teachers' Corner.
-- Run ONCE after `npm run db:remote` if your database was set up before this update:
--   npm run db:upgrade-teachers
-- (If it says "duplicate column name", your database already has these columns: nothing to do.)
ALTER TABLE teachers ADD COLUMN phone TEXT;
ALTER TABLE teachers ADD COLUMN note1 TEXT;
ALTER TABLE teachers ADD COLUMN note2 TEXT;
ALTER TABLE teachers ADD COLUMN notes_updated_at INTEGER;
ALTER TABLE teachers ADD COLUMN password_hash TEXT NOT NULL DEFAULT '';
ALTER TABLE teachers ADD COLUMN salt TEXT NOT NULL DEFAULT '';

-- Adds: teachers' short name (for class updates), and "how they passed away" + "added by" for In Memoriam.
-- Run ONCE after `npm run db:remote`:   npm run db:upgrade-classes
-- If it says "duplicate column name", it has already been done.
ALTER TABLE teachers ADD COLUMN short_name TEXT;
ALTER TABLE memorial ADD COLUMN cause TEXT;
ALTER TABLE memorial ADD COLUMN created_by INTEGER;

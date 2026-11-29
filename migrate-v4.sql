-- Adds the permanent address (home town) to an existing database.
-- Run it ONCE if your database was set up before this update:
--   npm run db:upgrade-home
-- (If it says "duplicate column name", your database already has these columns and nothing needs to be done.)
ALTER TABLE users ADD COLUMN home_address TEXT;
ALTER TABLE users ADD COLUMN home_district TEXT;

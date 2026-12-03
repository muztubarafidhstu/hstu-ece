# HSTU ECE Alumni — hstu-ece.rafid0.com

Alumni website for the Department of Electronics and Communication Engineering, HSTU.
It runs **free** on Cloudflare: one Worker (website + API) and one D1 database (members, photos, CVs, notices, chat).
No server or hosting to buy.

## Features
- Registration (max **2000** members): name, student ID, batch, mobile (optional), email, WhatsApp, LinkedIn and
  Facebook links, emergency contact (only the member and admins can see it), address, district, job sector
  (Govt / Private / Business / Abroad / Higher study / Looking for job / Student / Other), profession, company,
  position, experience, bio, photo (resized automatically).
- **Roles:**
  | Role | How they log in | What they can do |
  |---|---|---|
  | **Super Admin** (max 5) | Student ID + password | Everything: approve members, approve someone as Admin, make Super Admins, reset passwords, delete people |
  | **Admin** (max 20) | Student ID + password | Only approve or reject new **general members** (they can also see all members' details) |
  | **Member** | Student ID + mobile number (or a password if they registered without a mobile) | Use the site after approval |
  - The first person to register becomes Super Admin and sets a password.
  - A Super Admin can press **"Approve as Admin"** on a new registration, or change anyone's role on the Admin page.
  - After 10 wrong login tries from one internet connection, login is blocked for 15 minutes.
- **Photos and CVs** are stored in **Workers KV** (1 GB free, no card needed); D1 keeps only the list of files.
  Photos are saved at about 1200 px (~300 KB) plus a small copy for lists, so 2000 photos use about 600 MB.
  Only logged-in, approved members can open them. Click a profile photo to see it full size.
- Member directory (login required): search by name, mobile, student ID, address, company;
  filter by batch, district, sector (Govt / Private / Business / Abroad / Higher study-PhD / Looking for job) and
  profession (Engineer / Teacher / Researcher / …).
- Job Requests: members upload a CV (PDF) + short summary; everyone can see and download.
- Notice Board: admins post (and pin) notices; everyone reads.
- Chat: one group chat room; only the newest 100 messages are kept, older ones are deleted automatically.
- Admin page: approve members, make other admins, reset passwords, delete members.
- **Jobs:** "Job openings" (vacancies posted by alumni) and "Looking for a job" (CV + summary).
- **Events:** admins create events; members tap "I'm going" and can see who is coming.
- **Explore:** every batch (click to see its members) and where alumni live (district / country).
- **Privacy:** each member chooses whether others see their mobile, WhatsApp, email and address.
- **WhatsApp group:** the super admin saves the group invite link; approved members see a "Join WhatsApp group" button.
- **Backup:** super admins download all members as an Excel (CSV) file and all photos as ZIP files.
- **App:** the site can be installed on Android, iPhone and PC home screens (menu link "Download app" on the home page).
- **Bangla / English** switch in the menu.
- **Public search (no login):** anyone can search by name or batch and sees only name, batch and small photo.
- **Teachers' Corner:** current and former teachers (photo, designation, research, email, mobile, 2 short notices).
  Super admins add/edit/remove teachers and give each teacher a login (email + password).
  Teachers log in (Login → Teacher tab) and edit their own card. Mobile numbers are shown only to logged-in members and teachers.
- **In Memoriam:** a respectful page for alumni, teachers and staff who have passed away (photo, dates, how they passed away, a few words).
  Teachers and admins add/edit entries; super admins (or whoever added an entry) can remove it; everyone can view.
- **Class updates:** teachers post one line per class (batch + time), shown to logged-in members and teachers as
  "20, 22 Batch - Dulal Sir - 10-11" on the Members, Notices and Teachers' Corner pages. Teachers set their short name in My Profile.
- **Login help:** the login page shows admins' WhatsApp buttons (admins who allow showing their WhatsApp).

## Deploy (one time, from your computer)

You need Node.js 20+ installed. In this folder:

```bash
npm install
npx wrangler login
npx wrangler d1 create hstu_ece
```

Copy the `database_id` it prints into `wrangler.toml` (replace `REPLACE_WITH_YOUR_D1_DATABASE_ID`).
Then create the photo storage and copy its `id` into `wrangler.toml` (replace `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`):

```bash
npx wrangler kv namespace create hstu-ece-files
```

Then:

```bash
npm run db:remote
npm run deploy
```

Wrangler creates the `hstu-ece.rafid0.com` DNS record and SSL certificate automatically (because rafid0.com is on Cloudflare).
Open https://hstu-ece.rafid0.com and **register yourself first**. You become Super Admin and choose your password.

To update the site later: change files and run `npm run deploy` again (data is kept).

**Already set up the database before?** `npm run db:remote` is safe to run again; it only adds new tables (e.g. Teachers' Corner).

**Database set up before the class-updates update?** Run `npm run db:remote` and then once `npm run db:upgrade-classes`
("duplicate column name" means it is already done).

**Database set up before the teacher-login update?** Run once: `npm run db:upgrade-teachers`
("duplicate column name" means it is already done).

**Database set up before the "home town" update?** Run once: `npm run db:upgrade-home` (adds permanent address columns).

**Database created before the November 2026 update** (optional mobile, WhatsApp/LinkedIn/Facebook, emergency contact)?
Run this once before deploying; all members are kept:
```bash
npx wrangler d1 execute hstu_ece --remote --file=migrate-v3.sql
```

## Run locally
```bash
npm install
npm run db:local
npm run dev
```
Open http://127.0.0.1:8787

## Free-plan limits
- Workers: 100,000 requests/day
- D1: 500 MB per database (text data only, far more than 2000 members need)
- KV (photos and CVs): 1 GB storage, 100,000 reads/day, 1,000 uploads/day (each registration with a photo uses 2)
- Photos max 650 KB each (+ ~10 KB small copy); CVs max 1 MB.

## Settings
In `wrangler.toml` → `[vars]`: `MAX_MEMBERS` (default 2000) and `CHAT_KEEP` (default 100).

## Android app (.apk)
- The APK is at `public/download/hstu-ece-alumni.apk`; the app page (`/#/app`) has a "Download for Android" button.
- It is a Trusted Web Activity: it opens https://hstu-ece.rafid0.com full-screen in Chrome (package `com.rafid0.hstuece`).
  The website serves `/.well-known/assetlinks.json` (in `src/index.js`) so Android shows it without an address bar.
- Source: `android/`. It is signed with the owner's private key `hstu-ece-release.jks`, which is **not** in this repository.
  Keep that file and its password safe: every future version of the app must be signed with the same key.
- Rebuild (needs Android SDK 35 + JDK 17+):
  ```bash
  cd android
  HSTU_KEYSTORE=/path/to/hstu-ece-release.jks HSTU_KEYSTORE_PASSWORD=... HSTU_KEY_PASSWORD=... gradle assembleRelease
  ```
  Raise `versionCode` in `android/app/build.gradle` for each new version, then copy
  `android/app/build/outputs/apk/release/app-release.apk` to `public/download/hstu-ece-alumni.apk` and deploy.

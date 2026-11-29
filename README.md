# HSTU ECE Alumni — hstu-ece.rafid0.com

Alumni website for the Department of Electronics and Communication Engineering, HSTU.
It runs **free** on Cloudflare: one Worker (website + API) and one D1 database (members, photos, CVs, notices, chat).
No server or hosting to buy.

## Features
- Registration (max 200 members): name, student ID, batch, mobile, email, address, district, job sector,
  profession, company, position, experience, bio, photo (resized automatically).
- **Roles:**
  | Role | How they log in | What they can do |
  |---|---|---|
  | **Super Admin** (max 2) | Student ID + password | Everything: approve members, approve someone as Admin, make Super Admins, reset passwords, delete people |
  | **Admin** | Student ID + password | Approve or reject new **general members** only, post notices, remove chat messages/job posts |
  | **Member** | Mobile number + student ID | Use the site after approval |
  - The first person to register becomes Super Admin and sets a password.
  - A Super Admin can press **"Approve as Admin"** on a new registration, or change anyone's role on the Admin page.
  - After 10 wrong login tries from one internet connection, login is blocked for 15 minutes.
- **Photos:** saved in high quality (up to 2000 px, usually 0.5-1.8 MB) plus a small copy for lists.
  Stored inside the D1 database (`files` table). 200 photos use at most about 370 MB.
  Only logged-in, approved members can open them. Click a profile photo to see it full size.
- Member directory (login required): search by name, mobile, student ID, address, company;
  filter by batch, district, sector (Govt / Private / Business / Abroad / Higher study-PhD / Looking for job) and
  profession (Engineer / Teacher / Researcher / …).
- Job Requests: members upload a CV (PDF) + short summary; everyone can see and download.
- Notice Board: admins post (and pin) notices; everyone reads.
- Chat: one group chat room; only the newest 100 messages are kept, older ones are deleted automatically.
- Admin page: approve members, make other admins, reset passwords, delete members.

## Deploy (one time, from your computer)

You need Node.js 20+ installed. In this folder:

```bash
npm install
npx wrangler login
npx wrangler d1 create hstu_ece
```

Copy the `database_id` it prints into `wrangler.toml` (replace `REPLACE_WITH_YOUR_D1_DATABASE_ID`). Then:

```bash
npm run db:remote
npm run deploy
```

Wrangler creates the `hstu-ece.rafid0.com` DNS record and SSL certificate automatically (because rafid0.com is on Cloudflare).
Open https://hstu-ece.rafid0.com and **register yourself first**. You become Super Admin and choose your password.

To update the site later: change files and run `npm run deploy` again (data is kept).

**Already deployed the first version?** Run this once before deploying the new version:
```bash
npx wrangler d1 execute hstu_ece --remote --file=migrate-v2.sql
```

## Run locally
```bash
npm install
npm run db:local
npm run dev
```
Open http://127.0.0.1:8787

## Free-plan limits (more than enough for 200 members)
- Workers: 100,000 requests/day
- D1: 5 GB storage, 5 million reads/day, 100,000 writes/day
- Photos max 1.85 MB each (+ ~30 KB small copy); CVs max 1.8 MB.

## Settings
In `wrangler.toml` → `[vars]`: `MAX_MEMBERS` (default 200) and `CHAT_KEEP` (default 100).

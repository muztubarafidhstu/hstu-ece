// HSTU ECE Alumni — Cloudflare Worker API
// Static pages come from ./public; everything under /api/* is handled here.

const SESSION_DAYS = 30;
const PHOTO_MAX = 1900 * 1024;       // full-quality photo (D1 allows max 2 MB per value)
const THUMB_MAX = 300 * 1024;        // small copy for lists, chat, etc.
const MAX_SUPER = 2;                 // maximum number of super admins
const ADMIN_ROLES = ['admin', 'super_admin'];
const CV_MAX = 1800 * 1024;          // D1 limits a single value to 2 MB
const SECTORS = ['govt', 'private', 'business', 'abroad', 'higher_study', 'job_seeking', 'other'];
const PROFESSIONS = ['engineer', 'teacher', 'researcher', 'officer', 'entrepreneur', 'other'];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    try {
      return await route(request, env, url);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message }, err.status);
      console.error(err);
      return json({ error: 'Server error' }, 500);
    }
  },
};

class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new HttpError(status, message); };

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...headers },
  });
}

async function route(request, env, url) {
  const path = url.pathname;
  const method = request.method;

  // Simple CSRF guard: every state-changing call must come from our own fetch() code.
  if (method !== 'GET' && request.headers.get('x-requested-with') !== 'fetch') fail(403, 'Bad request origin');

  // ---- public endpoints ----
  if (path === '/api/stats' && method === 'GET') {
    // Public numbers for the home page (counts only, no personal data).
    const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first();
    const b = await env.DB.prepare("SELECT COUNT(DISTINCT batch) AS n FROM users WHERE status = 'approved'").first();
    const { results } = await env.DB.prepare("SELECT sector, COUNT(*) AS n FROM users WHERE status = 'approved' GROUP BY sector").all();
    const sectors = Object.fromEntries(results.map((x) => [x.sector, x.n]));
    return json({ members: r.n, max: Number(env.MAX_MEMBERS || 200), batches: b.n, sectors });
  }
  if (path === '/api/register' && method === 'POST') return register(request, env);
  if (path === '/api/login' && method === 'POST') return login(request, env);
  if (path === '/api/logout' && method === 'POST') {
    const token = getCookie(request, 'sid');
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    return json({ ok: true }, 200, { 'set-cookie': cookie('sid', '', 0) });
  }

  // ---- logged-in endpoints ----
  const me = await currentUser(request, env);
  if (!me) fail(401, 'Please log in');

  if (path === '/api/me' && method === 'GET') return json({ user: publicUser(me, true) });
  if (me.status !== 'approved' && path !== '/api/me') fail(403, 'Your account is waiting for admin approval');

  if (path === '/api/me' && method === 'PUT') return updateProfile(request, env, me);
  if (path === '/api/filters' && method === 'GET') return filters(env);
  if (path === '/api/members' && method === 'GET') return listMembers(env, url);

  let m;
  if ((m = path.match(/^\/api\/members\/(\d+)$/)) && method === 'GET') {
    const u = await env.DB.prepare("SELECT * FROM users WHERE id = ? AND status = 'approved'").bind(m[1]).first();
    if (!u) fail(404, 'Member not found');
    return json({ user: publicUser(u) });
  }
  if ((m = path.match(/^\/api\/files\/([a-f0-9]{32})$/)) && method === 'GET') return serveFile(env, m[1]);

  // job requests
  if (path === '/api/jobs' && method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT j.*, u.name, u.batch, u.phone, u.email, u.photo_id, u.photo_thumb_id FROM jobs j JOIN users u ON u.id = j.user_id
       ORDER BY j.created_at DESC LIMIT 200`).all();
    return json({ jobs: results });
  }
  if (path === '/api/jobs' && method === 'POST') return createJob(request, env, me);
  if ((m = path.match(/^\/api\/jobs\/(\d+)$/)) && method === 'DELETE') {
    const job = await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(m[1]).first();
    if (!job) fail(404, 'Not found');
    if (job.user_id !== me.id && !ADMIN_ROLES.includes(me.role)) fail(403, 'Not allowed');
    await env.DB.batch([
      env.DB.prepare('DELETE FROM jobs WHERE id = ?').bind(job.id),
      env.DB.prepare('DELETE FROM files WHERE id = ?').bind(job.cv_id || ''),
    ]);
    return json({ ok: true });
  }

  // notice board (admins post, everyone reads)
  if (path === '/api/notices' && method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT n.*, u.name FROM notices n JOIN users u ON u.id = n.user_id
       ORDER BY n.pinned DESC, n.created_at DESC LIMIT 100`).all();
    return json({ notices: results });
  }
  if (path === '/api/notices' && method === 'POST') {
    requireAdmin(me);
    const b = await request.json();
    const title = clean(b.title, 150), body = clean(b.body, 5000);
    if (!title || !body) fail(400, 'Title and text are required');
    await env.DB.prepare('INSERT INTO notices (user_id, title, body, pinned, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(me.id, title, body, b.pinned ? 1 : 0, Date.now()).run();
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/notices\/(\d+)$/)) && method === 'DELETE') {
    requireAdmin(me);
    await env.DB.prepare('DELETE FROM notices WHERE id = ?').bind(m[1]).run();
    return json({ ok: true });
  }

  // chat (only the newest CHAT_KEEP messages are kept)
  if (path === '/api/messages' && method === 'GET') {
    const after = Number(url.searchParams.get('after') || 0);
    const keep = Number(env.CHAT_KEEP || 100);
    const { results } = await env.DB.prepare(
      `SELECT * FROM (SELECT m.id, m.user_id, m.body, m.created_at, u.name, u.batch, u.photo_id, u.photo_thumb_id
         FROM messages m JOIN users u ON u.id = m.user_id WHERE m.id > ? ORDER BY m.id DESC LIMIT ?)
       ORDER BY id ASC`).bind(after, keep).all();
    return json({ messages: results });
  }
  if (path === '/api/messages' && method === 'POST') {
    const b = await request.json();
    const body = clean(b.body, 1000);
    if (!body) fail(400, 'Empty message');
    const keep = Number(env.CHAT_KEEP || 100);
    await env.DB.batch([
      env.DB.prepare('INSERT INTO messages (user_id, body, created_at) VALUES (?, ?, ?)').bind(me.id, body, Date.now()),
      env.DB.prepare('DELETE FROM messages WHERE id NOT IN (SELECT id FROM messages ORDER BY id DESC LIMIT ?)').bind(keep),
    ]);
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/messages\/(\d+)$/)) && method === 'DELETE') {
    const msg = await env.DB.prepare('SELECT * FROM messages WHERE id = ?').bind(m[1]).first();
    if (msg && (msg.user_id === me.id || ADMIN_ROLES.includes(me.role))) {
      await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(msg.id).run();
    }
    return json({ ok: true });
  }

  // ---- admin panel ----
  // super_admin (max 2): everything. admin: can only approve general members (plus moderate notices/chat/jobs).
  if (path === '/api/admin/users' && method === 'GET') {
    requireAdmin(me);
    const { results } = await env.DB.prepare(
      `SELECT id, name, student_id, batch, phone, email, role, status, photo_thumb_id, created_at FROM users
       ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, CASE role WHEN 'super_admin' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, created_at DESC`).all();
    return json({ users: results, max_super: MAX_SUPER });
  }
  if ((m = path.match(/^\/api\/admin\/users\/(\d+)$/))) {
    requireAdmin(me);
    const id = Number(m[1]);
    const target = await env.DB.prepare('SELECT * FROM users WHERE id = ?').bind(id).first();
    if (!target) fail(404, 'Member not found');
    const isSuper = me.role === 'super_admin';

    if (method === 'POST') {
      const b = await request.json();

      // Approve a general member — any admin can do this.
      if (b.action === 'approve') {
        if (target.role !== 'member' && !isSuper) fail(403, 'Only a super admin can approve admins');
        await env.DB.prepare("UPDATE users SET status = 'approved' WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // Everything below is super-admin only.
      if (!isSuper) fail(403, 'Only a super admin can do this');

      if (b.action === 'set_role') {
        const role = b.role;
        if (!['member', 'admin', 'super_admin'].includes(role)) fail(400, 'Unknown role');
        if (id === me.id) fail(400, 'You cannot change your own role');
        if (role === 'super_admin' && target.role !== 'super_admin') {
          const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'super_admin'").first()).n;
          if (n >= MAX_SUPER) fail(400, `There can be only ${MAX_SUPER} super admins`);
        }
        if (role === 'member') {
          // back to member: password removed, logs in with mobile + student ID
          await env.DB.batch([
            env.DB.prepare("UPDATE users SET role = 'member', password_hash = '', salt = '' WHERE id = ?").bind(id),
            env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
          ]);
          return json({ ok: true });
        }
        // admin / super_admin need a password. Required when the person has none yet.
        const pw = String(b.password || '');
        if (!target.password_hash && pw.length < 8) fail(400, 'Set a password of at least 8 characters');
        if (pw && pw.length < 8) fail(400, 'Password must be at least 8 characters');
        const stmts = [];
        if (pw) {
          const { hash, salt } = await hashPassword(pw);
          stmts.push(env.DB.prepare('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?').bind(hash, salt, id));
        }
        stmts.push(env.DB.prepare("UPDATE users SET role = ?, status = 'approved' WHERE id = ?").bind(role, id));
        stmts.push(env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id));
        await env.DB.batch(stmts);
        return json({ ok: true });
      }

      if (b.action === 'reset_password') {
        if (target.role === 'member') fail(400, 'Members do not have passwords');
        const pw = String(b.password || '');
        if (pw.length < 8) fail(400, 'Password must be at least 8 characters');
        const { hash, salt } = await hashPassword(pw);
        await env.DB.batch([
          env.DB.prepare('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?').bind(hash, salt, id),
          env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
        ]);
        return json({ ok: true });
      }
      fail(400, 'Unknown action');
    }
    if (method === 'DELETE') {
      // Super admins can delete members/admins. Admins can only reject (delete) pending general members.
      if (id === me.id) fail(400, 'You cannot delete yourself');
      if (target.role === 'super_admin') fail(403, 'A super admin cannot be deleted. Change their role first.');
      if (!isSuper && !(target.role === 'member' && target.status === 'pending')) fail(403, 'Admins can only reject pending members');
      await deleteUser(env, id);
      return json({ ok: true });
    }
  }

  fail(404, 'Not found');
}

// ---------------- auth ----------------

async function register(request, env) {
  const form = await request.formData();
  const max = Number(env.MAX_MEMBERS || 200);
  const count = (await env.DB.prepare('SELECT COUNT(*) AS n FROM users').first()).n;
  if (count >= max) fail(403, `Registration is full (maximum ${max} members)`);

  const p = readProfile(form);
  if (!p.name || !p.student_id || !p.batch || !p.phone) fail(400, 'Name, student ID, batch and mobile number are required');
  if (!/^01\d{9}$/.test(p.phone)) fail(400, 'Enter a valid Bangladeshi mobile number (01XXXXXXXXX)');

  const dup = await env.DB.prepare('SELECT student_id, phone FROM users WHERE student_id = ? OR phone = ?')
    .bind(p.student_id, p.phone).first();
  if (dup) fail(409, dup.student_id === p.student_id ? 'This student ID is already registered' : 'This mobile number is already registered');

  // The very first person to register becomes super admin and must set a password.
  // Everyone else is a member: no password, logs in with mobile number + student ID.
  const first = count === 0;
  let hash = '', salt = '';
  if (first) {
    const password = String(form.get('password') || '');
    if (password.length < 8) fail(400, 'Admin password must be at least 8 characters');
    ({ hash, salt } = await hashPassword(password));
  }
  const now = Date.now();

  const res = await env.DB.prepare(
    `INSERT INTO users (name, student_id, batch, phone, email, password_hash, salt, address, district, sector,
       profession, company, position, experience, bio, role, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(p.name, p.student_id, p.batch, p.phone, p.email, hash, salt, p.address, p.district, p.sector,
      p.profession, p.company, p.position, p.experience, p.bio, first ? 'super_admin' : 'member', first ? 'approved' : 'pending', now)
    .run();
  const userId = res.meta.last_row_id;

  const ph = await savePhotoPair(env, userId, form);
  if (ph) await env.DB.prepare('UPDATE users SET photo_id = ?, photo_thumb_id = ? WHERE id = ?').bind(ph.full, ph.thumb, userId).run();

  const token = await newSession(env, userId);
  return json({ ok: true, pending: !first }, 200, { 'set-cookie': cookie('sid', token, SESSION_DAYS * 86400) });
}

async function login(request, env) {
  const ip = request.headers.get('cf-connecting-ip') || 'local';
  await checkRateLimit(env, ip);
  const b = await request.json();
  const studentId = clean(b.student_id, 30);
  let u;
  if (b.type === 'admin') {
    // Admin: student ID + password
    u = await env.DB.prepare("SELECT * FROM users WHERE student_id = ? AND role IN ('admin', 'super_admin')").bind(studentId).first();
    if (!u || !u.password_hash || !(await verifyPassword(String(b.password || ''), u.salt, u.password_hash))) {
      await recordFailure(env, ip);
      fail(401, 'Wrong student ID or password');
    }
  } else {
    // Member: mobile number + student ID (no password). Admin accounts must use admin login.
    const phone = normalizePhone(clean(b.phone, 20));
    u = await env.DB.prepare('SELECT * FROM users WHERE phone = ? AND student_id = ?').bind(phone, studentId).first();
    if (!u) { await recordFailure(env, ip); fail(401, 'Mobile number and student ID do not match'); }
    if (ADMIN_ROLES.includes(u.role)) fail(401, 'This is an admin account. Please use Admin login.');
  }
  const token = await newSession(env, u.id);
  return json({ ok: true }, 200, { 'set-cookie': cookie('sid', token, SESSION_DAYS * 86400) });
}

async function currentUser(request, env) {
  const token = getCookie(request, 'sid');
  if (!token) return null;
  return env.DB.prepare('SELECT u.* FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ? AND s.expires_at > ?')
    .bind(token, Date.now()).first();
}

async function newSession(env, userId) {
  const token = randomHex(32);
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(Date.now()),
    env.DB.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)')
      .bind(token, userId, Date.now() + SESSION_DAYS * 86400 * 1000),
  ]);
  return token;
}

// Block an IP for 15 minutes after 10 failed logins (stops people guessing IDs).
const LOGIN_WINDOW = 15 * 60 * 1000;
async function checkRateLimit(env, ip) {
  const r = await env.DB.prepare('SELECT COUNT(*) AS n FROM login_failures WHERE ip = ? AND at > ?')
    .bind(ip, Date.now() - LOGIN_WINDOW).first();
  if (r.n >= 10) fail(429, 'Too many wrong attempts. Please try again after 15 minutes.');
}
async function recordFailure(env, ip) {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM login_failures WHERE at < ?').bind(Date.now() - LOGIN_WINDOW),
    env.DB.prepare('INSERT INTO login_failures (ip, at) VALUES (?, ?)').bind(ip, Date.now()),
  ]);
}

function requireAdmin(me) { if (!ADMIN_ROLES.includes(me.role)) fail(403, 'Admins only'); }

async function hashPassword(password, saltHex) {
  const salt = saltHex || randomHex(16);
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: hexToBytes(salt), iterations: 100000 }, key, 256);
  return { hash: bytesToHex(new Uint8Array(bits)), salt };
}

async function verifyPassword(password, salt, expected) {
  const { hash } = await hashPassword(password, salt);
  if (hash.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < hash.length; i++) diff |= hash.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}

// ---------------- profile / members ----------------

function readProfile(form) {
  const sector = clean(form.get('sector'), 20);
  const profession = clean(form.get('profession'), 20);
  return {
    name: clean(form.get('name'), 100),
    student_id: clean(form.get('student_id'), 30),
    batch: clean(form.get('batch'), 20),
    phone: normalizePhone(clean(form.get('phone'), 20)),
    email: clean(form.get('email'), 120),
    address: clean(form.get('address'), 300),
    district: clean(form.get('district'), 60),
    sector: SECTORS.includes(sector) ? sector : 'other',
    profession: PROFESSIONS.includes(profession) ? profession : 'other',
    company: clean(form.get('company'), 150),
    position: clean(form.get('position'), 120),
    experience: Math.max(0, Math.min(60, Number(form.get('experience')) || 0)),
    bio: clean(form.get('bio'), 1000),
  };
}

async function updateProfile(request, env, me) {
  const form = await request.formData();
  const p = readProfile(form);
  if (!p.name || !p.batch || !p.phone) fail(400, 'Name, batch and mobile number are required');
  if (!/^01\d{9}$/.test(p.phone)) fail(400, 'Enter a valid Bangladeshi mobile number (01XXXXXXXXX)');
  const dup = await env.DB.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').bind(p.phone, me.id).first();
  if (dup) fail(409, 'This mobile number is used by another member');

  await env.DB.prepare(
    `UPDATE users SET name=?, batch=?, phone=?, email=?, address=?, district=?, sector=?, profession=?, company=?,
       position=?, experience=?, bio=? WHERE id=?`)
    .bind(p.name, p.batch, p.phone, p.email, p.address, p.district, p.sector, p.profession, p.company,
      p.position, p.experience, p.bio, me.id).run();

  const ph = await savePhotoPair(env, me.id, form);
  if (ph) {
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET photo_id = ?, photo_thumb_id = ? WHERE id = ?').bind(ph.full, ph.thumb, me.id),
      env.DB.prepare('DELETE FROM files WHERE id IN (?, ?)').bind(me.photo_id || '', me.photo_thumb_id || ''),
    ]);
  }

  const newPw = String(form.get('new_password') || '');
  if (newPw && ADMIN_ROLES.includes(me.role)) {
    if (!(await verifyPassword(String(form.get('current_password') || ''), me.salt, me.password_hash))) fail(400, 'Current password is wrong');
    if (newPw.length < 8) fail(400, 'New password must be at least 8 characters');
    const { hash, salt } = await hashPassword(newPw);
    await env.DB.prepare('UPDATE users SET password_hash = ?, salt = ? WHERE id = ?').bind(hash, salt, me.id).run();
  }
  return json({ ok: true });
}

async function listMembers(env, url) {
  const q = clean(url.searchParams.get('q'), 100);
  const where = ["status = 'approved'"];
  const args = [];
  if (q) {
    const like = `%${q.replace(/[%_\\]/g, '\\$&')}%`;
    where.push(`(name LIKE ?1 ESCAPE '\\' OR student_id LIKE ?1 ESCAPE '\\' OR phone LIKE ?1 ESCAPE '\\'
      OR address LIKE ?1 ESCAPE '\\' OR district LIKE ?1 ESCAPE '\\' OR company LIKE ?1 ESCAPE '\\' OR position LIKE ?1 ESCAPE '\\')`);
    args.push(like);
  }
  for (const key of ['batch', 'district', 'sector', 'profession']) {
    const v = clean(url.searchParams.get(key), 60);
    if (v) { args.push(v); where.push(`${key} = ?${args.length}`); }
  }
  const sql = `SELECT * FROM users WHERE ${where.join(' AND ')} ORDER BY batch ASC, name ASC LIMIT 300`;
  const { results } = await env.DB.prepare(sql).bind(...args).all();
  return json({ members: results.map((u) => publicUser(u)) });
}

async function filters(env) {
  const batches = await env.DB.prepare("SELECT DISTINCT batch FROM users WHERE status='approved' AND batch != '' ORDER BY batch").all();
  const districts = await env.DB.prepare("SELECT DISTINCT district FROM users WHERE status='approved' AND district != '' ORDER BY district").all();
  return json({
    batches: batches.results.map((r) => r.batch),
    districts: districts.results.map((r) => r.district),
  });
}

function publicUser(u, self = false) {
  const out = {
    id: u.id, name: u.name, student_id: u.student_id, batch: u.batch, phone: u.phone, email: u.email,
    address: u.address, district: u.district, sector: u.sector, profession: u.profession, company: u.company,
    position: u.position, experience: u.experience, bio: u.bio, photo_id: u.photo_id, photo_thumb_id: u.photo_thumb_id, role: u.role,
  };
  if (self) out.status = u.status;
  return out;
}

async function deleteUser(env, id) {
  const u = await env.DB.prepare('SELECT photo_id FROM users WHERE id = ?').bind(id).first();
  if (!u) return;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM files WHERE owner_id = ?').bind(id),
    env.DB.prepare('DELETE FROM jobs WHERE user_id = ?').bind(id),
    env.DB.prepare('DELETE FROM messages WHERE user_id = ?').bind(id),
    env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(id),
    env.DB.prepare('DELETE FROM users WHERE id = ?').bind(id),
  ]);
}

// ---------------- job requests ----------------

async function createJob(request, env, me) {
  const form = await request.formData();
  const title = clean(form.get('title'), 150);
  const summary = clean(form.get('summary'), 2000);
  if (!title || !summary) fail(400, 'Title and summary are required');
  const cv = form.get('cv');
  if (!cv || typeof cv !== 'object' || cv.size === 0) fail(400, 'Please attach your CV (PDF)');
  const cvId = await saveFile(env, me.id, cv, 'pdf', CV_MAX);
  await env.DB.prepare('INSERT INTO jobs (user_id, title, summary, cv_id, created_at) VALUES (?, ?, ?, ?, ?)')
    .bind(me.id, title, summary, cvId, Date.now()).run();
  return json({ ok: true });
}

// ---------------- files (stored inside D1) ----------------

async function saveFile(env, ownerId, file, kind, maxBytes) {
  if (file.size > maxBytes) fail(413, `File is too large (max ${Math.round(maxBytes / 1024)} KB)`);
  const bytes = new Uint8Array(await file.arrayBuffer());
  let mime;
  if (kind === 'pdf') {
    if (!(bytes[0] === 0x25 && bytes[1] === 0x50 && bytes[2] === 0x44 && bytes[3] === 0x46)) fail(400, 'CV must be a PDF file');
    mime = 'application/pdf';
  } else {
    if (bytes[0] === 0xff && bytes[1] === 0xd8) mime = 'image/jpeg';
    else if (bytes[0] === 0x89 && bytes[1] === 0x50) mime = 'image/png';
    else if (bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) mime = 'image/webp';
    else fail(400, 'Photo must be a JPG, PNG or WebP image');
  }
  const id = randomHex(16);
  await env.DB.prepare('INSERT INTO files (id, owner_id, mime, name, data, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, ownerId, mime, clean(file.name, 120), bytes, Date.now()).run();
  return id;
}

// The browser sends two versions: 'photo' (high quality) and 'photo_thumb' (small, for lists).
async function savePhotoPair(env, ownerId, form) {
  const photo = form.get('photo');
  if (!photo || typeof photo !== 'object' || photo.size === 0) return null;
  const full = await saveFile(env, ownerId, photo, 'image', PHOTO_MAX);
  const t = form.get('photo_thumb');
  const thumb = t && typeof t === 'object' && t.size > 0 ? await saveFile(env, ownerId, t, 'image', THUMB_MAX) : full;
  return { full, thumb };
}

async function serveFile(env, id) {
  const f = await env.DB.prepare('SELECT mime, name, data FROM files WHERE id = ?').bind(id).first();
  if (!f) fail(404, 'File not found');
  const data = f.data instanceof ArrayBuffer ? f.data : new Uint8Array(f.data);
  const fname = (f.name || 'file').replace(/[^\w.\- ]/g, '_');
  return new Response(data, {
    headers: {
      'content-type': f.mime,
      'content-disposition': `inline; filename="${fname}"`,
      'cache-control': 'private, max-age=86400',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:",
    },
  });
}

// ---------------- helpers ----------------

function clean(v, max) {
  if (v === null || v === undefined) return '';
  return String(v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').trim().slice(0, max);
}

function normalizePhone(p) {
  let d = String(p || '').replace(/[^\d+]/g, '');
  if (d.startsWith('+880')) d = '0' + d.slice(4);
  else if (d.startsWith('880') && d.length === 13) d = '0' + d.slice(3);
  return d;
}

function getCookie(request, name) {
  const header = request.headers.get('cookie') || '';
  for (const part of header.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return null;
}

function cookie(name, value, maxAge) {
  return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function randomHex(bytes) {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(bytes)));
}
function bytesToHex(b) { return [...b].map((x) => x.toString(16).padStart(2, '0')).join(''); }
function hexToBytes(h) { return new Uint8Array(h.match(/.{2}/g).map((x) => parseInt(x, 16))); }

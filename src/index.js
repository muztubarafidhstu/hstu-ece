// HSTU ECE Alumni — Cloudflare Worker API
// Static pages come from ./public; everything under /api/* is handled here.

const SESSION_DAYS = 30;
const PHOTO_MAX = 700 * 1024;        // profile photo (~1200 px, resized in the browser)
const THUMB_MAX = 150 * 1024;        // small copy for lists, chat, etc.
const MAX_SUPER = 5;                 // maximum number of super admins
// ECE Club, HSTU on Facebook (used until a super admin saves other links on the Admin page)
const DEFAULT_FB_PAGE = 'https://www.facebook.com/ececlubhstu';
const DEFAULT_FB_GROUP = 'https://www.facebook.com/groups/ececlubhstu';
// Always shown on the login page under "Need help logging in?"
const HELP_CONTACTS = [{ name: 'Rafid', whatsapp: '01717619164' }];
const MAX_ADMIN = 20;                // maximum number of (normal) admins
// The 64 districts of Bangladesh, plus an option for members living abroad.
const DISTRICTS = ['Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura', 'Brahmanbaria', 'Chandpur',
  'Chapai Nawabganj', 'Chattogram', 'Chuadanga', "Cox's Bazar", 'Cumilla', 'Dhaka', 'Dinajpur', 'Faridpur', 'Feni',
  'Gaibandha', 'Gazipur', 'Gopalganj', 'Habiganj', 'Jamalpur', 'Jashore', 'Jhalokathi', 'Jhenaidah', 'Joypurhat',
  'Khagrachhari', 'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia', 'Lakshmipur', 'Lalmonirhat', 'Madaripur', 'Magura',
  'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj', 'Mymensingh', 'Naogaon', 'Narail', 'Narayanganj', 'Narsingdi',
  'Natore', 'Netrokona', 'Nilphamari', 'Noakhali', 'Pabna', 'Panchagarh', 'Patuakhali', 'Pirojpur', 'Rajbari',
  'Rajshahi', 'Rangamati', 'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj', 'Sunamganj', 'Sylhet',
  'Tangail', 'Thakurgaon', 'Outside Bangladesh'];
const ADMIN_ROLES = ['admin', 'super_admin'];
const CV_MAX = 1024 * 1024;          // CV PDF, max 1 MB
// Photos and CVs live in Workers KV (binding FILES, 1 GB free). D1 keeps only the file list.
const SECTORS = ['govt', 'private', 'business', 'abroad', 'higher_study', 'job_seeking', 'student', 'other'];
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
  let m0;

  // Simple CSRF guard: every state-changing call must come from our own fetch() code.
  if (method !== 'GET' && request.headers.get('x-requested-with') !== 'fetch') fail(403, 'Bad request origin');

  // Proves to Android that the HSTU ECE Alumni app (com.rafid0.hstuece) belongs to this website,
  // so the app opens full-screen without a browser address bar.
  if (path === '/.well-known/assetlinks.json') {
    return json([{
      relation: ['delegate_permission/common.handle_all_urls'],
      target: {
        namespace: 'android_app',
        package_name: 'com.rafid0.hstuece',
        sha256_cert_fingerprints: ['81:27:73:3E:E8:79:F9:31:45:8A:B9:60:E1:E6:B6:E6:FB:62:CD:FD:50:E3:7B:63:65:29:26:50:FA:22:2E:81'],
      },
    }], 200, { 'cache-control': 'public, max-age=3600' });
  }

  // ---- public endpoints ----
  if (path === '/api/stats' && method === 'GET') {
    // Public numbers for the home page (counts only, no personal data).
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE role != 'teacher'").first();
    const b = await env.DB.prepare("SELECT COUNT(DISTINCT batch) AS n FROM users WHERE status = 'approved' AND role != 'teacher'").first();
    const { results } = await env.DB.prepare("SELECT sector, COUNT(*) AS n FROM users WHERE status = 'approved' AND role != 'teacher' GROUP BY sector").all();
    const sectors = Object.fromEntries(results.map((x) => [x.sector, x.n]));
    return json({ members: r.n, max: Number(env.MAX_MEMBERS || 2000), batches: b.n, sectors });
  }
  if (path === '/api/help' && method === 'GET') {
    // Admins' WhatsApp numbers for the login page (only admins who chose to show their WhatsApp).
    const { results } = await env.DB.prepare(
      `SELECT name, role, whatsapp FROM users WHERE role IN ('admin', 'super_admin') AND status = 'approved'
       AND whatsapp IS NOT NULL AND whatsapp != '' AND show_whatsapp = 1 ORDER BY role DESC, name LIMIT 6`).all();
    const fixed = HELP_CONTACTS.map((c) => normalizePhone(c.whatsapp));
    const others = results.filter((a) => !fixed.includes(normalizePhone(a.whatsapp)));
    return json({ admins: [...HELP_CONTACTS, ...others].map((a) => ({ name: a.name, whatsapp: a.whatsapp })) });
  }
  if (path === '/api/register' && method === 'POST') return register(request, env);

  // ---- public (no login): search by name or batch -> only name, batch and small photo ----
  if (path === '/api/public/search' && method === 'GET') {
    const q = clean(url.searchParams.get('q'), 60);
    const batch = clean(url.searchParams.get('batch'), 20);
    if (q.length < 2 && !batch) return json({ results: [] });
    const where = ["status = 'approved'", "role != 'teacher'"];
    const args = [];
    if (q.length >= 2) { args.push(`%${q.replace(/[%_\\]/g, '\\$&')}%`); where.push(`name LIKE ?${args.length} ESCAPE '\\'`); }
    if (batch) { args.push(batch); where.push(`batch = ?${args.length}`); }
    const { results } = await env.DB.prepare(
      `SELECT name, batch, photo_thumb_id FROM users WHERE ${where.join(' AND ')} ORDER BY batch, name LIMIT 60`).bind(...args).all();
    return json({ results });
  }
  // Public links (ECE Club Facebook page and group) for the footer and home page.
  if (path === '/api/public/links' && method === 'GET') {
    const { results } = await env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('fb_page', 'fb_group')").all();
    const o = Object.fromEntries(results.map((r) => [r.key, r.value]));
    return json({ fb_page: o.fb_page || DEFAULT_FB_PAGE, fb_group: o.fb_group || DEFAULT_FB_GROUP }, 200, { 'cache-control': 'public, max-age=300' });
  }
  if (path === '/api/public/batches' && method === 'GET') {
    const { results } = await env.DB.prepare("SELECT DISTINCT batch FROM users WHERE status = 'approved' AND role != 'teacher' AND batch != '' ORDER BY batch").all();
    return json({ batches: results.map((r) => r.batch) });
  }
  // Public photos: only members' small photos and teachers' photos (nothing else is public).
  if ((m0 = path.match(/^\/api\/public\/photo\/([a-f0-9]{32})$/)) && method === 'GET') {
    const ok = await env.DB.prepare(
      `SELECT 1 AS ok FROM users WHERE status = 'approved' AND role != 'teacher' AND photo_thumb_id = ?1
       UNION SELECT 1 FROM teachers WHERE photo_id = ?1 OR photo_thumb_id = ?1
       UNION SELECT 1 FROM memorial WHERE photo_id = ?1 OR photo_thumb_id = ?1 LIMIT 1`).bind(m0[1]).first();
    if (!ok) fail(404, 'Not found');
    return serveFile(env, m0[1], url);
  }

  // ---- In Memoriam (anyone can view; super admins manage) ----
  if (path === '/api/memorial' && method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT id, name, kind, batch, designation, born, died, cause, tribute, photo_id, photo_thumb_id, sort_order, created_by
       FROM memorial ORDER BY sort_order, died DESC, name`).all();
    return json({ people: results });
  }

  // ---- Teachers' Corner (anyone can view; teachers edit their own card; super admins manage all) ----
  if (path === '/api/teachers' && method === 'GET') {
    const viewer = await currentUser(request, env);
    const teacher = await currentTeacher(request, env);
    const member = viewer && viewer.status === 'approved';
    const sup = viewer && viewer.role === 'super_admin';
    const { results } = await env.DB.prepare(
      `SELECT id, name, short_name, designation, status, research, email, phone, profile_url, note1, note2, notes_updated_at,
         photo_id, photo_thumb_id, sort_order, password_hash != '' AS has_login FROM teachers ORDER BY status, sort_order, name`).all();
    // Mobile numbers only for logged-in members and teachers; login info only for super admins.
    for (const t of results) {
      if (!member && !teacher) t.phone = '';
      if (!sup) delete t.has_login;
    }
    return json({ teachers: results, my_teacher_id: teacher ? teacher.id : null });
  }
  if (path === '/api/teacher/me' && method === 'GET') {
    const t = await currentTeacher(request, env);
    if (!t) fail(401, 'Please log in');
    // Teachers who logged in before member access existed: give them their member session now.
    const u = await currentUser(request, env);
    if (!u) {
      const userId = await ensureTeacherAccount(env, t);
      return teacherCookies({ teacher: { id: t.id, name: t.name, email: t.email } }, null, await newSession(env, userId));
    }
    return json({ teacher: { id: t.id, name: t.name, email: t.email } });
  }
  if (path === '/api/teacher/me' && method === 'POST') {
    const t = await currentTeacher(request, env);
    if (!t) fail(401, 'Please log in');
    return saveTeacher(request, env, t, true);
  }
  if (path === '/api/login' && method === 'POST') return login(request, env);
  if (path === '/api/logout' && method === 'POST') {
    const token = getCookie(request, 'sid');
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token = ?').bind(token).run();
    const ttoken = getCookie(request, 'tsid');
    if (ttoken) await env.DB.prepare('DELETE FROM teacher_sessions WHERE token = ?').bind(ttoken).run();
    return new Response(JSON.stringify({ ok: true }), { headers: new Headers([
      ['content-type', 'application/json'], ['cache-control', 'no-store'],
      ['set-cookie', cookie('sid', '', 0)], ['set-cookie', cookie('tsid', '', 0)]]) });
  }

  // ---- logged-in endpoints ----
  const me = await currentUser(request, env);
  if (!me) fail(401, 'Please log in');

  if (path === '/api/me' && method === 'GET') {
    const user = publicUser(me, { self: true });
    if (ADMIN_ROLES.includes(me.role) && me.status === 'approved') {
      // Normal admins approve general members only; super admins see everyone who is waiting.
      user.pending_count = (await env.DB.prepare(
        `SELECT COUNT(*) AS n FROM users WHERE status = 'pending' AND role != 'teacher'${me.role === 'super_admin' ? '' : " AND role = 'member'"}`).first()).n;
    }
    return json({ user });
  }
  if (me.status !== 'approved' && path !== '/api/me') fail(403, 'Your account is waiting for admin approval');

  if (path === '/api/me' && method === 'PUT') return updateProfile(request, env, me);
  if (path === '/api/filters' && method === 'GET') return filters(env);
  if (path === '/api/members' && method === 'GET') return listMembers(env, url, me);

  let m;
  if ((m = path.match(/^\/api\/members\/(\d+)$/)) && method === 'GET') {
    const u = await env.DB.prepare("SELECT * FROM users WHERE id = ? AND status = 'approved' AND role != 'teacher'").bind(m[1]).first();
    if (!u) fail(404, 'Member not found');
    return json({ user: publicUser(u, { viewer: me }) });
  }
  if ((m = path.match(/^\/api\/files\/([a-f0-9]{32})$/)) && method === 'GET') return serveFile(env, m[1], url);

  // job requests
  if (path === '/api/jobs' && method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT j.*, u.name, u.batch, CASE WHEN u.show_phone = 1 OR ? = 1 THEN u.phone ELSE '' END AS phone, u.photo_id, u.photo_thumb_id
       FROM jobs j JOIN users u ON u.id = j.user_id
       ORDER BY j.created_at DESC LIMIT 200`).bind(ADMIN_ROLES.includes(me.role) ? 1 : 0).all();
    return json({ jobs: results });
  }
  if (path === '/api/jobs' && method === 'POST') return createJob(request, env, me);
  if ((m = path.match(/^\/api\/jobs\/(\d+)$/)) && method === 'DELETE') {
    const job = await env.DB.prepare('SELECT * FROM jobs WHERE id = ?').bind(m[1]).first();
    if (!job) fail(404, 'Not found');
    if (job.user_id !== me.id && me.role !== 'super_admin') fail(403, 'Not allowed');
    await env.DB.batch([
      env.DB.prepare('DELETE FROM jobs WHERE id = ?').bind(job.id),
      env.DB.prepare('DELETE FROM files WHERE id = ?').bind(job.cv_id || ''),
    ]);
    await deleteStored(env, [job.cv_id]);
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
    requireSuper(me);
    const b = await request.json();
    const title = clean(b.title, 150), body = clean(b.body, 5000);
    if (!title || !body) fail(400, 'Title and text are required');
    await env.DB.prepare('INSERT INTO notices (user_id, title, body, pinned, created_at) VALUES (?, ?, ?, ?, ?)')
      .bind(me.id, title, body, b.pinned ? 1 : 0, Date.now()).run();
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/notices\/(\d+)$/)) && method === 'DELETE') {
    requireSuper(me);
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
    if (msg && (msg.user_id === me.id || me.role === 'super_admin')) {
      await env.DB.prepare('DELETE FROM messages WHERE id = ?').bind(msg.id).run();
    }
    return json({ ok: true });
  }

  // ---- In Memoriam management: teachers and admins add/edit; super admins or the person who added it can remove ----
  if (path === '/api/memorial' && method === 'POST') { requireStaff(me); return saveMemorial(request, env, null, me); }
  if ((m = path.match(/^\/api\/memorial\/(\d+)$/))) {
    requireStaff(me);
    const old = await env.DB.prepare('SELECT * FROM memorial WHERE id = ?').bind(m[1]).first();
    if (!old) fail(404, 'Not found');
    if (method === 'POST') return saveMemorial(request, env, old, me);
    if (method === 'DELETE') {
      if (me.role !== 'super_admin' && old.created_by !== me.id) fail(403, 'Only a super admin or the person who added it can remove it');
      await env.DB.batch([
        env.DB.prepare('DELETE FROM memorial WHERE id = ?').bind(old.id),
        env.DB.prepare('DELETE FROM files WHERE id IN (?, ?)').bind(old.photo_id || '', old.photo_thumb_id || ''),
      ]);
      await deleteStored(env, [old.photo_id, old.photo_thumb_id]);
      return json({ ok: true });
    }
  }

  // ---- Teachers' Corner management (super admins) ----
  if (path === '/api/teachers' && method === 'POST') {
    requireSuper(me);
    return saveTeacher(request, env, null);
  }
  if ((m = path.match(/^\/api\/teachers\/(\d+)\/password$/)) && method === 'POST') {
    // Super admin sets (or resets) a teacher's login password. Teachers log in with their email + this password.
    requireSuper(me);
    const t = await env.DB.prepare('SELECT id, email FROM teachers WHERE id = ?').bind(m[1]).first();
    if (!t) fail(404, 'Teacher not found');
    if (!t.email) fail(400, 'Add an email for this teacher first. Teachers log in with their email.');
    const b = await request.json();
    const pw = String(b.password || '');
    if (pw.length < 8) fail(400, 'Password must be at least 8 characters');
    const { hash, salt } = await hashPassword(pw);
    await env.DB.batch([
      env.DB.prepare('UPDATE teachers SET password_hash = ?, salt = ? WHERE id = ?').bind(hash, salt, t.id),
      env.DB.prepare('DELETE FROM teacher_sessions WHERE teacher_id = ?').bind(t.id),
      env.DB.prepare('DELETE FROM sessions WHERE user_id = (SELECT id FROM users WHERE student_id = ?)').bind('teacher-' + t.id),
    ]);
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/teachers\/(\d+)$/))) {
    requireSuper(me);
    const t = await env.DB.prepare('SELECT * FROM teachers WHERE id = ?').bind(m[1]).first();
    if (!t) fail(404, 'Teacher not found');
    if (method === 'POST') return saveTeacher(request, env, t);
    if (method === 'DELETE') {
      await env.DB.batch([
        env.DB.prepare('DELETE FROM teacher_sessions WHERE teacher_id = ?').bind(t.id),
        env.DB.prepare('DELETE FROM teachers WHERE id = ?').bind(t.id),
        env.DB.prepare('DELETE FROM files WHERE id IN (?, ?)').bind(t.photo_id || '', t.photo_thumb_id || ''),
      ]);
      await deleteStored(env, [t.photo_id, t.photo_thumb_id]);
      const acc = await env.DB.prepare('SELECT id FROM users WHERE student_id = ?').bind('teacher-' + t.id).first();
      if (acc) await deleteUser(env, acc.id);
      return json({ ok: true });
    }
  }

  // ---- class updates: teachers post "batch + time"; every logged-in member and teacher sees them ----
  if (path === '/api/classes' && method === 'GET') {
    const since = dhakaDay(-6);
    const { results } = await env.DB.prepare(
      `SELECT c.id, c.batch, c.time, c.day, c.created_at, c.user_id, t.name, t.short_name
       FROM class_updates c LEFT JOIN teachers t ON t.id = c.teacher_id
       WHERE c.day >= ? ORDER BY c.day DESC, c.created_at DESC LIMIT 200`).bind(since).all();
    for (const r of results) r.teacher = r.short_name || shortTeacherName(r.name);
    return json({ today: dhakaDay(0), tomorrow: dhakaDay(1), classes: results });
  }
  if (path === '/api/classes' && method === 'POST') {
    if (me.role !== 'teacher') fail(403, 'Only teachers can post class updates');
    const b = await request.json();
    const batch = clean(b.batch, 60).replace(/\s*,\s*/g, ', ').replace(/\s+/g, ' ');
    const time = clean(b.time, 30);
    // Teachers choose Tomorrow (default) or Today.
    if (b.day !== undefined && !['today', 'tomorrow'].includes(b.day)) fail(400, 'Choose today or tomorrow');
    if (!/^\d{1,3}(, \d{1,3})*$/.test(batch)) fail(400, 'Batch: write batch numbers separated by commas, e.g. 20, 22, 23');
    if (!time || !/^[0-9:.\- apmAPM]+$/.test(time)) fail(400, 'Time: e.g. 2-3 or 9:15-10:40');
    const teacherId = Number(String(me.student_id).replace('teacher-', '')) || null;
    await env.DB.batch([
      env.DB.prepare('DELETE FROM class_updates WHERE day < ?').bind(dhakaDay(-30)),
      env.DB.prepare('INSERT INTO class_updates (user_id, teacher_id, batch, time, day, created_at) VALUES (?, ?, ?, ?, ?, ?)')
        .bind(me.id, teacherId, batch, time, b.day === 'today' ? dhakaDay(0) : dhakaDay(1), Date.now()),
    ]);
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/classes\/(\d+)$/)) && method === 'DELETE') {
    const c = await env.DB.prepare('SELECT user_id FROM class_updates WHERE id = ?').bind(m[1]).first();
    if (!c) fail(404, 'Not found');
    if (c.user_id !== me.id && me.role !== 'super_admin') fail(403, 'Not allowed');
    await env.DB.prepare('DELETE FROM class_updates WHERE id = ?').bind(m[1]).run();
    return json({ ok: true });
  }

  // ---- explore: batches and places ----
  if (path === '/api/explore' && method === 'GET') {
    const batches = await env.DB.prepare("SELECT batch, COUNT(*) AS n FROM users WHERE status = 'approved' AND role != 'teacher' GROUP BY batch ORDER BY batch").all();
    const places = await env.DB.prepare(
      "SELECT district AS place, COUNT(*) AS n FROM users WHERE status = 'approved' AND role != 'teacher' AND district != '' GROUP BY lower(district) ORDER BY n DESC, place LIMIT 100").all();
    const homes = await env.DB.prepare(
      "SELECT home_district AS place, COUNT(*) AS n FROM users WHERE status = 'approved' AND role != 'teacher' AND home_district != '' GROUP BY home_district ORDER BY n DESC, place LIMIT 100").all();
    return json({ batches: batches.results, places: places.results, homes: homes.results });
  }

  // ---- settings (WhatsApp group link) ----
  if (path === '/api/settings' && method === 'GET') {
    const { results } = await env.DB.prepare("SELECT key, value FROM settings WHERE key IN ('whatsapp_group', 'fb_page', 'fb_group')").all();
    const o = Object.fromEntries(results.map((r) => [r.key, r.value]));
    return json({ whatsapp_group: o.whatsapp_group || '', fb_page: o.fb_page || DEFAULT_FB_PAGE, fb_group: o.fb_group || DEFAULT_FB_GROUP });
  }
  if (path === '/api/admin/settings' && method === 'POST') {
    if (me.role !== 'super_admin') fail(403, 'Only a super admin can do this');
    const b = await request.json();
    const save = (key, value) => env.DB.prepare("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(key, value).run();
    if ('whatsapp_group' in b) {
      const link = clean(b.whatsapp_group, 300);
      if (link && !/^https:\/\/chat\.whatsapp\.com\/[A-Za-z0-9]+$/.test(link)) fail(400, 'The link must look like https://chat.whatsapp.com/XXXXXXXX');
      await save('whatsapp_group', link);
    }
    if ('fb_page' in b) await save('fb_page', socialUrl(b.fb_page, ['facebook.com', 'fb.com'], 'Facebook page'));
    if ('fb_group' in b) await save('fb_group', socialUrl(b.fb_group, ['facebook.com', 'fb.com'], 'Facebook group'));
    return json({ ok: true });
  }

  // ---- job openings (vacancies posted by alumni) ----
  if (path === '/api/openings' && method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT o.*, u.name, u.batch, u.photo_thumb_id, u.photo_id FROM job_posts o JOIN users u ON u.id = o.user_id
       ORDER BY o.created_at DESC LIMIT 200`).all();
    return json({ openings: results });
  }
  if (path === '/api/openings' && method === 'POST') {
    const b = await request.json();
    const o = {
      title: clean(b.title, 150), company: clean(b.company, 150), location: clean(b.location, 100),
      job_type: ['full_time', 'part_time', 'internship', 'contract', 'remote'].includes(b.job_type) ? b.job_type : 'full_time',
      deadline: /^\d{4}-\d{2}-\d{2}$/.test(String(b.deadline || '')) ? b.deadline : '',
      description: clean(b.description, 4000), apply: clean(b.apply, 300),
    };
    if (!o.title || !o.company || !o.description) fail(400, 'Job title, company and details are required');
    if (/^[a-z]+:/i.test(o.apply) && !/^https?:\/\//i.test(o.apply) && !/^mailto:/i.test(o.apply)) fail(400, 'How to apply must be a web link, email or phone number');
    await env.DB.prepare(
      `INSERT INTO job_posts (user_id, title, company, location, job_type, deadline, description, apply, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(me.id, o.title, o.company, o.location, o.job_type, o.deadline, o.description, o.apply, Date.now()).run();
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/openings\/(\d+)$/)) && method === 'DELETE') {
    const o = await env.DB.prepare('SELECT user_id FROM job_posts WHERE id = ?').bind(m[1]).first();
    if (!o) fail(404, 'Not found');
    if (o.user_id !== me.id && me.role !== 'super_admin') fail(403, 'Not allowed');
    await env.DB.prepare('DELETE FROM job_posts WHERE id = ?').bind(m[1]).run();
    return json({ ok: true });
  }

  // ---- events with "I'm going" ----
  if (path === '/api/events' && method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT e.*, (SELECT COUNT(*) FROM event_rsvps r WHERE r.event_id = e.id) AS going,
         EXISTS(SELECT 1 FROM event_rsvps r WHERE r.event_id = e.id AND r.user_id = ?) AS me_going
       FROM events e ORDER BY e.event_date DESC LIMIT 100`).bind(me.id).all();
    return json({ events: results });
  }
  if ((m = path.match(/^\/api\/events\/(\d+)\/going$/)) && method === 'GET') {
    const { results } = await env.DB.prepare(
      `SELECT u.id, u.name, u.batch, u.photo_thumb_id, u.photo_id FROM event_rsvps r JOIN users u ON u.id = r.user_id
       WHERE r.event_id = ? ORDER BY r.created_at`).bind(m[1]).all();
    return json({ people: results });
  }
  if (path === '/api/events' && method === 'POST') {
    requireSuper(me);
    const b = await request.json();
    const title = clean(b.title, 150), place = clean(b.place, 200), description = clean(b.description, 4000);
    const date = String(b.event_date || '');
    if (!title || !/^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.test(date)) fail(400, 'Event name and date are required');
    await env.DB.prepare('INSERT INTO events (user_id, title, description, place, event_date, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(me.id, title, description, place, date, Date.now()).run();
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/events\/(\d+)\/rsvp$/)) && method === 'POST') {
    const ev = await env.DB.prepare('SELECT id FROM events WHERE id = ?').bind(m[1]).first();
    if (!ev) fail(404, 'Event not found');
    const b = await request.json();
    if (b.going) await env.DB.prepare('INSERT OR IGNORE INTO event_rsvps (event_id, user_id, created_at) VALUES (?, ?, ?)').bind(ev.id, me.id, Date.now()).run();
    else await env.DB.prepare('DELETE FROM event_rsvps WHERE event_id = ? AND user_id = ?').bind(ev.id, me.id).run();
    return json({ ok: true });
  }
  if ((m = path.match(/^\/api\/events\/(\d+)$/)) && method === 'DELETE') {
    requireSuper(me);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM event_rsvps WHERE event_id = ?').bind(m[1]),
      env.DB.prepare('DELETE FROM events WHERE id = ?').bind(m[1]),
    ]);
    return json({ ok: true });
  }

  // ---- backup for super admins (everything except passwords) ----
  if (path === '/api/admin/export' && method === 'GET') {
    if (me.role !== 'super_admin') fail(403, 'Only a super admin can do this');
    const { results } = await env.DB.prepare(
      `SELECT id, name, student_id, batch, phone, email, whatsapp, linkedin, facebook, address, district, sector, profession,
         home_district, home_address, company, position, experience, bio, show_phone, show_whatsapp, show_email, show_address, emergency_name, emergency_phone, role, status, photo_id, created_at
       FROM users WHERE role != 'teacher' ORDER BY batch, name`).all();
    return json({ users: results });
  }

  // ---- admin panel ----
  // super_admin (max 2): everything. admin: can only approve general members (plus moderate notices/chat/jobs).
  if (path === '/api/admin/users' && method === 'GET') {
    requireAdmin(me);
    const { results } = await env.DB.prepare(
      `SELECT id, name, student_id, batch, phone, email, role, status, photo_thumb_id, created_at FROM users WHERE role != 'teacher'
       ORDER BY CASE status WHEN 'pending' THEN 0 ELSE 1 END, CASE role WHEN 'super_admin' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, created_at DESC`).all();
    return json({ users: results, max_super: MAX_SUPER, max_admin: MAX_ADMIN });
  }
  if ((m = path.match(/^\/api\/admin\/users\/(\d+)$/))) {
    requireAdmin(me);
    const id = Number(m[1]);
    const target = await env.DB.prepare("SELECT * FROM users WHERE id = ? AND role != 'teacher'").bind(id).first();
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
        if (role === 'admin' && target.role !== 'admin') {
          const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin'").first()).n;
          if (n >= MAX_ADMIN) fail(400, `There can be only ${MAX_ADMIN} admins`);
        }
        if (role === 'member') {
          // back to member. If they have a mobile number the password is removed (they log in with mobile + ID);
          // without a mobile number they keep the password so they can still log in.
          await env.DB.batch([
            target.phone
              ? env.DB.prepare("UPDATE users SET role = 'member', password_hash = '', salt = '' WHERE id = ?").bind(id)
              : env.DB.prepare("UPDATE users SET role = 'member' WHERE id = ?").bind(id),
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
        if (target.role === 'member' && target.phone) fail(400, 'This member logs in with mobile number + student ID, no password needed');
        const pw = String(b.password || '');
        const minLen = target.role === 'member' ? 6 : 8;
        if (pw.length < minLen) fail(400, `Password must be at least ${minLen} characters`);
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
  const max = Number(env.MAX_MEMBERS || 2000);
  const count = (await env.DB.prepare("SELECT COUNT(*) AS n FROM users WHERE role != 'teacher'").first()).n;
  if (count >= max) fail(403, `Registration is full (maximum ${max} members)`);

  const p = readProfile(form);
  requireFields(p, true);
  if (/^teacher-/i.test(p.student_id)) fail(400, 'This student ID is not allowed');

  const dup = await env.DB.prepare('SELECT student_id, phone FROM users WHERE student_id = ? OR (phone IS NOT NULL AND phone = ?)')
    .bind(p.student_id, p.phone || '').first();
  if (dup) fail(409, dup.student_id === p.student_id ? 'This student ID is already registered' : 'This mobile number is already registered');

  // The very first person to register becomes super admin and must set a password.
  // Members log in with student ID + mobile number.
  const first = count === 0;
  let hash = '', salt = '';
  const password = String(form.get('password') || '');
  if (first && password.length < 8) fail(400, 'Super admin password must be at least 8 characters');
  if (first) ({ hash, salt } = await hashPassword(password));
  const now = Date.now();

  const res = await env.DB.prepare(
    `INSERT INTO users (name, student_id, batch, phone, email, password_hash, salt, address, district, home_address,
       home_district, sector, profession, company, position, experience, bio, whatsapp, linkedin, facebook, emergency_name,
       emergency_phone, show_phone, show_email, show_whatsapp, show_address, role, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
    .bind(p.name, p.student_id, p.batch, p.phone || null, p.email, hash, salt, p.address, p.district, p.home_address,
      p.home_district, p.sector,
      p.profession, p.company, p.position, p.experience, p.bio, p.whatsapp, p.linkedin, p.facebook, p.emergency_name,
      p.emergency_phone, p.show_phone, p.show_email, p.show_whatsapp, p.show_address,
      first ? 'super_admin' : 'member', first ? 'approved' : 'pending', now)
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
  if (b.type === 'teacher') {
    // Teacher: email + password (password set by a super admin)
    const email = clean(b.email, 120).toLowerCase();
    const t = await env.DB.prepare("SELECT * FROM teachers WHERE lower(email) = ? AND password_hash != ''").bind(email).first();
    if (!t || !(await verifyPassword(String(b.password || ''), t.salt, t.password_hash))) {
      await recordFailure(env, ip);
      fail(401, 'Wrong email or password');
    }
    const token = randomHex(32);
    await env.DB.batch([
      env.DB.prepare('DELETE FROM teacher_sessions WHERE expires_at < ?').bind(Date.now()),
      env.DB.prepare('INSERT INTO teacher_sessions (token, teacher_id, expires_at) VALUES (?, ?, ?)')
        .bind(token, t.id, Date.now() + SESSION_DAYS * 86400 * 1000),
    ]);
    const userId = await ensureTeacherAccount(env, t);
    return teacherCookies({ ok: true, teacher: true }, token, await newSession(env, userId));
  }
  if (b.type === 'admin') {
    // Admin: student ID + password
    u = await env.DB.prepare("SELECT * FROM users WHERE student_id = ? AND role IN ('admin', 'super_admin')").bind(studentId).first();
    if (!u || !u.password_hash || !(await verifyPassword(String(b.password || ''), u.salt, u.password_hash))) {
      await recordFailure(env, ip);
      fail(401, 'Wrong student ID or password');
    }
  } else {
    // Member: student ID + mobile number, or student ID + password (for members without a mobile number).
    const secret = String(b.secret ?? b.phone ?? '').trim().slice(0, 200);
    u = await env.DB.prepare('SELECT * FROM users WHERE student_id = ?').bind(studentId).first();
    if (u && ADMIN_ROLES.includes(u.role)) fail(401, 'This is an admin account. Please use Admin login.');
    const phoneOk = u && u.phone && secret && normalizePhone(secret) === u.phone;
    const pwOk = u && !phoneOk && u.password_hash && secret && (await verifyPassword(secret, u.salt, u.password_hash));
    if (!phoneOk && !pwOk) { await recordFailure(env, ip); fail(401, 'Student ID and mobile number / password do not match'); }
  }
  const token = await newSession(env, u.id);
  return json({ ok: true }, 200, { 'set-cookie': cookie('sid', token, SESSION_DAYS * 86400) });
}

// Each teacher with a login also gets a hidden member account (role 'teacher') so they can use the member area:
// directory, jobs, events, notices and chat. It never appears in alumni lists, counts or the admin page.
async function ensureTeacherAccount(env, t) {
  const sid = 'teacher-' + t.id;
  const u = await env.DB.prepare('SELECT id FROM users WHERE student_id = ?').bind(sid).first();
  if (u) {
    await env.DB.prepare("UPDATE users SET name = ?, position = ?, photo_id = ?, photo_thumb_id = ?, role = 'teacher', status = 'approved' WHERE id = ?")
      .bind(t.name, t.designation, t.photo_id, t.photo_thumb_id, u.id).run();
    return u.id;
  }
  const r = await env.DB.prepare(
    `INSERT INTO users (name, student_id, batch, phone, email, address, district, home_district, sector, profession, company, position,
       photo_id, photo_thumb_id, role, status, created_at)
     VALUES (?, ?, 'Teacher', NULL, ?, '', '', '', 'other', 'teacher', 'HSTU ECE Department', ?, ?, ?, 'teacher', 'approved', ?)`)
    .bind(t.name, sid, t.email || '', t.designation, t.photo_id, t.photo_thumb_id, Date.now()).run();
  return r.meta.last_row_id;
}
function teacherCookies(body, ttoken, utoken) {
  return new Response(JSON.stringify(body), { headers: new Headers([
    ['content-type', 'application/json; charset=utf-8'], ['cache-control', 'no-store'],
    ...(ttoken ? [['set-cookie', cookie('tsid', ttoken, SESSION_DAYS * 86400)]] : []),
    ['set-cookie', cookie('sid', utoken, SESSION_DAYS * 86400)]]) });
}

async function currentTeacher(request, env) {
  const token = getCookie(request, 'tsid');
  if (!token) return null;
  return env.DB.prepare('SELECT t.* FROM teacher_sessions s JOIN teachers t ON t.id = s.teacher_id WHERE s.token = ? AND s.expires_at > ?')
    .bind(token, Date.now()).first();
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
// Date in Bangladesh (UTC+6) as YYYY-MM-DD, offset by a number of days.
function dhakaDay(offsetDays) {
  return new Date(Date.now() + 6 * 3600e3 + offsetDays * 86400e3).toISOString().slice(0, 10);
}
// "Dr. Md. Dulal Haque" -> "Dulal" (teachers can set their own short name, e.g. "Dulal Sir", in My Profile).
function shortTeacherName(name) {
  const words = String(name || '').replace(/\./g, ' ').split(/\s+/).filter((w) => w && !/^(dr|md|mohammad|muhammad|mst|mrs?|ms|prof|engr|sk|a|k|m)$/i.test(w));
  return words[0] || String(name || 'Teacher');
}

// Teachers, admins and super admins (e.g. In Memoriam).
function requireStaff(me) { if (!['teacher', 'admin', 'super_admin'].includes(me.role)) fail(403, 'Only teachers and admins can do this'); }
function requireSuper(me) { if (me.role !== 'super_admin') fail(403, 'Only a super admin can do this'); }

// The Workers free plan allows ~10 ms CPU per request, so we use 10,000 PBKDF2 rounds (logins are also rate-limited).
// The round count is stored with the salt ("rounds:salt") so it can be raised later without breaking old passwords.
const PBKDF2_ROUNDS = 10000;
async function hashPassword(password, saltField) {
  let rounds = PBKDF2_ROUNDS, salt = randomHex(16);
  if (saltField) {
    if (saltField.includes(':')) [rounds, salt] = [Number(saltField.split(':')[0]), saltField.split(':')[1]];
    else [rounds, salt] = [100000, saltField]; // older format
  }
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: hexToBytes(salt), iterations: rounds }, key, 256);
  return { hash: bytesToHex(new Uint8Array(bits)), salt: `${rounds}:${salt}` };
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
    phone: checkPhone(form.get('phone'), 'Mobile number'),
    email: clean(form.get('email'), 120),
    address: clean(form.get('address'), 300),          // present address: city / area details
    district: checkDistrict(form.get('district')),     // present district
    home_address: clean(form.get('home_address'), 300), // permanent address (home town) details
    home_district: checkDistrict(form.get('home_district')),
    sector: SECTORS.includes(sector) ? sector : 'other',
    profession: PROFESSIONS.includes(profession) ? profession : 'other',
    company: clean(form.get('company'), 150),
    position: clean(form.get('position'), 120),
    experience: Math.max(0, Math.min(60, Number(form.get('experience')) || 0)),
    bio: clean(form.get('bio'), 1000),
    whatsapp: checkPhone(form.get('whatsapp'), 'WhatsApp number'),
    linkedin: socialUrl(form.get('linkedin'), ['linkedin.com'], 'LinkedIn'),
    facebook: socialUrl(form.get('facebook'), ['facebook.com', 'fb.com'], 'Facebook'),
    emergency_name: clean(form.get('emergency_name'), 100),
    emergency_phone: checkPhone(form.get('emergency_phone'), 'Emergency contact number'),
    show_phone: form.get('show_phone') === '1' ? 1 : 0,
    show_email: form.get('show_email') === '1' ? 1 : 0,
    show_whatsapp: form.get('show_whatsapp') === '1' ? 1 : 0,
    show_address: form.get('show_address') === '1' ? 1 : 0,
  };
}

// District must be one of the list (case does not matter); stored in its standard spelling.
function checkDistrict(v) {
  const t = clean(v, 60).toLowerCase();
  if (!t) return '';
  const d = DISTRICTS.find((x) => x.toLowerCase() === t);
  if (!d) fail(400, `"${clean(v, 60)}" is not a district. Please choose one from the list.`);
  return d;
}

// Optional phone numbers: Bangladeshi (01XXXXXXXXX) or international (+countrycode…).
function checkPhone(v, label) {
  const p = normalizePhone(clean(v, 25));
  if (p && !/^\+?\d{8,15}$/.test(p)) fail(400, `${label} is not valid`);
  return p;
}

// Only accept real LinkedIn / Facebook links (stops dangerous links like javascript:).
function socialUrl(v, hosts, label) {
  let s = clean(v, 300);
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  let u;
  try { u = new URL(s); } catch { fail(400, `${label} link is not valid`); }
  const host = u.hostname.toLowerCase();
  if (!hosts.some((h) => host === h || host.endsWith('.' + h))) fail(400, `${label} link must be a ${hosts[0]} address`);
  u.protocol = 'https:';
  return u.toString();
}

// Required: name, (student ID), batch, mobile, present district + city/area, home district.
function requireFields(p, isNew) {
  if (!p.name || (isNew && !p.student_id) || !p.batch) fail(400, 'Name, student ID and batch are required');
  if (!p.phone) fail(400, 'Mobile number is required');
  if (!p.district || !p.address) fail(400, 'Please choose your present district and write your city / area');
  if (!p.home_district) fail(400, 'Please choose your home district (permanent address)');
}

async function updateProfile(request, env, me) {
  if (me.role === 'teacher') fail(403, "Teachers edit their information in Teachers' Corner");
  const form = await request.formData();
  const p = readProfile(form);
  requireFields(p, false);
  if (p.phone) {
    const dup = await env.DB.prepare('SELECT id FROM users WHERE phone = ? AND id != ?').bind(p.phone, me.id).first();
    if (dup) fail(409, 'This mobile number is used by another member');
  }

  // Password: admins must give the current one. Members may set one (needed if they have no mobile number).
  const newPw = String(form.get('new_password') || '');
  const isAdminUser = ADMIN_ROLES.includes(me.role);
  let pwHash = me.password_hash, pwSalt = me.salt;
  if (newPw) {
    if (me.password_hash && !(await verifyPassword(String(form.get('current_password') || ''), me.salt, me.password_hash))) fail(400, 'Current password is wrong');
    const minLen = isAdminUser ? 8 : 6;
    if (newPw.length < minLen) fail(400, `New password must be at least ${minLen} characters`);
    ({ hash: pwHash, salt: pwSalt } = await hashPassword(newPw));
  }

  await env.DB.prepare(
    `UPDATE users SET name=?, batch=?, phone=?, email=?, address=?, district=?, home_address=?, home_district=?, sector=?, profession=?, company=?,
       position=?, experience=?, bio=?, whatsapp=?, linkedin=?, facebook=?, emergency_name=?, emergency_phone=?,
       show_phone=?, show_email=?, show_whatsapp=?, show_address=?,
       password_hash=?, salt=? WHERE id=?`)
    .bind(p.name, p.batch, p.phone || null, p.email, p.address, p.district, p.home_address, p.home_district, p.sector, p.profession, p.company,
      p.position, p.experience, p.bio, p.whatsapp, p.linkedin, p.facebook, p.emergency_name, p.emergency_phone,
      p.show_phone, p.show_email, p.show_whatsapp, p.show_address,
      pwHash, pwSalt, me.id).run();

  const ph = await savePhotoPair(env, me.id, form);
  if (ph) {
    await env.DB.batch([
      env.DB.prepare('UPDATE users SET photo_id = ?, photo_thumb_id = ? WHERE id = ?').bind(ph.full, ph.thumb, me.id),
      env.DB.prepare('DELETE FROM files WHERE id IN (?, ?)').bind(me.photo_id || '', me.photo_thumb_id || ''),
    ]);
    await deleteStored(env, [me.photo_id, me.photo_thumb_id]);
  }
  return json({ ok: true });
}

async function listMembers(env, url, me) {
  const admin = ADMIN_ROLES.includes(me.role); // admins search and see everything, even hidden numbers
  const q = clean(url.searchParams.get('q'), 100);
  const where = ["status = 'approved'", "role != 'teacher'"];
  const args = [];
  if (q) {
    const like = `%${q.replace(/[%_\\]/g, '\\$&')}%`;
    const vis = (flag) => (admin ? '1 = 1' : `${flag} = 1`);
    where.push(`(name LIKE ?1 ESCAPE '\\' OR student_id LIKE ?1 ESCAPE '\\' OR (${vis('show_phone')} AND phone LIKE ?1 ESCAPE '\\')
      OR (${vis('show_whatsapp')} AND whatsapp LIKE ?1 ESCAPE '\\') OR (${vis('show_address')} AND address LIKE ?1 ESCAPE '\\') OR district LIKE ?1 ESCAPE '\\' OR home_district LIKE ?1 ESCAPE '\\'
      OR (${vis('show_address')} AND home_address LIKE ?1 ESCAPE '\\') OR company LIKE ?1 ESCAPE '\\' OR position LIKE ?1 ESCAPE '\\')`);
    args.push(like);
  }
  for (const key of ['batch', 'district', 'home_district', 'sector', 'profession']) {
    const v = clean(url.searchParams.get(key), 60);
    if (v) { args.push(v); where.push(`${key} = ?${args.length}`); }
  }
  const sql = `SELECT * FROM users WHERE ${where.join(' AND ')} ORDER BY batch ASC, name ASC LIMIT 2000`;
  const { results } = await env.DB.prepare(sql).bind(...args).all();
  return json({ members: results.map((u) => publicUser(u, { viewer: me })) });
}

async function filters(env) {
  const batches = await env.DB.prepare("SELECT DISTINCT batch FROM users WHERE status='approved' AND role != 'teacher' AND batch != '' ORDER BY batch").all();
  const districts = await env.DB.prepare("SELECT DISTINCT district FROM users WHERE status='approved' AND role != 'teacher' AND district != '' ORDER BY district").all();
  const homes = await env.DB.prepare("SELECT DISTINCT home_district FROM users WHERE status='approved' AND role != 'teacher' AND home_district != '' ORDER BY home_district").all();
  return json({
    batches: batches.results.map((r) => r.batch),
    districts: districts.results.map((r) => r.district),
    home_districts: homes.results.map((r) => r.home_district),
  });
}

// What other members can see. The emergency contact is shown only to the member and to admins.
function publicUser(u, opts = {}) {
  const { self = false, viewer = null } = typeof opts === 'boolean' ? { self: opts } : opts;
  const full = self || (viewer && (viewer.id === u.id || ADMIN_ROLES.includes(viewer.role)));
  const shown = (flag) => full || flag !== 0; // privacy switches (1 = visible to members)
  const out = {
    id: u.id, name: u.name, student_id: u.student_id, batch: u.batch,
    phone: shown(u.show_phone) ? u.phone || '' : '', email: shown(u.show_email) ? u.email || '' : '',
    address: shown(u.show_address) ? u.address || '' : '', district: u.district,
    home_address: shown(u.show_address) ? u.home_address || '' : '', home_district: u.home_district || '', sector: u.sector, profession: u.profession,
    company: u.company, position: u.position, experience: u.experience, bio: u.bio, photo_id: u.photo_id,
    photo_thumb_id: u.photo_thumb_id, role: u.role,
    whatsapp: shown(u.show_whatsapp) ? u.whatsapp || '' : '', linkedin: u.linkedin || '', facebook: u.facebook || '',
  };
  if (full) {
    out.emergency_name = u.emergency_name || '';
    out.emergency_phone = u.emergency_phone || '';
    out.show_phone = u.show_phone ?? 1; out.show_email = u.show_email ?? 1;
    out.show_whatsapp = u.show_whatsapp ?? 1; out.show_address = u.show_address ?? 1;
  }
  if (self) { out.status = u.status; out.has_password = !!u.password_hash; }
  return out;
}

async function deleteUser(env, id) {
  const u = await env.DB.prepare('SELECT photo_id FROM users WHERE id = ?').bind(id).first();
  if (!u) return;
  const { results: files } = await env.DB.prepare('SELECT id FROM files WHERE owner_id = ?').bind(id).all();
  await deleteStored(env, files.map((f) => f.id));
  await env.DB.batch([
    env.DB.prepare('DELETE FROM files WHERE owner_id = ?').bind(id),
    env.DB.prepare('DELETE FROM jobs WHERE user_id = ?').bind(id),
    env.DB.prepare('DELETE FROM job_posts WHERE user_id = ?').bind(id),
    env.DB.prepare('DELETE FROM event_rsvps WHERE user_id = ?').bind(id),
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

// ---------------- files (contents in KV, list in D1) ----------------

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
  await env.FILES.put(id, bytes, { metadata: { mime } });
  // D1 keeps only the file record (empty data column; older files may still have their bytes here).
  await env.DB.prepare('INSERT INTO files (id, owner_id, mime, name, data, created_at) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(id, ownerId, mime, clean(file.name, 120), new Uint8Array(0), Date.now()).run();
  return id;
}

// Add or edit an In Memoriam entry (form data, optional photo).
async function saveMemorial(request, env, old, me) {
  const form = await request.formData();
  const kind = ['alumni', 'teacher', 'staff', 'student'].includes(form.get('kind')) ? form.get('kind') : 'alumni';
  const d = {
    name: clean(form.get('name'), 100), kind,
    batch: clean(form.get('batch'), 20), designation: clean(form.get('designation'), 100),
    born: clean(form.get('born'), 10), died: clean(form.get('died'), 10),
    tribute: clean(form.get('tribute'), 1000),
    cause: clean(form.get('cause'), 150),   // one line: how they passed away
    sort_order: Math.max(0, Math.min(999, Number(form.get('sort_order')) || 0)),
  };
  if (!d.name) fail(400, 'Name is required');
  for (const k of ['born', 'died']) if (d[k] && !/^\d{4}(-\d{2}-\d{2})?$/.test(d[k])) fail(400, 'Dates must be a year (e.g. 2021) or a full date');
  let id = old ? old.id : null;
  if (old) {
    await env.DB.prepare('UPDATE memorial SET name=?, kind=?, batch=?, designation=?, born=?, died=?, cause=?, tribute=?, sort_order=? WHERE id=?')
      .bind(d.name, d.kind, d.batch, d.designation, d.born, d.died, d.cause, d.tribute, d.sort_order, id).run();
  } else {
    const r = await env.DB.prepare(
      'INSERT INTO memorial (name, kind, batch, designation, born, died, cause, tribute, sort_order, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
      .bind(d.name, d.kind, d.batch, d.designation, d.born, d.died, d.cause, d.tribute, d.sort_order, me ? me.id : null, Date.now()).run();
    id = r.meta.last_row_id;
  }
  const ph = await savePhotoPair(env, null, form);
  if (ph) {
    await env.DB.prepare('UPDATE memorial SET photo_id = ?, photo_thumb_id = ? WHERE id = ?').bind(ph.full, ph.thumb, id).run();
    if (old) {
      await env.DB.prepare('DELETE FROM files WHERE id IN (?, ?)').bind(old.photo_id || '', old.photo_thumb_id || '').run();
      await deleteStored(env, [old.photo_id, old.photo_thumb_id]);
    }
  }
  return json({ ok: true, id });
}

// Add or edit a teacher. selfEdit = a teacher editing their own card (cannot change list status or order).
async function saveTeacher(request, env, old, selfEdit = false) {
  const form = await request.formData();
  const t = {
    name: clean(form.get('name'), 100),
    designation: clean(form.get('designation'), 100),
    status: selfEdit ? old.status : (form.get('status') === 'former' ? 'former' : 'current'),
    research: clean(form.get('research'), 300),
    email: clean(form.get('email'), 120),
    phone: checkPhone(form.get('phone'), 'Mobile number'),
    profile_url: clean(form.get('profile_url'), 300),
    note1: clean(form.get('note1'), 300),
    note2: clean(form.get('note2'), 300),
    short_name: clean(form.get('short_name'), 40),
    sort_order: selfEdit ? old.sort_order : Math.max(0, Math.min(999, Number(form.get('sort_order')) || 0)),
  };
  if (!t.name || !t.designation) fail(400, 'Name and designation are required');
  if (t.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.email)) fail(400, 'Email is not valid');
  if (selfEdit && !t.email) fail(400, 'Email is required (you log in with it)');
  if (t.email) {
    const dup = await env.DB.prepare('SELECT id FROM teachers WHERE lower(email) = lower(?) AND id != ?').bind(t.email, old ? old.id : 0).first();
    if (dup) fail(409, 'Another teacher already uses this email');
  }
  const notesChanged = !old || t.note1 !== (old.note1 || '') || t.note2 !== (old.note2 || '');
  // A teacher may change their own password (current password required).
  let pw = null;
  const newPw = String(form.get('new_password') || '');
  if (selfEdit && newPw) {
    if (!(await verifyPassword(String(form.get('current_password') || ''), old.salt, old.password_hash))) fail(400, 'Current password is wrong');
    if (newPw.length < 8) fail(400, 'New password must be at least 8 characters');
    pw = await hashPassword(newPw);
  }
  if (t.profile_url) {
    if (!/^https?:\/\//i.test(t.profile_url)) t.profile_url = 'https://' + t.profile_url;
    try { const u = new URL(t.profile_url); u.protocol = 'https:'; t.profile_url = u.toString(); } catch { fail(400, 'Profile link is not valid'); }
  }
  let id = old ? old.id : null;
  if (old) {
    await env.DB.prepare(
      `UPDATE teachers SET name=?, designation=?, status=?, research=?, email=?, phone=?, profile_url=?, note1=?, note2=?,
         notes_updated_at=?, sort_order=?, short_name=? WHERE id=?`)
      .bind(t.name, t.designation, t.status, t.research, t.email, t.phone, t.profile_url, t.note1, t.note2,
        notesChanged ? Date.now() : old.notes_updated_at, t.sort_order, t.short_name, id).run();
    if (pw) await env.DB.prepare('UPDATE teachers SET password_hash = ?, salt = ? WHERE id = ?').bind(pw.hash, pw.salt, id).run();
  } else {
    const r = await env.DB.prepare(
      `INSERT INTO teachers (name, designation, status, research, email, phone, profile_url, note1, note2, notes_updated_at, sort_order,
         short_name, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(t.name, t.designation, t.status, t.research, t.email, t.phone, t.profile_url, t.note1, t.note2,
        t.note1 || t.note2 ? Date.now() : null, t.sort_order, t.short_name, Date.now()).run();
    id = r.meta.last_row_id;
  }
  const ph = await savePhotoPair(env, null, form);
  if (ph) {
    await env.DB.prepare('UPDATE teachers SET photo_id = ?, photo_thumb_id = ? WHERE id = ?').bind(ph.full, ph.thumb, id).run();
    if (old) {
      await env.DB.prepare('DELETE FROM files WHERE id IN (?, ?)').bind(old.photo_id || '', old.photo_thumb_id || '').run();
      await deleteStored(env, [old.photo_id, old.photo_thumb_id]);
    }
  }
  const acc = await env.DB.prepare('SELECT id FROM users WHERE student_id = ?').bind('teacher-' + id).first();
  if (acc) await ensureTeacherAccount(env, await env.DB.prepare('SELECT * FROM teachers WHERE id = ?').bind(id).first());
  return json({ ok: true, id });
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

async function serveFile(env, id, url) {
  // The login check has already happened. Files never change (new upload = new id), so they can be cached:
  // the Cloudflare edge cache saves KV reads (free plan: 100,000 per day) and the browser keeps them a year.
  const headers = (mime, name) => ({
    'content-type': mime,
    'content-disposition': `inline; filename="${(name || 'file').replace(/[^\w.\- ]/g, '_')}"`,
    'cache-control': 'private, max-age=31536000, immutable',
    'x-content-type-options': 'nosniff',
    'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:",
  });
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const cacheKey = new Request(`${url.origin}/__file_cache/${id}`);
  if (cache) {
    const hit = await cache.match(cacheKey);
    if (hit) {
      const res = new Response(hit.body, { headers: hit.headers });
      res.headers.set('cache-control', 'private, max-age=31536000, immutable');
      return res;
    }
  }
  const f = await env.DB.prepare('SELECT mime, name, length(data) AS n FROM files WHERE id = ?').bind(id).first();
  if (!f) fail(404, 'File not found');
  let data;
  if (f.n > 0) {
    const row = await env.DB.prepare('SELECT data FROM files WHERE id = ?').bind(id).first();
    data = row.data instanceof ArrayBuffer ? row.data : new Uint8Array(row.data);
  } else {
    data = await env.FILES.get(id, 'arrayBuffer');
    if (!data) fail(404, 'File not found');
  }
  if (cache) {
    const h = headers(f.mime, f.name);
    h['cache-control'] = 'public, max-age=31536000, immutable'; // edge copy only; never served without the login check above
    await cache.put(cacheKey, new Response(data, { headers: h })).catch(() => {});
  }
  return new Response(data, { headers: headers(f.mime, f.name) });
}

async function deleteStored(env, ids) {
  for (const id of ids) if (id) await env.FILES.delete(id).catch(() => {});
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

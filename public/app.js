// HSTU ECE Alumni — frontend (plain JavaScript, no build step)
'use strict';

const SECTORS = {
  govt: ['Govt. Job', '#10b981'], private: ['Private Job', '#3b82f6'], business: ['Business', '#f59e0b'],
  abroad: ['Abroad', '#ec4899'], higher_study: ['Higher Study / PhD', '#a855f7'],
  job_seeking: ['Looking for Job', '#84cc16'], other: ['Other', '#94a3b8'],
};
const PROFESSIONS = {
  engineer: ['Engineer', '#22d3ee'], teacher: ['Teacher', '#f472b6'], researcher: ['Researcher', '#a78bfa'],
  officer: ['Officer / Admin', '#34d399'], entrepreneur: ['Entrepreneur', '#fb923c'], other: ['Other', '#94a3b8'],
};
const ROLE_LABEL = { super_admin: 'Super Admin', admin: 'Admin', member: 'Member' };
const isAdmin = (u) => u && (u.role === 'admin' || u.role === 'super_admin');
const isSuper = (u) => u && u.role === 'super_admin';

const app = document.getElementById('app');
const nav = document.getElementById('nav');
let me = null;
let chatTimer = null;

// ---------- helpers ----------
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root = document) => root.querySelector(sel);
const label = (map, k) => (map[k] || map.other)[0];
const color = (map, k) => (map[k] || map.other)[1];
const options = (map, selected, blank) =>
  (blank ? `<option value="">${esc(blank)}</option>` : '') +
  Object.entries(map).map(([k, v]) => `<option value="${esc(k)}" ${k === selected ? 'selected' : ''}>${esc(v[0])}</option>`).join('');
const fmtDate = (t) => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
const initials = (n) => esc((n || '?').split(/\s+/).map((w) => (w.match(/\p{L}/u) || [''])[0]).join('').slice(0, 2).toUpperCase() || '?');
const tag = (map, k) => `<span class="tag"><span class="dot" style="background:${color(map, k)}"></span>${esc(label(map, k))}</span>`;
const roleTag = (u) => (u.role === 'super_admin' ? '<div class="role">Super Admin</div>'
  : u.role === 'admin' ? '<div class="role">Admin</div>' : '');

// size: 'lg' uses the full-quality photo; everything else uses the small copy
function avatar(u, cls = '') {
  const id = cls.includes('lg') ? (u.photo_id || u.photo_thumb_id) : (u.photo_thumb_id || u.photo_id);
  return id
    ? `<img class="avatar ${cls}" src="/api/files/${esc(id)}" alt="" loading="lazy" ${cls.includes('lg') && u.photo_id ? `data-full="${esc(u.photo_id)}"` : ''}>`
    : `<div class="avatar ${cls}">${initials(u.name)}</div>`;
}

async function api(path, opts = {}) {
  const init = { method: opts.method || 'GET', headers: { 'x-requested-with': 'fetch' }, credentials: 'same-origin' };
  if (opts.form) init.body = opts.form;
  else if (opts.body !== undefined) { init.body = JSON.stringify(opts.body); init.headers['content-type'] = 'application/json'; }
  const res = await fetch(path, init);
  let data = {};
  try { data = await res.json(); } catch { /* empty */ }
  if (!res.ok) { const e = new Error(data.error || `Error ${res.status}`); e.status = res.status; throw e; }
  return data;
}

function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.hidden = false;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { t.hidden = true; }, 3200);
}

// Photo zoom
document.addEventListener('click', (e) => {
  const img = e.target.closest('img[data-full]');
  if (img) { const lb = $('#lightbox'); $('img', lb).src = '/api/files/' + img.dataset.full; lb.hidden = false; }
});
$('#lightbox').addEventListener('click', (e) => { e.currentTarget.hidden = true; });

// ---------- photos: high quality + small thumbnail, made in the browser ----------
const PHOTO_LIMIT = 1850 * 1024; // D1 stores max 2 MB per item

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not read this photo. Please use a JPG or PNG.'));
    img.src = URL.createObjectURL(file);
  });
}
function draw(img, maxSide, square = false) {
  let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
  if (square) { const s = Math.min(sw, sh); sx = (sw - s) / 2; sy = (sh - s) / 2; sw = sh = s; }
  const scale = Math.min(1, maxSide / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.round(sw * scale); c.height = Math.round(sh * scale);
  const ctx = c.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return c;
}
const toBlob = (canvas, q) => new Promise((r) => canvas.toBlob(r, 'image/jpeg', q));

async function makePhotos(file) {
  const img = await loadImage(file);
  // Full photo: up to 2000 px, very high quality. Lower quality step by step only if it is too big.
  let full = null;
  for (const [side, q] of [[2000, 0.95], [2000, 0.9], [2000, 0.85], [1700, 0.88], [1400, 0.85]]) {
    full = await toBlob(draw(img, side), q);
    if (full.size <= PHOTO_LIMIT) break;
  }
  const thumb = await toBlob(draw(img, 420, true), 0.88);
  URL.revokeObjectURL(img.src);
  return { full, thumb };
}

function bindPhotoPreview(form) {
  const input = $('input[name=photo]', form);
  input?.addEventListener('change', () => {
    const f = input.files[0];
    if (f) $('.photo-preview', form).innerHTML = `<img class="avatar lg" src="${URL.createObjectURL(f)}" alt="">`;
  });
}

async function buildProfileForm(form) {
  const fd = new FormData(form);
  const photo = $('input[name=photo]', form)?.files[0];
  fd.delete('photo');
  if (photo) {
    const { full, thumb } = await makePhotos(photo);
    fd.append('photo', full, 'photo.jpg');
    fd.append('photo_thumb', thumb, 'thumb.jpg');
  }
  return fd;
}

// ---------- navigation ----------
function renderNav() {
  const hash = location.hash || '#/';
  const link = (h, text) => `<a href="${h}" class="${hash.startsWith(h) && h !== '#/' ? 'active' : ''}">${text}</a>`;
  if (!me) {
    nav.innerHTML = link('#/login', 'Login') + `<a href="#/register" class="cta">Register</a>`;
  } else if (me.status !== 'approved') {
    nav.innerHTML = `<button id="logoutBtn">Logout</button>`;
  } else {
    nav.innerHTML = link('#/members', 'Members') + link('#/jobs', 'Job Requests') + link('#/notices', 'Notice Board') +
      link('#/chat', 'Chat') + link('#/profile', 'My Profile') + (isAdmin(me) ? link('#/admin', 'Admin') : '') +
      `<button id="logoutBtn">Logout</button>`;
  }
  $('#logoutBtn')?.addEventListener('click', async () => {
    await api('/api/logout', { method: 'POST' }).catch(() => {});
    me = null; location.hash = '#/'; router();
  });
}
$('#menuBtn').addEventListener('click', () => nav.classList.toggle('open'));

async function loadMe() {
  try { me = (await api('/api/me')).user; } catch { me = null; }
}

function head(title, sub = '') {
  return `<div class="page-head"><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>`;
}

async function router() {
  clearInterval(chatTimer);
  nav.classList.remove('open');
  const hash = location.hash || '#/';
  const [, page, arg] = hash.split('/');
  renderNav();
  window.scrollTo(0, 0);

  if (!me && !['', 'login', 'register'].includes(page || '')) { location.hash = '#/login'; return; }
  if (me && me.status !== 'approved') return pendingPage();
  if (me && ['', 'login', 'register'].includes(page || '')) { location.hash = '#/members'; return; }

  const pages = { '': homePage, login: loginPage, register: registerPage, members: membersPage, member: memberPage,
    jobs: jobsPage, notices: noticesPage, chat: chatPage, profile: profilePage, admin: adminPage };
  const fn = pages[page || ''] || homePage;
  try { await fn(arg); } catch (e) {
    if (e.status === 401) { me = null; location.hash = '#/login'; return; }
    app.innerHTML = `<div class="card empty">${esc(e.message)}</div>`;
  }
}
window.addEventListener('hashchange', router);

// ---------- pages ----------
async function homePage() {
  let stats = { members: 0, max: 200 };
  try { stats = await api('/api/stats'); } catch { /* ignore */ }
  app.innerHTML = `
    <section class="hero">
      <div class="eyebrow">HSTU · Department of ECE</div>
      <h1>Stay connected with your ECE batchmates</h1>
      <p>The alumni network of the Department of Electronics and Communication Engineering, Hajee Mohammad Danesh
        Science and Technology University. Find old friends, see where everyone works and help each other find jobs.</p>
      <div class="row">
        <a class="btn light" href="#/register">Register as alumni</a>
        <a class="btn outline" href="#/login">Login</a>
      </div>
      <div class="hero-stats">
        <div><b>${esc(stats.members)}</b><span>members joined</span></div>
        <div><b>${esc(Math.max(0, stats.max - stats.members))}</b><span>places left</span></div>
      </div>
    </section>
    <div class="features">
      <div class="card feature"><span class="num">1</span><h3>Member directory</h3><p class="muted small">Search by name, mobile, student ID, address or company. Filter by batch, district, sector and profession.</p></div>
      <div class="card feature"><span class="num">2</span><h3>Job requests</h3><p class="muted small">Looking for a job? Share your CV and a short summary so seniors can refer you.</p></div>
      <div class="card feature"><span class="num">3</span><h3>Notice board</h3><p class="muted small">Reunions, events and department news in one place.</p></div>
      <div class="card feature"><span class="num">4</span><h3>Group chat</h3><p class="muted small">Talk with all members. The latest 100 messages are kept.</p></div>
    </div>`;
}

function loginPage() {
  let mode = 'member';
  app.innerHTML = `
    <div class="card narrow">
      ${head('Login')}
      <div class="tabs">
        <button type="button" class="tab active" data-mode="member">Member</button>
        <button type="button" class="tab" data-mode="admin">Admin</button>
      </div>
      <form id="f">
        <div id="memberFields">
          <label>Mobile number</label><input name="phone" type="tel" placeholder="01XXXXXXXXX" autocomplete="tel">
        </div>
        <label class="mt">Student ID</label><input name="student_id" required autocomplete="username">
        <div id="adminFields" hidden>
          <label class="mt">Password</label><input name="password" type="password" autocomplete="current-password">
        </div>
        <div class="error" id="err"></div>
        <button class="btn" style="width:100%">Login</button>
      </form>
      <p class="small muted mt" id="hint">Members log in with the mobile number and student ID they registered with.
        No account yet? <a href="#/register">Register here</a>.</p>
    </div>`;
  const setMode = (m) => {
    mode = m;
    app.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === m));
    $('#memberFields').hidden = m !== 'member';
    $('#adminFields').hidden = m !== 'admin';
    $('[name=phone]').required = m === 'member';
    $('[name=password]').required = m === 'admin';
    $('#hint').hidden = m !== 'member';
    $('#err').textContent = '';
  };
  app.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => setMode(t.dataset.mode)));
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = mode === 'admin'
      ? { type: 'admin', student_id: fd.get('student_id'), password: fd.get('password') }
      : { type: 'member', student_id: fd.get('student_id'), phone: fd.get('phone') };
    try {
      await api('/api/login', { method: 'POST', body });
      await loadMe(); location.hash = '#/members'; router();
    } catch (err) { $('#err').textContent = err.message; }
  });
}

function profileFields(u = {}, isNew = false) {
  return `
    <fieldset><legend>Basic information</legend><div class="grid">
      <div class="full photo-pick">
        <div class="photo-preview">${u.name ? avatar(u, 'lg') : '<div class="avatar lg">?</div>'}</div>
        <div><label>Your photo</label><input type="file" name="photo" accept="image/*">
          <div class="small muted" style="margin-top:6px">Use a clear, good quality photo. It is saved in high quality.</div></div>
      </div>
      <div><label>Full name <span class="req">*</span></label><input name="name" required value="${esc(u.name)}"></div>
      <div><label>Student ID <span class="req">*</span></label><input name="student_id" required value="${esc(u.student_id)}" ${isNew ? '' : 'disabled'}></div>
      <div><label>Batch / Session <span class="req">*</span></label><input name="batch" required placeholder="e.g. 2015 or 15th" value="${esc(u.batch)}"></div>
      <div><label>Mobile number <span class="req">*</span></label><input name="phone" required type="tel" placeholder="01XXXXXXXXX" value="${esc(u.phone)}"></div>
      <div class="full"><label>Email</label><input name="email" type="email" value="${esc(u.email)}"></div>
    </div></fieldset>
    <fieldset><legend>Address</legend><div class="grid">
      <div class="full"><label>Present address</label><input name="address" value="${esc(u.address)}"></div>
      <div><label>District / City (or Country if abroad)</label><input name="district" placeholder="e.g. Dhaka" value="${esc(u.district)}"></div>
    </div></fieldset>
    <fieldset><legend>Career</legend><div class="grid">
      <div><label>Job sector</label><select name="sector">${options(SECTORS, u.sector || 'private')}</select></div>
      <div><label>Profession</label><select name="profession">${options(PROFESSIONS, u.profession || 'engineer')}</select></div>
      <div><label>Current company / organisation / university</label><input name="company" value="${esc(u.company)}"></div>
      <div><label>Job position</label><input name="position" placeholder="e.g. Senior RF Engineer" value="${esc(u.position)}"></div>
      <div><label>Experience (years)</label><input name="experience" type="number" min="0" max="60" step="0.5" value="${esc(u.experience ?? 0)}"></div>
      <div class="full"><label>Short bio</label><textarea name="bio" placeholder="Skills, research area, how others can contact you…">${esc(u.bio)}</textarea></div>
    </div></fieldset>`;
}

async function registerPage() {
  const stats = await api('/api/stats');
  if (stats.members >= stats.max) {
    app.innerHTML = `<div class="card narrow empty">Registration is full (${esc(stats.max)} members).</div>`; return;
  }
  const first = stats.members === 0;
  app.innerHTML = `
    <div class="card mid">
      ${head('Alumni registration',
        first ? '<strong>You are the first person to register, so you will be the Super Admin.</strong> Super Admins log in with student ID + password.'
          : `${esc(stats.max - stats.members)} places left. You will log in with your <strong>mobile number + student ID</strong>. An admin approves each new member.`)}
      <form id="f">
        ${profileFields({}, true)}
        ${first ? `<fieldset><legend>Password</legend><div class="grid">
          <div><label>Password <span class="req">*</span></label><input name="password" type="password" minlength="8" required autocomplete="new-password"></div>
          <div><label>Confirm password <span class="req">*</span></label><input name="password2" type="password" minlength="8" required autocomplete="new-password"></div>
        </div></fieldset>` : ''}
        <div class="error" id="err"></div>
        <button class="btn">Register</button>
      </form>
    </div>`;
  const form = $('#f');
  bindPhotoPreview(form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (first && form.password.value !== form.password2.value) { $('#err').textContent = 'Passwords do not match'; return; }
    const btn = $('button.btn', form); btn.disabled = true; btn.textContent = 'Uploading…';
    try {
      const fd = await buildProfileForm(form);
      fd.delete('password2');
      await api('/api/register', { method: 'POST', form: fd });
      await loadMe(); location.hash = '#/members'; router();
    } catch (err) { $('#err').textContent = err.message; btn.disabled = false; btn.textContent = 'Register'; }
  });
}

function pendingPage() {
  app.innerHTML = `
    <div class="card narrow empty">
      <h2>Thank you for registering, ${esc(me.name)}</h2>
      <p class="muted">Your account is waiting for approval by an admin. After approval you can see all members, job requests, notices and the chat.</p>
      <button class="btn ghost" id="re">Check again</button>
    </div>`;
  $('#re').addEventListener('click', async () => { await loadMe(); router(); });
}

async function membersPage() {
  const f = await api('/api/filters');
  const opt = (arr) => arr.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  app.innerHTML = `
    ${head('Members')}
    <div class="filters">
      <div class="search"><input id="q" placeholder="Search name, mobile, student ID, address, company…"></div>
      <select id="batch"><option value="">All batches</option>${opt(f.batches)}</select>
      <select id="district"><option value="">All districts</option>${opt(f.districts)}</select>
      <select id="profession">${options(PROFESSIONS, '', 'All professions')}</select>
    </div>
    <div class="chips" id="sectors">
      <button class="chip on" data-v="">All sectors</button>
      ${Object.entries(SECTORS).map(([k, v]) => `<button class="chip" data-v="${k}">${esc(v[0])}</button>`).join('')}
    </div>
    <div class="count" id="count"></div>
    <div class="members" id="list"><div class="loading">Loading…</div></div>`;
  let sector = '';
  let timer;
  const load = async () => {
    const p = new URLSearchParams();
    for (const id of ['q', 'batch', 'district', 'profession']) { const v = $('#' + id).value.trim(); if (v) p.set(id, v); }
    if (sector) p.set('sector', sector);
    const { members } = await api('/api/members?' + p);
    $('#count').textContent = `${members.length} member${members.length === 1 ? '' : 's'}`;
    $('#list').innerHTML = members.length ? members.map((u) => `
      <a class="card member" href="#/member/${u.id}">
        ${avatar(u)}
        <div style="min-width:0">
          ${roleTag(u)}
          <h3>${esc(u.name)}</h3>
          ${u.position || u.company ? `<p class="work">${esc(u.position)}${u.position && u.company ? ', ' : ''}${esc(u.company)}</p>` : ''}
          <p>Batch ${esc(u.batch)}${u.district ? ` · ${esc(u.district)}` : ''}</p>
          <div>${tag(SECTORS, u.sector)}${tag(PROFESSIONS, u.profession)}</div>
        </div>
      </a>`).join('') : '<div class="card empty" style="grid-column:1/-1">No members match your search.</div>';
  };
  $('#q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 300); });
  for (const id of ['batch', 'district', 'profession']) $('#' + id).addEventListener('change', load);
  $('#sectors').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    sector = b.dataset.v;
    app.querySelectorAll('#sectors .chip').forEach((c) => c.classList.toggle('on', c === b));
    load();
  });
  await load();
}

async function memberPage(id) {
  const { user: u } = await api('/api/members/' + encodeURIComponent(id));
  const row = (k, v) => (v ? `<dt>${k}</dt><dd>${v}</dd>` : '');
  app.innerHTML = `
    <p><a href="#/members">← Back to members</a></p>
    <div class="card profile">
      <div>${avatar(u, 'lg clickable')}
        <div class="small muted mt">${u.photo_id ? 'Click photo to enlarge' : ''}</div></div>
      <div>
        <h1>${esc(u.name)}</h1>
        ${roleTag(u)}
        <div class="muted" style="font-size:16px;margin-top:2px">${esc(u.position)}${u.position && u.company ? ', ' : ''}${esc(u.company)}</div>
        <div>${tag(SECTORS, u.sector)}${tag(PROFESSIONS, u.profession)}</div>
        <dl class="info">
          ${row('Student ID', esc(u.student_id))}
          ${row('Batch', esc(u.batch))}
          ${row('Mobile', `<a href="tel:${esc(u.phone)}">${esc(u.phone)}</a>`)}
          ${row('Email', u.email ? `<a href="mailto:${esc(u.email)}">${esc(u.email)}</a>` : '')}
          ${row('Address', esc(u.address))}
          ${row('District / City', esc(u.district))}
          ${row('Experience', u.experience ? esc(u.experience) + ' years' : '')}
        </dl>
        ${u.bio ? `<p class="pre mt">${esc(u.bio)}</p>` : ''}
        <div class="row mt"><a class="btn sm" href="tel:${esc(u.phone)}">Call</a>
          ${u.email ? `<a class="btn sm ghost" href="mailto:${esc(u.email)}">Email</a>` : ''}</div>
      </div>
    </div>`;
}

async function jobsPage() {
  const { jobs } = await api('/api/jobs');
  app.innerHTML = `
    ${head('Job Requests', 'Members looking for a job post their CV here. If you can refer someone, contact them directly.')}
    <details class="card add-box">
      <summary>+ Post my job request</summary>
      <form id="f" class="mt">
        <label>Headline <span class="req">*</span></label><input name="title" required maxlength="150" placeholder="e.g. Looking for a Network / Telecom Engineer role">
        <label class="mt">Short summary <span class="req">*</span></label><textarea name="summary" required maxlength="2000" placeholder="Skills, experience, preferred location…"></textarea>
        <label class="mt">CV (PDF, max 1.8 MB) <span class="req">*</span></label><input name="cv" type="file" accept="application/pdf" required>
        <div class="error" id="err"></div>
        <button class="btn">Post request</button>
      </form>
    </details>
    <div class="list mt">
      ${jobs.length ? jobs.map((j) => `
        <div class="card job">
          <div class="row" style="align-items:flex-start;flex-wrap:nowrap">
            ${avatar({ name: j.name, photo_id: j.photo_id, photo_thumb_id: j.photo_thumb_id }, 'sm')}
            <div style="flex:1;min-width:0">
              <h3>${esc(j.title)}</h3>
              <div class="small muted"><a href="#/member/${j.user_id}">${esc(j.name)}</a> · Batch ${esc(j.batch)} · ${fmtDate(j.created_at)}</div>
              <p class="pre">${esc(j.summary)}</p>
              <div class="row">
                <a class="btn sm" href="/api/files/${esc(j.cv_id)}" target="_blank" rel="noopener">View CV</a>
                <a class="btn sm ghost" href="tel:${esc(j.phone)}">Call ${esc(j.phone)}</a>
                ${j.user_id === me.id || isAdmin(me) ? `<button class="btn sm danger" data-del="${j.id}">Remove</button>` : ''}
              </div>
            </div>
          </div>
        </div>`).join('') : '<div class="card empty">No job requests yet.</div>'}
    </div>`;
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('button', e.target); btn.disabled = true;
    try { await api('/api/jobs', { method: 'POST', form: new FormData(e.target) }); toast('Job request posted'); jobsPage(); }
    catch (err) { $('#err').textContent = err.message; btn.disabled = false; }
  });
  app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('Remove this job request?')) return;
    await api('/api/jobs/' + b.dataset.del, { method: 'DELETE' }); jobsPage();
  }));
}

async function noticesPage() {
  const { notices } = await api('/api/notices');
  const admin = isAdmin(me);
  app.innerHTML = `
    ${head('Notice Board')}
    ${admin ? `
      <details class="card add-box">
        <summary>+ Post a notice</summary>
        <form id="f" class="mt">
          <label>Title</label><input name="title" required maxlength="150">
          <label class="mt">Notice</label><textarea name="body" required maxlength="5000"></textarea>
          <label class="row mt" style="font-weight:400"><input type="checkbox" name="pinned" style="width:auto"> Pin to top</label>
          <div class="error" id="err"></div>
          <button class="btn">Publish</button>
        </form>
      </details>` : ''}
    <div class="list mt">
      ${notices.length ? notices.map((n) => `
        <div class="card notice ${n.pinned ? 'pinned' : ''}">
          <div class="row space">
            <h3>${esc(n.title)}${n.pinned ? ' <span class="role" style="display:inline">· Pinned</span>' : ''}</h3>
            ${admin ? `<button class="btn sm danger" data-del="${n.id}">Delete</button>` : ''}
          </div>
          <div class="small muted">${esc(n.name)} · ${fmtDate(n.created_at)}</div>
          <p class="pre">${esc(n.body)}</p>
        </div>`).join('') : '<div class="card empty">No notices yet.</div>'}
    </div>`;
  if (admin) {
    $('#f').addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await api('/api/notices', { method: 'POST', body: { title: fd.get('title'), body: fd.get('body'), pinned: !!fd.get('pinned') } });
        toast('Notice published'); noticesPage();
      } catch (err) { $('#err').textContent = err.message; }
    });
    app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
      if (!confirm('Delete this notice?')) return;
      await api('/api/notices/' + b.dataset.del, { method: 'DELETE' }); noticesPage();
    }));
  }
}

async function chatPage() {
  app.innerHTML = `
    ${head('Chat')}
    <div class="card chat">
      <div class="chat-head"><span>All members</span><span>Only the latest 100 messages are kept</span></div>
      <div class="chat-log" id="log"></div>
      <form class="chat-form" id="f">
        <input name="body" placeholder="Type a message…" maxlength="1000" autocomplete="off" required>
        <button class="btn">Send</button>
      </form>
    </div>`;
  const log = $('#log');
  let msgs = [];
  const draw = () => {
    const atBottom = log.scrollHeight - log.scrollTop - log.clientHeight < 80;
    log.innerHTML = msgs.length ? msgs.map((m) => `
      <div class="msg ${m.user_id === me.id ? 'mine' : ''}">
        ${avatar({ name: m.name, photo_id: m.photo_id, photo_thumb_id: m.photo_thumb_id }, 'sm')}
        <div class="bubble">
          <div class="meta"><b>${esc(m.name)}</b> (${esc(m.batch)}) · ${fmtDate(m.created_at)}
            ${m.user_id === me.id || isAdmin(me) ? `<button class="del" data-del="${m.id}" title="Delete">✕</button>` : ''}</div>
          <div class="pre">${esc(m.body)}</div>
        </div>
      </div>`).join('') : '<div class="empty">No messages yet. Say hello!</div>';
    if (atBottom) log.scrollTop = log.scrollHeight;
  };
  const poll = async (full = false) => {
    try {
      const after = full || !msgs.length ? 0 : msgs[msgs.length - 1].id;
      const { messages } = await api('/api/messages?after=' + after);
      if (full) msgs = messages;
      else if (messages.length) msgs = msgs.concat(messages);
      else return;
      msgs = msgs.slice(-100);
      draw();
    } catch { /* keep trying */ }
  };
  log.addEventListener('click', async (e) => {
    const id = e.target.dataset?.del;
    if (!id || !confirm('Delete this message?')) return;
    await api('/api/messages/' + id, { method: 'DELETE' });
    poll(true);
  });
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const input = e.target.body; const body = input.value.trim();
    if (!body) return;
    input.value = '';
    try { await api('/api/messages', { method: 'POST', body: { body } }); await poll(); log.scrollTop = log.scrollHeight; }
    catch (err) { toast(err.message); input.value = body; }
  });
  await poll(true);
  log.scrollTop = log.scrollHeight;
  let tick = 0;
  chatTimer = setInterval(() => { tick++; poll(tick % 6 === 0); }, 4000);
}

async function profilePage() {
  await loadMe();
  app.innerHTML = `
    <div class="card mid">
      <div class="row space">${head('My Profile')}<a href="#/member/${me.id}">View my public profile</a></div>
      <form id="f">
        ${profileFields(me)}
        ${isAdmin(me) ? `<fieldset><legend>Change password (optional)</legend><div class="grid">
          <div><label>Current password</label><input name="current_password" type="password" autocomplete="current-password"></div>
          <div><label>New password</label><input name="new_password" type="password" minlength="8" autocomplete="new-password"></div>
        </div></fieldset>` : '<p class="small muted">You log in with your mobile number + student ID. If you change your mobile number here, use the new number next time.</p>'}
        <div class="error" id="err"></div>
        <button class="btn">Save changes</button>
      </form>
    </div>`;
  const form = $('#f');
  bindPhotoPreview(form);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('button.btn', form); btn.disabled = true;
    try {
      await api('/api/me', { method: 'PUT', form: await buildProfileForm(form) });
      toast('Profile saved'); await profilePage();
    } catch (err) { $('#err').textContent = err.message; btn.disabled = false; }
  });
}

async function adminPage() {
  if (!isAdmin(me)) { app.innerHTML = '<div class="card empty">Admins only.</div>'; return; }
  const { users, max_super } = await api('/api/admin/users');
  const sup = isSuper(me);
  const count = (fn) => users.filter(fn).length;
  const supers = count((u) => u.role === 'super_admin');
  const askPw = (msg) => {
    const pw = prompt(msg);
    if (pw === null) return null;
    if (pw.length < 8) { toast('Password must be at least 8 characters'); return null; }
    return pw;
  };

  const actions = (u) => {
    const b = [];
    if (u.status === 'pending') {
      if (u.role === 'member' || sup) b.push(`<button class="btn sm ok" data-act="approve" data-id="${u.id}">Approve</button>`);
      if (sup) b.push(`<button class="btn sm accent" data-act="approve_admin" data-id="${u.id}">Approve as Admin</button>`);
      if (u.role === 'member') b.push(`<button class="btn sm danger" data-act="del" data-id="${u.id}">Reject</button>`);
    }
    if (sup && u.id !== me.id) {
      if (u.role !== 'member') b.push(`<button class="btn sm ghost" data-act="pw" data-id="${u.id}">Reset password</button>`);
      if (u.status === 'approved' && u.role !== 'super_admin') b.push(`<button class="btn sm danger" data-act="del" data-id="${u.id}">Delete</button>`);
    }
    return b.join(' ');
  };
  const roleCell = (u) => {
    if (!sup || u.id === me.id) return `${ROLE_LABEL[u.role]}${u.id === me.id ? ' (you)' : ''}`;
    return `<select data-act="role" data-id="${u.id}" data-old="${u.role}" style="width:auto;padding:5px 8px">
      ${['member', 'admin', 'super_admin'].map((r) => `<option value="${r}" ${u.role === r ? 'selected' : ''}>${ROLE_LABEL[r]}</option>`).join('')}</select>`;
  };

  app.innerHTML = `
    ${head(sup ? 'Super Admin Panel' : 'Admin Panel',
      sup ? `You can approve members, approve people as Admin, and choose up to ${max_super} Super Admins.`
        : 'As an Admin you can approve or reject new general members, post notices and remove chat messages or job posts.')}
    <div class="admin-stats">
      <div class="card"><b>${users.length}</b><span>registered</span></div>
      <div class="card"><b>${supers} / ${max_super}</b><span>super admins</span></div>
      <div class="card"><b>${count((u) => u.role === 'admin')}</b><span>admins</span></div>
      <div class="card"><b>${count((u) => u.status === 'pending')}</b><span>waiting for approval</span></div>
    </div>
    <div class="card table-wrap">
      <table>
        <thead><tr><th></th><th>Name</th><th>Student ID</th><th>Batch</th><th>Mobile</th><th>Status</th><th>Role</th><th>Actions</th></tr></thead>
        <tbody>
          ${users.map((u) => `
            <tr class="${u.status === 'pending' ? 'pending-row' : ''}">
              <td>${avatar(u, 'sm')}</td>
              <td>${u.status === 'approved' ? `<a href="#/member/${u.id}">${esc(u.name)}</a>` : esc(u.name)}</td>
              <td>${esc(u.student_id)}</td><td>${esc(u.batch)}</td><td>${esc(u.phone)}</td>
              <td>${u.status === 'pending' ? '<span class="status pending">Pending</span>' : '<span class="status approved">Approved</span>'}</td>
              <td>${roleCell(u)}</td>
              <td><div class="row">${actions(u)}</div></td>
            </tr>`).join('')}
        </tbody>
      </table>
    </div>`;

  const post = (id, body) => api('/api/admin/users/' + id, { method: 'POST', body });
  app.querySelectorAll('button[data-act]').forEach((b) => b.addEventListener('click', async () => {
    const id = b.dataset.id;
    try {
      if (b.dataset.act === 'approve') { await post(id, { action: 'approve' }); toast('Member approved'); }
      if (b.dataset.act === 'approve_admin') {
        const pw = askPw('Approve as Admin. Set a password for them (min 8 characters). They log in with student ID + this password:');
        if (!pw) return;
        await post(id, { action: 'set_role', role: 'admin', password: pw }); toast('Approved as Admin. Tell them their password.');
      }
      if (b.dataset.act === 'del') {
        if (!confirm('Delete this person and all their data?')) return;
        await api('/api/admin/users/' + id, { method: 'DELETE' }); toast('Deleted');
      }
      if (b.dataset.act === 'pw') {
        const pw = askPw('New password (min 8 characters):');
        if (!pw) return;
        await post(id, { action: 'reset_password', password: pw }); toast('Password reset. Tell them the new password.');
      }
      adminPage();
    } catch (err) { toast(err.message); }
  }));
  app.querySelectorAll('select[data-act=role]').forEach((s) => s.addEventListener('change', async () => {
    const role = s.value, old = s.dataset.old;
    try {
      let password;
      if (role !== 'member' && old === 'member') {
        password = askPw(`Make ${ROLE_LABEL[role]}. Set a password for them (min 8 characters):`);
        if (!password) { s.value = old; return; }
      } else if (!confirm(`Change role to ${ROLE_LABEL[role]}?${role === 'member' ? ' Their password will be removed.' : ''}`)) { s.value = old; return; }
      await post(s.dataset.id, { action: 'set_role', role, password });
      toast(`Role changed to ${ROLE_LABEL[role]}`);
    } catch (err) { toast(err.message); }
    adminPage();
  }));
}

// ---------- start ----------
loadMe().then(router);

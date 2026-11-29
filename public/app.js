// HSTU ECE Alumni — frontend (plain JavaScript, no build step)
'use strict';

const SECTORS = {
  govt: ['Govt. Job', '#10b981'], private: ['Private Job', '#3b82f6'], business: ['Business', '#f59e0b'],
  abroad: ['Abroad', '#ec4899'], higher_study: ['Higher Study / PhD', '#a855f7'],
  job_seeking: ['Looking for Job', '#84cc16'], student: ['Student', '#0ea5e9'], other: ['Other', '#94a3b8'],
};
const PROFESSIONS = {
  engineer: ['Engineer', '#22d3ee'], teacher: ['Teacher', '#f472b6'], researcher: ['Researcher', '#a78bfa'],
  officer: ['Officer / Admin', '#34d399'], entrepreneur: ['Entrepreneur', '#fb923c'], other: ['Other', '#94a3b8'],
};
const ROLE_LABEL = { super_admin: 'Super Admin', admin: 'Admin', member: 'Member' };
const isAdmin = (u) => u && (u.role === 'admin' || u.role === 'super_admin');
const isSuper = (u) => u && u.role === 'super_admin';

// ---------- Bangla / English ----------
// The page is written in English; when Bangla is chosen, known labels are swapped for Bangla.
// Members' own text (names, posts, messages) is never changed.
const BN = {
  'Login': 'লগইন', 'Register': 'রেজিস্টার', 'Logout': 'লগআউট', 'Members': 'সদস্য', 'Explore': 'এক্সপ্লোর', 'Jobs': 'চাকরি',
  'Events': 'ইভেন্ট', 'Notices': 'নোটিশ', 'Chat': 'চ্যাট', 'My Profile': 'আমার প্রোফাইল', 'Admin': 'অ্যাডমিন',
  'HSTU · Department of ECE': 'হাবিপ্রবি · ইসিই বিভাগ', 'Stay connected with your ECE batchmates': 'ইসিই-র ব্যাচমেটদের সাথে যুক্ত থাকুন',
  'Register as alumni': 'অ্যালামনাই হিসেবে রেজিস্টার করুন', 'Where our alumni work': 'আমাদের অ্যালামনাইরা কোথায় কাজ করেন',
  'What you can do here': 'এখানে যা করতে পারবেন', 'How to join': 'কীভাবে যুক্ত হবেন', 'Member directory': 'সদস্য তালিকা',
  'Job requests': 'চাকরির অনুরোধ', 'Notice board': 'নোটিশ বোর্ড', 'Group chat': 'গ্রুপ চ্যাট', 'Get approved': 'অনুমোদন নিন',
  'Connect': 'যুক্ত হোন', 'Places left': 'খালি আসন', 'Batches': 'ব্যাচ', 'Download app': 'অ্যাপ ডাউনলোড',
  'Get the HSTU ECE Alumni app': 'HSTU ECE Alumni অ্যাপ নিন', 'Member': 'সদস্য', 'Student ID': 'স্টুডেন্ট আইডি',
  'Password': 'পাসওয়ার্ড', 'Alumni registration': 'অ্যালামনাই রেজিস্ট্রেশন', 'Basic information': 'মৌলিক তথ্য',
  'Your photo': 'আপনার ছবি', 'Full name': 'পূর্ণ নাম', 'Batch / Session': 'ব্যাচ / সেশন', 'Email': 'ইমেইল',
  'Contact & social': 'যোগাযোগ ও সোশ্যাল', 'WhatsApp number': 'হোয়াটসঅ্যাপ নম্বর', 'LinkedIn profile link': 'লিংকডইন প্রোফাইল লিংক',
  'Facebook profile link': 'ফেসবুক প্রোফাইল লিংক', 'Privacy': 'প্রাইভেসি', 'Show my mobile number': 'আমার মোবাইল নম্বর দেখাও',
  'Show my WhatsApp number': 'আমার হোয়াটসঅ্যাপ নম্বর দেখাও', 'Show my email': 'আমার ইমেইল দেখাও', 'Show my present address': 'আমার বর্তমান ঠিকানা দেখাও',
  'Mentorship': 'মেন্টরশিপ', 'I am available to guide students and juniors': 'আমি শিক্ষার্থী ও জুনিয়রদের গাইড করতে আগ্রহী',
  'Topics I can help with': 'যে বিষয়ে সাহায্য করতে পারি', 'Emergency contact': 'জরুরি যোগাযোগ', 'Name & relation': 'নাম ও সম্পর্ক',
  'Phone number': 'ফোন নম্বর', 'Address': 'ঠিকানা', 'Present address': 'বর্তমান ঠিকানা',
  'District / City (or Country if abroad)': 'জেলা / শহর (বিদেশে থাকলে দেশ)', 'Career': 'ক্যারিয়ার', 'Job sector': 'চাকরির ধরন',
  'Profession': 'পেশা', 'Current company / organisation / university': 'বর্তমান প্রতিষ্ঠান / বিশ্ববিদ্যালয়', 'Job position': 'পদবি',
  'Experience (years)': 'অভিজ্ঞতা (বছর)', 'Short bio': 'সংক্ষিপ্ত পরিচিতি', 'Confirm password': 'পাসওয়ার্ড আবার লিখুন',
  'Save changes': 'পরিবর্তন সংরক্ষণ', 'All sectors': 'সব ধরন', 'All batches': 'সব ব্যাচ', 'All districts': 'সব জেলা',
  'All professions': 'সব পেশা', 'Mentors only': 'শুধু মেন্টর', 'Mentor': 'মেন্টর', 'Govt. Job': 'সরকারি চাকরি',
  'Private Job': 'বেসরকারি চাকরি', 'Business': 'ব্যবসা', 'Abroad': 'বিদেশে', 'Higher Study / PhD': 'উচ্চশিক্ষা / পিএইচডি',
  'Looking for Job': 'চাকরি খুঁজছি', 'Student': 'শিক্ষার্থী', 'Other': 'অন্যান্য', 'Engineer': 'ইঞ্জিনিয়ার', 'Teacher': 'শিক্ষক',
  'Researcher': 'গবেষক', 'Officer / Admin': 'কর্মকর্তা', 'Entrepreneur': 'উদ্যোক্তা', 'Super Admin': 'সুপার অ্যাডমিন',
  '← Back to members': '← সদস্য তালিকায় ফিরুন', 'Batch': 'ব্যাচ', 'Mobile': 'মোবাইল', 'WhatsApp': 'হোয়াটসঅ্যাপ',
  'District / City': 'জেলা / শহর', 'Experience': 'অভিজ্ঞতা', 'Mentoring': 'মেন্টরিং', 'Call': 'কল করুন',
  'Job openings': 'চাকরির সুযোগ', 'Looking for a job': 'চাকরি খুঁজছেন যারা', '+ Post a job opening': '+ চাকরির সুযোগ পোস্ট করুন',
  '+ Post my job request': '+ আমার চাকরির অনুরোধ দিন', 'Job title': 'পদের নাম', 'Company': 'প্রতিষ্ঠান', 'Location': 'স্থান',
  'Job type': 'চাকরির ধরন', 'Application deadline': 'আবেদনের শেষ তারিখ', 'How to apply': 'কীভাবে আবেদন করবেন', 'Details': 'বিস্তারিত',
  'Post opening': 'পোস্ট করুন', 'Apply': 'আবেদন করুন', 'Apply by email': 'ইমেইলে আবেদন', 'View CV': 'সিভি দেখুন',
  'Remove': 'মুছুন', 'Delete': 'মুছুন', 'Upcoming': 'আসন্ন', 'Past events': 'আগের ইভেন্ট', "I'm going": 'আমি যাবো',
  "✓ I'm going": '✓ আমি যাবো', '+ Create an event': '+ ইভেন্ট তৈরি করুন', 'Event name': 'ইভেন্টের নাম', 'Date': 'তারিখ',
  'Time': 'সময়', 'Place': 'স্থান', 'Create event': 'ইভেন্ট তৈরি করুন', 'No upcoming events.': 'কোনো আসন্ন ইভেন্ট নেই।',
  'Notice Board': 'নোটিশ বোর্ড', '+ Post a notice': '+ নোটিশ দিন', 'Publish': 'প্রকাশ করুন', 'Send': 'পাঠান',
  'All members': 'সব সদস্য', 'Join our WhatsApp group': 'আমাদের হোয়াটসঅ্যাপ গ্রুপে যোগ দিন', 'Join WhatsApp group': 'হোয়াটসঅ্যাপ গ্রুপে যোগ দিন',
  'Where our alumni are': 'আমাদের অ্যালামনাইরা কোথায় আছেন', '← All batches': '← সব ব্যাচ', 'members': 'সদস্য', 'batches': 'ব্যাচ',
  'mentors': 'মেন্টর', 'districts & countries': 'জেলা ও দেশ', 'Approve': 'অনুমোদন', 'Reject': 'বাতিল', 'Approve as Admin': 'অ্যাডমিন হিসেবে অনুমোদন',
  'Reset password': 'পাসওয়ার্ড রিসেট', 'Pending': 'অপেক্ষমাণ', 'Approved': 'অনুমোদিত', 'Backup': 'ব্যাকআপ', 'WhatsApp group': 'হোয়াটসঅ্যাপ গ্রুপ',
  'Save': 'সংরক্ষণ', 'Download members (Excel)': 'সদস্য তালিকা ডাউনলোড (Excel)', 'Need help logging in?': 'লগইনে সাহায্য দরকার?',
  'Install app': 'অ্যাপ ইনস্টল করুন', 'HSTU ECE Alumni app': 'HSTU ECE Alumni অ্যাপ', 'Check again': 'আবার দেখুন', 'Explore ': 'এক্সপ্লোর',
  'Change password (optional)': 'পাসওয়ার্ড পরিবর্তন (ঐচ্ছিক)', 'Password (optional)': 'পাসওয়ার্ড (ঐচ্ছিক)', 'Current password': 'বর্তমান পাসওয়ার্ড',
  'New password': 'নতুন পাসওয়ার্ড', 'View my public profile': 'আমার পাবলিক প্রোফাইল দেখুন', 'Jobs ': 'চাকরি',
  'Mobile number': 'মোবাইল নম্বর', '(optional, used to log in)': '(ঐচ্ছিক, লগইনে লাগে)',
  '(or your password if you registered without a mobile)': '(মোবাইল না দিলে আপনার পাসওয়ার্ড)',
  'Use a clear, good quality photo. It is saved in high quality.': 'পরিষ্কার ও ভালো মানের ছবি দিন।',
  'Choose what other members can see. Admins can always see everything.': 'অন্য সদস্যরা কী দেখতে পাবেন তা বেছে নিন। অ্যাডমিনরা সব দেখতে পারেন।',
  'Only you and the admins can see this.': 'এটা শুধু আপনি এবং অ্যাডমিনরা দেখতে পারবেন।',
  'Members log in with their student ID and the mobile number they registered with.': 'সদস্যরা স্টুডেন্ট আইডি ও রেজিস্ট্রেশনের মোবাইল নম্বর দিয়ে লগইন করবেন।',
  'No account yet?': 'এখনো অ্যাকাউন্ট নেই?', 'Register here': 'এখানে রেজিস্টার করুন', 'Jobs': 'চাকরি',
  'Get news and updates from HSTU ECE alumni on your phone.': 'ফোনে HSTU ECE অ্যালামনাইদের খবর ও আপডেট পান।',
  'Reunions, seminars, iftar and other get-togethers.': 'রিইউনিয়ন, সেমিনার, ইফতার ও অন্যান্য আয়োজন।',
  'See every batch and where our alumni live and work.': 'সব ব্যাচ দেখুন এবং অ্যালামনাইরা কোথায় থাকেন ও কাজ করেন।',
  'Vacancies shared by our alumni. Know a job at your company? Post it here and help a junior.': 'অ্যালামনাইদের শেয়ার করা চাকরির সুযোগ। আপনার অফিসে সুযোগ থাকলে এখানে পোস্ট করে জুনিয়রদের সাহায্য করুন।',
  'Members looking for a job post their CV here. If you can refer someone, contact them directly.': 'যারা চাকরি খুঁজছেন তারা এখানে সিভি দেন। রেফার করতে পারলে সরাসরি যোগাযোগ করুন।',
  'Thank you for registering,': 'রেজিস্ট্রেশনের জন্য ধন্যবাদ,', 'Full-time': 'ফুল-টাইম', 'Part-time': 'পার্ট-টাইম',
  'Internship': 'ইন্টার্নশিপ', 'Contract': 'চুক্তিভিত্তিক', 'Remote': 'রিমোট', 'Posted by': 'পোস্ট করেছেন',
};
const BN_PATTERNS = [
  [/^(\d+) members?$/, '$1 জন সদস্য'], [/^Batch (.+)$/, 'ব্যাচ $1'], [/^(\d+) going$/, '$1 জন যাবেন'],
  [/^(\d+) members? have joined$/, '$1 জন সদস্য যুক্ত হয়েছেন'], [/^(\d+) places left\.?/, '$1টি আসন খালি।'],
];
let LANG = 'en';
try { LANG = localStorage.getItem('lang') === 'bn' ? 'bn' : 'en'; } catch { /* ignore */ }
document.documentElement.lang = LANG;

function trText(t) {
  const key = t.trim();
  if (!key) return null;
  if (BN[key]) return t.replace(key, BN[key]);
  for (const [re, out] of BN_PATTERNS) if (re.test(key)) return t.replace(key, key.replace(re, out));
  return null;
}
function translate(root) {
  if (LANG !== 'bn' || !root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    if (n.parentElement && n.parentElement.closest('[data-notr], .pre, script, style, textarea')) continue;
    const out = trText(n.nodeValue);
    if (out !== null) n.nodeValue = out;
  }
  if (root.querySelectorAll) root.querySelectorAll('[placeholder]').forEach((el) => {
    const out = trText(el.placeholder); if (out !== null) el.placeholder = out;
  });
}
if (LANG === 'bn') {
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (n.nodeType === 1) translate(n);
      else if (n.nodeType === 3 && n.parentElement) translate(n.parentElement);
    }
  }).observe(document.body, { childList: true, subtree: true });
  window.addEventListener('DOMContentLoaded', () => translate(document.body));
  translate(document.body);
}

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

// WhatsApp link: 01XXXXXXXXX -> 8801XXXXXXXXX
const waLink = (n) => { let d = String(n || '').replace(/\D/g, ''); if (/^01\d{9}$/.test(d)) d = '88' + d; return `https://wa.me/${d}`; };
const extLink = (href, text) => `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(text)}</a>`;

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
const PHOTO_LIMIT = 650 * 1024; // keeps 2000 photos inside the free 1 GB storage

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
  for (const [side, q] of [[1200, 0.88], [1200, 0.82], [1000, 0.82], [900, 0.78], [800, 0.72]]) {
    full = await toBlob(draw(img, side), q);
    if (full.size <= PHOTO_LIMIT) break;
  }
  const thumb = await toBlob(draw(img, 320, true), 0.82);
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
  const extra = `<button class="lang-btn" id="langBtn" data-notr>${LANG === 'bn' ? 'English' : 'বাংলা'}</button>`;
  if (!me) {
    nav.innerHTML = link('#/login', 'Login') + `<a href="#/register" class="cta">Register</a>` + extra;
  } else if (me.status !== 'approved') {
    nav.innerHTML = `<button id="logoutBtn">Logout</button>` + extra;
  } else {
    nav.innerHTML = link('#/members', 'Members') + link('#/explore', 'Explore') + link('#/jobs', 'Jobs') +
      link('#/events', 'Events') + link('#/notices', 'Notices') + link('#/chat', 'Chat') + link('#/profile', 'My Profile') +
      (isAdmin(me) ? link('#/admin', 'Admin') : '') + `<button id="logoutBtn">Logout</button>` + extra;
  }
  $('#langBtn').addEventListener('click', () => {
    try { localStorage.setItem('lang', LANG === 'bn' ? 'en' : 'bn'); } catch { /* ignore */ }
    location.reload();
  });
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
  const [, page, ...rest] = hash.split('/');
  const arg = rest.length ? decodeURIComponent(rest.join('/')) : undefined;
  renderNav();
  window.scrollTo(0, 0);

  if (!me && !['', 'login', 'register', 'app'].includes(page || '')) { location.hash = '#/login'; return; }
  if (me && me.status !== 'approved') return pendingPage();
  if (me && ['', 'login', 'register'].includes(page || '')) { location.hash = '#/members'; return; }

  const pages = { '': homePage, login: loginPage, register: registerPage, members: membersPage, member: memberPage,
    jobs: jobsPage, notices: noticesPage, chat: chatPage, profile: profilePage, admin: adminPage,
    explore: explorePage, batch: batchPage, events: eventsPage, app: appPage };
  const fn = pages[page || ''] || homePage;
  try { await fn(arg); } catch (e) {
    if (e.status === 401) { me = null; location.hash = '#/login'; return; }
    app.innerHTML = `<div class="card empty">${esc(e.message)}</div>`;
  }
}
window.addEventListener('hashchange', router);

// ---------- pages ----------
const ICONS = {
  users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.6 3.4-5.5 6.5-5.5s5.7 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.4 0 4 1.5 4.6 4"/></svg>',
  briefcase: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.5V7M3 12.5h18"/></svg>',
  megaphone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4a1 1 0 0 0 1 1h2l5 4V5L7 9H5a1 1 0 0 0-1 1Z"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 15a2 2 0 0 1-2 2H8l-4 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2Z"/><path d="M8 9h8M8 12.5h5"/></svg>',
};

async function homePage() {
  let stats = { members: 0, max: 2000, batches: 0, sectors: {} };
  try { stats = await api('/api/stats'); } catch { /* ignore */ }
  const total = Object.values(stats.sectors || {}).reduce((a, b) => a + b, 0);
  const bars = Object.entries(SECTORS).map(([k, [name, col]]) => {
    const n = (stats.sectors || {})[k] || 0;
    const pct = total ? Math.round((n / total) * 100) : 0;
    return `<div class="bar-row"><span class="bar-label">${esc(name)}</span>
      <span class="bar"><span style="width:${pct}%;background:${col}"></span></span><span class="bar-n">${n}</span></div>`;
  }).join('');
  app.innerHTML = `
    <section class="hero">
      <div class="hero-text">
        <div class="eyebrow">HSTU · Department of ECE</div>
        <h1>Stay connected with your ECE batchmates</h1>
        <p>The alumni network of the Department of Electronics and Communication Engineering, Hajee Mohammad Danesh
          Science and Technology University. Find old friends, see where everyone works and help each other grow.</p>
        <div class="row">
          <a class="btn light" href="#/register">Register as alumni</a>
          <a class="btn outline" href="#/login">Login</a>
        </div>
      </div>
      <div class="hero-card">
        <div class="hero-nums">
          <div><b>${esc(stats.members)}</b><span>Members</span></div>
          <div><b>${esc(stats.batches || 0)}</b><span>Batches</span></div>
          <div><b>${esc(Math.max(0, stats.max - stats.members))}</b><span>Places left</span></div>
        </div>
        <h4>Where our alumni work</h4>
        ${total ? bars : '<p class="muted small" style="margin:0">No approved members yet. Be the first to register!</p>'}
      </div>
    </section>

    <h2 class="section-title">What you can do here</h2>
    <div class="features">
      <div class="card feature c-blue"><span class="icon">${ICONS.users}</span><h3>Member directory</h3><p class="muted small">Search by name, mobile, student ID, address or company. Filter by batch, district, sector and profession.</p></div>
      <div class="card feature c-amber"><span class="icon">${ICONS.briefcase}</span><h3>Job requests</h3><p class="muted small">Looking for a job? Share your CV and a short summary so seniors can refer you.</p></div>
      <div class="card feature c-teal"><span class="icon">${ICONS.megaphone}</span><h3>Notice board</h3><p class="muted small">Reunions, events and department news in one place.</p></div>
      <div class="card feature c-rose"><span class="icon">${ICONS.chat}</span><h3>Group chat</h3><p class="muted small">Talk with all members. The latest 100 messages are kept.</p></div>
    </div>

    <div class="app-banner card">
      <img src="/icons/icon-192.png" alt="" width="64" height="64">
      <div style="flex:1;min-width:200px"><h3>Get the HSTU ECE Alumni app</h3>
        <p class="muted small">Install it on your phone's home screen. It opens like a normal app — free, no Play Store needed.</p></div>
      <a class="btn accent" href="#/app">Download app</a>
    </div>

    <h2 class="section-title">How to join</h2>
    <div class="steps">
      <div class="step"><span>1</span><div><h3>Register</h3><p class="muted small">Fill in your details and add a photo. It takes two minutes.</p></div></div>
      <div class="step"><span>2</span><div><h3>Get approved</h3><p class="muted small">An admin checks that you are an HSTU ECE graduate.</p></div></div>
      <div class="step"><span>3</span><div><h3>Connect</h3><p class="muted small">Log in with your mobile number and student ID.</p></div></div>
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
        <label>Student ID</label><input name="student_id" required autocomplete="username">
        <div id="memberFields">
          <label class="mt">Mobile number <span class="muted" style="font-weight:400">(or your password if you registered without a mobile)</span></label>
          <input name="secret" autocomplete="current-password" placeholder="01XXXXXXXXX">
        </div>
        <div id="adminFields" hidden>
          <label class="mt">Password</label><input name="password" type="password" autocomplete="current-password">
        </div>
        <div class="error" id="err"></div>
        <button class="btn" style="width:100%">Login</button>
      </form>
      <p class="small muted mt" id="hint">Members log in with their student ID and the mobile number they registered with.
        No account yet? <a href="#/register">Register here</a>.</p>
      <div id="help"></div>
    </div>`;
  api('/api/help').then(({ admins }) => {
    if (!admins || !admins.length) return;
    $('#help').innerHTML = `<div class="help-box"><b>Need help logging in?</b> Message an admin on WhatsApp:
      ${admins.map((a) => `<a class="btn sm ok" href="${esc(waLink(a.whatsapp))}" target="_blank" rel="noopener noreferrer">${esc(a.name)}</a>`).join(' ')}</div>`;
  }).catch(() => {});
  const setMode = (m) => {
    mode = m;
    app.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === m));
    $('#memberFields').hidden = m !== 'member';
    $('#adminFields').hidden = m !== 'admin';
    $('[name=secret]').required = m === 'member';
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
      : { type: 'member', student_id: fd.get('student_id'), secret: fd.get('secret') };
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
      <div><label>Mobile number <span class="muted" style="font-weight:400">(optional, used to log in)</span></label><input name="phone" type="tel" placeholder="01XXXXXXXXX" value="${esc(u.phone)}"></div>
      <div class="full"><label>Email</label><input name="email" type="email" value="${esc(u.email)}"></div>
    </div></fieldset>
    <fieldset><legend>Contact &amp; social</legend><div class="grid">
      <div><label>WhatsApp number</label><input name="whatsapp" type="tel" placeholder="01XXXXXXXXX or +8801…" value="${esc(u.whatsapp)}"></div>
      <div><label>LinkedIn profile link</label><input name="linkedin" placeholder="linkedin.com/in/your-name" value="${esc(u.linkedin)}"></div>
      <div class="full"><label>Facebook profile link</label><input name="facebook" placeholder="facebook.com/your.name" value="${esc(u.facebook)}"></div>
    </div></fieldset>
    <fieldset><legend>Privacy</legend>
      <p class="small muted" style="margin:0 0 10px">Choose what other members can see. Admins can always see everything.</p>
      <div class="checks">
        ${[['show_phone', 'Show my mobile number'], ['show_whatsapp', 'Show my WhatsApp number'], ['show_email', 'Show my email'], ['show_address', 'Show my present address']]
          .map(([k, t]) => `<label class="check"><input type="checkbox" name="${k}" value="1" ${(u[k] ?? 1) ? 'checked' : ''}> ${t}</label>`).join('')}
      </div>
    </fieldset>
    <fieldset><legend>Mentorship</legend>
      <label class="check"><input type="checkbox" name="mentor" value="1" ${u.mentor ? 'checked' : ''}> I am available to guide students and juniors</label>
      <div class="mt"><label>Topics I can help with</label><input name="mentor_topics" placeholder="e.g. RF engineering, networking, higher study in Germany" value="${esc(u.mentor_topics)}"></div>
    </fieldset>
    <fieldset><legend>Emergency contact</legend>
      <p class="small muted" style="margin:0 0 10px">Only you and the admins can see this.</p>
      <div class="grid">
        <div><label>Name &amp; relation</label><input name="emergency_name" placeholder="e.g. Karim (brother)" value="${esc(u.emergency_name)}"></div>
        <div><label>Phone number</label><input name="emergency_phone" type="tel" placeholder="01XXXXXXXXX" value="${esc(u.emergency_phone)}"></div>
      </div>
    </fieldset>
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
          : `${esc(stats.max - stats.members)} places left. You will log in with your <strong>student ID + mobile number</strong> (or a password if you don't give a mobile). An admin approves each new member.`)}
      <form id="f">
        ${profileFields({}, true)}
        ${first ? `<fieldset><legend>Password</legend><div class="grid">
          <div><label>Password <span class="req">*</span></label><input name="password" type="password" minlength="8" required autocomplete="new-password"></div>
          <div><label>Confirm password <span class="req">*</span></label><input name="password2" type="password" minlength="8" required autocomplete="new-password"></div>
        </div></fieldset>` : `<fieldset id="pwBox" hidden><legend>Password</legend>
          <p class="small muted" style="margin:0 0 10px">You did not give a mobile number, so please choose a password. You will log in with your student ID + this password.</p>
          <div class="grid">
          <div><label>Password <span class="req">*</span></label><input name="password" type="password" minlength="6" autocomplete="new-password"></div>
          <div><label>Confirm password <span class="req">*</span></label><input name="password2" type="password" minlength="6" autocomplete="new-password"></div>
        </div></fieldset>`}
        <div class="error" id="err"></div>
        <button class="btn">Register</button>
      </form>
    </div>`;
  const form = $('#f');
  bindPhotoPreview(form);
  // Members without a mobile number must choose a password.
  const needPw = () => first || !form.phone.value.trim();
  const syncPw = () => {
    if (first) return;
    const box = $('#pwBox'); box.hidden = !needPw();
    form.password.required = form.password2.required = needPw();
  };
  form.phone.addEventListener('input', syncPw); syncPw();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (needPw() && form.password.value !== form.password2.value) { $('#err').textContent = 'Passwords do not match'; return; }
    if (!needPw()) { form.password.value = ''; form.password2.value = ''; }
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
  const [f, settings] = await Promise.all([api('/api/filters'), api('/api/settings').catch(() => ({}))]);
  const opt = (arr) => arr.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  app.innerHTML = `
    ${head('Members')}
    ${waBanner(settings.whatsapp_group)}
    <div class="filters">
      <div class="search"><input id="q" placeholder="Search name, mobile, student ID, address, company…"></div>
      <select id="batch"><option value="">All batches</option>${opt(f.batches)}</select>
      <select id="district"><option value="">All districts</option>${opt(f.districts)}</select>
      <select id="profession">${options(PROFESSIONS, '', 'All professions')}</select>
    </div>
    <div class="chips" id="sectors">
      <button class="chip mentor-chip" id="mentorChip" type="button">Mentors only</button>
      <button class="chip on" data-v="">All sectors</button>
      ${Object.entries(SECTORS).map(([k, v]) => `<button class="chip" data-v="${k}">${esc(v[0])}</button>`).join('')}
    </div>
    <div class="count" id="count"></div>
    <div class="members" id="list"><div class="loading">Loading…</div></div>`;
  let sector = '';
  let mentorOnly = false;
  $('#mentorChip').addEventListener('click', () => { mentorOnly = !mentorOnly; $('#mentorChip').classList.toggle('on', mentorOnly); load(); });
  let timer;
  const load = async () => {
    const p = new URLSearchParams();
    for (const id of ['q', 'batch', 'district', 'profession']) { const v = $('#' + id).value.trim(); if (v) p.set(id, v); }
    if (sector) p.set('sector', sector);
    if (mentorOnly) p.set('mentor', '1');
    const { members } = await api('/api/members?' + p);
    $('#count').textContent = `${members.length} member${members.length === 1 ? '' : 's'}`;
    $('#list').innerHTML = members.length ? members.map(memberCard).join('') : '<div class="card empty" style="grid-column:1/-1">No members match your search.</div>';
  };
  $('#q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 300); });
  for (const id of ['batch', 'district', 'profession']) $('#' + id).addEventListener('change', load);
  $('#sectors').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b || b.id === 'mentorChip') return;
    sector = b.dataset.v;
    app.querySelectorAll('#sectors .chip[data-v]').forEach((c) => c.classList.toggle('on', c === b));
    load();
  });
  await load();
}

async function memberPage(id) {
  const { user: u } = await api('/api/members/' + encodeURIComponent(id));
  const row = (k, v) => (v ? `<dt>${k}</dt><dd>${v}</dd>` : '');
  app.innerHTML = `
    <p><a href="#/members">← Back to members</a></p>
    <div class="card profile-card">
      <div class="profile-cover"></div>
      <div class="profile-top">
        ${avatar(u, 'lg clickable')}
        <div class="profile-name">
          ${roleTag(u)}
          <h1>${esc(u.name)}</h1>
          <div class="muted" style="font-size:16px">${esc(u.position)}${u.position && u.company ? ', ' : ''}${esc(u.company)}</div>
          <div>${tag(SECTORS, u.sector)}${tag(PROFESSIONS, u.profession)}</div>
        </div>
      </div>
      <div class="profile-body">
        <dl class="info">
          ${row('Student ID', esc(u.student_id))}
          ${row('Batch', `<a href="#/batch/${encodeURIComponent(u.batch)}">${esc(u.batch)}</a>`)}
          ${row('Mobile', u.phone ? `<a href="tel:${esc(u.phone)}">${esc(u.phone)}</a>` : '')}
          ${row('WhatsApp', u.whatsapp ? extLink(waLink(u.whatsapp), u.whatsapp) : '')}
          ${row('LinkedIn', u.linkedin ? extLink(u.linkedin, 'View LinkedIn profile') : '')}
          ${row('Facebook', u.facebook ? extLink(u.facebook, 'View Facebook profile') : '')}
          ${row('Email', u.email ? `<a href="mailto:${esc(u.email)}">${esc(u.email)}</a>` : '')}
          ${row('Address', esc(u.address))}
          ${row('District / City', esc(u.district))}
          ${row('Experience', u.experience ? esc(u.experience) + ' years' : '')}
          ${row('Mentoring', u.mentor ? `<span class="tag mentor-tag">Available to mentor</span> ${esc(u.mentor_topics)}` : '')}
          ${row('Emergency contact', u.emergency_name || u.emergency_phone
            ? `${esc(u.emergency_name)}${u.emergency_phone ? ` · <a href="tel:${esc(u.emergency_phone)}">${esc(u.emergency_phone)}</a>` : ''} <span class="small muted">(visible to admins only)</span>` : '')}
        </dl>
        ${u.bio ? `<p class="pre mt">${esc(u.bio)}</p>` : ''}
        <div class="row mt">${u.phone ? `<a class="btn sm" href="tel:${esc(u.phone)}">Call</a>` : ''}
          ${u.whatsapp ? `<a class="btn sm ok" href="${esc(waLink(u.whatsapp))}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
          ${u.email ? `<a class="btn sm ghost" href="mailto:${esc(u.email)}">Email</a>` : ''}
          ${u.photo_id ? '<span class="small muted">Click the photo to see it full size</span>' : ''}</div>
      </div>
    </div>`;
}

function jobTabs(active) {
  return `${head('Jobs')}
    <div class="subtabs">
      <a href="#/jobs" class="${active === 'openings' ? 'on' : ''}">Job openings</a>
      <a href="#/jobs/requests" class="${active === 'requests' ? 'on' : ''}">Looking for a job</a>
    </div>`;
}

async function jobsPage(arg) {
  return arg === 'requests' ? jobRequestsPage() : openingsPage();
}

async function jobRequestsPage() {
  const { jobs } = await api('/api/jobs');
  app.innerHTML = `
    ${jobTabs('requests')}
    <p class="muted">Members looking for a job post their CV here. If you can refer someone, contact them directly.</p>
    <details class="card add-box">
      <summary>+ Post my job request</summary>
      <form id="f" class="mt">
        <label>Headline <span class="req">*</span></label><input name="title" required maxlength="150" placeholder="e.g. Looking for a Network / Telecom Engineer role">
        <label class="mt">Short summary <span class="req">*</span></label><textarea name="summary" required maxlength="2000" placeholder="Skills, experience, preferred location…"></textarea>
        <label class="mt">CV (PDF, max 1 MB) <span class="req">*</span></label><input name="cv" type="file" accept="application/pdf" required>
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
                ${j.phone ? `<a class="btn sm ghost" href="tel:${esc(j.phone)}">Call ${esc(j.phone)}</a>` : ''}
                ${j.user_id === me.id || isAdmin(me) ? `<button class="btn sm danger" data-del="${j.id}">Remove</button>` : ''}
              </div>
            </div>
          </div>
        </div>`).join('') : '<div class="card empty">No job requests yet.</div>'}
    </div>`;
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('button', e.target); btn.disabled = true;
    try { await api('/api/jobs', { method: 'POST', form: new FormData(e.target) }); toast('Job request posted'); jobRequestsPage(); }
    catch (err) { $('#err').textContent = err.message; btn.disabled = false; }
  });
  app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('Remove this job request?')) return;
    await api('/api/jobs/' + b.dataset.del, { method: 'DELETE' }); jobRequestsPage();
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
        <fieldset><legend>${me.has_password ? 'Change password (optional)' : 'Password (optional)'}</legend>
          ${isAdmin(me) ? '' : `<p class="small muted" style="margin:0 0 10px">${me.has_password
            ? 'You can log in with your student ID + mobile number or this password.'
            : 'You log in with your student ID + mobile number. If you want to remove your mobile number, set a password first.'}</p>`}
          <div class="grid">
          ${me.has_password ? '<div><label>Current password</label><input name="current_password" type="password" autocomplete="current-password"></div>' : ''}
          <div><label>New password</label><input name="new_password" type="password" minlength="${isAdmin(me) ? 8 : 6}" autocomplete="new-password"></div>
        </div></fieldset>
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
      if (u.role !== 'member' || !u.phone) b.push(`<button class="btn sm ghost" data-act="pw" data-id="${u.id}">Reset password</button>`);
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
    ${sup ? `<div class="admin-tools">
      <div class="card">
        <h3>WhatsApp group</h3>
        <p class="small muted">Approved members see a "Join WhatsApp group" button. Paste the group's invite link.</p>
        <div class="row"><input id="waLink" placeholder="https://chat.whatsapp.com/…" style="flex:1;min-width:200px"><button class="btn sm" id="waSave">Save</button></div>
      </div>
      <div class="card">
        <h3>Backup</h3>
        <p class="small muted">Download a copy of all member details (opens in Excel) and all photos.</p>
        <div class="row"><button class="btn sm" id="dlCsv">Download members (Excel)</button><span id="photoParts" class="row"></span></div>
        <div class="small muted" id="dlStatus"></div>
      </div>
    </div>` : ''}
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
  if (sup) setupSuperTools(users);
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


// ---------- WhatsApp group banner (approved members only) ----------
function waBanner(link) {
  if (!link) return '';
  return `<div class="wa-banner">
    <div><b>Join our WhatsApp group</b><div class="small">Get news and updates from HSTU ECE alumni on your phone.</div></div>
    <a class="btn ok" href="${esc(link)}" target="_blank" rel="noopener noreferrer">Join WhatsApp group</a>
  </div>`;
}

// ---------- job openings ----------
const JOB_TYPES = { full_time: 'Full-time', part_time: 'Part-time', internship: 'Internship', contract: 'Contract', remote: 'Remote' };
function applyLink(a) {
  if (!a) return '';
  if (/^https?:\/\//i.test(a)) return `<a class="btn sm" href="${esc(a)}" target="_blank" rel="noopener noreferrer">Apply</a>`;
  if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(a)) return `<a class="btn sm" href="mailto:${esc(a)}">Apply by email</a>`;
  return `<span class="small"><b>How to apply:</b> ${esc(a)}</span>`;
}

async function openingsPage() {
  const { openings } = await api('/api/openings');
  const today = new Date().toISOString().slice(0, 10);
  app.innerHTML = `
    ${jobTabs('openings')}
    <p class="muted">Vacancies shared by our alumni. Know a job at your company? Post it here and help a junior.</p>
    <details class="card add-box">
      <summary>+ Post a job opening</summary>
      <form id="f" class="mt"><div class="grid">
        <div><label>Job title <span class="req">*</span></label><input name="title" required maxlength="150" placeholder="e.g. Junior Network Engineer"></div>
        <div><label>Company <span class="req">*</span></label><input name="company" required maxlength="150"></div>
        <div><label>Location</label><input name="location" maxlength="100" placeholder="e.g. Dhaka"></div>
        <div><label>Job type</label><select name="job_type">${Object.entries(JOB_TYPES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
        <div><label>Application deadline</label><input name="deadline" type="date"></div>
        <div><label>How to apply</label><input name="apply" maxlength="300" placeholder="Link, email or phone number"></div>
        <div class="full"><label>Details <span class="req">*</span></label><textarea name="description" required maxlength="4000" placeholder="Requirements, salary range, experience needed…"></textarea></div>
      </div>
      <div class="error" id="err"></div>
      <button class="btn">Post opening</button></form>
    </details>
    <div class="list mt">
      ${openings.length ? openings.map((o) => `
        <div class="card opening">
          <div class="row space" style="align-items:flex-start">
            <div style="min-width:0;flex:1">
              <h3>${esc(o.title)}</h3>
              <div class="muted">${esc(o.company)}${o.location ? ` · ${esc(o.location)}` : ''}</div>
              <div><span class="tag">${esc(JOB_TYPES[o.job_type] || 'Full-time')}</span>
                ${o.deadline ? `<span class="tag ${o.deadline < today ? 'expired' : ''}">Deadline ${esc(o.deadline)}${o.deadline < today ? ' (closed)' : ''}</span>` : ''}</div>
            </div>
            ${o.user_id === me.id || isAdmin(me) ? `<button class="btn sm danger" data-del="${o.id}">Remove</button>` : ''}
          </div>
          <p class="pre">${esc(o.description)}</p>
          <div class="row">${applyLink(o.apply)}
            <span class="small muted">Posted by <a href="#/member/${o.user_id}">${esc(o.name)}</a> (Batch ${esc(o.batch)}) · ${fmtDate(o.created_at)}</span></div>
        </div>`).join('') : '<div class="card empty">No job openings yet. Be the first to share one!</div>'}
    </div>`;
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.target));
    try { await api('/api/openings', { method: 'POST', body }); toast('Job opening posted'); openingsPage(); }
    catch (err) { $('#err').textContent = err.message; }
  });
  app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('Remove this job opening?')) return;
    await api('/api/openings/' + b.dataset.del, { method: 'DELETE' }); openingsPage();
  }));
}

// ---------- events ----------
async function eventsPage() {
  const { events } = await api('/api/events');
  const now = new Date().toISOString().slice(0, 16);
  const upcoming = events.filter((e) => e.event_date >= now.slice(0, 10)).sort((a, b) => a.event_date.localeCompare(b.event_date));
  const past = events.filter((e) => e.event_date < now.slice(0, 10));
  const card = (ev, isPast) => {
    const d = new Date(ev.event_date.length === 10 ? ev.event_date + 'T00:00' : ev.event_date);
    const time = ev.event_date.length > 10 ? d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }) : '';
    return `<div class="card event ${isPast ? 'past' : ''}">
      <div class="date-badge"><b>${d.getDate()}</b><span>${d.toLocaleString('en-GB', { month: 'short' })} ${d.getFullYear()}</span></div>
      <div style="flex:1;min-width:0">
        <div class="row space" style="align-items:flex-start"><h3>${esc(ev.title)}</h3>
          ${isAdmin(me) ? `<button class="btn sm danger" data-del="${ev.id}">Delete</button>` : ''}</div>
        <div class="muted small">${time ? esc(time) + ' · ' : ''}${esc(ev.place)}</div>
        ${ev.description ? `<p class="pre">${esc(ev.description)}</p>` : ''}
        <div class="row">
          ${isPast ? '' : `<button class="btn sm ${ev.me_going ? 'ok' : 'ghost'}" data-go="${ev.id}" data-state="${ev.me_going ? 1 : 0}">${ev.me_going ? "✓ I'm going" : "I'm going"}</button>`}
          <button class="linkish small" data-who="${ev.id}">${ev.going} going</button>
        </div>
        <div class="going-list" id="who-${ev.id}" hidden></div>
      </div>
    </div>`;
  };
  app.innerHTML = `
    ${head('Events', 'Reunions, seminars, iftar and other get-togethers.')}
    ${isAdmin(me) ? `<details class="card add-box">
      <summary>+ Create an event</summary>
      <form id="f" class="mt"><div class="grid">
        <div class="full"><label>Event name <span class="req">*</span></label><input name="title" required maxlength="150" placeholder="e.g. ECE Grand Reunion 2027"></div>
        <div><label>Date <span class="req">*</span></label><input name="date" type="date" required></div>
        <div><label>Time</label><input name="time" type="time"></div>
        <div class="full"><label>Place</label><input name="place" maxlength="200" placeholder="e.g. HSTU Central Auditorium"></div>
        <div class="full"><label>Details</label><textarea name="description" maxlength="4000"></textarea></div>
      </div><div class="error" id="err"></div><button class="btn">Create event</button></form>
    </details>` : ''}
    <h2 class="section-title mt">Upcoming</h2>
    <div class="list">${upcoming.length ? upcoming.map((e) => card(e, false)).join('') : '<div class="card empty">No upcoming events.</div>'}</div>
    ${past.length ? `<h2 class="section-title mt">Past events</h2><div class="list">${past.map((e) => card(e, true)).join('')}</div>` : ''}`;
  $('#f')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const event_date = fd.get('date') + (fd.get('time') ? 'T' + fd.get('time') : '');
    try {
      await api('/api/events', { method: 'POST', body: { title: fd.get('title'), place: fd.get('place'), description: fd.get('description'), event_date } });
      toast('Event created'); eventsPage();
    } catch (err) { $('#err').textContent = err.message; }
  });
  app.querySelectorAll('[data-go]').forEach((b) => b.addEventListener('click', async () => {
    await api(`/api/events/${b.dataset.go}/rsvp`, { method: 'POST', body: { going: b.dataset.state !== '1' } }); eventsPage();
  }));
  app.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', async () => {
    const box = $('#who-' + b.dataset.who);
    if (!box.hidden) { box.hidden = true; return; }
    const { people } = await api(`/api/events/${b.dataset.who}/going`);
    box.innerHTML = people.length ? people.map((p) => `<a href="#/member/${p.id}" class="going-person">${avatar(p, 'sm')}<span>${esc(p.name)} <span class="muted">(${esc(p.batch)})</span></span></a>`).join('')
      : '<span class="muted small">Nobody yet.</span>';
    box.hidden = false;
  }));
  app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('Delete this event?')) return;
    await api('/api/events/' + b.dataset.del, { method: 'DELETE' }); eventsPage();
  }));
}

// ---------- explore: batches and places ----------
async function explorePage() {
  const { batches, places, mentors } = await api('/api/explore');
  const max = Math.max(1, ...places.map((p) => p.n));
  app.innerHTML = `
    ${head('Explore', 'See every batch and where our alumni live and work.')}
    <div class="explore-nums">
      <div class="card"><b>${batches.reduce((a, b) => a + b.n, 0)}</b><span>members</span></div>
      <div class="card"><b>${batches.length}</b><span>batches</span></div>
      <div class="card"><b>${places.length}</b><span>districts &amp; countries</span></div>
      <div class="card"><b>${mentors}</b><span>mentors</span></div>
    </div>
    <h2 class="section-title">Batches</h2>
    <div class="batch-grid">
      ${batches.map((b) => `<a class="card batch-tile" href="#/batch/${encodeURIComponent(b.batch)}"><b>${esc(b.batch)}</b><span>${b.n} member${b.n === 1 ? '' : 's'}</span></a>`).join('') || '<div class="card empty">No members yet.</div>'}
    </div>
    <h2 class="section-title mt">Where our alumni are</h2>
    <div class="card">
      ${places.length ? places.map((p) => `<div class="bar-row wide"><span class="bar-label">${esc(p.place)}</span>
        <span class="bar"><span style="width:${Math.round((p.n / max) * 100)}%;background:#2e6bd9"></span></span><span class="bar-n">${p.n}</span></div>`).join('')
        : '<p class="muted">No locations yet.</p>'}
    </div>`;
}

function memberCard(u) {
  return `<a class="card member" href="#/member/${u.id}" style="--cover:${color(SECTORS, u.sector)}">
    <div class="cover"></div>
    ${avatar(u)}
    ${roleTag(u)}
    <h3>${esc(u.name)}</h3>
    ${u.position || u.company ? `<p class="work">${esc(u.position)}${u.position && u.company ? ', ' : ''}${esc(u.company)}</p>` : ''}
    <p>Batch ${esc(u.batch)}${u.district ? ` · ${esc(u.district)}` : ''}</p>
    <div class="tags">${tag(SECTORS, u.sector)}${tag(PROFESSIONS, u.profession)}${u.mentor ? '<span class="tag mentor-tag">Mentor</span>' : ''}</div>
  </a>`;
}

async function batchPage(batch) {
  const { members } = await api('/api/members?batch=' + encodeURIComponent(batch || ''));
  app.innerHTML = `
    <p><a href="#/explore">← All batches</a></p>
    ${head('Batch ' + esc(batch), `${members.length} member${members.length === 1 ? '' : 's'} have joined`)}
    <div class="members">${members.map(memberCard).join('') || '<div class="card empty">No members from this batch yet.</div>'}</div>`;
}

// ---------- app download (install to home screen) ----------
let installPrompt = null;
window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installPrompt = e; });
window.addEventListener('appinstalled', () => { installPrompt = null; toast('App installed!'); });
if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));

function appPage() {
  const installed = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  app.innerHTML = `
    <div class="card mid app-page">
      <div class="row" style="gap:18px"><img src="/icons/icon-192.png" alt="" width="84" height="84" style="border-radius:18px">
        <div>${head('HSTU ECE Alumni app', 'Free · Works on Android and iPhone · No Play Store needed')}</div></div>
      ${installed ? '<p class="help-box">✓ The app is already installed on this device.</p>' : `
        <button class="btn accent" id="installBtn" ${installPrompt ? '' : 'hidden'}>Install app</button>
        <div class="steps mt">
          <div class="step"><span>A</span><div><h3>Android (Chrome)</h3>
            <p class="muted small">Tap <b>Install app</b> above. If you don't see it, open the Chrome menu <b>⋮</b> and choose <b>Install app</b> or <b>Add to Home screen</b>.</p></div></div>
          <div class="step"><span>i</span><div><h3>iPhone (Safari)</h3>
            <p class="muted small">Open this site in <b>Safari</b>, tap the <b>Share</b> button, then <b>Add to Home Screen</b>.</p></div></div>
          <div class="step"><span>PC</span><div><h3>Computer (Chrome / Edge)</h3>
            <p class="muted small">Click the install icon at the right side of the address bar.</p></div></div>
        </div>
        ${ios ? '<p class="small muted mt">You are on an iPhone/iPad: please use Safari.</p>' : ''}`}
      <p class="small muted mt">After installing, the HSTU ECE icon appears on your home screen and opens the site like a normal app.</p>
    </div>`;
  $('#installBtn')?.addEventListener('click', async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice.catch(() => {});
    installPrompt = null; appPage();
  });
}

// ---------- super admin: WhatsApp link + backup ----------
async function setupSuperTools(users) {
  try { $('#waLink').value = (await api('/api/settings')).whatsapp_group || ''; } catch { /* ignore */ }
  $('#waSave').addEventListener('click', async () => {
    try { await api('/api/admin/settings', { method: 'POST', body: { whatsapp_group: $('#waLink').value.trim() } }); toast('WhatsApp link saved'); }
    catch (err) { toast(err.message); }
  });
  const status = (t) => { $('#dlStatus').textContent = t; };
  $('#dlCsv').addEventListener('click', async () => {
    status('Preparing…');
    const { users: rows } = await api('/api/admin/export');
    const cols = ['name', 'student_id', 'batch', 'phone', 'email', 'whatsapp', 'linkedin', 'facebook', 'address', 'district', 'sector',
      'profession', 'company', 'position', 'experience', 'bio', 'mentor', 'mentor_topics', 'emergency_name', 'emergency_phone', 'role', 'status', 'created_at'];
    const cell = (v) => {
      let t = v === null || v === undefined ? '' : String(v);
      if (/^[=+\-@]/.test(t)) t = "'" + t; // stop Excel from running it as a formula
      return '"' + t.replace(/"/g, '""') + '"';
    };
    const lines = [cols.join(',')].concat(rows.map((r) => cols.map((c) => cell(c === 'created_at' ? new Date(r[c]).toISOString().slice(0, 10) : r[c])).join(',')));
    saveFile(new Blob(['﻿' + lines.join('\r\n')], { type: 'text/csv' }), `hstu-ece-members-${new Date().toISOString().slice(0, 10)}.csv`);
    status(`Downloaded ${rows.length} members.`);
  });
  const withPhoto = users.length; // count shown on buttons is refined after export
  const PART = 200;
  const parts = Math.max(1, Math.ceil(withPhoto / PART));
  $('#photoParts').innerHTML = Array.from({ length: parts }, (_, i) =>
    `<button class="btn sm ghost" data-part="${i}">Photos ${parts > 1 ? `part ${i + 1}` : ''} (ZIP)</button>`).join('');
  $('#photoParts').addEventListener('click', async (e) => {
    const b = e.target.closest('[data-part]'); if (!b) return;
    const { users: rows } = await api('/api/admin/export');
    const list = rows.filter((r) => r.photo_id).slice(Number(b.dataset.part) * PART, (Number(b.dataset.part) + 1) * PART);
    if (!list.length) { status('No photos in this part.'); return; }
    const files = [];
    for (let i = 0; i < list.length; i++) {
      status(`Downloading photo ${i + 1} of ${list.length}…`);
      const res = await fetch('/api/files/' + list[i].photo_id, { credentials: 'same-origin' });
      if (!res.ok) continue;
      const name = `${list[i].batch}_${list[i].student_id}_${list[i].name}`.replace(/[^\w\-]+/g, '_').slice(0, 80) + '.jpg';
      files.push({ name, data: new Uint8Array(await res.arrayBuffer()) });
    }
    saveFile(makeZip(files), `hstu-ece-photos-${Number(b.dataset.part) + 1}.zip`);
    status(`Downloaded ${files.length} photos.`);
  });
}

function saveFile(blob, filename) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// Tiny ZIP writer (no compression; photos are already compressed JPEGs).
function makeZip(files) {
  const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
  const crc32 = (d) => { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = crcTable[(c ^ d[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
  const enc = new TextEncoder();
  const parts = [], central = [];
  let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name), crc = crc32(f.data), size = f.data.length;
    const h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true);
    h.setUint32(14, crc, true); h.setUint32(18, size, true); h.setUint32(22, size, true); h.setUint16(26, name.length, true);
    parts.push(new Uint8Array(h.buffer), name, f.data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true);
    c.setUint32(16, crc, true); c.setUint32(20, size, true); c.setUint32(24, size, true); c.setUint16(28, name.length, true);
    c.setUint32(42, offset, true);
    central.push(new Uint8Array(c.buffer), name);
    offset += 30 + name.length + size;
  }
  const cdSize = central.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: 'application/zip' });
}

// ---------- start ----------
loadMe().then(router);

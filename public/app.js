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
const DISTRICTS = ['Bagerhat', 'Bandarban', 'Barguna', 'Barishal', 'Bhola', 'Bogura', 'Brahmanbaria', 'Chandpur',
  'Chapai Nawabganj', 'Chattogram', 'Chuadanga', "Cox's Bazar", 'Cumilla', 'Dhaka', 'Dinajpur', 'Faridpur', 'Feni',
  'Gaibandha', 'Gazipur', 'Gopalganj', 'Habiganj', 'Jamalpur', 'Jashore', 'Jhalokathi', 'Jhenaidah', 'Joypurhat',
  'Khagrachhari', 'Khulna', 'Kishoreganj', 'Kurigram', 'Kushtia', 'Lakshmipur', 'Lalmonirhat', 'Madaripur', 'Magura',
  'Manikganj', 'Meherpur', 'Moulvibazar', 'Munshiganj', 'Mymensingh', 'Naogaon', 'Narail', 'Narayanganj', 'Narsingdi',
  'Natore', 'Netrokona', 'Nilphamari', 'Noakhali', 'Pabna', 'Panchagarh', 'Patuakhali', 'Pirojpur', 'Rajbari',
  'Rajshahi', 'Rangamati', 'Rangpur', 'Satkhira', 'Shariatpur', 'Sherpur', 'Sirajganj', 'Sunamganj', 'Sylhet',
  'Tangail', 'Thakurgaon', 'Outside Bangladesh'];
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
  'Show my WhatsApp number': 'আমার হোয়াটসঅ্যাপ নম্বর দেখাও', 'Show my email': 'আমার ইমেইল দেখাও', 'Show my present address': 'আমার বর্তমান ঠিকানা দেখাও', 'Emergency contact': 'জরুরি যোগাযোগ', 'Name & relation': 'নাম ও সম্পর্ক',
  'Phone number': 'ফোন নম্বর', 'Address': 'ঠিকানা', 'Present address': 'বর্তমান ঠিকানা',
  'District / City (or Country if abroad)': 'জেলা / শহর (বিদেশে থাকলে দেশ)', 'Career': 'ক্যারিয়ার', 'Job sector': 'চাকরির ধরন',
  'Profession': 'পেশা', 'Current company / organisation / university': 'বর্তমান প্রতিষ্ঠান / বিশ্ববিদ্যালয়', 'Job position': 'পদবি',
  'Experience (years)': 'অভিজ্ঞতা (বছর)', 'Short bio': 'সংক্ষিপ্ত পরিচিতি', 'Confirm password': 'পাসওয়ার্ড আবার লিখুন',
  'Save changes': 'পরিবর্তন সংরক্ষণ', 'All sectors': 'সব ধরন', 'All batches': 'সব ব্যাচ', 'All districts': 'সব জেলা',
  'All professions': 'সব পেশা', 'Govt. Job': 'সরকারি চাকরি',
  'Private Job': 'বেসরকারি চাকরি', 'Business': 'ব্যবসা', 'Abroad': 'বিদেশে', 'Higher Study / PhD': 'উচ্চশিক্ষা / পিএইচডি',
  'Looking for Job': 'চাকরি খুঁজছি', 'Student': 'শিক্ষার্থী', 'Other': 'অন্যান্য', 'Engineer': 'ইঞ্জিনিয়ার', 'Teacher': 'শিক্ষক',
  'Researcher': 'গবেষক', 'Officer / Admin': 'কর্মকর্তা', 'Entrepreneur': 'উদ্যোক্তা', 'Super Admin': 'সুপার অ্যাডমিন',
  '← Back to members': '← সদস্য তালিকায় ফিরুন', 'Batch': 'ব্যাচ', 'Mobile': 'মোবাইল', 'WhatsApp': 'হোয়াটসঅ্যাপ',
  'District / City': 'জেলা / শহর', 'Experience': 'অভিজ্ঞতা', 'Call': 'কল করুন',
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
  'districts & countries': 'জেলা ও দেশ', 'Approve': 'অনুমোদন', 'Reject': 'বাতিল', 'Approve as Admin': 'অ্যাডমিন হিসেবে অনুমোদন',
  'Reset password': 'পাসওয়ার্ড রিসেট', 'Pending': 'অপেক্ষমাণ', 'Approved': 'অনুমোদিত', 'Backup': 'ব্যাকআপ', 'WhatsApp group': 'হোয়াটসঅ্যাপ গ্রুপ',
  'Save': 'সংরক্ষণ', 'Download members (Excel)': 'সদস্য তালিকা ডাউনলোড (Excel)', 'Need help logging in?': 'লগইনে সাহায্য দরকার?',
  'Install app': 'অ্যাপ ইনস্টল করুন', 'Download for Android (.apk)': 'অ্যান্ড্রয়েড অ্যাপ ডাউনলোড (.apk)', 'Install without download': 'ডাউনলোড ছাড়া ইনস্টল', 'HSTU ECE Alumni app': 'HSTU ECE Alumni অ্যাপ', 'Check again': 'আবার দেখুন', 'Explore ': 'এক্সপ্লোর',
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
  'Present address': 'বর্তমান ঠিকানা', 'Permanent address (home town)': 'স্থায়ী ঠিকানা (নিজ জেলা)', 'District': 'জেলা',
  'City / area details': 'শহর / এলাকার বিবরণ', 'Home district': 'নিজ জেলা', 'Village / upazila / details': 'গ্রাম / উপজেলা / বিবরণ',
  'Home town': 'নিজ এলাকা', 'Where our alumni live now': 'অ্যালামনাইরা এখন কোথায় থাকেন', 'Home districts': 'নিজ জেলা',
  'Present district: all': 'বর্তমান জেলা: সব', 'Home district: all': 'নিজ জেলা: সব', 'present districts': 'বর্তমান জেলা',
  'Find alumni': 'অ্যালামনাই খুঁজুন', "Teachers' Corner": 'শিক্ষক কর্নার', 'Teachers': 'শিক্ষকবৃন্দ', 'Find an alumnus': 'অ্যালামনাই খুঁজুন',
  'Search by name or batch. Log in to see full profiles.': 'নাম বা ব্যাচ দিয়ে খুঁজুন। পূর্ণ প্রোফাইল দেখতে লগইন করুন।', 'Search': 'খুঁজুন',
  'Current teachers': 'বর্তমান শিক্ষক', 'Former teachers': 'সাবেক শিক্ষক', '🔒 Log in to see more': '🔒 আরও দেখতে লগইন করুন',
  'Want to see more?': 'আরও দেখতে চান?', 'Profile': 'প্রোফাইল', 'Edit': 'সম্পাদনা',
  'Import teachers': 'শিক্ষকদের তথ্য আনুন', 'Import teachers from the HSTU website': 'HSTU ওয়েবসাইট থেকে শিক্ষকদের তথ্য আনুন',
  'Teacher': 'শিক্ষক', 'Edit my information': 'আমার তথ্য সম্পাদনা', 'Mobile number': 'মোবাইল নম্বর',
  'Short notice / information 1': 'সংক্ষিপ্ত নোটিশ / তথ্য ১', 'Short notice / information 2': 'সংক্ষিপ্ত নোটিশ / তথ্য ২',
  'Log in to see mobile numbers.': 'মোবাইল নম্বর দেখতে লগইন করুন।', 'Give login': 'লগইন দিন', 'Reset login password': 'লগইন পাসওয়ার্ড রিসেট',
  'Facebook page': 'ফেসবুক পেজ', 'Facebook group': 'ফেসবুক গ্রুপ', 'Save links': 'লিংক সংরক্ষণ',
  'In Memoriam': 'স্মরণে', '+ Add a person': '+ একজনকে যুক্ত করুন', 'Was a': 'পরিচয়', 'Alumni': 'অ্যালামনাই', 'Staff': 'কর্মচারী',
  'A few words of remembrance': 'স্মৃতিচারণ', 'Born (year or date)': 'জন্ম (সাল বা তারিখ)', 'Passed away (year or date)': 'মৃত্যু (সাল বা তারিখ)',
  'Class updates · Today': 'ক্লাস আপডেট · আজ', 'Post': 'পোস্ট', 'No class updates today.': 'আজ কোনো ক্লাস আপডেট নেই।',
  'Short name for class updates': 'ক্লাস আপডেটে আপনার নাম', 'How he / she passed away (one line)': 'কীভাবে মৃত্যুবরণ করেছেন (এক লাইনে)',
  'Classes': 'ক্লাস', 'Today': 'আজ', 'Tomorrow': 'আগামীকাল', 'No class updates for today.': 'আজকের কোনো ক্লাস আপডেট নেই।',
  'No class updates for tomorrow yet.': 'আগামীকালের কোনো ক্লাস আপডেট এখনো নেই।', 'Class updates': 'ক্লাস আপডেট',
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
let teacher = null; // logged-in teacher (Teachers' Corner only)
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

function checkDistricts(form) {
  for (const name of ['district', 'home_district']) {
    const el = form[name]; if (!el) continue;
    const v = el.value.trim();
    const match = DISTRICTS.find((d) => d.toLowerCase() === v.toLowerCase());
    if (v && !match) { el.focus(); throw new Error(`"${v}" is not in the district list. Please choose one from the list.`); }
    if (match) el.value = match;
  }
}

async function buildProfileForm(form) {
  checkDistricts(form);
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
  const cur = hash === '#/teachers/edit' ? '#/profile' : hash; // a teacher's "My Profile" lives in Teachers' Corner
  const link = (h, text) => `<a href="${h}" class="${cur.startsWith(h) && h !== '#/' ? 'active' : ''}">${text}</a>`;
  const util = $('#util');
  util.innerHTML = `<a href="#/app">Download app</a><span class="sep"></span>
    <button class="lang-btn" id="langBtn" data-notr>${LANG === 'bn' ? 'English' : 'বাংলা'}</button>
    ${me || teacher ? `<span class="sep"></span>
      ${me && me.status === 'approved' ? `<a href="#/profile" class="who" title="My Profile" data-notr>${esc(me.name)}</a><a href="#/profile" class="util-hide-sm">My Profile</a>
        ${isAdmin(me) ? `<a href="#/admin" class="util-admin">Admin${me.pending_count ? ` <span class="badge">${me.pending_count}</span>` : ''}</a>` : ''}` : `<span class="who" data-notr>${esc((me || teacher).name)}</span>`}
      <button id="logoutBtn">Logout</button>` : ''}`;
  if (!me) {
    nav.innerHTML = link('#/search', 'Find alumni') + link('#/teachers', "Teachers' Corner") + link('#/memoriam', 'In Memoriam') +
      (teacher ? '' : link('#/login', 'Login') + `<a href="#/register" class="cta">Register</a>`);
  } else if (me.status !== 'approved') {
    nav.innerHTML = '';
  } else {
    // My Profile and Admin sit in the top bar on computers; on phones they are also in the menu list.
    nav.innerHTML = link('#/members', 'Members') + link('#/classes', 'Classes') + link('#/teachers', 'Teachers') + link('#/explore', 'Explore') +
      link('#/jobs', 'Jobs') + link('#/events', 'Events') + link('#/notices', 'Notices') + link('#/chat', 'Chat') +
      link('#/memoriam', 'In Memoriam') +
      link('#/profile', 'My Profile').replace('<a ', '<a data-sm ') +
      (isAdmin(me) ? link('#/admin', 'Admin' + (me.pending_count ? ` <span class="badge">${me.pending_count}</span>` : '')).replace('<a ', '<a data-sm ') : '');
  }
  $('#langBtn').addEventListener('click', () => {
    try { localStorage.setItem('lang', LANG === 'bn' ? 'en' : 'bn'); } catch { /* ignore */ }
    location.reload();
  });
  $('#logoutBtn')?.addEventListener('click', async () => {
    await api('/api/logout', { method: 'POST' }).catch(() => {});
    me = null; teacher = null; location.hash = '#/'; router();
  });
}
$('#menuBtn').addEventListener('click', () => nav.classList.toggle('open'));

async function loadMe() {
  try { me = (await api('/api/me')).user; } catch { me = null; }
  try { teacher = (await api('/api/teacher/me')).teacher; } catch { teacher = null; }
  // A teacher's member access may have just been issued by /api/teacher/me: load it now.
  if (teacher && !me) { try { me = (await api('/api/me')).user; } catch { me = null; } }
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

  if (!me && !['', 'login', 'register', 'app', 'search', 'teachers', 'memoriam'].includes(page || '')) { location.hash = '#/login'; return; }
  if (me && me.status !== 'approved') return pendingPage();
  if (me && ['', 'login', 'register'].includes(page || '')) { location.hash = '#/members'; return; }

  const pages = { '': homePage, login: loginPage, register: registerPage, members: membersPage, member: memberPage,
    jobs: jobsPage, notices: noticesPage, chat: chatPage, profile: profilePage, admin: adminPage,
    explore: explorePage, batch: batchPage, events: eventsPage, app: appPage, search: searchPage, teachers: teachersPage,
    memoriam: memorialPage, classes: classesPage };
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

// Static line-art for the hero: circuit traces, a microchip and a radio tower (ECE themes), drawn very faintly.
const HERO_LINES = `<svg class="hero-lines" viewBox="0 0 600 400" aria-hidden="true" preserveAspectRatio="xMaxYMid slice">
  <g fill="none" stroke="#ffffff" stroke-opacity=".12" stroke-width="1.5">
    <path d="M0 80h120l30 30h90M240 110v60l25 25h110M120 260h90l30-30h60M300 230v80M0 330h160l20-20h140l20 20h260"/>
    <path d="M380 195h90l25-25h105M470 195v70l20 20h110M420 60v50M420 60h60l20-20h100"/>
    <rect x="300" y="150" width="80" height="80" rx="8"/>
    <path d="M315 150v-12M330 150v-12M345 150v-12M360 150v-12M315 242v-12M330 242v-12M345 242v-12M360 242v-12M300 165h-12M300 190h-12M300 215h-12M392 165h-12M392 190h-12M392 215h-12"/>
    <path d="M520 300l-18 70M520 300l18 70M508 345h24"/>
    <path d="M500 290a28 28 0 0 1 40 0M490 280a42 42 0 0 1 60 0M480 270a56 56 0 0 1 80 0"/>
  </g>
  <g fill="#c8952e" fill-opacity=".55"><circle cx="240" cy="110" r="4"/><circle cx="470" cy="195" r="4"/><circle cx="300" cy="310" r="4"/><circle cx="420" cy="60" r="4"/><circle cx="520" cy="300" r="4"/></g>
</svg>`;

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
      ${HERO_LINES}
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

    <form class="card home-search" id="homeSearch">
      <div><b>Find an alumnus</b><div class="small muted">Search by name or batch. Log in to see full profiles.</div></div>
      <input name="q" placeholder="Type a name…" autocomplete="off">
      <button class="btn">Search</button>
    </form>

    ${fbLinks()}

    <h2 class="section-title">What you can do here</h2>
    <div class="features">
      <a class="card feature c-blue" href="#/members"><span class="icon">${ICONS.users}</span><h3>Member directory</h3><p class="muted small">Search by name, mobile, student ID, address or company. Filter by batch, district, sector and profession.</p></a>
      <a class="card feature c-amber" href="#/jobs"><span class="icon">${ICONS.briefcase}</span><h3>Job requests</h3><p class="muted small">Looking for a job? Share your CV and a short summary so seniors can refer you.</p></a>
      <a class="card feature c-teal" href="#/notices"><span class="icon">${ICONS.megaphone}</span><h3>Notice board</h3><p class="muted small">Reunions, events and department news in one place.</p></a>
      <a class="card feature c-rose" href="#/chat"><span class="icon">${ICONS.chat}</span><h3>Group chat</h3><p class="muted small">Talk with all members. The latest 100 messages are kept.</p></a>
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
  $('#homeSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    location.hash = '#/search/' + encodeURIComponent(e.target.q.value.trim());
  });
}

// #/login/admin and #/login/teacher open that tab directly (handy links for admins and teachers).
function loginPage(arg) {
  let mode = 'member';
  app.innerHTML = `
    <div class="card narrow">
      ${head('Login')}
      <div class="tabs">
        <button type="button" class="tab active" data-mode="member">Member</button>
        <button type="button" class="tab" data-mode="admin">Admin</button>
        <button type="button" class="tab" data-mode="teacher">Teacher</button>
      </div>
      <form id="f">
        <div id="studentFields"><label>Student ID</label><input name="student_id" required autocomplete="username"></div>
        <div id="teacherFields" hidden>
          <label>Email</label><input name="temail" type="email" autocomplete="username">
          <label class="mt">Password</label><input name="tpassword" type="password" autocomplete="current-password">
        </div>
        <div id="memberFields">
          <label class="mt">Mobile number</label>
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
      ${admins.map((a) => `<a class="btn sm ok" href="${esc(waLink(a.whatsapp))}" target="_blank" rel="noopener noreferrer">${esc(a.whatsapp)} ${esc(a.name)}</a>`).join(' ')}</div>`;
  }).catch(() => {});
  const setMode = (m) => {
    mode = m;
    app.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.mode === m));
    $('#memberFields').hidden = m !== 'member';
    $('#adminFields').hidden = m !== 'admin';
    $('[name=secret]').required = m === 'member';
    $('[name=password]').required = m === 'admin';
    $('#studentFields').hidden = m === 'teacher'; $('#teacherFields').hidden = m !== 'teacher';
    $('[name=student_id]').required = m !== 'teacher';
    $('[name=temail]').required = $('[name=tpassword]').required = m === 'teacher';
    $('#hint').hidden = m !== 'member';
    $('#err').textContent = '';
  };
  app.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => setMode(t.dataset.mode)));
  if (arg === 'admin' || arg === 'teacher') setMode(arg);
  $('#f').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = mode === 'teacher' ? { type: 'teacher', email: fd.get('temail'), password: fd.get('tpassword') }
      : mode === 'admin'
        ? { type: 'admin', student_id: fd.get('student_id'), password: fd.get('password') }
        : { type: 'member', student_id: fd.get('student_id'), secret: fd.get('secret') };
    try {
      await api('/api/login', { method: 'POST', body });
      await loadMe(); location.hash = mode === 'teacher' ? '#/teachers' : '#/members'; router();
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
      <div><label>Mobile number <span class="req">*</span></label><input name="phone" type="tel" required placeholder="01XXXXXXXXX" value="${esc(u.phone)}"></div>
      <div class="full"><label>Email</label><input name="email" type="email" value="${esc(u.email)}"></div>
    </div></fieldset>
    <fieldset><legend>Present address</legend><div class="grid">
      <div><label>District <span class="req">*</span></label>
        <input name="district" list="districtList" required autocomplete="off" placeholder="Type to search, e.g. Dhaka" value="${esc(u.district)}"></div>
      <div><label>City / area details <span class="req">*</span></label>
        <input name="address" required maxlength="300" placeholder="e.g. Mirpur 10, Dhaka · or Munich, Germany" value="${esc(u.address)}"></div>
    </div></fieldset>
    <fieldset><legend>Permanent address (home town)</legend><div class="grid">
      <div><label>Home district <span class="req">*</span></label>
        <input name="home_district" list="districtList" required autocomplete="off" placeholder="Type to search, e.g. Dinajpur" value="${esc(u.home_district)}"></div>
      <div><label>Village / upazila / details</label>
        <input name="home_address" maxlength="300" placeholder="e.g. Birganj, Dinajpur" value="${esc(u.home_address)}"></div>
    </div>
    <datalist id="districtList">${DISTRICTS.map((d) => `<option value="${esc(d)}"></option>`).join('')}</datalist>
    <p class="small muted" style="margin:8px 0 0">Living abroad? Choose <b>Outside Bangladesh</b> and write the city and country in the details box.</p>
    </fieldset>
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
    <fieldset><legend>Emergency contact</legend>
      <p class="small muted" style="margin:0 0 10px">Only you and the admins can see this.</p>
      <div class="grid">
        <div><label>Name &amp; relation</label><input name="emergency_name" placeholder="e.g. Karim (brother)" value="${esc(u.emergency_name)}"></div>
        <div><label>Phone number</label><input name="emergency_phone" type="tel" placeholder="01XXXXXXXXX" value="${esc(u.emergency_phone)}"></div>
      </div>
    </fieldset>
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
          : `${esc(stats.max - stats.members)} places left. You will log in with your <strong>student ID + mobile number</strong>. An admin approves each new member.`)}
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
  const [f, settings] = await Promise.all([api('/api/filters'), api('/api/settings').catch(() => ({}))]);
  const opt = (arr) => arr.map((v) => `<option value="${esc(v)}">${esc(v)}</option>`).join('');
  app.innerHTML = `
    ${head('Members')}
    ${isAdmin(me) && me.pending_count ? `<a class="approve-banner" href="#/admin">
      <b>${me.pending_count} ${me.pending_count === 1 ? 'person is' : 'people are'} waiting for your approval</b><span>Review now →</span></a>` : ''}
    ${fbLinks()}
    <div class="filters">
      <div class="search"><input id="q" placeholder="Search name, mobile, student ID, address, company…"></div>
      <select id="batch"><option value="">All batches</option>${opt(f.batches)}</select>
      <select id="district"><option value="">Present district: all</option>${opt(f.districts)}</select>
      <select id="home_district"><option value="">Home district: all</option>${opt(f.home_districts || [])}</select>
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
    for (const id of ['q', 'batch', 'district', 'home_district', 'profession']) { const v = $('#' + id).value.trim(); if (v) p.set(id, v); }
    if (sector) p.set('sector', sector);
    const { members } = await api('/api/members?' + p);
    $('#count').textContent = `${members.length} member${members.length === 1 ? '' : 's'}`;
    $('#list').innerHTML = members.length ? members.map(memberCard).join('') : '<div class="card empty" style="grid-column:1/-1">No members match your search.</div>';
  };
  $('#q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(load, 300); });
  for (const id of ['batch', 'district', 'home_district', 'profession']) $('#' + id).addEventListener('change', load);
  $('#sectors').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return;
    sector = b.dataset.v;
    app.querySelectorAll('#sectors .chip[data-v]').forEach((c) => c.classList.toggle('on', c === b));
    load();
  });
  await load();
}

// Admins see hidden details; this note reminds them the member chose to hide it from others.
const hiddenNote = (u, flag) => (u[flag] === 0 && me && me.id !== u.id ? ' <span class="small muted">(hidden from members)</span>' : '');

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
          ${row('Mobile', u.phone ? `<a href="tel:${esc(u.phone)}">${esc(u.phone)}</a>${hiddenNote(u, 'show_phone')}` : '')}
          ${row('WhatsApp', u.whatsapp ? extLink(waLink(u.whatsapp), u.whatsapp) + hiddenNote(u, 'show_whatsapp') : '')}
          ${row('LinkedIn', u.linkedin ? extLink(u.linkedin, 'View LinkedIn profile') : '')}
          ${row('Facebook', u.facebook ? extLink(u.facebook, 'View Facebook profile') : '')}
          ${row('Email', u.email ? `<a href="mailto:${esc(u.email)}">${esc(u.email)}</a>${hiddenNote(u, 'show_email')}` : '')}
          ${row('Present address', [u.address, u.district].filter(Boolean).map(esc).join(', ') + (u.address ? hiddenNote(u, 'show_address') : ''))}
          ${row('Home town', [u.home_address, u.home_district].filter(Boolean).map(esc).join(', ') + (u.home_address ? hiddenNote(u, 'show_address') : ''))}
          ${row('Experience', u.experience ? esc(u.experience) + ' years' : '')}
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
                ${j.user_id === me.id || isSuper(me) ? `<button class="btn sm danger" data-del="${j.id}">Remove</button>` : ''}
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
  const admin = isSuper(me);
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
  const settings = await api('/api/settings').catch(() => ({}));
  app.innerHTML = `
    ${head('Chat')}
    ${waBanner(settings.whatsapp_group)}
    ${fbLinks()}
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
            ${m.user_id === me.id || isSuper(me) ? `<button class="del" data-del="${m.id}" title="Delete">✕</button>` : ''}</div>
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
  if (me.role === 'teacher') { location.hash = '#/teachers/edit'; return; }
  app.innerHTML = `
    <div class="card mid">
      <div class="row space">${head('My Profile')}<a href="#/member/${me.id}">View my public profile</a></div>
      <form id="f">
        ${profileFields(me)}
        <fieldset><legend>${me.has_password ? 'Change password (optional)' : 'Password (optional)'}</legend>
          ${isAdmin(me) || !me.has_password ? '' : `<p class="small muted" style="margin:0 0 10px">${me.has_password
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
  await loadMe(); renderNav(); // refresh the waiting-for-approval number
  if (!isAdmin(me)) { app.innerHTML = '<div class="card empty">Admins only.</div>'; return; }
  const { users, max_super, max_admin } = await api('/api/admin/users');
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
      sup ? `You can approve members, approve people as Admin (up to ${max_admin}) and choose up to ${max_super} Super Admins.`
        : 'As an Admin you can approve or reject new members.')}
    ${sup ? `<div class="admin-tools">
      <div class="card">
        <h3>Group &amp; page links</h3>
        <p class="small muted">WhatsApp is shown only to approved members. The ECE Club Facebook links are shown to everyone (footer, home page, chat).</p>
        <label>WhatsApp group invite link</label><input id="waLink" placeholder="https://chat.whatsapp.com/…">
        <label class="mt">ECE Club Facebook page</label><input id="fbPage" placeholder="https://facebook.com/…">
        <label class="mt">ECE Club Facebook group</label><input id="fbGroup" placeholder="https://facebook.com/groups/…">
        <div class="row mt"><button class="btn sm" id="waSave">Save links</button></div>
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
      <div class="card"><b>${count((u) => u.role === 'admin')} / ${max_admin}</b><span>admins</span></div>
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


// ---------- ECE Club Facebook links (public) ----------
let LINKS = { fb_page: '', fb_group: '' };
const FB_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M22 12a10 10 0 1 0-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.4v7A10 10 0 0 0 22 12Z"/></svg>';
function fbLinks() {
  if (!LINKS.fb_page && !LINKS.fb_group) return '';
  return `<div class="fb-box">
    <div><b>ECE Club, HSTU on Facebook</b><div class="small muted">Follow the page and join the group for news, programs and photos.</div></div>
    <div class="row">
      ${LINKS.fb_page ? `<a class="btn fb" href="${esc(LINKS.fb_page)}" target="_blank" rel="noopener noreferrer">${FB_ICON} Facebook page</a>` : ''}
      ${LINKS.fb_group ? `<a class="btn fb ghost-fb" href="${esc(LINKS.fb_group)}" target="_blank" rel="noopener noreferrer">${FB_ICON} Facebook group</a>` : ''}
    </div>
  </div>`;
}
async function loadLinks(force) {
  try { LINKS = await api('/api/public/links' + (force ? '?t=' + Date.now() : '')); } catch { /* ignore */ }
  const f = $('#footLinks');
  if (f) {
    f.innerHTML = LINKS.fb_page || LINKS.fb_group ? `<h4>ECE Club, HSTU</h4>
      ${LINKS.fb_page ? `<a href="${esc(LINKS.fb_page)}" target="_blank" rel="noopener noreferrer">Facebook page</a>` : ''}
      ${LINKS.fb_group ? `<a href="${esc(LINKS.fb_group)}" target="_blank" rel="noopener noreferrer">Facebook group</a>` : ''}` : '';
  }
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
            ${o.user_id === me.id || isSuper(me) ? `<button class="btn sm danger" data-del="${o.id}">Remove</button>` : ''}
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
          ${isSuper(me) ? `<button class="btn sm danger" data-del="${ev.id}">Delete</button>` : ''}</div>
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
    ${isSuper(me) ? `<details class="card add-box">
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
  const { batches, places, homes = [] } = await api('/api/explore');
  const bars = (list, colour) => {
    const max = Math.max(1, ...list.map((p) => p.n));
    return list.length ? list.map((p) => `<div class="bar-row wide"><span class="bar-label">${esc(p.place)}</span>
      <span class="bar"><span style="width:${Math.round((p.n / max) * 100)}%;background:${colour}"></span></span><span class="bar-n">${p.n}</span></div>`).join('')
      : '<p class="muted">No data yet.</p>';
  };
  app.innerHTML = `
    ${head('Explore', 'See every batch and where our alumni live and work.')}
    <div class="explore-nums">
      <div class="card"><b>${batches.reduce((a, b) => a + b.n, 0)}</b><span>members</span></div>
      <div class="card"><b>${batches.length}</b><span>batches</span></div>
      <div class="card"><b>${places.length}</b><span>present districts</span></div>
    </div>
    <h2 class="section-title">Batches</h2>
    <div class="batch-grid">
      ${batches.map((b) => `<a class="card batch-tile" href="#/batch/${encodeURIComponent(b.batch)}"><b>${esc(b.batch)}</b><span>${b.n} member${b.n === 1 ? '' : 's'}</span></a>`).join('') || '<div class="card empty">No members yet.</div>'}
    </div>
    <div class="two-col mt">
      <div><h2 class="section-title">Where our alumni live now</h2><div class="card">${bars(places, 'var(--primary-2)')}</div></div>
      <div><h2 class="section-title">Home districts</h2><div class="card">${bars(homes, 'var(--accent)')}</div></div>
    </div>
    <a class="mem-link" href="#/memoriam"><span>${MEM_ICON}</span><div><b>In Memoriam</b><div class="small muted">Remembering the members of our ECE family who are no longer with us.</div></div><span class="go">→</span></a>`;
}

function memberCard(u) {
  return `<a class="card member" href="#/member/${u.id}" style="--cover:${color(SECTORS, u.sector)}">
    <div class="cover"></div>
    ${avatar(u)}
    ${roleTag(u)}
    <h3>${esc(u.name)}</h3>
    ${u.position || u.company ? `<p class="work">${esc(u.position)}${u.position && u.company ? ', ' : ''}${esc(u.company)}</p>` : ''}
    <p>Batch ${esc(u.batch)}${u.district ? ` · ${esc(u.district)}` : ''}</p>
    <div class="tags">${tag(SECTORS, u.sector)}${tag(PROFESSIONS, u.profession)}</div>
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
        <div>${head('HSTU ECE Alumni app', 'Free · Android .apk · iPhone · Computer')}</div></div>
      ${installed ? '<p class="help-box">✓ The app is already installed on this device.</p>' : `
        <div class="row">
          <a class="btn accent" href="/download/hstu-ece-alumni.apk" download>Download for Android (.apk)</a>
          <button class="btn ghost" id="installBtn" ${installPrompt ? '' : 'hidden'}>Install without download</button>
        </div>
        <div class="steps mt">
          <div class="step"><span>A</span><div><h3>Android: install the .apk</h3>
            <p class="muted small">1. Tap <b>Download for Android (.apk)</b>. 2. Open the downloaded file. 3. If your phone asks, allow
              <b>"Install unknown apps"</b> for your browser or Files app, then tap <b>Install</b>.
              The app needs Google Chrome on the phone (almost every Android phone has it).</p></div></div>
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
  try {
    const st = await api('/api/settings');
    $('#waLink').value = st.whatsapp_group || ''; $('#fbPage').value = st.fb_page || ''; $('#fbGroup').value = st.fb_group || '';
  } catch { /* ignore */ }
  $('#waSave').addEventListener('click', async () => {
    try {
      await api('/api/admin/settings', { method: 'POST', body: {
        whatsapp_group: $('#waLink').value.trim(), fb_page: $('#fbPage').value.trim(), fb_group: $('#fbGroup').value.trim() } });
      toast('Links saved'); loadLinks(true);
    } catch (err) { toast(err.message); }
  });
  const status = (t) => { $('#dlStatus').textContent = t; };
  $('#dlCsv').addEventListener('click', async () => {
    status('Preparing…');
    const { users: rows } = await api('/api/admin/export');
    const cols = ['name', 'student_id', 'batch', 'phone', 'email', 'whatsapp', 'linkedin', 'facebook', 'district', 'address', 'sector',
      'home_district', 'home_address', 'profession', 'company', 'position', 'experience', 'bio', 'show_phone', 'show_whatsapp', 'show_email', 'show_address', 'emergency_name', 'emergency_phone', 'role', 'status', 'created_at'];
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


// ---------- public search (no login): name, batch and small photo only ----------
const publicPhoto = (id, name, cls = '') => id
  ? `<img class="avatar ${cls}" src="/api/public/photo/${esc(id)}" alt="" loading="lazy">`
  : `<div class="avatar ${cls}">${initials(name)}</div>`;

async function searchPage(arg) {
  const { batches } = await api('/api/public/batches').catch(() => ({ batches: [] }));
  app.innerHTML = `
    ${head('Find alumni', 'Search by name or batch. To see contact details and full profiles, please log in.')}
    <form class="filters search-filters" id="sf">
      <input class="search" name="q" placeholder="Type at least 2 letters of a name…" autocomplete="off" value="${esc(arg || '')}">
      <select name="batch"><option value="">All batches</option>${batches.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join('')}</select>
      <button class="btn">Search</button>
    </form>
    <div class="count" id="count"></div>
    <div class="members" id="list"></div>
    ${me ? '' : `<div class="card login-note"><b>Want to see more?</b> <span class="muted">Log in to see jobs, phone numbers, addresses and full profiles.</span>
      <a class="btn sm" href="#/login">Login</a> <a class="btn sm ghost" href="#/register">Register</a></div>`}`;
  const form = $('#sf');
  const run = async () => {
    const q = form.q.value.trim(), batch = form.batch.value;
    if (q.length < 2 && !batch) { $('#count').textContent = 'Type a name or choose a batch.'; $('#list').innerHTML = ''; return; }
    const { results } = await api(`/api/public/search?q=${encodeURIComponent(q)}&batch=${encodeURIComponent(batch)}`);
    $('#count').textContent = `${results.length} member${results.length === 1 ? '' : 's'}`;
    $('#list').innerHTML = results.map((r) => `
      <a class="card member public-card" href="${me ? '#/members' : '#/login'}" title="${me ? 'Open Members page' : 'Log in to see the full profile'}">
        ${publicPhoto(r.photo_thumb_id, r.name)}
        <h3>${esc(r.name)}</h3>
        <p>Batch ${esc(r.batch)}</p>
        ${me ? '' : '<span class="small lock">🔒 Log in to see more</span>'}
      </a>`).join('') || '<div class="card empty" style="grid-column:1/-1">No members found.</div>';
  };
  let t;
  form.q.addEventListener('input', () => { clearTimeout(t); t = setTimeout(run, 350); });
  form.batch.addEventListener('change', run);
  form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
  run();
}

// ---------- Teachers' Corner ----------
async function teachersPage(arg) {
  const { teachers, my_teacher_id: myId } = await api('/api/teachers');
  const sup = me && isSuper(me);
  const tab = arg === 'former' ? 'former' : 'current';
  const openMine = arg === 'edit';
  const list = teachers.filter((t) => t.status === tab);
  const canSeePhone = (me && me.status === 'approved') || !!teacher;
  const card = (t) => `
    <div class="card teacher ${t.id === myId ? 'mine' : ''}">
      ${t.photo_id ? `<img class="teacher-photo" src="/api/public/photo/${esc(t.photo_thumb_id || t.photo_id)}" data-pub="${esc(t.photo_id)}" alt="">`
        : `<div class="teacher-photo">${initials(t.name)}</div>`}
      <div class="teacher-info">
        <h3>${esc(t.name)}</h3>
        <div class="designation">${esc(t.designation)}</div>
        ${t.research ? `<p class="small muted">${esc(t.research)}</p>` : ''}
        <div class="contact small">
          ${t.phone ? `<a href="tel:${esc(t.phone)}">📞 ${esc(t.phone)}</a>` : ''}
          ${t.email ? `<a href="mailto:${esc(t.email)}">✉ ${esc(t.email)}</a>` : ''}
          ${t.profile_url ? `<a href="${esc(t.profile_url)}" target="_blank" rel="noopener noreferrer">Profile ↗</a>` : ''}
        </div>
        ${!canSeePhone ? '<div class="small muted">Log in to see mobile numbers.</div>' : ''}
        ${[t.note1, t.note2].filter(Boolean).map((n) => `<div class="t-note pre">${esc(n)}</div>`).join('')}
        ${t.notes_updated_at && (t.note1 || t.note2) ? `<div class="small muted">Updated ${fmtDate(t.notes_updated_at)}</div>` : ''}
        ${t.id === myId ? `<div class="row mt"><button class="btn sm" data-edit="${t.id}">Edit my information</button></div>` : ''}
        ${sup ? `<div class="row mt">
          <button class="btn sm ghost" data-edit="${t.id}">Edit</button>
          <button class="btn sm ghost" data-pw="${t.id}">${t.has_login ? 'Reset login password' : 'Give login'}</button>
          <button class="btn sm danger" data-del="${t.id}">Remove</button></div>
          <div class="small muted">${t.has_login ? '✓ Can log in with ' + esc(t.email) : 'No login yet'}</div>` : ''}
      </div>
    </div>`;
  const canEdit = sup || !!myId;
  app.innerHTML = `
    ${head("Teachers' Corner", 'Our respected teachers of the Department of Electronics and Communication Engineering.')}
    ${teacher ? `<div class="card import-box"><div><b>Welcome, ${esc(teacher.name)}</b>
      <div class="small muted">You can update your photo, mobile number, research area and your 2 short notices.</div></div>
      ${myId ? `<button class="btn sm" data-edit="${myId}">Edit my information</button>` : ''}</div>` : ''}
    <div class="subtabs">
      <a href="#/teachers" class="${tab === 'current' ? 'on' : ''}">Current teachers</a>
      <a href="#/teachers/former" class="${tab === 'former' ? 'on' : ''}">Former teachers</a>
    </div>
    ${sup ? `<div class="card import-box">
      <div><b>Import teachers from the HSTU website</b>
        <div class="small muted">Adds the ECE faculty members (photo, designation, research area, email) listed on hstu.ac.bd/cse/ece. Teachers already in the list are skipped.</div></div>
      <button class="btn sm accent" id="tImport">Import teachers</button><span class="small muted" id="tImportStatus"></span>
    </div>` : ''}
    ${canEdit ? `<details class="card add-box" id="tBox" ${sup ? '' : 'hidden'}><summary id="tSummary">+ Add a teacher</summary>
      <form id="tf" class="mt"><input type="hidden" name="id">
        <div class="grid">
          <div class="full photo-pick"><div class="photo-preview"><div class="avatar lg">?</div></div>
            <div><label>Photo</label><input type="file" name="photo" accept="image/*"></div></div>
          <div><label>Name <span class="req">*</span></label><input name="name" required maxlength="100"></div>
          <div><label>Designation <span class="req">*</span></label><input name="designation" required maxlength="100" list="desigList" placeholder="e.g. Professor"></div>
          <div class="sup-only"><label>Status</label><select name="status"><option value="current">Current teacher</option><option value="former">Former teacher</option></select></div>
          <div class="sup-only"><label>Order in list</label><input name="sort_order" type="number" min="0" max="999" value="0"></div>
          <div><label>Mobile number</label><input name="phone" type="tel" placeholder="01XXXXXXXXX"></div>
          <div><label>Email</label><input name="email" type="email" maxlength="120"></div>
          <div class="full"><label>Research area / expertise</label><input name="research" maxlength="300" placeholder="e.g. Wireless communication, VLSI"></div>
          <div class="full"><label>Profile link</label><input name="profile_url" maxlength="300" placeholder="University profile page"></div>
          <div class="full"><label>Short name for class updates</label><input name="short_name" maxlength="40" placeholder="How students call you, e.g. Dulal Sir / Nasrin Madam"></div>
          <div class="full"><label>Short notice / information 1</label><textarea name="note1" maxlength="300" rows="2" placeholder="e.g. Office hours: Sun–Tue, 10am–12pm (Room 305)"></textarea></div>
          <div class="full"><label>Short notice / information 2</label><textarea name="note2" maxlength="300" rows="2" placeholder="e.g. Looking for thesis students in IoT"></textarea></div>
          <div class="self-only"><label>Current password</label><input name="current_password" type="password" autocomplete="current-password"></div>
          <div class="self-only"><label>New password (optional)</label><input name="new_password" type="password" minlength="8" autocomplete="new-password"></div>
        </div>
        <datalist id="desigList">${['Professor', 'Associate Professor', 'Assistant Professor', 'Lecturer', 'Chairman', 'Professor & Chairman'].map((d) => `<option value="${d}">`).join('')}</datalist>
        <div class="error" id="err"></div>
        <div class="row"><button class="btn" id="tSave">Save</button><button type="button" class="btn ghost" id="tCancel" hidden>Cancel edit</button></div>
      </form></details>` : ''}
    <div class="teachers mt">${list.map(card).join('') || `<div class="card empty">No ${tab} teachers added yet.</div>`}</div>
    <a class="mem-link" href="#/memoriam"><span>${MEM_ICON}</span><div><b>In Memoriam</b><div class="small muted">Remembering the members of our ECE family who are no longer with us.</div></div><span class="go">→</span></a>`;

  app.querySelectorAll('[data-pub]').forEach((img) => img.addEventListener('click', () => {
    const lb = $('#lightbox'); $('img', lb).src = '/api/public/photo/' + img.dataset.pub; lb.hidden = false;
  }));
  if (!canEdit) return;
  const form = $('#tf');
  bindPhotoPreview(form);
  let selfMode = false;
  const fill = (t) => {
    selfMode = !!(t && t.id === myId && !sup);
    form.id.value = t ? t.id : '';
    for (const k of ['name', 'short_name', 'designation', 'status', 'research', 'email', 'phone', 'profile_url', 'note1', 'note2']) {
      form[k].value = t ? (t[k] || '') : (k === 'status' ? tab : '');
    }
    form.sort_order.value = t ? (t.sort_order ?? 0) : 0;
    form.current_password.value = ''; form.new_password.value = '';
    app.querySelectorAll('#tf .sup-only').forEach((el) => { el.hidden = selfMode; });
    app.querySelectorAll('#tf .self-only').forEach((el) => { el.hidden = !selfMode; });
    $('.photo-preview', form).innerHTML = t && t.photo_id ? `<img class="avatar lg" src="/api/public/photo/${esc(t.photo_thumb_id || t.photo_id)}" alt="">` : '<div class="avatar lg">?</div>';
    $('#tSummary').textContent = t ? (selfMode ? 'Edit my information' : 'Edit teacher: ' + t.name) : '+ Add a teacher';
    $('#tCancel').hidden = !t || !sup;
    $('#tBox').hidden = !sup && !t;
  };
  fill(null);
  app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    fill(teachers.find((t) => String(t.id) === b.dataset.edit)); $('#tBox').open = true; $('#tBox').scrollIntoView({ behavior: 'smooth' });
  }));
  $('#tCancel').addEventListener('click', () => fill(null));
  // "My Profile" for a teacher opens their own card in the edit form.
  if (openMine && myId) {
    fill(teachers.find((t) => t.id === myId)); $('#tBox').open = true;
    setTimeout(() => $('#tBox').scrollIntoView({ block: 'start' }), 50);
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#tSave'); btn.disabled = true;
    try {
      const fd = new FormData(form);
      const photo = form.photo.files[0];
      fd.delete('photo'); fd.delete('id');
      if (!selfMode) { fd.delete('current_password'); fd.delete('new_password'); }
      if (photo) { const { full, thumb } = await makePhotos(photo); fd.append('photo', full, 'photo.jpg'); fd.append('photo_thumb', thumb, 'thumb.jpg'); }
      const url = selfMode ? '/api/teacher/me' : (form.id.value ? '/api/teachers/' + form.id.value : '/api/teachers');
      await api(url, { method: 'POST', form: fd });
      toast('Saved');
      const target = form.status.value === 'former' ? '#/teachers/former' : '#/teachers';
      if (location.hash === target || selfMode) teachersPage(arg); else location.hash = target;
    } catch (err) { $('#err').textContent = err.message; btn.disabled = false; }
  });
  if (!sup) return;
  app.querySelectorAll('[data-pw]').forEach((b) => b.addEventListener('click', async () => {
    const t = teachers.find((x) => String(x.id) === b.dataset.pw);
    if (!t.email) { toast('Add an email for this teacher first (Edit), they log in with it.'); return; }
    const pw = prompt(`Set a login password for ${t.name} (min 8 characters).\nThey will log in with ${t.email} + this password. Tell them the password.`);
    if (!pw) return;
    try { await api(`/api/teachers/${t.id}/password`, { method: 'POST', body: { password: pw } }); toast('Login password set'); teachersPage(arg); }
    catch (err) { toast(err.message); }
  }));
  $('#tImport').addEventListener('click', async () => {
    const btn = $('#tImport'), status = (t) => { $('#tImportStatus').textContent = t; };
    btn.disabled = true;
    try {
      const { teachers: src } = await (await fetch('/teachers/hstu-teachers.json')).json();
      const have = new Set(teachers.map((t) => t.name.trim().toLowerCase()));
      const todo = src.filter((t) => !have.has(t.name.trim().toLowerCase()));
      for (let i = 0; i < todo.length; i++) {
        const t = todo[i];
        status(`Adding ${i + 1} of ${todo.length}: ${t.name}…`);
        const fd = new FormData();
        for (const k of ['name', 'designation', 'research', 'email', 'profile_url', 'sort_order']) fd.append(k, t[k] ?? '');
        fd.append('status', 'current');
        const img = await fetch(t.photo);
        if (img.ok) { const { full, thumb } = await makePhotos(await img.blob()); fd.append('photo', full, 'photo.jpg'); fd.append('photo_thumb', thumb, 'thumb.jpg'); }
        await api('/api/teachers', { method: 'POST', form: fd });
      }
      toast(todo.length ? `${todo.length} teachers added` : 'All teachers are already in the list');
      teachersPage(arg);
    } catch (err) { status(err.message); btn.disabled = false; }
  });
  app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('Remove this teacher from the list?')) return;
    await api('/api/teachers/' + b.dataset.del, { method: 'DELETE' }); teachersPage(arg);
  }));
}

// ---------- In Memoriam ----------
const MEM_KIND = { alumni: 'Alumni', teacher: 'Teacher', staff: 'Staff', student: 'Student' };
const yearOf = (d) => (d ? String(d).slice(0, 4) : '');
const fmtDay = (d) => (d && d.length === 10 ? new Date(d + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : d || '');

async function memorialPage() {
  const { people } = await api('/api/memorial');
  const sup = me && ['teacher', 'admin', 'super_admin'].includes(me.role);   // who can add / edit
  const canRemove = (p) => me && (isSuper(me) || p.created_by === me.id);
  const card = (p) => `
    <div class="card mem">
      ${p.photo_id ? `<img class="mem-photo" src="/api/public/photo/${esc(p.photo_thumb_id || p.photo_id)}" data-pub="${esc(p.photo_id)}" alt="">`
        : `<div class="mem-photo">${initials(p.name)}</div>`}
      <h3>${esc(p.name)}</h3>
      <div class="mem-role">${esc(MEM_KIND[p.kind] || 'Alumni')}${p.kind === 'alumni' || p.kind === 'student' ? (p.batch ? ` · Batch ${esc(p.batch)}` : '') : (p.designation ? ` · ${esc(p.designation)}` : '')}</div>
      ${p.born || p.died ? `<div class="mem-dates" title="${esc(fmtDay(p.born))}${p.born ? ' – ' : ''}${esc(fmtDay(p.died))}">${esc(yearOf(p.born))}${p.born && p.died ? ' – ' : ''}${esc(yearOf(p.died))}</div>` : ''}
      ${p.cause ? `<div class="mem-cause">${esc(p.cause)}</div>` : ''}
      ${p.tribute ? `<p class="mem-tribute pre">${esc(p.tribute)}</p>` : ''}
      ${sup ? `<div class="row mt" style="justify-content:center"><button class="btn sm ghost" data-edit="${p.id}">Edit</button>
        ${canRemove(p) ? `<button class="btn sm danger" data-del="${p.id}">Remove</button>` : ''}</div>` : ''}
    </div>`;
  app.innerHTML = `
    <div class="mem-head">
      <div class="mem-flower" aria-hidden="true">${MEM_ICON}</div>
      <h1>In Memoriam</h1>
      <p>We remember with love and respect the members of our ECE family who are no longer with us.<br>
        <span class="mem-bn" data-notr>যারা আমাদের ছেড়ে চলে গেছেন, তাঁদের প্রতি গভীর শ্রদ্ধা ও ভালোবাসা।</span></p>
    </div>
    ${sup ? `<details class="card add-box" id="mBox"><summary id="mSummary">+ Add a person</summary>
      <form id="mf" class="mt"><input type="hidden" name="id">
        <div class="grid">
          <div class="full photo-pick"><div class="photo-preview"><div class="avatar lg">?</div></div>
            <div><label>Photo</label><input type="file" name="photo" accept="image/*"></div></div>
          <div><label>Name <span class="req">*</span></label><input name="name" required maxlength="100"></div>
          <div><label>Was a</label><select name="kind">${Object.entries(MEM_KIND).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
          <div><label>Batch (for alumni / students)</label><input name="batch" maxlength="20" placeholder="e.g. 2012"></div>
          <div><label>Designation (for teachers / staff)</label><input name="designation" maxlength="100" placeholder="e.g. Associate Professor"></div>
          <div><label>Born (year or date)</label><input name="born" maxlength="10" placeholder="e.g. 1988 or 1988-05-14"></div>
          <div><label>Passed away (year or date)</label><input name="died" maxlength="10" placeholder="e.g. 2023 or 2023-02-01"></div>
          <div class="full"><label>How he / she passed away (one line)</label><input name="cause" maxlength="150" placeholder="e.g. Passed away after a long illness / in a road accident"></div>
          <div class="full"><label>A few words of remembrance</label><textarea name="tribute" maxlength="1000" placeholder="e.g. A kind friend and brilliant engineer, always ready to help juniors."></textarea></div>
          <div><label>Order in list</label><input name="sort_order" type="number" min="0" max="999" value="0"></div>
        </div>
        <div class="error" id="err"></div>
        <div class="row"><button class="btn" id="mSave">Save</button><button type="button" class="btn ghost" id="mCancel" hidden>Cancel edit</button></div>
      </form></details>` : ''}
    <div class="mem-grid">${people.map(card).join('') || '<div class="card empty" style="grid-column:1/-1">No one has been added yet.</div>'}</div>`;

  app.querySelectorAll('[data-pub]').forEach((img) => img.addEventListener('click', () => {
    const lb = $('#lightbox'); $('img', lb).src = '/api/public/photo/' + img.dataset.pub; lb.hidden = false;
  }));
  if (!sup) return;
  const form = $('#mf');
  bindPhotoPreview(form);
  const fill = (p) => {
    form.id.value = p ? p.id : '';
    for (const k of ['name', 'kind', 'batch', 'designation', 'born', 'died', 'cause', 'tribute']) form[k].value = p ? (p[k] || '') : (k === 'kind' ? 'alumni' : '');
    form.sort_order.value = p ? (p.sort_order ?? 0) : 0;
    $('.photo-preview', form).innerHTML = p && p.photo_id ? `<img class="avatar lg" src="/api/public/photo/${esc(p.photo_thumb_id || p.photo_id)}" alt="">` : '<div class="avatar lg">?</div>';
    $('#mSummary').textContent = p ? 'Edit: ' + p.name : '+ Add a person';
    $('#mCancel').hidden = !p;
  };
  app.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    fill(people.find((p) => String(p.id) === b.dataset.edit)); $('#mBox').open = true; $('#mBox').scrollIntoView({ behavior: 'smooth' });
  }));
  $('#mCancel').addEventListener('click', () => fill(null));
  app.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('Remove this person from In Memoriam?')) return;
    await api('/api/memorial/' + b.dataset.del, { method: 'DELETE' }); memorialPage();
  }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = $('#mSave'); btn.disabled = true;
    try {
      const fd = new FormData(form);
      const photo = form.photo.files[0];
      fd.delete('photo'); fd.delete('id');
      if (photo) { const { full, thumb } = await makePhotos(photo); fd.append('photo', full, 'photo.jpg'); fd.append('photo_thumb', thumb, 'thumb.jpg'); }
      await api(form.id.value ? '/api/memorial/' + form.id.value : '/api/memorial', { method: 'POST', form: fd });
      toast('Saved'); memorialPage();
    } catch (err) { $('#err').textContent = err.message; btn.disabled = false; }
  });
}
// a simple, quiet flower drawn with lines
const MEM_ICON = '<svg viewBox="0 0 64 64" width="46" height="46" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M32 60V30"/><path d="M32 44c-6-1-10-5-11-10 6 0 10 4 11 10ZM32 50c6-1 10-5 11-10-6 0-10 4-11 10Z"/><path d="M32 30c-4-3-6-8-5-14 4 2 6 6 5 14ZM32 30c4-3 6-8 5-14-4 2-6 6-5 14ZM32 30c-1-6 0-12 0-18 0 6 1 12 0 18Z"/></svg>';

// ---------- class updates (teachers post; everyone logged in sees) ----------
// One quick line each: "20, 22 Batch - Dulal Sir - 10-11"
async function classBox(el, full = false) {
  if (!el || !me) return;
  let data;
  try { data = await api('/api/classes'); } catch { el.innerHTML = ''; return; }
  const isTeacher = me.role === 'teacher';
  const sup = isSuper(me);
  const line = (c) => `<li><span class="cls-line"><b>${esc(c.batch)} Batch</b> - ${esc(c.teacher)} - <b>${esc(c.time)}</b></span>
    ${c.user_id === me.id || sup ? `<button class="cls-del" data-cdel="${c.id}" title="Remove">✕</button>` : ''}</li>`;
  const today = data.classes.filter((c) => c.day === data.today);
  const tomorrow = data.classes.filter((c) => c.day === data.tomorrow);
  const earlier = data.classes.filter((c) => c.day < data.today);
  const byDay = {};
  for (const c of earlier) (byDay[c.day] = byDay[c.day] || []).push(c);
  const dayName = (d) => new Date(d + 'T00:00').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  el.innerHTML = `<div class="card cls">
    <div class="cls-head"><b>Class updates</b></div>
    ${isTeacher ? `<form class="cls-form" id="clsForm">
      <div class="cls-day-pick" role="radiogroup" aria-label="Day">
        <label><input type="radio" name="day" value="tomorrow" checked><span>Tomorrow</span></label>
        <label><input type="radio" name="day" value="today"><span>Today</span></label>
      </div>
      <input name="batch" placeholder="Batch: 20, 22, 23" required autocomplete="off">
      <input name="time" placeholder="Time: 9:15-10:40" required autocomplete="off">
      <button class="btn sm">Post</button></form><div class="error" id="clsErr"></div>` : ''}
    <div class="cls-sub"><b>Today</b> <span class="small muted">${dayName(data.today)}</span></div>
    <ul class="cls-list">${today.map(line).join('') || '<li class="muted small">No class updates for today.</li>'}</ul>
    <div class="cls-sub"><b>Tomorrow</b> <span class="small muted">${dayName(data.tomorrow)}</span></div>
    <ul class="cls-list">${tomorrow.map(line).join('') || '<li class="muted small">No class updates for tomorrow yet.</li>'}</ul>
    ${earlier.length ? `<details class="cls-earlier" ${full ? 'open' : ''}><summary class="small">Earlier this week (${earlier.length})</summary>
      ${Object.keys(byDay).map((d) => `<div class="small muted cls-day">${dayName(d)}</div><ul class="cls-list">${byDay[d].map(line).join('')}</ul>`).join('')}
    </details>` : ''}
  </div>`;
  el.querySelectorAll('[data-cdel]').forEach((b) => b.addEventListener('click', async () => {
    if (!confirm('Remove this class update?')) return;
    await api('/api/classes/' + b.dataset.cdel, { method: 'DELETE' }); classBox(el, full);
  }));
  $('#clsForm', el)?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target;
    try { await api('/api/classes', { method: 'POST', body: { batch: f.batch.value, time: f.time.value, day: f.day.value } }); classBox(el, full); }
    catch (err) { $('#clsErr', el).textContent = err.message; }
  });
}

async function classesPage() {
  app.innerHTML = `
    ${head('Class updates', me.role === 'teacher'
      ? 'Post your class for tomorrow (or today): batch numbers and time. Students see it at once.'
      : 'Today\'s and tomorrow\'s classes posted by our teachers. Earlier days of this week are below.')}
    <div id="clsBox" class="cls-page"></div>`;
  await classBox($('#clsBox'), true);
}

// ---------- start ----------
Promise.all([loadMe(), loadLinks()]).then(router);

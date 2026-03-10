/* ══════════════════════════════════════════
   PALM OIL PWA — App Logic
   ══════════════════════════════════════════ */

// ── State ──────────────────────────────────
const State = {
  role: 'farmer',
  history: [],
  current: 'login',
};

// ── Screen Navigation ──────────────────────
function goto(id, addHistory = true) {
  const prev = document.getElementById(State.current);
  const next = document.getElementById(id);
  if (!next || id === State.current) return;

  if (addHistory) State.history.push(State.current);

  // Animate out
  if (prev) prev.classList.add('exit');
  setTimeout(() => { if (prev) { prev.classList.remove('active','exit'); } }, 320);

  // Animate in
  next.classList.add('active');
  next.querySelector('.page-scroll')?.scrollTo(0, 0);
  State.current = id;
}

function goback() {
  if (State.history.length === 0) return;
  const prev = State.history.pop();
  const curr = document.getElementById(State.current);
  const target = document.getElementById(prev);
  if (!target) return;

  curr.style.transition = 'transform .3s cubic-bezier(.4,0,.2,1)';
  curr.style.transform = 'translateX(100%)';
  setTimeout(() => { curr.style.transition=''; curr.style.transform=''; curr.classList.remove('active'); }, 310);

  target.classList.add('active');
  target.querySelector('.page-scroll')?.scrollTo(0,0);
  State.current = prev;
}

// ── Login ──────────────────────────────────
function setRole(role) {
  State.role = role;
  document.querySelectorAll('.role-tab').forEach(t => t.className = 'role-tab');
  document.getElementById('tab-' + role).classList.add('on-' + role);

  const btn = document.getElementById('login-btn');
  btn.className = 'btn btn-' + (role==='farmer'?'green': role==='shop'?'gold':'indigo');
}

function doLogin() {
  State.history = [];
  const dest = { farmer:'farmer-home', shop:'shop-home', admin:'admin-home' }[State.role];
  goto(dest, false);
  showToast('ยินดีต้อนรับ 🌴');
}

function logout() {
  State.history = [];
  goto('login', false);
  // Reset all screens
  document.querySelectorAll('.screen:not(#login)').forEach(s => s.classList.remove('active','exit'));
  showToast('ออกจากระบบเรียบร้อย');
}

// ── Bottom Nav ────────────────────────────
function navGo(el, id, type) {
  const nav = el.closest('.bottom-nav');
  nav.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active','active-indigo','active-brown'));
  const cls = type==='indigo'?'active-indigo': type==='brown'?'active-brown':'active';
  el.classList.add(cls);
  goto(id);
}

// ── Tabs ──────────────────────────────────
function switchTab(el, group, show) {
  const strip = el.closest('.tab-strip');
  strip.querySelectorAll('.tab').forEach(t => t.className = 'tab');
  el.classList.add(el.dataset.tabClass || 'on');

  document.querySelectorAll('.' + group).forEach(p => p.style.display = 'none');
  const target = document.getElementById(show);
  if (target) target.style.display = 'block';
}

// ── Filters ───────────────────────────────
document.addEventListener('click', e => {
  const fb = e.target.closest('.f-btn');
  if (!fb) return;
  const strip = fb.closest('.filters');
  strip.querySelectorAll('.f-btn').forEach(b => b.className = 'f-btn');
  const cls = fb.dataset.on || 'on';
  fb.classList.add(cls);
});

// ── Modals ────────────────────────────────
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function saveModal(id, msg) { closeModal(id); showToast(msg); }

document.addEventListener('click', e => {
  if (e.target.classList.contains('modal-bg')) {
    e.target.classList.remove('open');
  }
});

// ── Toast ─────────────────────────────────
let toastTimer;
function showToast(msg, icon = '') {
  const t = document.getElementById('toast');
  t.textContent = (icon ? icon + ' ' : '') + msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2800);
}

// ── Income tab toggle ─────────────────────
function setIncTab(type) {
  ['inc-body','exp-body'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  document.querySelectorAll('.inc-tab-btn').forEach(b => b.className = 'tab');
  const show = type === 'inc' ? 'inc-body' : 'exp-body';
  const el = document.getElementById(show);
  if (el) el.style.display = 'block';
  const btn = document.getElementById('tab-btn-' + type);
  if (btn) btn.classList.add('on');
}

// ── PWA Install ───────────────────────────
let deferredPrompt;
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault();
  deferredPrompt = e;
  const banner = document.getElementById('install-banner');
  if (banner) banner.classList.add('show');
});

function installApp() {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  deferredPrompt.userChoice.then(() => {
    deferredPrompt = null;
    document.getElementById('install-banner')?.classList.remove('show');
  });
}

function dismissInstall() {
  document.getElementById('install-banner')?.classList.remove('show');
}

// ── Service Worker ────────────────────────
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').then(() => {
      console.log('[PWA] Service Worker registered');
    }).catch(e => console.warn('[PWA] SW error:', e));
  });
}

// ── Misc helpers ─────────────────────────
function noop() {}

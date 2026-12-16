/* Baby Log — offline newborn tracker. All data stays on the device. */
'use strict';
(function () {
  var A = window.Android || null;
  var KEY = 'babylog.v1';
  var APP_VERSION = '1.8';
  var SCRIPT_V = 4; // the Google Sheets script version this app expects
  // The public demo site. Families host their own copy (a GitHub fork with Pages); the Android app needs no site.
  var SITE_URL = 'https://zafinar.github.io/babylog/', DEMO_HOST = 'zafinar.github.io';
  // Downloads and update checks come from the repository itself, not from the demo site.
  var REPO_URL = 'https://github.com/zafinar/babylog';
  var APK_URL = REPO_URL + '/raw/main/BabyLog.apk';
  var UPSTREAM_VERSION_URL = 'https://raw.githubusercontent.com/zafinar/babylog/main/version.json';
  var HOST_URL = REPO_URL + '#make-your-own-copy-iphone-and-computer';
  var ISSUES_URL = 'https://github.com/zafinar/babylog/issues/new';
  var GUIDE_URL = 'https://github.com/zafinar/babylog#share-baby-log-between-two-phones';
  var HELP_URL = 'https://github.com/zafinar/babylog#readme';
  var IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  function isStandalone() {
    return window.navigator.standalone === true || !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  }
  var MIN = 60000, HOUR = 3600000, DAY = 86400000;
  var OZ_ML = 29.5735, OZ_G = 28.3495, IN_CM = 2.54;

  /* ================= icons ================= */
  var IC = {
    breast: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    bottle: '<path d="M10 2.5h4M8.5 5h7M10 5v2.5M14 5v2.5"/><rect x="7.5" y="7.5" width="9" height="14" rx="2.5"/><path d="M10 12h2.5M10 15h1.5M10 18h2.5"/>',
    diaper: '<path d="M3 7h18v2.5c0 5-4 9-9 9s-9-4-9-9z"/><path d="M8 7v2.5M16 7v2.5"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    pump: '<path d="M8 3.5s4 4.6 4 7.6a4 4 0 0 1-8 0c0-3 4-7.6 4-7.6z"/><path d="M17 9.5s3 3.4 3 5.6a3 3 0 0 1-6 0c0-2.2 3-5.6 3-5.6z"/>',
    temp: '<path d="M14 14.8V4.5a2 2 0 0 0-4 0v10.3a4 4 0 1 0 4 0z"/><path d="M12 9v7"/>',
    pill: '<path d="M10.5 20.5a4.95 4.95 0 0 1-7-7l6-6a4.95 4.95 0 0 1 7 7z"/><path d="M8.5 8.5l7 7"/>',
    growth: '<path d="M3 20h18"/><path d="M5 16l4.5-5 3.5 3 6-7.5"/><path d="M15 6.5h4v4"/>',
    note: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h5"/>',
    syringe: '<path d="M18 2l4 4M17 7l3-3M19 9 8.7 19.3a2 2 0 0 1-2.8 0l-1.2-1.2a2 2 0 0 1 0-2.8L15 5z"/><path d="M9 11l4 4M5 19l-3 3"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2.5"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.2a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .9-1 1.6v.4M12 17h.01"/>',
    todo: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8 12l3 3 5-6"/>',
    copy: '<rect x="8.5" y="8.5" width="12" height="12" rx="2.5"/><path d="M15.5 8.5V6a2.5 2.5 0 0 0-2.5-2.5H6A2.5 2.5 0 0 0 3.5 6v7A2.5 2.5 0 0 0 6 15.5h2.5"/>',
    home: '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/>',
    list: '<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
    chart: '<path d="M3 21h18M6.5 17v-5M11.5 17V6M16.5 17v-8"/>',
    pulse: '<path d="M3 12h4l2.5-6 4.5 12 2.5-6H21"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8.5 3 8.5H3S6 15 6 8"/><path d="M10.3 20a2 2 0 0 0 3.4 0"/>',
    belloff: '<path d="M8.7 3.6A6 6 0 0 1 18 8c0 3.6.8 5.7 1.7 6.9M17 17H3s3-1.5 3-9M10.3 20a2 2 0 0 0 3.4 0M3 3l18 18"/>',
    share: '<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4.5M12 8h.01"/>',
    play: '<path d="M7 4.5v15l12.5-7.5z"/>',
    pause: '<path d="M8 5v14M16 5v14"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    download: '<path d="M12 3v12M7.5 10.5 12 15l4.5-4.5"/><path d="M5 19h14"/>',
    upload: '<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5"/><path d="M5 19h14"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    chevron: '<path d="M9 6l6 6-6 6"/>',
    cloud: '<path d="M17.5 19H7.5a5 5 0 1 1 1.1-9.88A6 6 0 0 1 19.6 11.2 4 4 0 0 1 17.5 19z"/>',
    cloudoff: '<path d="M17.5 19H7.5a5 5 0 0 1-1.3-9.83M9.5 6.3A6 6 0 0 1 19.6 11.2a4 4 0 0 1 .9 6.3M3 3l18 18"/>',
    refresh: '<path d="M20 11a8 8 0 0 0-14.9-3.5M4 4v3.5h3.5M4 13a8 8 0 0 0 14.9 3.5M20 20v-3.5h-3.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  function icon(n, cls) {
    return '<svg class="ic ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (IC[n] || '') + '</svg>';
  }

  /* ================= types ================= */
  var T = {
    breast: { label: 'Breastfeed', short: 'Breast', color: '#E0607E', icon: 'breast', group: 'feed' },
    bottle: { label: 'Bottle', short: 'Bottle', color: '#4F86E8', icon: 'bottle', group: 'feed' },
    diaper: { label: 'Diaper', short: 'Diaper', color: '#E39B2D', icon: 'diaper', group: 'diaper' },
    sleep: { label: 'Sleep', short: 'Sleep', color: '#7C6CE0', icon: 'moon', group: 'sleep' },
    pump: { label: 'Pumping', short: 'Pump', color: '#25A89B', icon: 'pump', group: 'feed' },
    temp: { label: 'Temperature', short: 'Temp', color: '#E5534B', icon: 'temp', group: 'health' },
    med: { label: 'Medicine', short: 'Meds', color: '#3BA55C', icon: 'pill', group: 'health' },
    growth: { label: 'Growth', short: 'Growth', color: '#B86ED8', icon: 'growth', group: 'health' },
    note: { label: 'Health note', short: 'Note', color: '#7D8590', icon: 'note', group: 'health' }
  };
  var EXTRA = {
    vaccine: { color: '#2E9FC4', icon: 'syringe' },
    appt: { color: '#5B5BD6', icon: 'cal' },
    question: { color: '#D98A1E', icon: 'help' },
    todo: { color: '#3BA55C', icon: 'todo' },
    sync: { color: '#1E8E3E', icon: 'cloud' },
    checkin: { color: '#5B5BD6', icon: 'todo' }
  };
  var STOOL = [
    { k: 'meconium', label: 'Black / tarry', c: '#262422' },
    { k: 'green', label: 'Green', c: '#5E7F36' },
    { k: 'yellow', label: 'Yellow / mustard', c: '#D7A12A' },
    { k: 'brown', label: 'Brown', c: '#8A5A2B' },
    { k: 'pale', label: 'Pale / white / gray', c: '#DCD8CC', flag: true },
    { k: 'red', label: 'Red / blood', c: '#C0392B', flag: true }
  ];
  var NOTE_TAGS = ['Spit-up', 'Gas', 'Fussy', 'Rash', 'Yellow skin/eyes', 'Congestion', 'Cough', 'Cord care', 'Bath', 'Tummy time', 'Milestone'];
  var VACCINES = ['Hepatitis B', 'DTaP', 'Hib', 'Polio (IPV)', 'Pneumococcal (PCV)', 'Rotavirus', 'RSV antibody', 'Influenza', 'COVID-19', 'MMR', 'Varicella', 'Hepatitis A', 'Combination shot'];
  var CHECKUPS = [['3–5 days', 4], ['1 month', 30], ['2 months', 61], ['4 months', 122], ['6 months', 183], ['9 months', 274], ['12 months', 365], ['15 months', 456], ['18 months', 548], ['2 years', 730]];

  function hexA(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function tc(color) { return '--tc:' + color + ';--ts:' + hexA(color, isDark() ? 0.18 : 0.13); }
  function tcOf(t) { return tc((T[t] || EXTRA[t]).color); }

  /* ================= state ================= */
  var S;
  function defaults() {
    return {
      v: 1,
      baby: { name: '', dob: '', bw: null, u: 0 },
      settings: { theme: 'auto', units: { w: 'lb', v: 'oz', t: 'F', l: 'in' }, rem: { on: false, mins: 180 }, device: '', did: '', lastExport: 0, dismissed: {},
        mute: { feed: false, pump: false, meds: false, todos: false, appts: false } },
      entries: [], timers: {}, appts: [], vaccines: [], questions: [], todos: [], rx: [],
      sync: { url: '', secret: '', since: 0, pushedAt: 0, lastOk: 0, lastErr: '', sv: 0, devices: null },
      pump: { on: false, n: 8, start: '06:00', mode: 'day24', end: '22:00' },
      shared: { u: {}, sig: {} }
    };
  }
  function normalize(d) {
    var def = defaults();
    var s = Object.assign(def, d || {});
    s.baby = Object.assign(defaults().baby, s.baby || {});
    s.settings = Object.assign(defaults().settings, s.settings || {});
    s.settings.units = Object.assign(defaults().settings.units, s.settings.units || {});
    s.settings.rem = Object.assign(defaults().settings.rem, s.settings.rem || {});
    if (!s.settings.dismissed || typeof s.settings.dismissed !== 'object') s.settings.dismissed = {};
    ['entries', 'appts', 'vaccines', 'questions', 'todos', 'rx'].forEach(function (k) { if (!Array.isArray(s[k])) s[k] = []; });
    if (!s.timers || typeof s.timers !== 'object') s.timers = {};
    s.sync = Object.assign(defaults().sync, s.sync || {});
    s.pump = Object.assign(defaults().pump, s.pump || {});
    // Pumping notifications used to be a schedule setting; now each phone can mute them on its own.
    s.settings.mute = Object.assign(defaults().settings.mute, s.settings.mute || {});
    if (s.pump.notify === false) s.settings.mute.pump = true;
    delete s.pump.notify;
    if (!s.settings.did) s.settings.did = uid();
    s.shared = Object.assign({ u: {}, sig: {} }, s.shared || {});
    return s;
  }
  function load() {
    var txt = '';
    try { txt = A ? A.load() : (localStorage.getItem(KEY) || ''); } catch (e) { txt = ''; }
    var d = null;
    try { d = txt ? JSON.parse(txt) : null; } catch (e) { d = null; }
    S = normalize(d);
    // 1.6: default to-dos no longer carry the baby's name
    if (!S.settings.m16) {
      S.settings.m16 = 1;
      if (S.baby.name) S.todos.forEach(function (t) { if (t.text === 'Add ' + S.baby.name + ' to health insurance') { t.text = 'Add baby to health insurance'; t.u = Date.now(); } });
    }
    trackShared();
  }
  function save() {
    var txt = JSON.stringify(S);
    try {
      if (A) { if (!A.save(txt)) toast('Could not save. Is the phone out of storage?'); }
      else localStorage.setItem(KEY, txt);
    } catch (e) { toast('Could not save'); }
  }
  function commit(opt) {
    trackShared();
    save();
    if (!opt || opt.reminder !== false) syncReminder();
    syncPumpAlarms();
    syncRxAlarms();
    syncTaskAlarms();
    render();
    if (!opt || opt.sync !== false) syncSoon();
  }
  /* Settings that both phones share through Google Sheets. Everything else in S.settings stays on this phone
     (theme, this phone's name, notification mutes, dismissed cards). */
  var SHARED = {
    rem: { get: function () { return { on: !!S.settings.rem.on, mins: S.settings.rem.mins }; }, set: function (v) { S.settings.rem = Object.assign(defaults().settings.rem, v || {}); } },
    units: { get: function () { var u = S.settings.units; return { w: u.w, v: u.v, t: u.t, l: u.l }; }, set: function (v) { S.settings.units = Object.assign(defaults().settings.units, v || {}); } },
    pump: { get: function () { var p = S.pump; return { on: !!p.on, n: p.n, start: p.start, mode: p.mode, end: p.end }; }, set: function (v) { S.pump = Object.assign(defaults().pump, v || {}, { _seen: true }); } },
    tBreast: { get: function () { return S.timers.breast || null; }, set: function (v) { if (v) S.timers.breast = v; else delete S.timers.breast; } },
    tSleep: { get: function () { return S.timers.sleep || null; }, set: function (v) { if (v) S.timers.sleep = v; else delete S.timers.sleep; } }
  };
  function sharedSig(k) { return JSON.stringify(SHARED[k].get()); }
  function defaultSig(k) { var keep = S; S = defaults(); var sg = sharedSig(k); S = keep; return sg; }
  /* Notes when a shared setting changed on this phone, so the newest edit wins across phones. */
  function trackShared() {
    Object.keys(SHARED).forEach(function (k) {
      var sg = sharedSig(k);
      if (S.shared.sig[k] === undefined) { S.shared.sig[k] = sg; S.shared.u[k] = sg === defaultSig(k) ? 0 : 1; return; }
      if (sg !== S.shared.sig[k]) { S.shared.sig[k] = sg; S.shared.u[k] = Date.now(); }
    });
  }
  function sharedOut() { var o = {}; Object.keys(SHARED).forEach(function (k) { o[k] = { u: S.shared.u[k] || 0, v: SHARED[k].get() }; }); return o; }
  function sharedIn(conf) {
    var n = 0;
    Object.keys(conf || {}).forEach(function (k) {
      var it = conf[k];
      if (!SHARED[k] || !it || typeof it !== 'object') return;
      if ((+it.u || 0) > (S.shared.u[k] || 0)) { SHARED[k].set(it.v); S.shared.u[k] = +it.u; S.shared.sig[k] = sharedSig(k); n++; }
    });
    return n;
  }
  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function live(a) { return a.filter(function (x) { return !x.x; }); }
  function upsert(coll, item) {
    item.u = Date.now();
    if (item.by === undefined) item.by = S.settings.device || '';
    var arr = S[coll], i = -1;
    for (var k = 0; k < arr.length; k++) if (arr[k].id === item.id) { i = k; break; }
    if (i >= 0) arr[i] = item; else arr.push(item);
  }
  function findIn(coll, id) { for (var i = 0; i < S[coll].length; i++) if (S[coll][i].id === id) return S[coll][i]; return null; }
  function removeItem(coll, id) { var it = findIn(coll, id); if (it) { it.x = 1; it.u = Date.now(); } return it; }
  function restoreItem(coll, id) { var it = findIn(coll, id); if (it) { delete it.x; it.u = Date.now(); } }
  function entries() { return live(S.entries).sort(function (a, b) { return b.s - a.s; }); }
  function lastOf(types) {
    var best = null;
    S.entries.forEach(function (e) { if (!e.x && types.indexOf(e.t) >= 0 && (!best || e.s > best.s)) best = e; });
    return best;
  }

  /* ================= formatting ================= */
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function trim(x, d) { return String(+(+x).toFixed(d)); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function fmtTime(ms) { return new Date(ms).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); }
  function dayStart(ms) { var d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function addDays(ms, n) { var d = new Date(ms); d.setDate(d.getDate() + n); return d.getTime(); }
  function dayDiff(a, b) { return Math.round((dayStart(a) - dayStart(b)) / DAY); }
  function fmtDay(ms) {
    var dd = dayDiff(Date.now(), ms);
    if (dd === 0) return 'Today';
    if (dd === 1) return 'Yesterday';
    if (dd === -1) return 'Tomorrow';
    return new Date(ms).toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
  }
  function fmtDate(ms) { return new Date(ms).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' }); }
  function fmtShortDate(ms) { return new Date(ms).toLocaleDateString([], { month: 'short', day: 'numeric' }); }
  function fmtWhen(ms) { return fmtDay(ms) + ', ' + fmtTime(ms); }
  function durTxt(sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60);
    if (h >= 48) return Math.floor(h / 24) + 'd';
    if (h) return h + 'h' + (m ? ' ' + m + 'm' : '');
    if (m) return m + 'm';
    return sec + 's';
  }
  function clock(sec) {
    sec = Math.max(0, Math.floor(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    return (h ? h + ':' + pad(m) : m) + ':' + pad(s);
  }
  function ago(ms) { var s = (Date.now() - ms) / 1000; return s < 60 ? 'just now' : durTxt(s) + ' ago'; }
  function toInput(ms) { var d = new Date(ms); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function toDateInput(ms) { return toInput(ms).slice(0, 10); }
  function fromInput(v) { if (!v) return NaN; return new Date(v.length === 10 ? v + 'T00:00' : v).getTime(); }

  var U = function () { return S.settings.units; };
  function volIn(ml) { return U().v === 'ml' ? Math.round(ml) : +(ml / OZ_ML).toFixed(1); }
  function volOut(v) { return U().v === 'ml' ? v : v * OZ_ML; }
  function fmtVol(ml) { if (ml == null || isNaN(ml)) return ''; return U().v === 'ml' ? Math.round(ml) + ' ml' : trim(ml / OZ_ML, 1) + ' oz'; }
  function volUnit() { return U().v === 'ml' ? 'ml' : 'oz'; }
  function fmtWt(g) {
    if (g == null || isNaN(g)) return '';
    if (U().w === 'kg') return trim(g / 1000, 2) + ' kg';
    var tot = g / OZ_G, lb = Math.floor(tot / 16), oz = +(tot - lb * 16).toFixed(1);
    if (oz >= 16) { lb++; oz = 0; }
    return lb + ' lb ' + trim(oz, 1) + ' oz';
  }
  function fmtLen(cm) { if (cm == null || isNaN(cm)) return ''; return U().l === 'cm' ? trim(cm, 1) + ' cm' : trim(cm / IN_CM, 2) + ' in'; }
  function cToDisp(c) { return U().t === 'C' ? +c.toFixed(1) : +(c * 9 / 5 + 32).toFixed(1); }
  function fmtTemp(c) { return cToDisp(c) + (U().t === 'C' ? ' °C' : ' °F'); }

  /* ================= baby ================= */
  function dobMs() { var t = fromInput(S.baby.dob); return isNaN(t) ? null : t; }
  function ageDays(at) { var b = dobMs(); return b == null ? null : ((at || Date.now()) - b) / DAY; }
  function ageText() {
    var b = dobMs();
    if (b == null) return '';
    var now = Date.now(), days = dayDiff(now, b);
    if (days < 0) return '';
    if (days === 0) return 'Born today';
    if (days < 14) return plural(days, 'day') + ' old';
    if (days < 56) { var w = Math.floor(days / 7), d = days % 7; return plural(w, 'week') + (d ? ', ' + plural(d, 'day') : '') + ' old'; }
    var bd = new Date(b), nd = new Date(now);
    var m = (nd.getFullYear() - bd.getFullYear()) * 12 + (nd.getMonth() - bd.getMonth());
    if (nd.getDate() < bd.getDate()) m--;
    if (m >= 24) return Math.floor(m / 12) + ' years' + (m % 12 ? ', ' + plural(m % 12, 'month') : '') + ' old';
    var anchor = new Date(bd); anchor.setMonth(bd.getMonth() + m);
    var wk = Math.floor(dayDiff(now, anchor.getTime()) / 7);
    return plural(m, 'month') + (wk > 0 ? ', ' + plural(wk, 'week') : '') + ' old';
  }
  function babyName() { return S.baby.name || 'Baby'; }

  /* ================= derived ================= */
  function sideSecs(bt) {
    var now = Date.now(), r = { L: 0, R: 0 };
    (bt.seg || []).forEach(function (g) { r[g.side] += ((g.b || now) - g.a) / 1000; });
    return r;
  }
  function curSide(bt) { var g = bt.seg[bt.seg.length - 1]; return g && !g.b ? g.side : null; }
  function overlap(a1, a2, b1, b2) { return Math.max(0, Math.min(a2, b2) - Math.max(a1, b1)); }

  function stats(from, to) {
    var r = { feeds: 0, breast: 0, bottle: 0, bottleMl: 0, breastSec: 0, wet: 0, dirty: 0, diapers: 0, sleepSec: 0, pumpMl: 0, temps: [], meds: [] };
    S.entries.forEach(function (e) {
      if (e.x) return;
      var d = e.d || {};
      if (e.t === 'sleep') {
        var end = e.e || e.s;
        r.sleepSec += overlap(e.s, end, from, to) / 1000;
        return;
      }
      if (e.s < from || e.s >= to) return;
      if (e.t === 'breast') { r.feeds++; r.breast++; r.breastSec += (d.l || 0) + (d.r || 0); }
      else if (e.t === 'bottle') { r.feeds++; r.bottle++; r.bottleMl += d.ml || 0; }
      else if (e.t === 'diaper') { r.diapers++; if (d.pee) r.wet++; if (d.poo) r.dirty++; }
      else if (e.t === 'pump') r.pumpMl += (d.l || 0) + (d.r || 0);
      else if (e.t === 'temp') r.temps.push(e);
      else if (e.t === 'med') r.meds.push(e);
    });
    if (S.timers.sleep) r.sleepSec += overlap(S.timers.sleep.s, Date.now(), from, to) / 1000;
    return r;
  }

  function entryTitle(e) {
    var d = e.d || {};
    switch (e.t) {
      case 'breast': return 'Breastfeed · ' + durTxt((d.l || 0) + (d.r || 0));
      case 'bottle': return 'Bottle · ' + fmtVol(d.ml);
      case 'diaper': return 'Diaper · ' + (d.pee && d.poo ? 'Wet + dirty' : d.poo ? 'Dirty' : d.pee ? 'Wet' : 'Dry');
      case 'sleep': return 'Sleep · ' + durTxt(((e.e || e.s) - e.s) / 1000);
      case 'pump': return 'Pumped · ' + fmtVol((d.l || 0) + (d.r || 0));
      case 'temp': return 'Temp · ' + fmtTemp(d.c);
      case 'med': return d.name || 'Medicine';
      case 'growth': return 'Growth';
      case 'note': return (d.tags && d.tags.length ? d.tags.join(', ') : 'Note');
    }
    return T[e.t] ? T[e.t].label : e.t;
  }
  function entrySub(e, noNote) {
    var d = e.d || {}, p = [];
    switch (e.t) {
      case 'breast':
        if (d.l) p.push('L ' + durTxt(d.l));
        if (d.r) p.push('R ' + durTxt(d.r));
        if (d.last) p.push('ended ' + (d.last === 'L' ? 'left' : 'right'));
        break;
      case 'bottle': p.push({ breast: 'Breast milk', formula: 'Formula', mixed: 'Mixed' }[d.milk] || ''); break;
      case 'diaper': if (d.color) { var c = stoolOf(d.color); if (c) p.push(c.label); } break;
      case 'sleep': p.push(fmtTime(e.s) + ' – ' + (e.e ? fmtTime(e.e) : 'now')); break;
      case 'pump': if (d.l) p.push('L ' + fmtVol(d.l)); if (d.r) p.push('R ' + fmtVol(d.r)); if (d.min) p.push(d.min + ' min'); break;
      case 'temp': if (d.method) p.push(d.method); break;
      case 'med': if (d.dose) p.push(d.dose); if (d.slot) p.push('scheduled ' + fmtMinutes(hm(d.slot))); break;
      case 'growth': if (d.g) p.push(fmtWt(d.g)); if (d.cm) p.push(fmtLen(d.cm) + ' long'); if (d.hc) p.push('head ' + fmtLen(d.hc)); break;
    }
    if (e.n && !noNote) p.push(e.n);
    return p.filter(Boolean).join(' · ');
  }
  function stoolOf(k) { for (var i = 0; i < STOOL.length; i++) if (STOOL[i].k === k) return STOOL[i]; return null; }

  /* ================= reminders ================= */
  function lastFeedStart() {
    var t = 0;
    S.entries.forEach(function (e) { if (!e.x && (e.t === 'breast' || e.t === 'bottle') && e.s > t) t = e.s; });
    if (S.timers.breast && S.timers.breast.s > t) t = S.timers.breast.s;
    return t;
  }
  function nextFeedAt() { var t = lastFeedStart(); return t ? t + S.settings.rem.mins * MIN : 0; }
  function syncReminder() {
    if (!A) return;
    try {
      if (!S.settings.rem.on || S.settings.mute.feed) { A.cancelReminder(); return; }
      var at = nextFeedAt();
      if (at > Date.now() + 15000) {
        var lb = lastOf(['breast']);
        var body = 'Last feed started at ' + fmtTime(lastFeedStart()) + '.';
        if (lb && lb.d && lb.d.last && lb.s >= lastFeedStart() - 1000) body += ' Last side: ' + (lb.d.last === 'L' ? 'left' : 'right') + '.';
        A.schedule(at, 'Feeding time for ' + babyName(), body);
      }
    } catch (e) { /* ignore */ }
  }
  function remLabel(mins) { var h = Math.floor(mins / 60), m = mins % 60; return (h ? h + 'h' : '') + (m ? ' ' + m + 'm' : ''); }

  /* ================= alerts ================= */
  function alerts() {
    var out = [], now = Date.now(), dis = S.settings.dismissed;
    var temps = live(S.entries).filter(function (e) { return e.t === 'temp' && now - e.s < DAY; }).sort(function (a, b) { return b.s - a.s; });
    if (temps.length && temps[0].d.c >= 38 && !dis['fever:' + temps[0].id]) {
      var ad = ageDays(temps[0].s);
      if (ad == null || ad < 90) {
        out.push({ level: 'red', icon: 'temp', key: 'fever:' + temps[0].id, title: 'Fever: ' + fmtTemp(temps[0].d.c) + ' at ' + fmtTime(temps[0].s),
          body: 'In a baby under 3 months, 100.4 °F (38 °C) or higher means calling your pediatrician right away. After hours, use their on-call line or go to the ER.' });
      } else {
        out.push({ level: 'amber', icon: 'temp', key: 'fever:' + temps[0].id, title: 'Fever: ' + fmtTemp(temps[0].d.c) + ' at ' + fmtTime(temps[0].s),
          body: 'Call your pediatrician if you are worried or if it comes with other symptoms.' });
      }
    }
    var flagged = live(S.entries).filter(function (e) { return e.t === 'diaper' && now - e.s < 3 * DAY && e.d && e.d.color && (stoolOf(e.d.color) || {}).flag && !dis['stool:' + e.id]; });
    if (flagged.length) {
      var f = flagged[0];
      out.push({ level: 'amber', icon: 'alert', key: 'stool:' + f.id, title: stoolOf(f.d.color).label + ' poop logged ' + fmtDay(f.s).toLowerCase(),
        body: 'Pale, white or gray poop, or blood in the diaper, is worth a call to your pediatrician.' });
    }
    live(S.todos).forEach(function (t) {
      if (t.done) return;
      if (t.rem && t.rem <= now) {
        var rk = 'todorem:' + t.id + ':' + t.rem, late = t.due && fromInput(t.due) + DAY - 1 < now;
        if (!dis[rk]) out.push({ level: late ? 'red' : 'amber', icon: 'bell', open: 'todo:' + t.id, key: rk, title: t.text,
          body: (late ? 'Overdue since ' + fmtShortDate(fromInput(t.due)) : t.due ? 'Due ' + fmtShortDate(fromInput(t.due)) : 'Reminder') + ' · tap to edit or tick it off' });
        return;
      }
      if (!t.due) return;
      var due = fromInput(t.due) + DAY - 1;
      var left = dayDiff(due, now);
      var lvl = left < 0 ? 'red' : left <= 5 ? 'amber' : 'blue', key = 'todo:' + t.id + ':' + lvl;
      if (left <= 30 && !dis[key]) out.push({ level: lvl, icon: 'todo', open: 'todo:' + t.id, key: key,
        title: t.text, body: left < 0 ? 'Overdue since ' + fmtShortDate(due) : left === 0 ? 'Due today' : 'Due ' + fmtShortDate(due) + ' (' + plural(left, 'day') + ' left)' });
    });
    live(S.appts).forEach(function (a) {
      if (a.done) return;
      var left = a.ts - now;
      if (left > -2 * HOUR && left < 2 * DAY) out.push({ level: 'blue', icon: 'cal', open: 'appt:' + a.id, title: a.title || 'Appointment', body: fmtWhen(a.ts) + (a.where ? ' · ' + a.where : '') });
    });
    if (!A && IS_IOS && !isStandalone() && !dis['install:ios']) {
      out.unshift({ level: 'blue', icon: 'download', key: 'install:ios', title: 'Install on your iPhone',
        body: 'Tap the Share button, then “Add to Home Screen”, and open Baby Log from its icon. What you log here in Safari is kept separately from the Home Screen app.' });
    }
    if (syncOn() && S.sync.sv && S.sync.sv < SCRIPT_V && !dis['script:' + SCRIPT_V]) {
      out.push({ level: 'blue', icon: 'cloud', key: 'script:' + SCRIPT_V, open: 'scriptUpdate', title: 'Update your Google Sheets script',
        body: 'Your Sheet runs sync script ' + S.sync.sv + '. Version ' + SCRIPT_V + ' also shares reminders, the pumping plan and running timers. About 2 minutes on a computer: tap for the steps.' });
    }
    if (syncOn() && S.sync.sv > SCRIPT_V && !dis['appold:' + S.sync.sv]) {
      out.push({ level: 'amber', icon: 'download', key: 'appold:' + S.sync.sv, open: A ? 'getApk' : null, title: 'Update Baby Log on this phone',
        body: 'Your Google Sheet uses a newer sync script than this app knows. ' + (A ? 'Tap to download the latest version. It installs over this one and keeps your data.' : 'Close Baby Log completely and open it again to load the latest version.') });
    }
    var up = S.settings.upd;
    if (up && up.v && verLess(APP_VERSION, up.v) && !dis['update:' + up.v]) {
      var how = up.how || (A ? 'apk' : 'reload');
      out.push({ level: 'blue', icon: 'download', key: 'update:' + up.v, open: how === 'apk' ? 'getApk' : how === 'fork' ? 'forkSync' : 'reloadApp',
        title: 'Baby Log ' + up.v + (how === 'apk' ? ' is available' : how === 'fork' ? ' is out' : ' is ready'),
        body: (up.notes ? up.notes + ' ' : '') + (how === 'apk' ? 'Tap to download. It installs over this version and keeps your data.'
          : how === 'fork' ? 'To get it, update your copy on GitHub: open it, click Sync fork, then Update branch. Tap to open your copy.' : 'Tap to load it.') });
    }
    if (isDemo() && !dis['demo:1']) {
      out.push({ level: 'blue', icon: 'info', key: 'demo:1', open: 'hostGuide', title: 'This is the Baby Log demo',
        body: 'It’s open to everyone, so it can be slow, limited or taken down. For your family’s log, make your own free copy in about 5 minutes. Tap for the steps.' });
    }
    oldPhones().forEach(function (d) {
      var k = 'oldphone:' + d.id + ':' + d.app;
      if (!dis[k]) out.push({ level: 'blue', icon: 'download', key: k, title: (d.name || 'The other phone') + ' runs Baby Log ' + d.app,
        body: 'This phone has ' + APP_VERSION + '. Update Baby Log there too, so both phones sync everything.' });
    });
    var n = live(S.entries).length;
    var sheetBackup = syncOn() && now - (S.sync.lastOk || 0) < 7 * DAY;
    if (n >= 20 && !sheetBackup && now - (S.settings.lastExport || 0) > 7 * DAY && !dis['backup:' + dayStart(now)]) {
      out.push({ level: 'blue', icon: 'download', key: 'backup:' + dayStart(now), open: 'backup', title: 'Back up your log',
        body: S.settings.lastExport ? 'Last backup ' + fmtShortDate(S.settings.lastExport) + '. Tap to save a backup file.' : 'Everything lives only on this phone. Tap to save a backup file.' });
    }
    return out;
  }

  /* ================= rendering ================= */
  var tab = 'today', logFilter = 'all', logDays = 14, trendDays = 7, showAllCheckups = false;

  function render() {
    renderTop();
    renderTabs();
    var fabOn = isWide() || tab === 'today' || tab === 'log';
    $('#fab').classList.toggle('hidden', !fabOn);
    document.body.classList.toggle('has-fab', fabOn);
    var v = $('#view'), y = v.scrollTop;
    var html = tab === 'today' ? viewToday() : tab === 'log' ? viewLog() : tab === 'trends' ? viewTrends() : viewHealth();
    v.innerHTML = '<div class="page page-' + tab + '">' + html + '</div>';
    v.scrollTop = y;
    tick();
  }
  /* Layout helpers: wide screens get a sidebar and multi-column pages; charts are drawn at real pixel width. */
  function isWide() { return window.innerWidth >= 900; }
  function chartW(kind) {
    var v = $('#view'), vw = v ? v.clientWidth : window.innerWidth;
    var page = isWide() ? Math.min(vw - 80, 1180) : Math.min(vw - 28, window.innerWidth >= 700 ? 760 : 100000);
    var w = page;
    if (isWide() && kind === 'half') w = (page - 24) / 2;
    if (isWide() && kind === 'col') w = (page - 28) / 2;
    return Math.max(240, Math.round(w - 34));
  }
  function renderTop() {
    var sy = '';
    if (syncOn()) {
      var st = syncing ? 'busy' : S.sync.lastErr ? 'err' : 'ok';
      sy = '<button class="iconbtn sync ' + st + '" data-act="syncTap" aria-label="Sync">' + icon(syncing ? 'refresh' : S.sync.lastErr ? 'cloudoff' : 'cloud', syncing ? 'spin' : '') + '</button>';
    }
    $('#top').innerHTML = '<div><h1>' + esc(babyName()) + '</h1><div class="age">' + esc(ageText() || 'Tap settings to add birth date') + '</div></div>' +
      '<div class="hdr-btns">' + sy + '<button class="iconbtn" data-act="settings" aria-label="Settings">' + icon('gear') + '</button></div>';
  }
  function renderTabs() {
    var tabs = [['today', 'home', 'Today'], ['log', 'list', 'Log'], ['trends', 'chart', 'Trends'], ['health', 'pulse', 'Health']];
    $('#tabs').innerHTML = tabs.map(function (t) {
      return '<button class="' + (tab === t[0] ? 'on' : '') + '" data-act="tab" data-tab="' + t[0] + '"><span class="pill">' + icon(t[1]) + '</span>' + t[2] + '</button>';
    }).join('');
  }

  /* ---------- Today ---------- */
  function viewToday() {
    var h = '<div class="dash"><div class="dmain">';
    alerts().forEach(function (a) {
      h += '<div class="alert ' + a.level + '"' + (a.open ? ' data-act="openRef" data-ref="' + a.open + '"' : '') + '>' + icon(a.icon) +
        '<div style="flex:1"><b>' + esc(a.title) + '</b><p>' + esc(a.body) + '</p></div>' +
        (a.key ? '<button class="x" data-act="dismiss" data-key="' + esc(a.key) + '" aria-label="Dismiss">' + icon('x') + '</button>' : '') + '</div>';
    });
    h += timerCards();
    h += medsCard();
    h += pumpCard();

    // status tiles
    var now = Date.now();
    var lf = lastOf(['breast', 'bottle']), ld = lastOf(['diaper']), ls = lastOf(['sleep']);
    var s24 = stats(now - DAY, now);
    h += '<div class="tiles">';
    // feed
    var feedV = S.timers.breast ? 'Feeding now' : lf ? '<span data-ago="' + lf.s + '">' + ago(lf.s) + '</span>' : '—';
    var feedS = 'No feeds yet';
    if (lf) feedS = fmtTime(lf.s) + ' · ' + (lf.t === 'breast' ? (lf.d.last ? 'ended ' + (lf.d.last === 'L' ? 'left' : 'right') : 'breast') : 'bottle ' + fmtVol(lf.d.ml));
    if (lf && lf.r) {
      var grp = live(S.entries).filter(function (x) { return x.r === lf.r && (x.t === 'breast' || x.t === 'bottle'); });
      var gb = grp.filter(function (x) { return x.t === 'bottle'; })[0];
      if (grp.length > 1 && gb) feedS = fmtTime(Math.min.apply(null, grp.map(function (x) { return x.s; }))) + ' · breast + ' + fmtVol(gb.d.ml);
    }
    h += statTile('breast', 'Last feed', feedV, feedS, 'newFeed');
    // diaper
    h += statTile('diaper', 'Last diaper', ld ? '<span data-ago="' + ld.s + '">' + ago(ld.s) + '</span>' : '—',
      ld ? entryTitle(ld).replace('Diaper · ', '') + ' · ' + fmtTime(ld.s) : 'None logged', 'new:diaper');
    // sleep
    var sv, ss;
    if (S.timers.sleep) { sv = 'Asleep'; ss = 'since ' + fmtTime(S.timers.sleep.s); }
    else if (ls) { sv = '<span data-ago="' + (ls.e || ls.s) + '">' + ago(ls.e || ls.s) + '</span>'; ss = 'awake · ' + durTxt(s24.sleepSec) + ' slept / 24h'; }
    else { sv = '—'; ss = 'No sleep logged'; }
    h += statTile('sleep', S.timers.sleep ? 'Sleep' : 'Last woke', sv, ss, 'sleepTile');
    // reminder
    var nf = nextFeedAt();
    var rv = S.settings.rem.on ? (nf ? (nf > now ? fmtTime(nf) : 'Due now') : 'After 1st feed') : 'Off';
    var rs = S.settings.rem.on ? 'every ' + remLabel(S.settings.rem.mins).trim() + ' from start' : 'Tap to set up';
    h += '<button class="stat" style="' + tc('#5B5BD6') + '" data-act="reminder"><div class="k">' + icon(S.settings.rem.on ? 'bell' : 'belloff') + 'Next feed</div><div class="v num">' + rv + '</div><div class="s">' + rs + '</div></button>';
    h += '</div>';

    // quick add
    h += '<div class="sec-title">Log</div><div class="quick">';
    [['breast', 'newBreast'], ['bottle', 'new:bottle'], ['diaper', 'new:diaper'], ['sleep', 'newSleep'], ['pump', 'pumpTile'], ['temp', 'new:temp'], ['med', 'new:med'], ['growth', 'new:growth'], ['note', 'new:note']].forEach(function (q) {
      h += '<button class="tile" style="' + tcOf(q[0]) + '" data-act="' + q[1].split(':')[0] + '" data-type="' + (q[1].split(':')[1] || '') + '"><span class="badge">' + icon(T[q[0]].icon) + '</span>' + T[q[0]].short + '</button>';
    });
    h += '</div></div><div class="dside">';

    // last 24h
    h += '<div class="sec-title">Last 24 hours</div><div class="card"><div class="sumrow">' +
      sumCell(s24.feeds, 'feeds', s24.bottleMl ? fmtVol(s24.bottleMl) + ' bottle' : (s24.breast ? durTxt(s24.breastSec) + ' nursing' : '')) +
      sumCell(s24.wet, 'wet', '') + sumCell(s24.dirty, 'dirty', '') +
      sumCell(durTxt(s24.sleepSec), 'sleep', s24.pumpMl ? fmtVol(s24.pumpMl) + ' pumped' : '') + '</div></div>';

    // recent
    var rec = entries().slice(0, 6);
    h += '<div class="sec-title">Recent' + (rec.length ? '<button data-act="tab" data-tab="log">See all</button>' : '') + '</div>';
    h += rec.length ? '<div class="list">' + rec.map(entryRow).join('') + '</div>' : '<div class="empty">Nothing logged yet. Tap a button above to start.</div>';
    return h + '</div></div>';
  }
  function statTile(t, k, v, s, act) {
    return '<button class="stat" style="' + tcOf(t) + '" data-act="' + act.split(':')[0] + '" data-type="' + (act.split(':')[1] || '') + '"><div class="k">' + icon(T[t].icon) + esc(k) + '</div><div class="v num">' + v + '</div><div class="s">' + esc(s) + '</div></button>';
  }
  function sumCell(n, l, x) { return '<div><div class="n num">' + n + '</div><div class="l">' + l + '</div>' + (x ? '<div class="x2">' + esc(x) + '</div>' : '') + '</div>'; }

  function timerCards() {
    var h = '';
    var bt = S.timers.breast;
    if (bt) {
      var ss = sideSecs(bt), cur = curSide(bt);
      h += '<div class="card timer" style="' + tcOf('breast') + '"><div class="timer-head">' + (cur ? '<span class="dot"></span>' : '') +
        '<span class="ttl">' + (cur ? 'Breastfeeding' : 'Paused') + '</span><span class="muted small">started ' + fmtTime(bt.s) + '</span>' +
        '<span class="big num" id="bt-total">' + clock(ss.L + ss.R) + '</span></div>' +
        '<div class="sides">' +
        ['L', 'R'].map(function (sd) {
          var on = cur === sd;
          return '<button class="side ' + (on ? 'on' : '') + '" data-act="btSide" data-side="' + sd + '"><div class="lbl">' + (sd === 'L' ? 'Left' : 'Right') + '</div>' +
            '<div class="t num" id="bt-' + sd + '">' + clock(ss[sd]) + '</div><div class="hint">' + (on ? 'tap to pause' : cur ? 'tap to switch' : 'tap to resume') + '</div></button>';
        }).join('') + '</div>' +
        '<div class="row"><button class="btn ghost small" data-act="btDiscard">Discard</button><button class="btn small" data-act="btFinish">' + icon('check') + 'Done</button></div></div>';
    }
    var sl = S.timers.sleep;
    if (sl) {
      h += '<div class="card timer" style="' + tcOf('sleep') + '"><div class="timer-head"><span class="dot"></span><span class="ttl">Sleeping</span>' +
        '<span class="muted small">since ' + fmtTime(sl.s) + '</span><span class="big num" data-el="' + sl.s + '">' + clock((Date.now() - sl.s) / 1000) + '</span></div>' +
        '<div class="row"><button class="btn ghost small" data-act="slDiscard">Discard</button><button class="btn small" data-act="slFinish">' + icon('check') + 'Woke up</button></div></div>';
    }
    return h;
  }
  function entryRow(e) {
    var showBy = devicesUsed() > 1 && e.by;
    return '<button class="item" data-act="edit" data-id="' + e.id + '" style="' + tcOf(e.t) + '"><span class="badge">' + icon(T[e.t] ? T[e.t].icon : 'note') + '</span>' +
      '<div class="main"><div class="ttl">' + esc(entryTitle(e)) + '</div><div class="sub">' + esc(entrySub(e)) + '</div></div>' +
      '<div class="when num">' + (e.t === 'growth' ? fmtShortDate(e.s) : fmtTime(e.s)) + (showBy ? '<div class="by">' + esc(e.by) + '</div>' : '') + '</div></button>';
  }
  var _devCache = { n: 0, at: 0 };
  function devicesUsed() {
    if (Date.now() - _devCache.at < 2000) return _devCache.n;
    var set = {};
    S.entries.forEach(function (e) { if (!e.x && e.by) set[e.by] = 1; });
    _devCache = { n: Object.keys(set).length, at: Date.now() };
    return _devCache.n;
  }

  /* ---------- Log ---------- */
  function viewLog() {
    var filters = [['all', 'All'], ['feed', 'Feeds'], ['diaper', 'Diapers'], ['sleep', 'Sleep'], ['health', 'Health']];
    var h = '<div class="chips scroll" style="margin-top:4px">' + filters.map(function (f) {
      return '<button class="chip ' + (logFilter === f[0] ? 'on' : '') + '" data-act="logFilter" data-f="' + f[0] + '">' + f[1] + '</button>';
    }).join('') + '</div>';
    var all = entries().filter(function (e) { return logFilter === 'all' || (T[e.t] && T[e.t].group === logFilter); });
    var cutoff = dayStart(addDays(Date.now(), -(logDays - 1)));
    var shown = all.filter(function (e) { return e.s >= cutoff; });
    if (!all.length) return h + '<div class="empty">No entries yet.</div>';
    var groups = [], cur = null;
    shown.forEach(function (e) {
      var d = dayStart(e.s);
      if (!cur || cur.d !== d) { cur = { d: d, items: [] }; groups.push(cur); }
      cur.items.push(e);
    });
    groups.forEach(function (g) {
      var st = stats(g.d, addDays(g.d, 1));
      h += '<div class="dayhead"><b>' + fmtDay(g.d) + '</b><span>' + plural(st.feeds, 'feed') + ' · ' + st.wet + ' wet · ' + st.dirty + ' dirty · ' + durTxt(st.sleepSec) + ' sleep</span></div>';
      h += '<div class="list">' + g.items.map(entryRow).join('') + '</div>';
    });
    if (!shown.length) h += '<div class="empty">Nothing in the last ' + logDays + ' days.</div>';
    if (all.length > shown.length) h += '<button class="btn ghost" style="width:100%;margin-top:8px" data-act="logMore">Show older</button>';
    return h;
  }

  /* ---------- Trends ---------- */
  function dayBuckets(n) {
    var out = [], today = dayStart(Date.now()), dob = dobMs(), born = dob != null ? dayStart(dob) : null;
    for (var i = n - 1; i >= 0; i--) {
      var d = dayStart(addDays(today, -i)), e = dayStart(addDays(d, 1));
      if (born != null && d < born) continue;
      var st = stats(d, Math.min(e, Date.now()));
      st.d = d; st.partial = e > Date.now() || d === born;
      out.push(st);
    }
    if (!out.length) { var t = stats(today, Date.now()); t.d = today; t.partial = true; out.push(t); }
    return out;
  }
  function viewTrends() {
    var h = '<div class="trend-head"><div class="seg" style="margin-top:4px">' + [7, 14, 30].map(function (n) {
      return '<button class="' + (trendDays === n ? 'on' : '') + '" data-act="trendDays" data-n="' + n + '">' + n + ' days</button>';
    }).join('') + '</div></div><div class="tgrid">';
    var days = dayBuckets(trendDays);
    var full = days.filter(function (d) { return !d.partial; });
    var avgBase = full.length ? full : days;
    function avg(k) { var s = 0; avgBase.forEach(function (d) { s += d[k]; }); return avgBase.length ? s / avgBase.length : 0; }
    h += '<section class="tsec tfull"><div class="sec-title">Daily averages' + (full.length && full.length < days.length ? '<span class="tiny faint" style="text-transform:none;letter-spacing:0">full days only</span>' : '') + '</div>';
    h += '<div class="card"><div class="kpis">' +
      kpi(trim(avg('feeds'), 1), 'feeds') + kpi(trim(avg('wet'), 1), 'wet diapers') + kpi(trim(avg('dirty'), 1), 'dirty diapers') +
      kpi(trim(avg('sleepSec') / 3600, 1) + 'h', 'sleep') + kpi(fmtVol(avg('bottleMl')) || '0', 'bottle') + kpi(durTxt(avg('breastSec')), 'nursing') +
      '</div></div></section>';

    var labels = days.map(function (d) { return trendDays <= 7 ? new Date(d.d).toLocaleDateString([], { weekday: 'narrow' }) : new Date(d.d).getDate(); });
    h += '<section class="tsec tfull"><div class="sec-title">24-hour pattern</div><div class="card">' + patternChart(days) +
      '<div class="legend"><span><i style="background:' + T.sleep.color + '"></i>Sleep</span><span><i style="background:' + T.breast.color + '"></i>Breast</span><span><i style="background:' + T.bottle.color + '"></i>Bottle</span><span><i style="background:' + T.diaper.color + '"></i>Diaper</span></div></div></section>';
    h += '<section class="tsec"><div class="sec-title">Feeds per day</div><div class="card">' + barChart(days.map(function (d) { return [d.breast, d.bottle]; }), labels, [T.breast.color, T.bottle.color], function (v) { return v; }) +
      '<div class="legend"><span><i style="background:' + T.breast.color + '"></i>Breast</span><span><i style="background:' + T.bottle.color + '"></i>Bottle</span></div></div></section>';
    h += '<section class="tsec"><div class="sec-title">Diapers per day</div><div class="card">' + barChart(days.map(function (d) { return [d.wet, d.dirty]; }), labels, ['#E9B949', '#A8742A'], function (v) { return v; }, true) +
      '<div class="legend"><span><i style="background:#E9B949"></i>Wet</span><span><i style="background:#A8742A"></i>Dirty</span></div></div></section>';
    h += '<section class="tsec"><div class="sec-title">Sleep per day</div><div class="card">' + barChart(days.map(function (d) { return [d.sleepSec / 3600]; }), labels, [T.sleep.color], function (v) { return trim(v, 1) + 'h'; }) + '</div></section>';
    if (days.some(function (d) { return d.bottleMl > 0; })) {
      h += '<section class="tsec"><div class="sec-title">Bottle volume per day</div><div class="card">' + barChart(days.map(function (d) { return [volIn(d.bottleMl)]; }), labels, [T.bottle.color], function (v) { return trim(v, 1); }) +
        '<div class="legend"><span>' + volUnit() + '</span></div></div></section>';
    }
    if (days.some(function (d) { return d.pumpMl > 0; })) {
      h += '<section class="tsec"><div class="sec-title">Pumped per day</div><div class="card">' + barChart(days.map(function (d) { return [volIn(d.pumpMl)]; }), labels, [T.pump.color], function (v) { return trim(v, 1); }) +
        '<div class="legend"><span>' + volUnit() + '</span></div></div></section>';
    }
    return h + '</div>';
  }
  function kpi(n, l) { return '<div class="kpi"><div class="n num">' + n + '</div><div class="l">' + l + '</div></div>'; }

  function barChart(rows, labels, colors, fmt, grouped) {
    var W = chartW('half'), H = isWide() ? 170 : 150, padL = 26, padB = 18, padT = 14;
    var n = rows.length;
    var max = 0;
    rows.forEach(function (r) { var t = grouped ? Math.max.apply(null, r) : r.reduce(function (a, b) { return a + b; }, 0); if (t > max) max = t; });
    if (max <= 0) max = 1;
    var nice = niceMax(max);
    var cw = (W - padL) / n, bw = Math.min(26, cw * 0.62);
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '">';
    for (var g = 0; g <= 2; g++) {
      var gv = nice * g / 2, gy = H - padB - (H - padB - padT) * g / 2;
      s += '<line class="grid" x1="' + padL + '" x2="' + W + '" y1="' + gy + '" y2="' + gy + '"/><text x="0" y="' + (gy + 3) + '">' + trim(gv, 1) + '</text>';
    }
    rows.forEach(function (r, i) {
      var x = padL + cw * i + (cw - bw) / 2, y = H - padB, tot = 0;
      if (grouped) {
        var sub = bw / r.length;
        r.forEach(function (v, j) {
          var hh = (H - padB - padT) * v / nice;
          if (v > 0) s += '<rect x="' + (x + sub * j + 0.5) + '" y="' + (y - hh) + '" width="' + (sub - 1) + '" height="' + hh + '" rx="2.5" fill="' + colors[j] + '"/>';
        });
        tot = Math.max.apply(null, r);
      } else {
        r.forEach(function (v, j) {
          var hh = (H - padB - padT) * v / nice;
          if (v > 0) { s += '<rect x="' + x + '" y="' + (y - hh) + '" width="' + bw + '" height="' + hh + '" rx="' + (j === r.length - 1 ? 3 : 0) + '" fill="' + colors[j] + '"/>'; y -= hh; }
        });
        tot = r.reduce(function (a, b) { return a + b; }, 0);
      }
      if (n <= 14 && tot > 0) {
        var ty = H - padB - (H - padB - padT) * tot / nice - 4;
        s += '<text x="' + (padL + cw * i + cw / 2) + '" y="' + ty + '" text-anchor="middle">' + fmt(tot) + '</text>';
      }
      if (n <= 14 || i % 3 === (n - 1) % 3) s += '<text x="' + (padL + cw * i + cw / 2) + '" y="' + (H - 4) + '" text-anchor="middle">' + labels[i] + '</text>';
    });
    return s + '</svg>';
  }
  function niceStep(v) {
    var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p;
    return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
  }
  function niceMax(v) {
    var p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p;
    var n = m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10;
    return n * p;
  }
  function patternChart(days) {
    var rowH = days.length > 14 ? (isWide() ? 12 : 9) : (isWide() ? 20 : 16), gap = days.length > 14 ? 3 : 5, padL = 46, W = chartW('full'), padT = 14;
    var H = padT + days.length * (rowH + gap) + 4;
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '">';
    var cw = W - padL - 4;
    [0, 6, 12, 18, 24].forEach(function (hr) {
      var x = padL + cw * hr / 24;
      s += '<line class="grid" x1="' + x + '" x2="' + x + '" y1="' + (padT - 2) + '" y2="' + (H - 2) + '"/>';
      s += '<text x="' + x + '" y="9" text-anchor="' + (hr === 0 ? 'start' : hr === 24 ? 'end' : 'middle') + '">' + ['12a', '6a', '12p', '6p', '12a'][hr / 6] + '</text>';
    });
    var list = live(S.entries);
    var sleeps = list.filter(function (e) { return e.t === 'sleep'; }).map(function (e) { return [e.s, e.e || e.s]; });
    if (S.timers.sleep) sleeps.push([S.timers.sleep.s, Date.now()]);
    days.slice().reverse().forEach(function (d, i) {
      var y = padT + i * (rowH + gap), d0 = d.d, d1 = dayStart(addDays(d0, 1)), span = d1 - d0;
      s += '<text x="0" y="' + (y + rowH / 2 + 3.5) + '">' + (dayDiff(Date.now(), d0) === 0 ? 'Today' : new Date(d0).toLocaleDateString([], { month: 'numeric', day: 'numeric' })) + '</text>';
      s += '<rect x="' + padL + '" y="' + y + '" width="' + cw + '" height="' + rowH + '" rx="3" style="fill:var(--surface2)"/>';
      sleeps.forEach(function (p) {
        var a = Math.max(p[0], d0), b = Math.min(p[1], d1);
        if (b > a) s += '<rect x="' + (padL + cw * (a - d0) / span) + '" y="' + y + '" width="' + Math.max(1.5, cw * (b - a) / span) + '" height="' + rowH + '" rx="2" fill="' + hexA(T.sleep.color, 0.75) + '"/>';
      });
      list.forEach(function (e) {
        if (e.s < d0 || e.s >= d1) return;
        var x = padL + cw * (e.s - d0) / span;
        if (e.t === 'breast' || e.t === 'bottle') s += '<circle cx="' + x + '" cy="' + (y + rowH / 2) + '" r="' + (rowH > 10 ? 3.6 : 2.6) + '" fill="' + T[e.t].color + '" style="stroke:var(--surface)" stroke-width="1"/>';
        else if (e.t === 'diaper') s += '<rect x="' + (x - 1) + '" y="' + (y + rowH - 3) + '" width="2" height="3" fill="' + T.diaper.color + '"/>';
      });
    });
    return s + '</svg>';
  }

  /* ---------- Health ---------- */
  function viewHealth() {
    var h = '<div class="health-head"><button class="btn" style="width:100%;margin-top:4px" data-act="summary">' + icon('share') + 'Share summary for the pediatrician</button></div><div class="hgrid">';

    // to-dos
    var todos = live(S.todos).sort(function (a, b) { return (a.done - b.done) || ((a.due || '9') < (b.due || '9') ? -1 : 1); });
    h += (/class="hgrid">$/.test(h) ? '' : '</section>') + '<section class="hsec"><div class="sec-title">To-dos<button data-act="newTodo">Add</button></div>';
    h += todos.length ? '<div class="list">' + todos.map(function (t) {
      var due = t.due ? fromInput(t.due) : null;
      return '<div class="item ' + (t.done ? 'done' : '') + '"><button class="check ' + (t.done ? 'on' : '') + '" data-act="toggleTodo" data-id="' + t.id + '">' + (t.done ? icon('check') : '') + '</button>' +
        '<button class="main" style="text-align:left" data-act="editTodo" data-id="' + t.id + '"><div class="ttl">' + esc(t.text) + '</div><div class="sub">' + [due ? 'Due ' + fmtDate(due) : '', t.rem && !t.done ? 'Reminder ' + fmtWhen(t.rem) : '', t.note ? esc(t.note) : ''].filter(Boolean).join(' · ') + '</div></button></div>';
    }).join('') + '</div>' : '<div class="empty">No to-dos.</div>';

    // questions
    var qs = live(S.questions).sort(function (a, b) { return (a.done - b.done) || (b.created - a.created); });
    h += (/class="hgrid">$/.test(h) ? '' : '</section>') + '<section class="hsec"><div class="sec-title">Questions for the doctor<button data-act="newQuestion">Add</button></div>';
    h += qs.length ? '<div class="list">' + qs.map(function (q) {
      return '<div class="item ' + (q.done ? 'done' : '') + '"><button class="check ' + (q.done ? 'on' : '') + '" data-act="toggleQ" data-id="' + q.id + '">' + (q.done ? icon('check') : '') + '</button>' +
        '<button class="main" style="text-align:left" data-act="editQ" data-id="' + q.id + '"><div class="ttl">' + esc(q.text) + '</div>' + (q.answer ? '<div class="sub">' + esc(q.answer) + '</div>' : '') + '</button></div>';
    }).join('') + '</div>' : '<div class="empty">Jot questions here as they come up, so nothing gets forgotten at the visit.</div>';

    // appointments
    var now = Date.now();
    var ap = live(S.appts).sort(function (a, b) { return a.ts - b.ts; });
    var up = ap.filter(function (a) { return !a.done && a.ts >= now - 6 * HOUR; }), past = ap.filter(function (a) { return a.done || a.ts < now - 6 * HOUR; }).reverse();
    h += (/class="hgrid">$/.test(h) ? '' : '</section>') + '<section class="hsec"><div class="sec-title">Appointments<button data-act="newAppt">Add</button></div>';
    if (up.length || past.length) {
      h += '<div class="list">' + up.concat(past.slice(0, 4)).map(function (a) {
        return '<button class="item ' + (a.done || a.ts < now - 6 * HOUR ? 'done' : '') + '" style="' + tcOf('appt') + '" data-act="editAppt" data-id="' + a.id + '"><span class="badge">' + icon('cal') + '</span>' +
          '<div class="main"><div class="ttl">' + esc(a.title || 'Appointment') + '</div><div class="sub">' + esc([a.where, a.notes].filter(Boolean).join(' · ')) + '</div></div>' +
          '<div class="when">' + fmtDay(a.ts) + '<div class="by">' + fmtTime(a.ts) + '</div></div></button>';
      }).join('') + '</div>';
    } else h += '<div class="empty">No appointments yet.</div>';
    var dob = dobMs();
    if (dob) {
      var cks = CHECKUPS.map(function (c) { return { l: c[0], at: addDays(dayStart(dob), c[1]) }; });
      var nextI = 0;
      while (nextI < cks.length - 1 && cks[nextI].at < dayStart(now) - 3 * DAY) nextI++;
      var showCk = showAllCheckups ? cks : cks.slice(nextI, nextI + 3);
      h += '<div class="card"><div class="flabel" style="margin:0 0 4px">Typical well-baby checkups (AAP schedule)</div>';
      showCk.forEach(function (c) {
        var isPast = c.at < dayStart(now) - 3 * DAY;
        h += '<div class="setrow" style="padding:9px 0' + (isPast ? ';opacity:.45' : '') + '"><span>' + c.l + '</span><span class="muted small">around ' + fmtDate(c.at) + '</span></div>';
      });
      h += '<button class="linkbtn small" style="margin-top:6px" data-act="toggleCk">' + (showAllCheckups ? 'Show fewer' : 'Show full schedule') + '</button></div>';
    }

    // growth
    var gr = growthPoints();
    h += (/class="hgrid">$/.test(h) ? '' : '</section>') + '<section class="hsec"><div class="sec-title">Growth<button data-act="new" data-type="growth">Add</button></div>';
    if (gr.length) {
      var lastW = gr.filter(function (p) { return p.g; }).slice(-1)[0];
      var bw = S.baby.bw;
      h += '<div class="card">';
      if (lastW) {
        h += '<div style="display:flex;justify-content:space-between;align-items:baseline"><div><div class="flabel" style="margin:0">Latest weight</div><div style="font-size:22px;font-weight:650">' + fmtWt(lastW.g) + '</div></div>' +
          '<div class="muted small" style="text-align:right">' + fmtDate(lastW.s) + (bw && !lastW.birth ? '<br>' + (lastW.g >= bw ? '+' : '−') + trim(Math.abs(lastW.g - bw) / bw * 100, 1) + '% vs birth' : '') + '</div></div>';
        if (gr.filter(function (p) { return p.g; }).length > 1) h += weightChart(gr.filter(function (p) { return p.g; }));
      }
      h += '</div><div class="list">' + gr.slice().reverse().map(function (p) {
        if (p.birth) return '<div class="item" style="' + tcOf('growth') + '"><span class="badge">' + icon('growth') + '</span><div class="main"><div class="ttl">Birth</div><div class="sub">' + fmtWt(p.g) + '</div></div><div class="when">' + fmtShortDate(p.s) + '</div></div>';
        return entryRow(p.e);
      }).join('') + '</div>';
    } else h += '<div class="empty">Log weight, length and head size after each checkup.</div>';

    // vaccines
    var vx = live(S.vaccines).sort(function (a, b) { return fromInput(b.date) - fromInput(a.date); });
    h += (/class="hgrid">$/.test(h) ? '' : '</section>') + '<section class="hsec"><div class="sec-title">Vaccines<button data-act="newVaccine">Add</button></div>';
    h += vx.length ? '<div class="list">' + vx.map(function (v) {
      return '<button class="item" style="' + tcOf('vaccine') + '" data-act="editVaccine" data-id="' + v.id + '"><span class="badge">' + icon('syringe') + '</span><div class="main"><div class="ttl">' + esc(v.name) + (v.dose ? ' · dose ' + esc(v.dose) : '') + '</div><div class="sub">' + esc(v.notes || '') + '</div></div><div class="when">' + fmtDate(fromInput(v.date)) + '</div></button>';
    }).join('') + '</div>' : '<div class="empty">Record each shot from the visit paperwork.</div>';

    // meds
    var meds = live(S.entries).filter(function (e) { return e.t === 'med'; }).sort(function (a, b) { return b.s - a.s; });
    h += (/class="hgrid">$/.test(h) ? '' : '</section>') + '<section class="hsec"><div class="sec-title">Medicines<span class="sec-btns"><button data-act="rxNew">Add schedule</button><button data-act="new" data-type="med">Log</button></span></div>';
    var rxs = live(S.rx).sort(function (a, b) { return (a.active === false) - (b.active === false) || (a.name < b.name ? -1 : 1); });
    if (rxs.length) {
      var todayDoses = rxDoses(now);
      h += '<div class="list">' + rxs.map(function (rx) {
        var mine = todayDoses.filter(function (d) { return d.rx.id === rx.id; }), given = mine.filter(function (d) { return d.done; }).length;
        var ended = rx.end && dayStart(addDays(fromInput(rx.end), 1)) <= dayStart(now);
        var sub = rxTimes(rx).map(function (t) { return fmtMinutes(hm(t)).replace(':00', ''); }).join(', ') +
          (rx.end ? ' · ' + (ended ? 'ended ' : 'until ') + fmtShortDate(fromInput(rx.end)) : ' · ongoing') +
          (mine.length ? ' · ' + given + ' of ' + mine.length + ' given today' : '');
        return '<button class="item' + (rx.active === false || ended ? ' done' : '') + '" style="' + tcOf('med') + '" data-act="rxEdit" data-id="' + rx.id + '"><span class="badge">' + icon('clock') + '</span>' +
          '<div class="main"><div class="ttl">' + esc(rxLabel(rx)) + '</div><div class="sub">' + esc(sub) + '</div></div>' + icon('chevron') + '</button>';
      }).join('') + '</div>';
    } else h += '<div class="empty" style="padding:14px 10px">Prescribed something? Add a schedule and Baby Log will list the doses still due each day in your check-ins.</div>';
    if (meds.length) {
      var byName = {};
      meds.forEach(function (m) { var k = (m.d.name || 'Medicine').trim(); if (!byName[k]) byName[k] = { last: m, n7: 0 }; if (now - m.s < 7 * DAY) byName[k].n7++; });
      h += '<div class="flabel" style="margin:12px 4px 6px">Recently given</div><div class="list">' + Object.keys(byName).map(function (k) {
        var b = byName[k];
        return '<button class="item" style="' + tcOf('med') + '" data-act="newMedAgain" data-name="' + esc(k) + '" data-dose="' + esc(b.last.d.dose || '') + '"><span class="badge">' + icon('pill') + '</span><div class="main"><div class="ttl">' + esc(k) + '</div><div class="sub">Last: ' + fmtWhen(b.last.s) + ' · ' + b.n7 + '× this week</div></div><div class="when linkbtn">Log again</div></button>';
      }).join('') + '</div>';
    } else if (!rxs.length) h += '<div class="empty">No medicines logged.</div>';
    return h + '</section></div>';
  }
  function growthPoints() {
    var pts = live(S.entries).filter(function (e) { return e.t === 'growth'; }).map(function (e) { return { s: e.s, g: e.d.g, e: e }; });
    var dob = dobMs();
    if (S.baby.bw && dob) pts.push({ s: dob, g: S.baby.bw, birth: true });
    return pts.sort(function (a, b) { return a.s - b.s; });
  }
  function weightChart(pts) {
    var W = chartW('col'), H = isWide() ? 170 : 140, padL = 34, padB = 18, padT = 10;
    var vals = pts.map(function (p) { return U().w === 'kg' ? p.g / 1000 : p.g / OZ_G / 16; });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var spread = Math.max(mx - mn, U().w === 'kg' ? 0.2 : 0.5);
    mn -= spread * 0.15; mx += spread * 0.15;
    var t0 = pts[0].s, t1 = Math.max(pts[pts.length - 1].s, t0 + DAY);
    function X(t) { return padL + (W - padL - 6) * (t - t0) / (t1 - t0); }
    function Y(v) { return padT + (H - padB - padT) * (1 - (v - mn) / (mx - mn)); }
    var s = '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" style="margin-top:10px">';
    var stepV = niceStep((mx - mn) / 3), dec = stepV < 0.1 ? 2 : stepV < 1 ? 1 : 0;
    for (var gv = Math.ceil(mn / stepV) * stepV; gv <= mx + 1e-9; gv += stepV) { var gy = Y(gv); s += '<line class="grid" x1="' + padL + '" x2="' + W + '" y1="' + gy + '" y2="' + gy + '"/><text x="0" y="' + (gy + 3) + '">' + gv.toFixed(dec) + '</text>'; }
    s += '<text x="' + (W - 4) + '" y="' + (padT - 1) + '" text-anchor="end">' + (U().w === 'kg' ? 'kg' : 'lb') + '</text>';
    var path = pts.map(function (p, i) { return (i ? 'L' : 'M') + X(p.s).toFixed(1) + ' ' + Y(vals[i]).toFixed(1); }).join(' ');
    s += '<path d="' + path + '" fill="none" stroke="' + T.growth.color + '" stroke-width="2.5" stroke-linejoin="round"/>';
    pts.forEach(function (p, i) { s += '<circle cx="' + X(p.s) + '" cy="' + Y(vals[i]) + '" r="3.5" fill="' + T.growth.color + '" style="stroke:var(--surface)" stroke-width="1.5"/>'; });
    s += '<text x="' + padL + '" y="' + (H - 3) + '">' + fmtShortDate(t0) + '</text><text x="' + (W - 4) + '" y="' + (H - 3) + '" text-anchor="end">' + fmtShortDate(t1) + '</text>';
    return s + '</svg>';
  }

  /* ================= live ticking ================= */
  function tick() {
    var now = Date.now();
    $$('[data-ago]').forEach(function (el) { el.textContent = ago(+el.getAttribute('data-ago')); });
    $$('[data-el]').forEach(function (el) { el.textContent = clock((now - +el.getAttribute('data-el')) / 1000); });
    $$('[data-until]').forEach(function (el) { el.textContent = durTxt(Math.max(60, +el.getAttribute('data-until') - now) / 1000); });
    var bt = S.timers.breast;
    if (bt) {
      var ss = sideSecs(bt);
      var a = $('#bt-L'), b = $('#bt-R'), c = $('#bt-total');
      if (a) a.textContent = clock(ss.L);
      if (b) b.textContent = clock(ss.R);
      if (c) c.textContent = clock(ss.L + ss.R);
    }
  }

  /* ================= sheet / dialog / toast ================= */
  var sheetCtx = null;
  function openSheet(html, ctx) {
    var el = $('#sheet');
    el.innerHTML = '<div class="scrim" data-act="closeSheet"></div><div class="panel" role="dialog"><div class="grab"></div>' + html + '</div>';
    sheetCtx = ctx || {};
    $('#toast').classList.remove('show');
    void el.offsetWidth;
    el.classList.add('open');
  }
  function closeSheet() {
    var el = $('#sheet');
    el.classList.remove('open');
    sheetCtx = null;
    setTimeout(function () { if (!el.classList.contains('open')) el.innerHTML = ''; }, 260);
  }
  function sheetHead(title, typeKey) {
    var meta = T[typeKey] || EXTRA[typeKey];
    return '<div class="sheet-head">' + (meta ? '<span class="badge" style="' + tc(meta.color) + '">' + icon(meta.icon) + '</span>' : '') + '<h2>' + esc(title) + '</h2>' +
      '<button class="iconbtn" data-act="closeSheet" aria-label="Close">' + icon('x') + '</button></div>';
  }
  var dialogResolve = null;
  function ask(title, body, ok, danger) {
    return new Promise(function (res) {
      dialogResolve = res;
      var el = $('#dialog');
      el.innerHTML = '<div class="box"><h3>' + esc(title) + '</h3><p>' + esc(body || '') + '</p><div class="btns"><button class="btn ghost" data-act="dlgNo">Cancel</button><button class="btn ' + (danger ? 'danger' : '') + '" style="' + (danger ? 'flex:1' : '') + '" data-act="dlgYes">' + esc(ok || 'OK') + '</button></div></div>';
      el.classList.add('open');
    });
  }
  function closeDialog(v) { $('#dialog').classList.remove('open'); var r = dialogResolve; dialogResolve = null; if (r) r(v); }
  var toastTimer = null, toastFn = null;
  function toast(msg, label, fn) {
    var el = $('#toast');
    el.innerHTML = '<span>' + esc(msg) + '</span>' + (label ? '<button data-act="toastAct">' + esc(label) + '</button>' : '');
    toastFn = fn || null;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); toastFn = null; }, label ? 5000 : 2600);
  }
  function haptic() {
    try { if (A) A.haptic(); else if (navigator.vibrate) navigator.vibrate(8); } catch (e) { }
  }
  function shareText(text, subject) {
    if (A) { A.share(text, subject); return; }
    if (navigator.share) { navigator.share({ title: subject, text: text }).catch(function () { }); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('Copied to clipboard'); }, function () { toast('Could not copy'); });
    else toast('Sharing is not available here');
  }
  /* Web: hand a file to the share sheet (iPhone: Save to Files, AirDrop, Mail…) or download it. */
  function saveFileWeb(text, name, mime, preferShare) {
    var blob = new Blob([text], { type: mime });
    var file = null;
    try { file = new File([blob], name, { type: mime }); } catch (e) { file = null; }
    if (preferShare && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      return navigator.share({ files: [file], title: name }).then(function () { return true; }, function (e) { return e && e.name === 'AbortError' ? false : download(); });
    }
    return Promise.resolve(download());
    function download() {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      return true;
    }
  }

  /* ================= form helpers ================= */
  function timeField(name, label, ms, dateOnly) {
    var chips = dateOnly ? '' : '<div class="timechips">' + [['Now', 0], ['5m ago', 5], ['15m ago', 15], ['30m ago', 30], ['1h ago', 60], ['2h ago', 120]].map(function (c) {
      return '<button class="chip" data-act="tshift" data-f="' + name + '" data-m="' + c[1] + '">' + c[0] + '</button>';
    }).join('') + '</div>';
    return '<div class="field"><label>' + label + '</label><input class="input" type="' + (dateOnly ? 'date' : 'datetime-local') + '" name="' + name + '" value="' + (ms ? (dateOnly ? toDateInput(ms) : toInput(ms)) : '') + '">' + chips + '</div>';
  }
  function stepper(name, label, val, step, min, unit, max) {
    return '<div class="field"><label>' + label + (unit ? ' (' + unit + ')' : '') + '</label><div class="step" data-step="' + step + '" data-min="' + (min || 0) + '"' + (max ? ' data-max="' + max + '"' : '') + '>' +
      '<button data-act="stepdn" type="button">−</button><input type="number" inputmode="decimal" step="any" name="' + name + '" value="' + (val == null || val === '' ? '' : val) + '"><button data-act="stepup" type="button">+</button></div></div>';
  }
  function seg(name, label, opts, val) {
    return '<div class="field">' + (label ? '<label>' + label + '</label>' : '') + '<div class="seg" data-name="' + name + '" data-value="' + esc(val || '') + '">' +
      opts.map(function (o) { return '<button type="button" class="' + (o[0] === val ? 'on' : '') + '" data-act="seg" data-v="' + esc(o[0]) + '">' + esc(o[1]) + '</button>'; }).join('') + '</div></div>';
  }
  function textField(name, label, val, ph, list, type) {
    return '<div class="field"><label>' + label + '</label><input class="input" type="' + (type || 'text') + '" name="' + name + '" value="' + esc(val || '') + '" placeholder="' + esc(ph || '') + '"' + (list ? ' list="dl-' + name + '"' : '') + ' autocomplete="off">' +
      (list ? '<datalist id="dl-' + name + '">' + list.map(function (x) { return '<option value="' + esc(x) + '">'; }).join('') + '</datalist>' : '') + '</div>';
  }
  function noteField(val, label) { return '<div class="field"><label>' + (label || 'Note') + '</label><textarea class="input" name="n" placeholder="Optional">' + esc(val || '') + '</textarea></div>'; }
  function saveBtns(canDelete) {
    return '<div class="btns">' + (canDelete ? '<button class="btn danger" data-act="sheetDelete" aria-label="Delete">' + icon('trash') + '</button>' : '') + '<button class="btn" data-act="sheetSave">Save</button></div>';
  }
  function fv(name) { var el = $('#sheet [name="' + name + '"]'); return el ? el.value.trim() : ''; }
  function fnum(name) { var v = fv(name).replace(',', '.'); return v === '' ? null : +v; }
  function segVal(name) { var el = $('#sheet .seg[data-name="' + name + '"]'); return el ? el.getAttribute('data-value') : ''; }

  /* ================= entry editor ================= */
  function newEntry(t, preset, at) {
    var e = { id: uid(), t: t, s: Date.now(), d: {} };
    if (t === 'bottle') { var lb = lastOf(['bottle']); e.d = { ml: lb ? lb.d.ml : (U().v === 'ml' ? 60 : 2 * OZ_ML), milk: lb ? lb.d.milk : 'breast' }; }
    if (t === 'diaper') e.d = { pee: true, poo: false };
    if (t === 'temp') e.d = { method: 'Rectal' };
    if (t === 'sleep') { e.s = Date.now() - HOUR; e.e = Date.now(); }
    if (t === 'breast') { e.d = { l: 600, r: 600, last: 'R' }; e.s = Date.now() - 20 * MIN; }
    if (t === 'pump') e.d = { min: 15 };
    if (preset) Object.assign(e.d, preset);
    if (at) e.s = at;
    openEntry(e, true);
  }
  function openEntry(e, isNew) {
    var d = e.d || {}, h = sheetHead((isNew ? '' : 'Edit ') + T[e.t].label.toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }), e.t);
    switch (e.t) {
      case 'breast':
        h += timeField('s', 'Started', e.s) +
          '<div class="row">' + stepper('l', 'Left', Math.round((d.l || 0) / 60), 1, 0, 'min') + stepper('r', 'Right', Math.round((d.r || 0) / 60), 1, 0, 'min') + '</div>' +
          seg('last', 'Ended on', [['L', 'Left'], ['R', 'Right']], d.last || 'R') + noteField(e.n);
        break;
      case 'bottle':
        var q = U().v === 'ml' ? [30, 60, 90, 120, 150] : [1, 2, 3, 4, 5];
        h += timeField('s', 'Time', e.s) + stepper('ml', 'Amount', d.ml != null ? volIn(d.ml) : '', U().v === 'ml' ? 10 : 0.5, 0, volUnit()) +
          '<div class="chips" style="margin:-6px 0 14px">' + q.map(function (x) { return '<button class="chip" data-act="setNum" data-f="ml" data-v="' + x + '">' + x + ' ' + volUnit() + '</button>'; }).join('') + '</div>' +
          seg('milk', 'Milk', [['breast', 'Breast milk'], ['formula', 'Formula'], ['mixed', 'Mixed']], d.milk || 'breast') + noteField(e.n);
        break;
      case 'diaper':
        h += timeField('s', 'Time', e.s) +
          '<div class="field"><div class="toggles" style="' + tcOf('diaper') + '">' +
          '<button class="tog ' + (d.pee ? 'on' : '') + '" data-act="tog" data-name="pee">Wet</button><button class="tog ' + (d.poo ? 'on' : '') + '" data-act="tog" data-name="poo">Dirty</button></div></div>' +
          '<div class="field" id="stoolField"><label>Poop color (optional)</label><div class="chips">' + STOOL.map(function (c) {
            return '<button class="chip ' + (d.color === c.k ? 'on' : '') + '" data-act="stool" data-v="' + c.k + '"><span class="sw" style="background:' + c.c + '"></span>' + c.label + '</button>';
          }).join('') + '</div><div class="hint warn" id="stoolWarn"' + (stoolOf(d.color) && stoolOf(d.color).flag ? '' : ' hidden') + '>Pale/white/gray poop or blood: call your pediatrician.</div></div>' + noteField(e.n);
        break;
      case 'sleep':
        h += timeField('s', 'Fell asleep', e.s) + timeField('e', 'Woke up', e.e || Date.now()) + noteField(e.n);
        break;
      case 'pump':
        h += timeField('s', 'Time', e.s) + '<div class="row">' + stepper('l', 'Left', d.l != null ? volIn(d.l) : '', U().v === 'ml' ? 5 : 0.25, 0, volUnit()) + stepper('r', 'Right', d.r != null ? volIn(d.r) : '', U().v === 'ml' ? 5 : 0.25, 0, volUnit()) + '</div>' +
          stepper('min', 'Duration', d.min || '', 5, 0, 'min') + noteField(e.n);
        break;
      case 'temp':
        h += timeField('s', 'Time', e.s) + stepper('c', 'Temperature', d.c != null ? cToDisp(d.c) : '', U().t === 'C' ? 0.1 : 0.1, 0, U().t === 'C' ? '°C' : '°F') +
          seg('method', 'Method', [['Rectal', 'Rectal'], ['Armpit', 'Armpit'], ['Forehead', 'Forehead'], ['Ear', 'Ear']], d.method || 'Rectal') +
          '<div class="hint" style="margin:-6px 2px 14px">Under 3 months, a rectal reading is the most accurate. 100.4 °F (38 °C) or higher counts as a fever.</div>' + noteField(e.n);
        break;
      case 'med':
        h += timeField('s', 'Time given', e.s) + textField('name', 'Medicine', d.name, 'e.g. Vitamin D drops', medNames()) + textField('dose', 'Dose', d.dose, 'As directed by your pediatrician') + noteField(e.n);
        break;
      case 'growth':
        var wl = '', wo = '', wk = '';
        if (d.g) { if (U().w === 'kg') wk = trim(d.g / 1000, 3); else { var tot = d.g / OZ_G; wl = Math.floor(tot / 16); wo = trim(tot - wl * 16, 1); } }
        h += timeField('s', 'Date', e.s, true) +
          (U().w === 'kg' ? stepper('wk', 'Weight', wk, 0.01, 0, 'kg') : '<div class="row">' + stepper('wl', 'Weight', wl, 1, 0, 'lb') + stepper('wo', '&nbsp;', wo, 0.5, 0, 'oz') + '</div>') +
          '<div class="row">' + stepper('cm', 'Length', d.cm ? (U().l === 'cm' ? trim(d.cm, 1) : trim(d.cm / IN_CM, 2)) : '', U().l === 'cm' ? 0.5 : 0.25, 0, U().l) +
          stepper('hc', 'Head', d.hc ? (U().l === 'cm' ? trim(d.hc, 1) : trim(d.hc / IN_CM, 2)) : '', U().l === 'cm' ? 0.5 : 0.25, 0, U().l) + '</div>' +
          seg('where', 'Measured at', [['Doctor', 'Doctor visit'], ['Home', 'Home']], d.where || 'Doctor') + noteField(e.n);
        break;
      case 'note':
        h += timeField('s', 'Time', e.s) + '<div class="field"><label>Tags</label><div class="chips">' + NOTE_TAGS.map(function (t) {
          return '<button class="chip ' + ((d.tags || []).indexOf(t) >= 0 ? 'on' : '') + '" data-act="chipTog" data-v="' + esc(t) + '">' + esc(t) + '</button>';
        }).join('') + '</div></div>' + noteField(e.n, 'Details');
        break;
    }
    h += saveBtns(!isNew);
    openSheet(h, { kind: 'entry', item: e, isNew: isNew });
  }
  function medNames() {
    var set = {};
    S.entries.forEach(function (e) { if (!e.x && e.t === 'med' && e.d.name) set[e.d.name] = 1; });
    var l = Object.keys(set);
    if (l.indexOf('Vitamin D drops') < 0) l.push('Vitamin D drops');
    return l;
  }
  function saveEntry() {
    var e = JSON.parse(JSON.stringify(sheetCtx.item)), d = e.d || {};
    var s = fromInput(fv('s'));
    if (isNaN(s)) { toast('Pick a time'); return; }
    if (e.t === 'growth') s = Math.min(s + 12 * HOUR, Date.now());
    if (s > Date.now() + 5 * MIN) { toast('That time is in the future'); return; }
    e.s = s;
    e.n = fv('n');
    switch (e.t) {
      case 'breast':
        var lm = fnum('l') || 0, rm = fnum('r') || 0;
        var ol = sheetCtx.item.d.l || 0, or = sheetCtx.item.d.r || 0;
        d.l = Math.round(ol / 60) === lm ? ol : lm * 60;
        d.r = Math.round(or / 60) === rm ? or : rm * 60;
        if (d.l + d.r <= 0) { toast('Add minutes for at least one side'); return; }
        d.last = segVal('last') || 'R';
        e.e = e.s + (d.l + d.r) * 1000;
        break;
      case 'bottle':
        var a = fnum('ml');
        if (!a || a <= 0) { toast('Enter an amount'); return; }
        d.ml = volOut(a);
        d.milk = segVal('milk');
        break;
      case 'diaper':
        d.pee = !!$('#sheet .tog[data-name="pee"].on');
        d.poo = !!$('#sheet .tog[data-name="poo"].on');
        var ch = $('#sheet [data-act="stool"].on');
        d.color = ch ? ch.getAttribute('data-v') : '';
        if (d.color && !d.poo) d.poo = true;
        if (!d.pee && !d.poo) { toast('Choose wet and/or dirty'); return; }
        break;
      case 'sleep':
        var en = fromInput(fv('e'));
        if (isNaN(en) || en <= e.s) { toast('Wake time must be after the start'); return; }
        if (en > Date.now() + 5 * MIN) { toast('Wake time is in the future'); return; }
        if (en - e.s > 16 * HOUR) { toast('That is over 16 hours. Check the times'); return; }
        e.e = en;
        break;
      case 'pump':
        var pl = fnum('l'), pr = fnum('r');
        if (!pl && !pr) { toast('Enter an amount'); return; }
        d.l = pl ? volOut(pl) : 0; d.r = pr ? volOut(pr) : 0;
        d.min = fnum('min') || 0;
        break;
      case 'temp':
        var tv = fnum('c');
        if (tv == null) { toast('Enter the temperature'); return; }
        var c = U().t === 'C' ? tv : (tv - 32) * 5 / 9;
        if (c < 30 || c > 44) { toast('That reading looks off. Check the number and units'); return; }
        d.c = +c.toFixed(2);
        d.method = segVal('method');
        break;
      case 'med':
        d.name = fv('name'); d.dose = fv('dose');
        if (!d.name) { toast('Enter the medicine name'); return; }
        break;
      case 'growth':
        var g = null;
        if (U().w === 'kg') { var kg = fnum('wk'); if (kg) g = kg * 1000; }
        else { var wl = fnum('wl') || 0, wo = fnum('wo') || 0; if (wl || wo) g = (wl * 16 + wo) * OZ_G; }
        var len = fnum('cm'), hc = fnum('hc');
        d.g = g ? Math.round(g) : null;
        d.cm = len ? (U().l === 'cm' ? len : len * IN_CM) : null;
        d.hc = hc ? (U().l === 'cm' ? hc : hc * IN_CM) : null;
        d.where = segVal('where');
        if (!d.g && !d.cm && !d.hc) { toast('Enter at least one measurement'); return; }
        if (d.g && (d.g < 800 || d.g > 30000)) { toast('That weight looks off. Check the units'); return; }
        break;
      case 'note':
        d.tags = $$('#sheet [data-act="chipTog"].on').map(function (b) { return b.getAttribute('data-v'); });
        if (!d.tags.length && !e.n) { toast('Add a tag or some details'); return; }
        break;
    }
    e.d = d;
    var isNew = sheetCtx.isNew;
    if (e.t === 'pump' && A && A.clearNotification) { try { A.clearNotification('pump'); } catch (err) { } }
    upsert('entries', e);
    closeSheet();
    haptic();
    commit();
    toast((isNew ? T[e.t].label + ' logged' : 'Saved'), isNew ? 'Undo' : null, isNew ? function () { removeItem('entries', e.id); commit(); } : null);
  }

  /* ================= other editors ================= */
  function openTodo(t) {
    var isNew = !t;
    t = t || { id: uid(), text: '', due: '', note: '', done: false, rem: null };
    var h = sheetHead(isNew ? 'New to-do' : 'Edit to-do', 'todo') + textField('text', 'What', t.text, 'e.g. Add baby to insurance') +
      '<div class="field"><label>Deadline (optional)</label><input class="input" type="date" name="due" value="' + esc(t.due || '') + '"></div>' +
      '<div class="field"><label>Remind me (optional)</label><input class="input" type="datetime-local" name="trem" value="' + (t.rem ? toInput(t.rem) : '') + '">' +
      '<div class="timechips">' + [['On the deadline', 0], ['1 day before', 1], ['3 days before', 3], ['1 week before', 7], ['No reminder', -1]].map(function (c) {
        return '<button class="chip" type="button" data-act="tremPick" data-d="' + c[1] + '">' + c[0] + '</button>'; }).join('') + '</div>' +
      '<p class="hint">' + (A ? 'A notification at that time' + (S.settings.mute.todos ? ' (to-do notifications are muted on this phone)' : '') + '. Synced phones remind too.' : 'Shows on the Today screen when it’s time. For a phone alert, add it to your Calendar.') + '</p></div>' +
      noteField(t.note) +
      (A ? '' : '<button class="btn ghost small" style="width:100%;margin-top:2px" data-act="todoIcs">' + icon('cal') + 'Add to Calendar</button>') + saveBtns(!isNew);
    openSheet(h, { kind: 'todos', item: t, isNew: isNew });
  }
  function openQuestion(q) {
    var isNew = !q;
    q = q || { id: uid(), text: '', answer: '', done: false, created: Date.now() };
    var h = sheetHead(isNew ? 'Question for the doctor' : 'Edit question', 'question') +
      '<div class="field"><label>Question</label><textarea class="input" name="text" placeholder="e.g. Is this much spit-up normal?">' + esc(q.text) + '</textarea></div>' +
      (isNew ? '' : '<div class="field"><label>Answer / what the doctor said</label><textarea class="input" name="answer">' + esc(q.answer || '') + '</textarea></div>') + saveBtns(!isNew);
    openSheet(h, { kind: 'questions', item: q, isNew: isNew });
  }
  function openAppt(a) {
    var isNew = !a;
    a = a || { id: uid(), title: '', ts: dayStart(addDays(Date.now(), 1)) + 10 * HOUR, where: '', notes: '', done: false, rem: 1440 };
    var h = sheetHead(isNew ? 'New appointment' : 'Edit appointment', 'appt') +
      textField('title', 'What', a.title, 'e.g. 2-week checkup', ['Newborn checkup', '2-week checkup', '1-month checkup', '2-month checkup', 'Lactation consult', 'Weight check']) +
      '<div class="field"><label>When</label><input class="input" type="datetime-local" name="ts" value="' + toInput(a.ts) + '"></div>' +
      textField('where', 'Doctor / place', a.where, 'e.g. Dr. Patel, Main St office') +
      '<div class="field"><label>Notes</label><textarea class="input" name="notes" placeholder="Optional">' + esc(a.notes || '') + '</textarea></div>' +
      seg('arem', 'Remind me', [['0', 'Off'], ['60', '1 hour before'], ['180', '3 hours before'], ['1440', '1 day before']], String(a.rem || 0)) +
      (A ? '' : '<button class="btn ghost small" style="width:100%;margin:2px 0 6px" data-act="apptIcs">' + icon('cal') + 'Add to Calendar</button>') +
      (isNew ? '' : '<div class="setrow"><span>Done</span><button class="switch ' + (a.done ? 'on' : '') + '" data-act="switch" data-name="done"></button></div>') + saveBtns(!isNew);
    openSheet(h, { kind: 'appts', item: a, isNew: isNew });
  }
  function openVaccine(v) {
    var isNew = !v;
    v = v || { id: uid(), name: '', date: toDateInput(Date.now()), dose: '', notes: '' };
    var h = sheetHead(isNew ? 'Add vaccine' : 'Edit vaccine', 'vaccine') + textField('name', 'Vaccine', v.name, 'e.g. Hepatitis B', VACCINES) +
      '<div class="field"><label>Date given</label><input class="input" type="date" name="date" value="' + esc(v.date) + '"></div>' +
      textField('dose', 'Dose number (optional)', v.dose, 'e.g. 1') +
      '<div class="field"><label>Notes</label><textarea class="input" name="notes" placeholder="Lot number, reaction, where given…">' + esc(v.notes || '') + '</textarea></div>' + saveBtns(!isNew);
    openSheet(h, { kind: 'vaccines', item: v, isNew: isNew });
  }
  function saveOther() {
    var k = sheetCtx.kind, it = JSON.parse(JSON.stringify(sheetCtx.item));
    if (k === 'todos') {
      it.text = fv('text'); it.due = fv('due'); it.note = fv('n');
      var tr = fv('trem'); it.rem = tr ? fromInput(tr) : null;
      if (!it.text) return toast('Enter the to-do');
      if (tr && isNaN(it.rem)) return toast('Pick a date and time for the reminder');
    }
    if (k === 'questions') { it.text = fv('text'); if (!sheetCtx.isNew) it.answer = fv('answer'); if (!it.text) return toast('Enter the question'); }
    if (k === 'appts') {
      it.title = fv('title'); it.ts = fromInput(fv('ts')); it.where = fv('where'); it.notes = fv('notes'); it.rem = +segVal('arem') || 0;
      var sw = $('#sheet .switch[data-name="done"]'); if (sw) it.done = sw.classList.contains('on');
      if (isNaN(it.ts)) return toast('Pick a date and time');
      if (!it.title) it.title = 'Appointment';
    }
    if (k === 'vaccines') { it.name = fv('name'); it.date = fv('date'); it.dose = fv('dose'); it.notes = fv('notes'); if (!it.name) return toast('Enter the vaccine'); if (!it.date) return toast('Pick the date'); }
    upsert(k, it);
    closeSheet();
    commit();
    toast('Saved');
  }

  /* ================= settings ================= */
  function openSettings(first) {
    var st = S.settings, b = S.baby;
    var bwl = '', bwo = '', bwk = '';
    if (b.bw) { if (st.units.w === 'kg') bwk = trim(b.bw / 1000, 3); else { var tot = b.bw / OZ_G; bwl = Math.floor(tot / 16); bwo = trim(tot - bwl * 16, 1); } }
    var h = '<div class="sheet-head"><h2>' + (first ? 'Welcome to Baby Log' : 'Settings') + '</h2>' + (first ? '' : '<button class="iconbtn" data-act="closeSheet">' + icon('x') + '</button>') + '</div>';
    if (first) h += '<p class="muted" style="margin:-6px 0 16px">Everything stays on this phone. No account, no ads, nothing locked.</p>';
    if (first && isDemo()) h += '<div class="note-box" style="margin:-4px 0 16px">This is the public <b>demo</b>. It’s fine for trying Baby Log, but it can be slow or taken down. For your family’s log, <a class="linkbtn" href="' + HOST_URL + '" target="_blank" rel="noopener">make your own free copy</a> (about 5 minutes) or use the Android app.</div>';
    if (first && !A && IS_IOS && !isStandalone()) h += '<div class="alert" style="margin-top:-4px">' + icon('download') + '<div><b>Install it first</b><p>Tap Share → “Add to Home Screen”, then open Baby Log from the icon and set it up there. Safari keeps its own separate copy of the data.</p></div></div>';
    h += '<div class="flabel">Baby</div>' + textField('bname', 'Name', b.name, 'Baby’s name') +
      '<div class="field"><label>Born</label><input class="input" type="datetime-local" name="dob" value="' + esc(b.dob || '') + '"></div>' +
      seg('uw', 'Weight units', [['lb', 'lb / oz'], ['kg', 'kg']], st.units.w) +
      '<div id="bwFields">' + (st.units.w === 'kg' ? stepper('bwk', 'Birth weight', bwk, 0.01, 0, 'kg') : '<div class="row">' + stepper('bwl', 'Birth weight', bwl, 1, 0, 'lb') + stepper('bwo', '&nbsp;', bwo, 0.5, 0, 'oz') + '</div>') + '</div>' +
      seg('uv', 'Bottle / pump units', [['oz', 'oz'], ['ml', 'ml']], st.units.v) +
      seg('ut', 'Temperature', [['F', '°F'], ['C', '°C']], st.units.t) +
      seg('ul', 'Length', [['in', 'inches'], ['cm', 'cm']], st.units.l) +
      textField('device', 'This phone’s name (shown on entries after merging)', st.device, 'e.g. Dad’s phone');
    if (first) {
      h += '<div class="setrow"><div><div style="font-weight:600">Add insurance to-dos (US)</div><div class="muted small">Enroll baby + decide on merging plans, due 30 days after birth</div></div><button class="switch on" data-act="switch" data-name="seedTodos"></button></div>';
      h += '<div class="btns"><button class="btn" data-act="saveSettings" data-first="1">Get started</button></div>';
      h += '<button class="linkbtn" style="display:block;margin:18px auto 4px;font-size:14px" data-act="openSyncFirst">Already set up on another phone? Connect to your Google Sheet</button>';
      openSheet(h, { kind: 'settings', first: true });
      return;
    }
    h += '<div class="flabel" style="margin-top:20px">Appearance</div>' + seg('theme', '', [['auto', 'System'], ['light', 'Light'], ['dark', 'Dark']], st.theme);
    h += '<div class="btns" style="margin-top:4px"><button class="btn" data-act="saveSettings">Save settings</button></div>';
    h += '<div class="flabel" style="margin-top:26px">Sharing &amp; schedules</div>' +
      setLink('openSync', 'cloud', 'Google Sheets sync', syncStatusText()) +
      setLink('pumpPlan', 'pump', 'Pumping schedule', S.pump.on ? S.pump.n + ' sessions a day from ' + fmtMinutes(hm(S.pump.start)) : 'Off');
    var MU = [['feed', 'Feeding reminders'], ['pump', 'Pumping sessions'], ['meds', 'Medicine doses'], ['todos', 'To-do reminders'], ['appts', 'Appointment reminders']];
    h += '<div class="flabel" style="margin-top:26px">Notifications on this phone</div>' +
      (A ? '<p class="hint" style="margin:-2px 2px 8px">Reminders are shared between synced phones. Turn one off here to silence it on this phone only.</p>' +
        MU.map(function (m) { return '<div class="setrow"><span>' + m[1] + '</span><button class="switch ' + (S.settings.mute[m[0]] ? '' : 'on') + '" data-act="muteTog" data-k="' + m[0] + '"></button></div>'; }).join('')
        : '<p class="hint" style="margin:-2px 2px 8px">' + (IS_IOS ? 'iPhone web apps can’t send notifications. Reminders show on the Today screen, and the pumping, medicine, to-do and appointment screens can add them to your Calendar.' : 'Notifications work in the Android app. Here reminders show on the Today screen, and you can add them to your calendar.') + '</p>');
    h += '<div class="flabel" style="margin-top:26px">Backup files</div>' +
      '<div class="note-box">Without Google Sheets sync, you can still combine two phones: tap <b>Export</b> on one, send the file to the other (text, email, Drive…), then tap <b>Import &amp; merge</b> there. Entries are combined, nothing is overwritten, and deletions carry over.' +
      (st.lastExport ? '<br><br>Last export: ' + fmtWhen(st.lastExport) : '') + '</div>' +
      '<div class="btns"><button class="btn ghost" data-act="export">' + icon('download') + 'Export</button><button class="btn ghost" data-act="import">' + icon('upload') + 'Import &amp; merge</button></div>';
    h += '<div class="flabel" style="margin-top:26px">Other</div>' +
      '<div class="btns" style="margin-top:0"><button class="btn ghost" data-act="summary">' + icon('share') + 'Share summary</button></div>' +
      '<div class="btns"><button class="btn danger" style="flex:1" data-act="eraseAll">' + icon('trash') + 'Erase all data</button></div>' +
      '<p class="faint tiny" style="text-align:center;margin-top:18px">Baby Log ' + APP_VERSION + (A ? '' : IS_IOS ? ' for iPhone' : ' web') + ' · ' + (syncOn() ? 'data on this phone and your Google Sheet' : 'data stored only on this device') + '</p>' +
      '<p class="footlinks"><a class="linkbtn small" href="' + HELP_URL + '" target="_blank" rel="noopener">Help &amp; guide</a><button class="linkbtn small" data-act="checkUpdate">Check for updates</button><button class="linkbtn small" data-act="feedback">Ideas or problems?</button></p>' +
      '<p class="faint tiny" style="text-align:center;margin-top:4px">A tracking tool, not medical advice. If you are worried about your baby, call your pediatrician.<br>Free for noncommercial use under the PolyForm Noncommercial License 1.0.0.</p>';
    openSheet(h, { kind: 'settings' });
  }
  function saveSettings(first) {
    var st = S.settings, b = S.baby;
    var oldW = st.units.w;
    b.name = fv('bname');
    b.dob = fv('dob');
    st.units.w = segVal('uw'); st.units.v = segVal('uv'); st.units.t = segVal('ut'); st.units.l = segVal('ul');
    st.device = fv('device');
    var bw = null;
    if (oldW === 'kg') { var k = fnum('bwk'); if (k) bw = k * 1000; }
    else { var l = fnum('bwl') || 0, o = fnum('bwo') || 0; if (l || o) bw = (l * 16 + o) * OZ_G; }
    b.bw = bw ? Math.round(bw) : null;
    b.u = Date.now();
    if (!first) st.theme = segVal('theme') || 'auto';
    if (first) {
      if (!b.dob) { toast('Add the birth date and time'); return; }
      var sw = $('#sheet .switch[data-name="seedTodos"]');
      if (sw && sw.classList.contains('on')) seedTodos();
    }
    applyTheme();
    closeSheet();
    commit();
    toast(first ? 'All set' : 'Settings saved');
  }
  function seedTodos() {
    var dob = dobMs(); if (!dob) return;
    var due = toDateInput(addDays(dob, 30));
    [
      { text: 'Add baby to health insurance', note: 'Employer plans must give at least 30 days from birth (check your plan; some allow more). Coverage is retroactive to the birth date if you enroll in time.' },
      { text: 'Decide whether to combine both parents’ health plans', note: 'The birth is a qualifying event for this too. Line up the new plan before dropping the old one.' }
    ].forEach(function (t) { upsert('todos', { id: uid(), text: t.text, due: due, note: t.note, done: false }); });
  }

  /* ================= feedback ================= */
  function platformName() { return A ? 'Android app' : IS_IOS ? (isStandalone() ? 'iPhone (Home Screen)' : 'iPhone (Safari)') : /Android/i.test(navigator.userAgent) ? 'Android browser' : 'Computer browser'; }
  function issueUrl(tpl) { return ISSUES_URL + '?template=' + tpl + '&version=' + encodeURIComponent(APP_VERSION) + '&platform=' + encodeURIComponent(platformName()); }
  function openFeedback() {
    var h = sheetHead('Ideas or problems?', 'question') +
      '<p class="muted" style="margin:-4px 0 14px">Baby Log is a free project made by a parent. Reports and ideas go to its public page on GitHub (a free GitHub account is needed to post).</p>' +
      '<a class="btn" style="width:100%;text-decoration:none" href="' + issueUrl('bug.yml') + '" target="_blank" rel="noopener">' + icon('alert') + 'Report a problem</a>' +
      '<a class="btn ghost" style="width:100%;text-decoration:none;margin-top:10px" href="' + issueUrl('idea.yml') + '" target="_blank" rel="noopener">' + icon('note') + 'Suggest an idea</a>' +
      '<p class="hint warn" style="margin-top:14px">Posts are public. Don’t include your baby’s name, health details, or your Google Sheets link or code.</p>' +
      '<p class="hint">Your version (Baby Log ' + APP_VERSION + ', ' + platformName() + ') is filled in for you.</p>' +
      '<div class="btns"><button class="btn ghost" data-act="settings">Back</button></div>';
    openSheet(h, { kind: 'feedback' });
  }

  /* ================= theme ================= */
  function isDark() { return document.documentElement.getAttribute('data-theme') === 'dark'; }
  function sysDark() {
    try { if (A) return !!A.isNight(); } catch (e) { }
    return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function applyTheme() {
    var p = S.settings.theme, dark = p === 'dark' || (p === 'auto' && sysDark());
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0F1115' : '#F6F5F2');
    try { if (A) A.setBars(dark ? '#0F1115' : '#F6F5F2', !dark); } catch (e) { }
  }

  /* ================= backup / merge ================= */
  var COLLS = ['entries', 'appts', 'vaccines', 'questions', 'todos', 'rx'];
  function exportData() {
    var copy = JSON.parse(JSON.stringify(S));
    delete copy.sync;
    var payload = { app: 'babylog', v: 1, exportedAt: Date.now(), device: S.settings.device || '', data: copy };
    var json = JSON.stringify(payload);
    var name = 'babylog-' + (S.baby.name ? S.baby.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' : '') + toDateInput(Date.now()) + '.json';
    if (A) { A.exportFile(json, name); return; }
    saveFileWeb(json, name, 'application/json', true).then(function (ok) { window.onExportDone(ok); });
  }
  window.onExportDone = function (ok) {
    if (ok) { S.settings.lastExport = Date.now(); save(); render(); toast('Backup saved'); }
    else toast('Export cancelled');
  };
  function importData() {
    if (A) { A.importFile(); return; }
    var fp = $('#filepick');
    fp.value = '';
    fp.onchange = function () { var f = fp.files[0]; if (!f) return; var r = new FileReader(); r.onload = function () { window.onImportData(String(r.result)); }; r.readAsText(f); };
    fp.click();
  }
  window.onImportData = function (text) {
    if (text == null) return;
    var p = null;
    try { p = JSON.parse(text); } catch (e) { p = null; }
    if (!p || p.app !== 'babylog' || !p.data) { toast('That file is not a Baby Log backup'); return; }
    var inc = normalize(p.data), preview = mergeInto(JSON.parse(JSON.stringify(S)), inc);
    ask('Merge this backup?', 'From: ' + (p.device || 'another phone') + '\nExported: ' + fmtWhen(p.exportedAt) + '\n\n' + preview.added + ' new and ' + preview.updated + ' updated items will be merged in. Nothing on this phone is overwritten unless it was edited more recently on the other phone.', 'Merge')
      .then(function (yes) {
        if (!yes) return;
        var r = mergeInto(S, inc);
        closeSheet();
        commit();
        toast('Merged: ' + r.added + ' new, ' + r.updated + ' updated');
      });
  };
  function mergeInto(target, inc) {
    var added = 0, updated = 0;
    COLLS.forEach(function (k) {
      var map = {};
      target[k].forEach(function (x, i) { map[x.id] = i; });
      inc[k].forEach(function (x) {
        if (!x || !x.id) return;
        if (map[x.id] === undefined) { target[k].push(x); map[x.id] = target[k].length - 1; if (!x.x) added++; }
        else {
          var cur = target[k][map[x.id]];
          if ((x.u || 0) > (cur.u || 0)) { target[k][map[x.id]] = x; updated++; }
        }
      });
    });
    if (!target.baby.name && inc.baby.name) target.baby.name = inc.baby.name;
    if (!target.baby.dob && inc.baby.dob) target.baby.dob = inc.baby.dob;
    if (!target.baby.bw && inc.baby.bw) target.baby.bw = inc.baby.bw;
    return { added: added, updated: updated };
  }

  /* ================= summary ================= */
  function buildSummary() {
    var now = Date.now(), L = [];
    var s24 = stats(now - DAY, now);
    var days = dayBuckets(8).filter(function (d) { return !d.partial; }).slice(-7);
    if (!days.length) days = [];
    function av(k) { var t = 0; days.forEach(function (d) { t += d[k]; }); return days.length ? t / days.length : 0; }
    var dob = dobMs();
    L.push('Baby Log summary: ' + babyName() + (ageText() ? ', ' + ageText().toLowerCase() : '') + (dob ? ' (born ' + fmtDate(dob) + ')' : ''));
    L.push('Prepared ' + fmtDate(now) + ' at ' + fmtTime(now));
    L.push('');
    L.push('LAST 24 HOURS');
    var fp = [];
    if (s24.breast) fp.push('breast ' + s24.breast + ', ' + durTxt(s24.breastSec) + ' nursing');
    if (s24.bottle) fp.push('bottle ' + s24.bottle + ', ' + fmtVol(s24.bottleMl));
    L.push('• Feeds: ' + s24.feeds + (fp.length ? ' (' + fp.join('; ') + ')' : ''));
    L.push('• Diapers: ' + s24.wet + ' wet, ' + s24.dirty + ' dirty');
    L.push('• Sleep: ' + durTxt(s24.sleepSec));
    if (s24.pumpMl) L.push('• Pumped: ' + fmtVol(s24.pumpMl));
    if (days.length) {
      L.push('');
      L.push('DAILY AVERAGE, LAST ' + days.length + ' FULL DAYS');
      L.push('• Feeds ' + trim(av('feeds'), 1) + ' · wet ' + trim(av('wet'), 1) + ' · dirty ' + trim(av('dirty'), 1) + ' · sleep ' + trim(av('sleepSec') / 3600, 1) + 'h' + (av('bottleMl') ? ' · bottle ' + fmtVol(av('bottleMl')) : ''));
    }
    var gr = growthPoints().filter(function (p) { return p.g; });
    if (gr.length) {
      L.push('');
      L.push('WEIGHT');
      if (S.baby.bw) L.push('• Birth: ' + fmtWt(S.baby.bw));
      gr.filter(function (p) { return !p.birth; }).slice(-4).forEach(function (p) {
        L.push('• ' + fmtShortDate(p.s) + ': ' + fmtWt(p.g) + (S.baby.bw ? ' (' + (p.g >= S.baby.bw ? '+' : '−') + trim(Math.abs(p.g - S.baby.bw) / S.baby.bw * 100, 1) + '% vs birth)' : ''));
      });
    }
    var wk = live(S.entries).filter(function (e) { return now - e.s < 7 * DAY; }).sort(function (a, b) { return a.s - b.s; });
    var temps = wk.filter(function (e) { return e.t === 'temp'; });
    if (temps.length) { L.push(''); L.push('TEMPERATURES (7 DAYS)'); temps.forEach(function (e) { L.push('• ' + fmtShortDate(e.s) + ' ' + fmtTime(e.s) + ': ' + fmtTemp(e.d.c) + (e.d.method ? ' (' + e.d.method.toLowerCase() + ')' : '')); }); }
    var meds = wk.filter(function (e) { return e.t === 'med'; });
    if (meds.length) {
      var m = {};
      meds.forEach(function (e) { var k = e.d.name + (e.d.dose ? ' (' + e.d.dose + ')' : ''); m[k] = m[k] || { n: 0, last: 0 }; m[k].n++; m[k].last = e.s; });
      L.push(''); L.push('MEDICINES (7 DAYS)');
      Object.keys(m).forEach(function (k) { L.push('• ' + k + ': ' + m[k].n + '×, last ' + fmtShortDate(m[k].last) + ' ' + fmtTime(m[k].last)); });
    }
    var rxa = live(S.rx).filter(function (r) { return r.active !== false; });
    if (rxa.length) {
      L.push(''); L.push('PRESCRIBED MEDICINES');
      rxa.forEach(function (rx) {
        var sched = 0, given = 0;
        for (var i = 0; i < 7; i++) {
          var d0 = dayStart(addDays(now, -i));
          if (!rxActiveOn(rx, d0)) continue;
          var nt = rxTimes(rx).length;
          sched += nt; given += Math.min(nt, rxGivenOn(rx, d0).length);
        }
        L.push('• ' + rxLabel(rx) + ' at ' + rxTimes(rx).map(function (t) { return fmtMinutes(hm(t)); }).join(', ') + (rx.end ? ', until ' + fmtShortDate(fromInput(rx.end)) : '') +
          (sched ? ' (given ' + given + ' of ' + sched + ' doses in the last 7 days)' : ''));
      });
    }
    var stool = wk.filter(function (e) { return e.t === 'diaper' && e.d.color; });
    if (stool.length) { L.push(''); L.push('POOP COLORS (7 DAYS)'); var c = {}; stool.forEach(function (e) { var k = (stoolOf(e.d.color) || {}).label || e.d.color; c[k] = (c[k] || 0) + 1; }); Object.keys(c).forEach(function (k) { L.push('• ' + k + ': ' + c[k]); }); }
    var notes = wk.filter(function (e) { return e.t === 'note' || (e.n && e.t !== 'note'); }).slice(-12);
    if (notes.length) { L.push(''); L.push('NOTES (7 DAYS)'); notes.forEach(function (e) { L.push('• ' + fmtShortDate(e.s) + ' ' + fmtTime(e.s) + ': ' + (e.t === 'note' ? ((e.d.tags || []).join(', ') + (e.n ? (e.d.tags && e.d.tags.length ? ': ' : '') + e.n : '')) : T[e.t].label + ': ' + e.n)); }); }
    var vx = live(S.vaccines);
    if (vx.length) { L.push(''); L.push('VACCINES'); vx.sort(function (a, b) { return fromInput(a.date) - fromInput(b.date); }).forEach(function (v) { L.push('• ' + fmtDate(fromInput(v.date)) + ': ' + v.name + (v.dose ? ' (dose ' + v.dose + ')' : '')); }); }
    var qs = live(S.questions).filter(function (q) { return !q.done; });
    if (qs.length) { L.push(''); L.push('QUESTIONS'); qs.forEach(function (q, i) { L.push((i + 1) + '. ' + q.text); }); }
    return L.join('\n');
  }
  function shareSummary() {
    shareText(buildSummary(), 'Baby Log summary: ' + babyName());
  }

  /* ================= reminder setup ================= */
  function openReminder() {
    var r = S.settings.rem;
    var opts = [];
    for (var m = 90; m <= 240; m += 15) opts.push(m);
    var h = sheetHead('Feeding reminder', 'breast') +
      '<p class="muted" style="margin:-4px 0 14px">Get a notification when it is time for the next feed, counted from the <b>start</b> of the last feed. Your pediatrician can tell you the right interval.' + (syncOn() ? ' This setting is shared with your synced phones.' : '') + '</p>' +
      '<div class="setrow"><span style="font-weight:600">Feeding reminder</span><button class="switch ' + (r.on ? 'on' : '') + '" data-act="switch" data-name="remOn"></button></div>' +
      '<div class="field"><label>Every</label><div class="chips">' + opts.map(function (m) { return '<button class="chip ' + (m === r.mins ? 'on' : '') + '" data-act="remMins" data-v="' + m + '">' + remLabel(m).trim() + '</button>'; }).join('') + '</div></div>' +
      (A ? '<div class="setrow"><div><div style="font-weight:600">Notify on this phone</div><div class="muted small">Turn off to keep the reminder on the other phone only</div></div><button class="switch ' + (!S.settings.mute.feed ? 'on' : '') + '" data-act="switch" data-name="remHere"></button></div>'
        : '<p class="hint warn">' + (IS_IOS ? 'On iPhone, web apps cannot schedule notifications, so this reminder only shows on the Today screen (the Next feed card). Pumping sessions can go into your Calendar instead.' : 'Notifications work in the Android app. Here the reminder shows on the Today screen.') + '</p>') +
      '<div class="btns"><button class="btn" data-act="saveReminder">Save</button></div>';
    openSheet(h, { kind: 'reminder', mins: r.mins });
  }
  function saveReminder() {
    var on = $('#sheet .switch[data-name="remOn"]').classList.contains('on'), here = $('#sheet .switch[data-name="remHere"]');
    S.settings.rem = { on: on, mins: sheetCtx.mins };
    if (here) S.settings.mute.feed = !here.classList.contains('on');
    closeSheet();
    if (on && !S.settings.mute.feed && A && !A.canNotify()) { pendingNotifSave = true; A.requestNotify(); }
    commit();
    toast(on ? 'Reminder every ' + remLabel(S.settings.rem.mins).trim() : 'Reminder off');
  }
  var pendingNotifSave = false;
  window.onNotifPermission = function (granted) {
    if (pendingNotifSave && !granted) { toast('Notifications are blocked. Allow them in Android settings for Baby Log.'); }
    pendingNotifSave = false;
    syncReminder();
  };

  /* ================= Google Sheets sync ================= */
  var syncing = false, syncAgain = false, syncTimer = null;
  var httpCbs = {}, httpSeq = 0;
  window.__httpCb = function (id, code, text) { var f = httpCbs[id]; delete httpCbs[id]; if (f) f(code, text); };
  function httpPost(url, body) {
    return new Promise(function (res) {
      if (A && A.http) {
        var id = 'h' + (++httpSeq);
        httpCbs[id] = function (c, t) { res({ code: c, text: t }); };
        A.http(url, body, id);
        return;
      }
      var ctl = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
      fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, redirect: 'follow', signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.text().then(function (t) { clearTimeout(timer); res({ code: r.status, text: t }); }); }, function (e) { clearTimeout(timer); res({ code: -1, text: String(e) }); });
    });
  }
  function syncOn() { return !!(S.sync && S.sync.url && S.sync.secret); }
  function syncStatusText() {
    if (!syncOn()) return 'Not set up';
    if (S.sync.lastErr) return 'Problem: ' + S.sync.lastErr;
    return S.sync.lastOk ? 'Synced ' + ago(S.sync.lastOk) : 'Connected';
  }
  function sheetDetails(e) {
    var t = entryTitle(e), i = t.indexOf(' · ');
    var head = i >= 0 ? t.slice(i + 3) : (e.t === 'med' || e.t === 'note' ? t : '');
    return [head, entrySub(e, true)].filter(Boolean).join(' · ');
  }
  function withView(k, x) {
    var v;
    if (k === 'entries') v = [{ d: x.s }, T[x.t] ? T[x.t].label : x.t, sheetDetails(x), x.n || '', x.by || ''];
    else if (k === 'appts') v = [{ d: x.ts }, x.title || '', x.where || '', x.notes || '', x.done ? 'Yes' : ''];
    else if (k === 'vaccines') v = [x.date || '', x.name || '', x.dose || '', x.notes || ''];
    else if (k === 'questions') v = [x.text || '', x.answer || '', x.done ? 'Yes' : ''];
    else if (k === 'rx') v = [x.name || '', x.dose || '', (x.times || []).join(', '), x.start || '', x.end || '', x.active === false ? 'No' : 'Yes', x.notes || ''];
    else v = [x.text || '', x.due || '', x.done ? 'Yes' : '', x.note || ''];
    var o = Object.assign({}, x);
    o._view = v;
    return o;
  }
  function dirty() {
    var since = S.sync.pushedAt || 0, ch = {}, n = 0;
    COLLS.forEach(function (k) {
      // Medicine schedules are new in 1.4: send them all until the Sheet script confirms it stores them.
      var from = k === 'rx' && !S.sync.rxOk ? -1 : since;
      ch[k] = S[k].filter(function (x) { return (x.u || 0) > from; }).map(function (x) { n++; return withView(k, x); });
    });
    Object.keys(SHARED).forEach(function (k) { if ((S.shared.u[k] || 0) > since) n++; });
    return { changes: ch, count: n };
  }
  function parseSync(r) {
    if (r.code === -1) return { ok: false, error: 'No connection' };
    var t = String(r.text || '').trim();
    if (t.charAt(0) === '<') return { ok: false, error: r.code === 404 ? 'Link not found. Check the web app URL' : 'Got a web page instead of data. Check the deployment is a Web app with access "Anyone"' };
    var j = null;
    try { j = JSON.parse(t); } catch (e) { j = null; }
    if (!j) return { ok: false, error: 'Unexpected reply (HTTP ' + r.code + ')' };
    if (!j.ok) return { ok: false, error: j.error || 'Server error' };
    return j;
  }
  function applyRemote(res) {
    var inc = { baby: {} };
    COLLS.forEach(function (k) { inc[k] = Array.isArray(res.data && res.data[k]) ? res.data[k] : []; });
    var r = mergeInto(S, inc), changed = r.added + r.updated;
    if (res.baby && (res.baby.u || 0) > (S.baby.u || 0)) { S.baby = Object.assign(defaults().baby, res.baby); changed++; }
    if (res.conf) changed += sharedIn(res.conf);
    return changed;
  }
  function syncSoon() {
    if (!syncOn()) return;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(function () { if (dirty().count) syncNow(false); }, 2500);
  }
  function syncNow(manual) {
    if (!syncOn()) return Promise.resolve(null);
    if (syncing) { syncAgain = true; return Promise.resolve(null); }
    syncing = true;
    renderTop();
    var start = Date.now(), d = dirty(), url = S.sync.url;
    var body = JSON.stringify({ v: 1, secret: S.sync.secret, since: S.sync.since || 0, device: S.settings.device || '', did: S.settings.did, app: APP_VERSION,
      changes: d.changes, baby: S.baby.u ? S.baby : null, conf: sharedOut() });
    var changed = 0;
    return httpPost(url, body).then(function (r) {
      var res = parseSync(r);
      if (S.sync.url !== url) return null;
      if (!res.ok) {
        S.sync.lastErr = res.error;
        save();
        if (manual) toast('Sync failed: ' + res.error);
        return res;
      }
      changed = applyRemote(res);
      S.sync.rxOk = !!(res.data && Array.isArray(res.data.rx));
      S.sync.sv = +res.v || 1;
      S.sync.devices = Array.isArray(res.devices) ? res.devices : null;
      S.sync.since = res.now;
      S.sync.pushedAt = start;
      S.sync.lastOk = Date.now();
      S.sync.lastErr = '';
      save();
      res.sent = d.count;
      res.got = changed;
      if (changed) { trackShared(); save(); syncReminder(); syncPumpAlarms(); syncRxAlarms(); syncTaskAlarms(); }
      if (manual) toast(changed ? 'Synced · ' + changed + ' update' + (changed === 1 ? '' : 's') + ' from the other phone' : 'Synced · everything is up to date');
      return res;
    }).then(function (res) {
      syncing = false;
      if (changed) render(); else renderTop();
      if (syncAgain) { syncAgain = false; syncSoon(); }
      return res;
    });
  }
  /* ----- update notice: the site publishes version.json; the app compares it with its own version ----- */
  var updChecking = false;
  function httpGet(url) {
    return new Promise(function (res) {
      if (A && A.httpGet) {
        var id = 'g' + (++httpSeq);
        httpCbs[id] = function (c, t) { res({ code: c, text: t }); };
        A.httpGet(url, id);
        return;
      }
      fetch(url, { cache: 'no-store' }).then(function (r) { return r.text().then(function (t) { res({ code: r.status, text: t }); }); }, function (e) { res({ code: -1, text: String(e) }); });
    });
  }
  function isDemo() { return !A && location.hostname === DEMO_HOST; }
  /* yourname.github.io/babylog -> github.com/yourname/babylog (blank for other hosts) */
  function forkRepoUrl() {
    var m = /^([a-z0-9-]+)\.github\.io$/i.exec(location.hostname || '');
    if (!m) return '';
    var repo = (location.pathname.split('/')[1] || '');
    return 'https://github.com/' + m[1] + (repo && repo !== 'index.html' ? '/' + repo : '');
  }
  function readVersion(url) {
    return httpGet(url).then(function (r) {
      var j = null;
      try { j = r.code === 200 ? JSON.parse(r.text) : null; } catch (e) { j = null; }
      return j && j.version ? { v: String(j.version), notes: String(j.notes || '').slice(0, 200) } : null;
    });
  }
  function checkUpdate(manual) {
    var now = Date.now();
    if (updChecking || (!manual && now - (S.settings.updAt || 0) < 6 * HOUR)) return Promise.resolve(null);
    if (!A && !/^https?:/.test(location.protocol)) return Promise.resolve(null);
    updChecking = true;
    var t = '?t=' + now;
    return Promise.all([readVersion(UPSTREAM_VERSION_URL + t), A ? Promise.resolve(null) : readVersion('version.json' + t)]).then(function (res) {
      updChecking = false;
      var up = res[0], here = res[1], u;
      if (!up && !here) { if (manual) toast('Could not check for updates. Are you online?'); return null; }
      if (A) u = up && verLess(APP_VERSION, up.v) ? { v: up.v, notes: up.notes, how: 'apk' } : null;
      else if (here && verLess(APP_VERSION, here.v)) u = { v: here.v, notes: here.notes, how: 'reload' };   // this site already has it
      else if (up && verLess(APP_VERSION, up.v)) u = { v: up.v, notes: up.notes, how: isDemo() ? 'reload' : 'fork' }; // the owner syncs their copy
      else u = null;
      S.settings.updAt = now;
      S.settings.upd = u;
      save();
      if (manual) {
        if (u) delete S.settings.dismissed['update:' + u.v];
        toast(!u ? 'You have the latest version (' + APP_VERSION + ')' : u.how === 'fork' ? 'Baby Log ' + u.v + ' is out. See the Today screen to update your copy' : 'Baby Log ' + u.v + ' is available. See the Today screen');
      }
      render();
      return u;
    });
  }
  /* Web: fetch the new files and reload. The service worker swaps its cache when a new version is published. */
  function reloadApp() {
    toast('Loading the new version…');
    var done = false, go = function () { if (!done) { done = true; location.reload(); } };
    if (!('serviceWorker' in navigator)) { go(); return; }
    navigator.serviceWorker.addEventListener('controllerchange', go);
    navigator.serviceWorker.getRegistration().then(function (reg) { if (reg) return reg.update(); }).catch(function () { });
    setTimeout(go, 4000);
  }

  /* ----- QR code and join links for adding the other parent's phone ----- */
  function loadJs(src, name) {
    if (window[name]) return Promise.resolve(window[name]);
    return new Promise(function (res, rej) {
      var el = document.createElement('script');
      el.src = src;
      el.onload = function () { if (window[name]) res(window[name]); else rej(new Error('empty')); };
      el.onerror = function () { el.remove(); rej(new Error('load')); };
      document.head.appendChild(el);
    });
  }
  function qrSvg(text) {
    var q = window.qrcode(0, 'M');
    q.addData(text, 'Byte');
    q.make();
    var n = q.getModuleCount(), d = '';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.isDark(r, c)) d += 'M' + (c + 4) + ' ' + (r + 4) + 'h1v1h-1z';
    return '<svg viewBox="0 0 ' + (n + 8) + ' ' + (n + 8) + '" shape-rendering="crispEdges" role="img" aria-label="QR code"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
  }
  function siteBase() { return A || !/^https?:/.test(location.protocol) ? SITE_URL : location.origin + location.pathname.replace(/index\.html$/, ''); }
  /* The sync link and passphrase, as a link to Baby Log. The part after # never reaches any server. */
  function joinLink() {
    var m = /^https:\/\/script\.google\.com\/macros\/s\/([A-Za-z0-9_-]+)\/exec$/.exec(S.sync.url);
    return siteBase() + '#join=' + (m ? m[1] : 'u:' + encodeURIComponent(S.sync.url)) + '&p=' + encodeURIComponent(S.sync.secret);
  }
  function parseJoin(str) {
    var m = /#join=([^\s&]+)&p=(\S+)/.exec(str || '');
    if (!m) return null;
    try {
      var url = m[1].indexOf('u:') === 0 ? decodeURIComponent(m[1].slice(2)) : 'https://script.google.com/macros/s/' + m[1] + '/exec';
      if (!/^https:\/\//.test(url)) return null;
      return { url: url, secret: decodeURIComponent(m[2]), link: m[0] };
    } catch (e) { return null; }
  }
  function openShareConn() {
    var link = joinLink();
    var h = sheetHead('Add the other parent’s phone', 'sync') +
      '<p class="muted" style="margin:-4px 0 12px">On the other phone, open the <b>camera</b> and point it at this code, then tap the link that appears. Or send the link as a message.</p>' +
      '<div class="qrbox" id="qrBox"><span class="muted small">Making the code…</span></div>' +
      '<div class="btns"><button class="btn" data-act="shareSend">' + icon('share') + 'Send as a message</button><button class="btn ghost" data-act="shareCopy">' + icon('copy') + 'Copy link</button></div>' +
      '<p class="hint warn" style="margin-top:12px">This code is the key to your baby’s log. Show or send it only to your partner.</p>' +
      '<div class="btns"><button class="btn ghost" data-act="syncBack">Back</button></div>';
    openSheet(h, { kind: 'shareConn', link: link });
    loadJs('qrcode.js', 'qrcode').then(function () {
      var box = $('#qrBox');
      if (box && sheetCtx && sheetCtx.kind === 'shareConn') box.innerHTML = qrSvg(link);
    }, function () { var box = $('#qrBox'); if (box) box.innerHTML = '<span class="muted small">Could not make the QR code here. Send the link instead.</span>'; });
  }
  function shareMessage(link) {
    return 'Join our Baby Log! Keep this link private.\n\nOpen it on your phone, or paste it into Baby Log (Settings > Google Sheets sync) and tap Connect:\n\n' + link;
  }
  /* Someone opened a join link in a browser: help them get the code into the Baby Log app (or connect right here). */
  function openJoin(j) {
    var android = /Android/i.test(navigator.userAgent), iosSafari = IS_IOS && !isStandalone();
    var sameSheet = syncOn() && S.sync.url === j.url;
    var h = sheetHead('Join a Baby Log', 'sync');
    if (sameSheet) {
      h += '<p class="muted" style="margin:-4px 0 14px">This Baby Log is already connected to that Google Sheet. Nothing to do.</p><div class="btns"><button class="btn" data-act="closeSheet">OK</button></div>';
      openSheet(h, { kind: 'join', join: j });
      return;
    }
    h += '<p class="muted" style="margin:-4px 0 14px">Someone shared their Baby Log with you. ' + (syncOn() ? '<b>Note:</b> this Baby Log is connected to a different Sheet right now. ' : '') + '</p>';
    if (iosSafari) {
      h += '<ol class="steps"><li>Tap <b>Copy code</b> below.</li><li>Open <b>Baby Log</b> from your Home Screen. Not there yet? Tap the <b>Share</b> button, then <b>Add to Home Screen</b>, and open it from the new icon.</li>' +
        '<li>On the welcome screen tap <b>Already set up on another phone?</b> (or go to <b>Settings → Google Sheets sync</b>), tap <b>Paste</b>, then <b>Connect</b>.</li></ol>' +
        '<div class="btns"><button class="btn" data-act="joinCopy">' + icon('copy') + 'Copy code</button></div>';
    } else if (android) {
      h += '<ol class="steps"><li>Tap <b>Copy code</b> below.</li><li>Open the <b>Baby Log</b> app. Don’t have it? <a class="linkbtn" href="' + APK_URL + '">Download it for Android</a>, install it and open it.</li>' +
        '<li>Tap <b>Already set up on another phone?</b> (or go to <b>Settings → Google Sheets sync</b>), tap <b>Paste</b>, then <b>Connect</b>.</li></ol>' +
        '<div class="btns"><button class="btn" data-act="joinCopy">' + icon('copy') + 'Copy code</button></div>' +
        '<button class="linkbtn small" style="display:block;margin:14px auto 0" data-act="joinHere">Or use Baby Log here in the browser</button>';
    } else {
      h += '<p class="muted">Connect this browser to the shared log, or copy the code to paste into the Baby Log app on another device.</p>' +
        '<div class="btns"><button class="btn ghost" data-act="joinCopy">' + icon('copy') + 'Copy code</button><button class="btn" data-act="joinHere">Connect here</button></div>';
    }
    openSheet(h, { kind: 'join', join: j });
  }
  function readClipboard() {
    try { if (A && A.readClipboard) return Promise.resolve(String(A.readClipboard() || '')); } catch (e) { }
    if (navigator.clipboard && navigator.clipboard.readText) return navigator.clipboard.readText().catch(function () { return ''; });
    return Promise.resolve('');
  }

  function verLess(a, b) {
    var x = String(a || '0').split('.'), y = String(b || '0').split('.');
    for (var i = 0; i < Math.max(x.length, y.length); i++) { var d = (+x[i] || 0) - (+y[i] || 0); if (d) return d < 0; }
    return false;
  }
  /* Other phones on the same Sheet that synced in the last 2 weeks with an older Baby Log. */
  function oldPhones() {
    if (!syncOn() || !S.sync.devices) return [];
    return S.sync.devices.filter(function (d) { return d.id !== S.settings.did && d.app && verLess(d.app, APP_VERSION) && Date.now() - d.at < 14 * DAY; });
  }
  function scriptStatus() {
    var v = S.sync.sv;
    if (!v) return '';
    if (v < SCRIPT_V) return '<div class="note-box warnbox"><b>Update your Sheet’s script</b><br>Your Sheet runs sync script ' + v + '. This app needs version ' + SCRIPT_V +
      ' to share reminders, the pumping plan and running timers. Everything else keeps syncing meanwhile.' +
      '<div><button class="btn small" style="margin-top:10px;width:100%" data-act="scriptUpdate">' + icon('copy') + 'Update the script (2 minutes)</button></div></div>';
    if (v > SCRIPT_V) return '<div class="note-box warnbox"><b>Update Baby Log on this phone</b><br>Your Sheet uses sync script ' + v + ', newer than this app knows. ' +
      (A ? '<a class="linkbtn" href="' + APK_URL + '">Download the latest Baby Log</a>. It installs over this one and keeps your data.' : 'Close Baby Log completely and open it again to load the latest version.') + '</div>';
    return '<p class="hint" style="margin:8px 2px 0">' + icon('check') + ' Sync script ' + v + ' · up to date</p>';
  }
  function devicesList() {
    var ds = (S.sync.devices || []).slice().sort(function (a, b) { return b.at - a.at; });
    if (!ds.length) return '';
    return '<div class="flabel" style="margin-top:18px">Phones on this Sheet</div><div class="list devlist">' + ds.map(function (d) {
      var me = d.id === S.settings.did, old = d.app && verLess(d.app, APP_VERSION);
      return '<div class="item"><div class="main"><div class="ttl">' + esc(d.name || (me ? 'This phone' : 'Unnamed phone')) + (me ? ' <span class="muted small">(this phone)</span>' : '') + '</div>' +
        '<div class="sub">Baby Log ' + esc(d.app || '?') + (old ? ' · <b class="warn">update it</b>' : '') + ' · synced ' + (me ? 'just now' : ago(d.at)) + '</div></div></div>';
    }).join('') + '</div>' + (!S.settings.device ? '<p class="hint">Give this phone a name in Settings so you can tell the phones apart.</p>' : '');
  }
  function openSync(first) {
    var on = syncOn();
    var h = sheetHead('Google Sheets sync', 'sync');
    if (!on) {
      h += '<p class="muted" style="margin:-4px 0 14px">Share one log between both parents’ phones, through a Google Sheet that you own. Setting it up takes about 10 minutes on a computer, once.</p>' +
        '<button class="btn" style="width:100%" data-act="syncSetup">' + icon('copy') + 'Set up a new Google Sheet</button>' +
        '<p class="hint" style="margin:6px 2px 0">Step-by-step guide, with the script ready to copy.</p>' +
        '<div class="flabel" style="margin-top:22px">Already set up?</div>' +
        '<div class="field"><label class="labelrow">Paste the link from Google, or the code from the other phone<button class="linkbtn small" type="button" data-act="syncPaste">Paste</button></label><textarea class="input" name="syncUrl" style="height:84px" placeholder="https://script.google.com/macros/s/…/exec" autocapitalize="off" spellcheck="false"></textarea></div>' +
        '<button class="linkbtn small" style="margin:-4px 2px 12px" data-act="syncOwnPass">I typed my own passphrase into the script</button>' +
        '<div class="field" id="ownPass" hidden><label>Your passphrase</label><input class="input" type="text" name="syncSecret" autocapitalize="off" autocomplete="off" spellcheck="false"></div>' +
        '<div class="hint warn" id="syncErr" hidden></div>' +
        '<div class="btns"><button class="btn" data-act="syncConnect">Connect</button></div>';
    } else {
      var host = S.sync.url.replace(/^https:\/\//, '').slice(0, 34) + '…';
      h += '<div class="note-box"><b>' + esc(syncStatusText()) + '</b><br>' + esc(host) +
        '<br><br>Changes sync automatically when the app opens, a few seconds after you log something, and every 2 minutes while it is open. ' +
        'Shared: the log, health lists, medicines, baby details, units, reminders, the pumping plan and running timers.</div>' +
        scriptStatus() +
        '<div class="btns"><button class="btn ghost" data-act="syncNowBtn">' + icon('refresh') + 'Sync now</button><button class="btn ghost" data-act="syncShare">' + icon('share') + 'Share connection</button></div>' +
        '<p class="hint">To add the other parent’s phone: tap Share connection, send the code to them, and they paste it into Baby Log. Send it only to your partner.</p>' +
        devicesList() +
        '<div class="btns" style="margin-top:18px"><button class="btn ghost" data-act="scriptUpdate">' + icon('copy') + 'Get the sync script</button></div>' +
        '<div class="btns"><button class="btn danger" style="flex:1" data-act="syncDisconnect">Disconnect this phone</button></div>';
    }
    openSheet(h, { kind: 'sync', first: !!first });
  }

  /* ----- the sync script, ready to copy with the options filled in ----- */
  var scriptOpts = null, setupPass = '';
  function guessTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  function loadSyncScript() {
    if (window.BABYLOG_SYNC_SCRIPT) return Promise.resolve(window.BABYLOG_SYNC_SCRIPT);
    return new Promise(function (res, rej) {
      var el = document.createElement('script');
      el.src = 'sync-script.js';
      el.onload = function () { if (window.BABYLOG_SYNC_SCRIPT) res(window.BABYLOG_SYNC_SCRIPT); else rej(new Error('empty')); };
      el.onerror = function () { el.remove(); rej(new Error('load')); };
      document.head.appendChild(el);
    });
  }
  /* Fills in the options at the top of the script. Values are written as JSON strings, which are valid in Apps Script. */
  function fillScript(src, o) {
    function set(name, val) { src = src.replace(new RegExp('^(const ' + name + ' = )\'[^\'\\n]*\'', 'm'), function (m, a) { return a + JSON.stringify(String(val)); }); }
    set('TIME_ZONE', o.tz || '');
    if (o.title !== undefined) set('SHEET_TITLE', o.title || 'Baby Log');
    if (o.pass) set('SECRET', o.pass);
    return src;
  }
  function readScriptForm() {
    var o = scriptOpts || {};
    if ($('#sheet [name="gsTz"]')) o.tz = fv('gsTz');
    if ($('#sheet [name="gsTitle"]')) o.title = fv('gsTitle');
    if ($('#sheet [name="gsPass"]')) o.pass = fv('gsPass');
    scriptOpts = o;
    return o;
  }
  /* Resolves true when the text is on the clipboard. */
  function copyText(text) {
    try { if (A && A.copyText) { A.copyText(text); return Promise.resolve(true); } } catch (e) { }
    function legacy() {
      var ok = false, ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }
    if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext !== false) {
      return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return legacy(); });
    }
    return Promise.resolve(legacy());
  }
  function scriptSteps(mode) {
    if (mode === 'update') return [
      'On a computer, open your Baby Log Google Sheet and click <b>Extensions → Apps Script</b>.',
      'Click in the code, press <b>Ctrl+A</b> (Mac: <b>Cmd+A</b>), and paste the new script over it with <b>Ctrl+V</b> (<b>Cmd+V</b>). Click the <b>Save</b> icon.',
      'Click <b>Deploy → Manage deployments</b>, then the <b>pencil</b> icon. Under <b>Version</b>, choose <b>New version</b>, then click <b>Deploy</b>.',
      'Come back here and tap <b>Check again</b>. The link and passphrase stay the same, so both phones keep working.'
    ];
    return [
      'On a computer, type <b>sheets.new</b> in the address bar. A blank Google Sheet opens.',
      'Click <b>Extensions → Apps Script</b>. Click in the code, press <b>Ctrl+A</b> (Mac: <b>Cmd+A</b>), then <b>Delete</b>.',
      'Paste the script with <b>Ctrl+V</b> (Mac: <b>Cmd+V</b>) and click the <b>Save</b> icon.',
      'Click <b>Deploy → New deployment</b>. Click the gear and choose <b>Web app</b>. Set <b>Who has access</b> to <b>Anyone</b> (exactly that). Click <b>Deploy</b>.',
      'Click <b>Authorize access</b> and pick your account. On “Google hasn’t verified this app”, click <b>Advanced</b>, then <b>Go to … (unsafe)</b> (your project’s name), then <b>Allow</b>. It warns because the script is yours, not from an app store.',
      'Copy the <b>Web app URL</b> (it ends in <b>/exec</b>) and send it to your phone.',
      'In Baby Log on your phone: <b>Settings → Google Sheets sync</b>, paste the link under “Already set up?”, tap <b>Connect</b>.',
      'For the other parent: tap <b>Share connection</b> and send them the code. They paste it into Baby Log the same way.'
    ];
  }
  function openSyncSetup(mode) {
    var upd = mode === 'update';
    if (!scriptOpts) scriptOpts = { tz: guessTz(), title: 'Baby Log', pass: '' };
    var o = scriptOpts, onPhone = !isWide();
    loadSyncScript().catch(function () { });
    var h = sheetHead(upd ? 'Update the sync script' : 'Set up a new Google Sheet', 'sync');
    if (upd) {
      h += '<p class="muted" style="margin:-4px 0 12px">' + (S.sync.sv && S.sync.sv < SCRIPT_V ? 'Your Sheet runs sync script ' + S.sync.sv + '. This app needs version ' + SCRIPT_V + '.'
        : S.sync.sv ? 'Your Sheet runs sync script ' + S.sync.sv + ', the latest. You only need this if you’re fixing or redoing the setup.' : 'The latest sync script (version ' + SCRIPT_V + ').') + ' Takes about 2 minutes on a computer.</p>';
    } else {
      h += '<p class="muted" style="margin:-4px 0 12px">You need a computer, a Google account and about 10 minutes. You only do this once.' +
        (onPhone ? ' On a phone right now? Tap <b>Send to computer</b> to email yourself the script and these steps.' : '') + '</p>';
    }
    h += '<div class="flabel">1. Get the script</div>' +
      (upd ? '' : textField('gsTitle', 'Name for the spreadsheet', o.title, 'Baby Log')) +
      textField('gsTz', 'Time zone for dates in the Sheet', o.tz, 'e.g. America/New_York') +
      (upd ? '' : '<details class="more"><summary>Choose the passphrase yourself (optional)</summary>' +
        '<p class="hint" style="margin:6px 2px 8px">Leave this blank: the first phone that connects locks the Sheet with a random passphrase, and the other phone gets it inside the share code. If you fill it in, you’ll need to type it on each phone.</p>' +
        '<input class="input" type="text" name="gsPass" value="' + esc(o.pass || '') + '" autocapitalize="off" autocomplete="off" spellcheck="false" placeholder="At least 8 characters"></details>') +
      '<div class="btns" style="margin-top:6px"><button class="btn" data-act="scriptCopy">' + icon('copy') + 'Copy script</button>' + (onPhone ? '<button class="btn ghost" data-act="scriptSend">' + icon('share') + 'Send to computer</button>' : '') + '</div>' +
      '<div class="flabel" style="margin-top:20px">2. ' + (upd ? 'Paste it over the old one' : 'Follow these steps') + '</div>' +
      '<ol class="steps">' + scriptSteps(mode).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ol>';
    if (upd) {
      h += '<div class="btns"><button class="btn" data-act="scriptCheck">' + icon('refresh') + 'Check again</button></div>';
    } else {
      h += '<div class="note-box"><b>If something goes wrong</b><br>' +
        '“Got a web page instead of data”: “Who has access” isn’t set to Anyone. In Apps Script: Deploy → Manage deployments → pencil → Anyone → Deploy.<br><br>' +
        '“Already linked to another phone”: you’re the second phone. Paste the code from Share connection on the first phone instead of the link.</div>';
    }
    h += '<a class="btn ghost" style="width:100%;text-decoration:none;margin-top:10px" href="' + GUIDE_URL + '" target="_blank" rel="noopener">' + icon('help') + 'Open the full guide online</a>' +
      '<div class="btns"><button class="btn ghost" data-act="syncBack">Back</button></div>';
    openSheet(h, { kind: 'syncSetup', mode: mode, first: sheetCtx && sheetCtx.first });
  }
  function scriptText(o) {
    var src = window.BABYLOG_SYNC_SCRIPT;
    return src ? fillScript(src, o) : '';
  }
  function scriptEmail(mode, script) {
    var steps = scriptSteps(mode).map(function (t, i) { return (i + 1) + '. ' + t.replace(/<[^>]+>/g, ''); });
    return (mode === 'update' ? 'Update the Baby Log sync script' : 'Set up Baby Log sync') + '\n\n' + steps.join('\n') +
      '\n\nFull guide: ' + GUIDE_URL + '\n\n----- Copy everything below this line -----\n\n' + script;
  }
  function syncConnect(btn) {
    var raw = fv('syncUrl'), sec = fv('syncSecret');
    var jn = parseJoin(raw);
    if (jn) raw = jn.url + '#' + encodeURIComponent(jn.secret);
    var m = raw.match(/https:\/\/\S+/);
    if (!m) { showSyncErr('Paste the web app URL. It starts with https://'); return; }
    var url = m[0];
    var hashAt = url.indexOf('#');
    if (hashAt > 0) { if (!sec) { try { sec = decodeURIComponent(url.slice(hashAt + 1)); } catch (e) { sec = url.slice(hashAt + 1); } } url = url.slice(0, hashAt); }
    if (!sec) sec = setupPass || genPassphrase();
    var first = sheetCtx && sheetCtx.first;
    S.sync = { url: url, secret: sec, since: 0, pushedAt: 0, lastOk: 0, lastErr: '' };
    btn.textContent = 'Connecting…';
    btn.disabled = true;
    syncNow(false).then(function (res) {
      if (!res || !res.ok) {
        S.sync = defaults().sync;
        save();
        renderTop();
        btn.textContent = 'Connect';
        btn.disabled = false;
        showSyncErr((res && res.error) || 'Could not connect');
        return;
      }
      closeSheet();
      render();
      toast('Connected · sent ' + res.sent + ', received ' + res.got);
      if (first && !S.baby.dob) setTimeout(function () { openSettings(true); }, 300);
    });
  }
  /* A random passphrase the first phone gives the Sheet; the other phone gets it inside the sync code. */
  function genPassphrase() {
    var abc = 'abcdefghjkmnpqrstuvwxyz23456789', out = '', bytes = new Uint8Array(20);
    (window.crypto || window.msCrypto).getRandomValues(bytes);
    for (var i = 0; i < 20; i++) { out += abc[bytes[i] % abc.length]; if (i % 5 === 4 && i < 19) out += '-'; }
    return out;
  }
  function showSyncErr(msg) { var el = $('#syncErr'); if (el) { el.textContent = msg; el.hidden = false; } else toast(msg); }

  /* ================= pumping schedule ================= */
  function hm(str) { var m = /^(\d{1,2}):(\d{2})/.exec(str || ''); return m ? (+m[1]) * 60 + (+m[2]) : 360; }
  function fmtMinutes(mins) { var d = new Date(); d.setHours(0, 0, 0, 0); d.setMinutes(((mins % 1440) + 1440) % 1440); return fmtTime(d.getTime()); }
  function pumpOffsets(P) {
    var n = Math.max(1, Math.min(12, Math.round(+P.n) || 8)), st = hm(P.start), offs = [], step;
    if (P.mode === 'window' && n > 1) {
      var span = hm(P.end) - st;
      if (span <= 0) span += 1440;
      step = span / (n - 1);
      for (var i = 0; i < n; i++) offs.push(Math.round(span * i / (n - 1) / 15) * 15);
    } else {
      step = 1440 / n;
      for (var j = 0; j < n; j++) offs.push(Math.round(1440 * j / n / 15) * 15);
    }
    var gaps = offs.map(function (o, k) { return (k < n - 1 ? offs[k + 1] : offs[0] + 1440) - o; });
    return { n: n, st: st, offs: offs, step: step, longest: n > 1 ? Math.max.apply(null, gaps) : 1440, window: P.mode === 'window' };
  }
  function cycleStart(t, st) {
    var d = new Date(t);
    d.setHours(Math.floor(st / 60), st % 60, 0, 0);
    if (d.getTime() > t) d.setDate(d.getDate() - 1);
    return d.getTime();
  }
  function slotTime(c0, st, off) { var d = new Date(c0); d.setHours(0, 0, 0, 0); d.setMinutes(st + off); return d.getTime(); }
  function pumpCycle(c0, plan, pumps) {
    var n = plan.n;
    var times = plan.offs.map(function (o) { return slotTime(c0, plan.st, o); });
    var prevLast = slotTime(addDays(c0, -1), plan.st, plan.offs[n - 1]);
    var nextFirst = slotTime(addDays(c0, 1), plan.st, plan.offs[0]);
    var edge = plan.step * MIN / 2;
    return times.map(function (t, i) {
      var prev = i ? times[i - 1] : prevLast, next = i < n - 1 ? times[i + 1] : nextFirst;
      var back = (t - prev) / 2, fwd = (next - t) / 2;
      if (plan.window) { if (i === 0) back = Math.min(back, edge); if (i === n - 1) fwd = Math.min(fwd, edge); }
      if (n === 1) { back = Math.min(back, 3 * HOUR); fwd = Math.min(fwd, 3 * HOUR); }
      var from = t - back, to = t + fwd, hit = null;
      for (var k = 0; k < pumps.length; k++) if (pumps[k].s >= from && pumps[k].s < to) { hit = pumps[k]; break; }
      return { i: i, at: t, from: from, to: to, done: !!hit, entry: hit };
    });
  }
  function pumpStatus(now) {
    var P = S.pump;
    if (!P.on) return null;
    var plan = pumpOffsets(P);
    var pumps = live(S.entries).filter(function (e) { return e.t === 'pump'; });
    var c0 = cycleStart(now, plan.st);
    var cur = pumpCycle(c0, plan, pumps), nxt = pumpCycle(addDays(c0, 1), plan, pumps);
    var next = null;
    cur.concat(nxt).some(function (sl) { if (!sl.done && sl.to > now) { next = sl; return true; } return false; });
    var ml = 0, c1 = addDays(c0, 1);
    pumps.forEach(function (e) { if (e.s >= c0 && e.s < c1) ml += (e.d.l || 0) + (e.d.r || 0); });
    return { plan: plan, slots: cur, nextSlots: nxt, next: next, done: cur.filter(function (x) { return x.done; }).length, ml: ml, c0: c0 };
  }
  function pumpCard() {
    var now = Date.now(), ps = pumpStatus(now);
    if (!ps) return '';
    var nx = ps.next, line = '';
    if (nx) {
      if (nx.at <= now) line = '<b>Due now</b> · ' + fmtTime(nx.at) + ' session';
      else line = 'Next at <b>' + fmtTime(nx.at) + '</b>' + (dayDiff(nx.at, now) === 1 ? ' tomorrow' : '') + ' · in <span data-until="' + nx.at + '">' + durTxt(Math.max(60, nx.at - now) / 1000) + '</span>';
    }
    var h = '<div class="card timer pumpcard" style="' + tcOf('pump') + '"><div class="timer-head"><span class="ttl">Pumping plan</span>' +
      '<span class="muted small">' + ps.done + ' of ' + ps.plan.n + ' done' + (ps.ml ? ' · ' + fmtVol(ps.ml) : '') + '</span>' +
      '<button class="iconbtn" style="margin-left:auto;width:34px;height:34px" data-act="pumpPlan" aria-label="Edit plan">' + icon('gear') + '</button></div>' +
      (line ? '<div style="font-size:15px;margin:-4px 0 2px">' + line + '</div>' : '') +
      '<div class="slots">' + ps.slots.map(function (sl) {
        var cls = sl.done ? 'done' : (nx && sl.at === nx.at) ? 'next' : (sl.to <= now ? 'missed' : '');
        return '<button class="slot ' + cls + '" data-act="pumpSlot" data-at="' + sl.at + '" data-to="' + sl.to + '">' + (sl.done ? icon('check') : '') + fmtTime(sl.at).replace(':00', '') + '</button>';
      }).join('') + '</div>' +
      '<div class="row"><button class="btn small" data-act="pumpLogNow">' + icon('plus') + 'Log pumping</button></div></div>';
    return h;
  }
  var lastPumpSig = null;
  function syncPumpAlarms() {
    var want = [];
    var P = S.pump;
    if (P.on && !S.settings.mute.pump) {
      var now = Date.now(), ps = pumpStatus(now);
      ps.slots.forEach(function (sl, i) {
        var at = (!sl.done && sl.at > now + 30000) ? sl.at : ps.nextSlots[i].at;
        want.push([i, at]);
      });
    }
    var sig = JSON.stringify(want);
    if (sig === lastPumpSig) return;
    lastPumpSig = sig;
    if (!A || !A.scheduleAlarm) return;
    try {
      A.cancelAlarms('pump');
      want.forEach(function (w) {
        A.scheduleAlarm('pump' + w[0], w[1], 'Time to pump', 'Session ' + (w[0] + 1) + ' of ' + want.length + ' (' + fmtTime(w[1]) + '). Tap to open Baby Log and log it.', DAY);
      });
    } catch (e) { /* ignore */ }
  }
  function openPumpChooser() {
    var ps = pumpStatus(Date.now());
    var h = sheetHead('Pumping', 'pump') +
      (ps && ps.next ? '<p class="muted" style="margin:-4px 0 14px">Next scheduled session: ' + fmtTime(ps.next.at) + (ps.next.at <= Date.now() ? ' (due now)' : '') + '</p>' : '') +
      '<div class="btns" style="flex-direction:column;margin-top:0"><button class="btn" data-act="pumpLogNow">Log a pumping session</button>' +
      '<button class="btn ghost" data-act="pumpPlan">' + icon('clock') + (S.pump.on ? 'Edit pumping schedule' : 'Set up a pumping schedule') + '</button></div>';
    openSheet(h, { kind: 'pumpChooser' });
  }
  function openPumpPlan() {
    var P = S.pump;
    var h = sheetHead('Pumping schedule', 'pump') +
      '<p class="muted" style="margin:-4px 0 12px">Choose how many sessions a day and when the first one is. Baby Log spaces them out and shows them on the Today screen' + (A ? ', and reminds you when each one is due' : '') + '.</p>' +
      '<div class="setrow"><span style="font-weight:600">Schedule on</span><button class="switch ' + (P.on || !P._seen ? 'on' : '') + '" data-act="switch" data-name="pumpOn"></button></div>' +
      '<div class="row">' + stepper('pn', 'Sessions per day', P.n, 1, 1, '', 12) +
      '<div class="field"><label>First session</label><input class="input" type="time" name="pstart" value="' + esc(P.start) + '"></div></div>' +
      seg('pmode', 'Spread sessions', [['day24', 'Around the clock'], ['window', 'Between set times']], P.mode) +
      '<div class="field" id="pEndField"' + (P.mode === 'window' ? '' : ' hidden') + '><label>Last session at</label><input class="input" type="time" name="pend" value="' + esc(P.end) + '"></div>' +
      '<div id="pPreview"></div>' +
      (A ? '<div class="setrow"><div><div style="font-weight:600">Notify on this phone</div><div class="muted small">At each session time. The schedule itself is shared with synced phones.</div></div><button class="switch ' + (!S.settings.mute.pump ? 'on' : '') + '" data-act="switch" data-name="pumpNotify"></button></div>'
        : '<div class="note-box" style="margin-top:6px"><b>Reminders on ' + (IS_IOS ? 'iPhone' : 'this device') + '</b><br>Add the sessions to your Calendar as daily repeating events with an alert. If you change the schedule later, delete the old “Pump” events first.' +
          '<div><button class="btn ghost small" style="margin-top:10px;width:100%" data-act="pumpIcs">' + icon('cal') + 'Add sessions to Calendar</button></div></div>') +
      '<div class="btns"><button class="btn" data-act="savePump">Save schedule</button></div>';
    openSheet(h, { kind: 'pump' });
    renderPumpPreview();
  }
  function readPumpForm() {
    var on = $('#sheet .switch[data-name="pumpOn"]'), nt = $('#sheet .switch[data-name="pumpNotify"]');
    return {
      on: !!(on && on.classList.contains('on')),
      n: Math.max(1, Math.min(12, Math.round(fnum('pn') || 8))),
      start: fv('pstart') || '06:00',
      mode: segVal('pmode') || 'day24',
      end: fv('pend') || '22:00',
      notifyHere: !!(nt && nt.classList.contains('on'))
    };
  }
  function renderPumpPreview() {
    var box = $('#pPreview');
    if (!box) return;
    var P = readPumpForm(), plan = pumpOffsets(P);
    var h = '<div class="flabel">Your day</div><div class="slots" style="margin-top:4px">' + plan.offs.map(function (o) {
      return '<span class="slot">' + fmtMinutes(plan.st + o).replace(':00', '') + '</span>';
    }).join('') + '</div>';
    var every = Math.round(plan.step);
    h += '<p class="hint" style="margin-top:-2px">About every ' + durTxt(every * 60) + (plan.window && plan.n > 1 ? ', with an overnight break of ' + durTxt(plan.longest * 60) : '') + '.</p>';
    if (plan.longest > 240) h += '<p class="hint warn">Longest stretch without pumping: ' + durTxt(plan.longest * 60) + '. While milk supply is building, guidance is usually to go no more than about 4 hours.</p>';
    if (plan.n < 8) h += '<p class="hint warn">That is fewer than the 8–12 sessions a day often suggested while milk is coming in.</p>';
    h += '<p class="hint">Common guidance while milk is coming in: 8–12 sessions in 24 hours, including overnight. A lactation consultant can tailor this to you.</p>';
    box.innerHTML = h;
  }
  function savePump() {
    var f = readPumpForm();
    if (f.mode === 'window' && hm(f.end) === hm(f.start)) { toast('Pick a last-session time different from the first'); return; }
    if (A) S.settings.mute.pump = !f.notifyHere;
    delete f.notifyHere;
    S.pump = Object.assign(S.pump, f, { _seen: true });
    closeSheet();
    lastPumpSig = null;
    if (f.on && !S.settings.mute.pump && A && !A.canNotify()) { pendingNotifSave = true; A.requestNotify(); }
    commit({ reminder: false });
    toast(f.on ? 'Schedule saved · ' + f.n + ' sessions a day' : 'Pumping schedule off');
  }
  function pumpIcs(P) {
    var plan = pumpOffsets(P), now = new Date(), stamp = now.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    var c0 = cycleStart(Date.now(), plan.st);
    function local(ms) { var d = new Date(ms); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; }
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Baby Log//Pumping schedule//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', 'X-WR-CALNAME:Pumping'];
    plan.offs.forEach(function (o, i) {
      var t = slotTime(c0, plan.st, o);
      if (t < Date.now()) t = slotTime(addDays(c0, 1), plan.st, o);
      L.push('BEGIN:VEVENT', 'UID:babylog-pump-' + i + '-' + stamp + '@babylog', 'DTSTAMP:' + stamp, 'DTSTART:' + local(t), 'DURATION:PT20M',
        'RRULE:FREQ=DAILY', 'SUMMARY:Pump (session ' + (i + 1) + ' of ' + plan.n + ')', 'DESCRIPTION:From your Baby Log pumping schedule. Log the session in Baby Log.',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Time to pump', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }
  function setLink(act, ic, title, sub) {
    return '<button class="setlink" data-act="' + act + '"><span class="badge" style="' + tc(act === 'openSync' ? EXTRA.sync.color : T.pump.color) + '">' + icon(ic) + '</span>' +
      '<span style="flex:1;min-width:0"><span style="display:block;font-weight:600">' + esc(title) + '</span><span class="muted small" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(sub) + '</span></span>' + icon('chevron') + '</button>';
  }

  /* ================= medicine schedules (prescriptions) ================= */
  function normName(x) { return String(x || '').trim().toLowerCase(); }
  function fmtHHMM(mins) { return pad(Math.floor(mins / 60)) + ':' + pad(mins % 60); }
  function rxLabel(rx) { return rx.name + (rx.dose ? ' · ' + rx.dose : ''); }
  function rxTimes(rx) {
    var seen = {};
    return (rx.times || []).filter(function (t) { if (!/^\d{1,2}:\d{2}$/.test(t) || seen[t]) return false; seen[t] = 1; return true; })
      .sort(function (a, b) { return hm(a) - hm(b); });
  }
  function rxActiveOn(rx, d0) {
    if (rx.x || rx.active === false) return false;
    var st = rx.start ? dayStart(fromInput(rx.start)) : 0, en = rx.end ? dayStart(addDays(fromInput(rx.end), 1)) : Infinity;
    return d0 >= st && d0 < en;
  }
  function rxGivenOn(rx, d0) {
    var d1 = dayStart(addDays(d0, 1)), n = normName(rx.name);
    return live(S.entries).filter(function (e) {
      return e.t === 'med' && e.s >= d0 && e.s < d1 && (e.d.rx ? e.d.rx === rx.id : normName(e.d.name) === n);
    }).sort(function (a, b) { return a.s - b.s; });
  }
  /* Every scheduled dose on the day of `now`, with the entry that covered it (if any). */
  function rxDoses(now) {
    var d0 = dayStart(now), out = [];
    live(S.rx).forEach(function (rx) {
      if (!rxActiveOn(rx, d0)) return;
      var times = rxTimes(rx), done = {}, loose = [];
      rxGivenOn(rx, d0).forEach(function (e) {
        if (e.d.slot && times.indexOf(e.d.slot) >= 0 && !done[e.d.slot]) done[e.d.slot] = e; else loose.push(e);
      });
      times.forEach(function (t) { if (!done[t] && loose.length) done[t] = loose.shift(); });
      times.forEach(function (t) {
        var d = new Date(d0); d.setHours(0, 0, 0, 0); d.setMinutes(hm(t));
        out.push({ rx: rx, time: t, at: d.getTime(), done: done[t] || null, key: rx.id + '|' + t });
      });
    });
    return out.sort(function (a, b) { return a.at - b.at || (a.rx.name < b.rx.name ? -1 : 1); });
  }
  function doseStatus(ds, now) {
    if (ds.done) return { cls: 'given', txt: 'Given ' + fmtTime(ds.done.s) };
    var diff = now - ds.at;
    if (diff >= 60 * MIN) return { cls: 'late', txt: fmtTime(ds.at) + ' · ' + durTxt(diff / 1000) + ' late' };
    if (diff >= -30 * MIN) return { cls: 'due', txt: fmtTime(ds.at) + ' · due now' };
    return { cls: 'later', txt: fmtTime(ds.at) + ' · in ' + durTxt(-diff / 1000) };
  }
  function medsCard() {
    var now = Date.now(), ds = rxDoses(now);
    if (!ds.length) return '';
    var rem = ds.filter(function (d) { return !d.done; });
    var urgent = rem.some(function (d) { return d.at - now <= 30 * MIN; });
    var h = '<div class="card timer medcard' + (urgent ? ' urgent' : '') + '" style="' + tcOf('med') + '"><div class="timer-head">' + icon('pill') +
      '<span class="ttl">Medicines today</span><span class="muted small" style="margin-left:auto">' + (ds.length - rem.length) + ' of ' + ds.length + ' given</span></div>';
    if (!rem.length) h += '<div class="medall">' + icon('check') + 'All of today’s doses are done</div>';
    else h += rem.map(function (d) {
      var st = doseStatus(d, now);
      return '<button class="medrow ' + st.cls + '" data-act="ckDose" data-key="' + esc(d.key) + '"><span class="dot"></span><span class="mtxt"><b>' + esc(rxLabel(d.rx)) + '</b><span>' + esc(st.txt) + '</span></span><span class="go">Give</span></button>';
    }).join('');
    return h + '</div>';
  }
  function ckMedsBlock(pre) {
    var now = Date.now(), ds = rxDoses(now);
    if (!ds.length) return '';
    var rem = ds.filter(function (d) { return !d.done; }), given = ds.filter(function (d) { return d.done; });
    var h = '<div class="ckmeds" style="' + tcOf('med') + '"><div class="ckmeds-head">' + icon('pill') + '<b>' + (rem.length ? 'Medicines still due today' : 'Medicines today') + '</b>' +
      '<button class="linkbtn small" data-act="rxManage">Manage</button></div>';
    if (rem.length) {
      h += rem.map(function (d) {
        var st = doseStatus(d, now), on = pre && pre[d.key];
        return '<button class="ckdose ' + st.cls + (on ? ' on' : '') + '" data-act="ckDoseTog" data-key="' + esc(d.key) + '"><span class="mtxt"><b>' + esc(rxLabel(d.rx)) + '</b><span>' + esc(st.txt) + '</span></span><span class="box">' + icon('check') + '</span></button>';
      }).join('');
      h += '<div class="ckmeds-foot">Tick the doses you are giving now.' + (given.length ? ' Already given today: ' + esc(given.map(function (d) { return d.rx.name + ' ' + fmtTime(d.done.s); }).join(', ')) + '.' : '') + '</div>';
    } else {
      h += '<div class="medall">' + icon('check') + 'All ' + plural(ds.length, 'dose') + ' given today</div>';
    }
    return h + '</div>';
  }
  function rxTimeRows(times) {
    return (times && times.length ? times : ['08:00']).map(function (t) {
      return '<div class="rxtime"><input class="input" type="time" name="rxt" value="' + esc(t) + '"><button class="iconbtn" data-act="rxDelTime" aria-label="Remove time">' + icon('x') + '</button></div>';
    }).join('');
  }
  function openRx(rx) {
    var isNew = !rx;
    rx = rx || { id: uid(), name: '', dose: '', times: ['08:00'], start: toDateInput(Date.now()), end: '', notes: '', active: true };
    var presets = [['Once', ['08:00']], ['Twice', ['08:00', '20:00']], ['3 times', ['08:00', '14:00', '20:00']], ['Every 8h', ['06:00', '14:00', '22:00']], ['Every 6h', ['00:00', '06:00', '12:00', '18:00']]];
    var h = sheetHead(isNew ? 'Medicine schedule' : 'Edit medicine schedule', 'med') +
      '<p class="muted" style="margin:-4px 0 12px">Enter it exactly as prescribed. Baby Log reminds you and keeps count of doses; it doesn’t check amounts or interactions.</p>' +
      textField('rxname', 'Medicine', rx.name, 'e.g. Amoxicillin', medNames()) +
      textField('rxdose', 'Dose', rx.dose, 'e.g. 2.5 ml') +
      '<div class="field"><label>Times each day</label><div id="rxTimes">' + rxTimeRows(rx.times) + '</div>' +
      '<div class="chips" style="margin-top:8px"><button class="chip" data-act="rxAddTime">' + icon('plus') + 'Add a time</button>' +
      presets.map(function (p) { return '<button class="chip" data-act="rxPreset" data-v="' + p[1].join(',') + '">' + p[0] + '</button>'; }).join('') + '</div></div>' +
      '<div class="row"><div class="field"><label>Start</label><input class="input" type="date" name="rxstart" value="' + esc(rx.start || '') + '"></div>' +
      '<div class="field"><label>Last day (optional)</label><input class="input" type="date" name="rxend" value="' + esc(rx.end || '') + '"></div></div>' +
      '<div class="chips" style="margin:-6px 0 14px"><span class="muted small" style="align-self:center;margin-right:2px">Course:</span>' +
      [5, 7, 10, 14].map(function (n) { return '<button class="chip" data-act="rxDays" data-v="' + n + '">' + n + ' days</button>'; }).join('') +
      '<button class="chip" data-act="rxDays" data-v="0">Ongoing</button></div>' +
      '<div class="field"><label>Notes</label><textarea class="input" name="rxnotes" placeholder="e.g. with a feed, shake well, prescribed by…">' + esc(rx.notes || '') + '</textarea></div>' +
      (isNew ? '' : '<div class="setrow"><span style="font-weight:600">Active</span><button class="switch ' + (rx.active !== false ? 'on' : '') + '" data-act="switch" data-name="rxactive"></button></div>') +
      (A ? '' : '<button class="btn ghost small" style="width:100%;margin-top:6px" data-act="rxIcs">' + icon('cal') + 'Add these times to Calendar</button>') +
      saveBtns(!isNew);
    openSheet(h, { kind: 'rx', item: rx, isNew: isNew });
  }
  function readRxForm() {
    var it = JSON.parse(JSON.stringify(sheetCtx.item));
    it.name = fv('rxname');
    it.dose = fv('rxdose');
    it.times = $$('#sheet input[name="rxt"]').map(function (x) { return x.value; }).filter(Boolean);
    it.times = rxTimes(it);
    it.start = fv('rxstart') || toDateInput(Date.now());
    it.end = fv('rxend');
    it.notes = fv('rxnotes');
    var sw = $('#sheet .switch[data-name="rxactive"]');
    if (sw) it.active = sw.classList.contains('on');
    if (!it.name) { toast('Enter the medicine name'); return null; }
    if (!it.times.length) { toast('Add at least one time'); return null; }
    if (it.end && fromInput(it.end) < fromInput(it.start)) { toast('The last day is before the start'); return null; }
    return it;
  }
  function saveRx() {
    var it = readRxForm();
    if (!it) return;
    var isNew = sheetCtx.isNew;
    upsert('rx', it);
    closeSheet();
    lastRxSig = null;
    if (A && A.canNotify && !A.canNotify()) { pendingNotifSave = true; A.requestNotify(); }
    commit();
    toast(isNew ? 'Schedule saved · ' + plural(it.times.length, 'dose') + ' a day' : 'Schedule saved');
  }
  function rxIcs(rx) {
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    function local(ms) { var d = new Date(ms); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; }
    var first = Math.max(dayStart(fromInput(rx.start)), dayStart(Date.now()));
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Baby Log//Medicine schedule//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    rxTimes(rx).forEach(function (t, i) {
      var d = new Date(first); d.setMinutes(hm(t));
      var rule = 'RRULE:FREQ=DAILY' + (rx.end ? ';UNTIL=' + rx.end.replace(/-/g, '') + 'T235959' : '');
      L.push('BEGIN:VEVENT', 'UID:babylog-rx-' + rx.id + '-' + i + '-' + stamp + '@babylog', 'DTSTAMP:' + stamp, 'DTSTART:' + local(d.getTime()), 'DURATION:PT10M', rule,
        'SUMMARY:' + (rx.name + (rx.dose ? ' ' + rx.dose : '')).replace(/[,;\\]/g, ' '), 'DESCRIPTION:Medicine from your Baby Log schedule. Check it off in a Baby Log check-in.',
        'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Medicine due', 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }
  /* Android: a daily notification per dose time, skipping today's if it was already given, ending with the course. */
  var lastRxSig = null;
  function syncRxAlarms() {
    var want = [], now = Date.now(), d0 = dayStart(now), todays = rxDoses(now), n = 0;
    live(S.rx).forEach(function (rx) {
      if (rx.active === false) return;
      var until = rx.end ? dayStart(addDays(fromInput(rx.end), 1)) - 1 : 0;
      if (until && until < now) return;
      var startDay = rx.start ? dayStart(fromInput(rx.start)) : d0;
      rxTimes(rx).forEach(function (t) {
        var day = Math.max(startDay, d0), at;
        var mk = function (dd) { var d = new Date(dd); d.setHours(0, 0, 0, 0); d.setMinutes(hm(t)); return d.getTime(); };
        at = mk(day);
        var today = todays.filter(function (x) { return x.rx.id === rx.id && x.time === t; })[0];
        if (at <= now + 30000 || (day === d0 && today && today.done)) at = mk(addDays(day, 1));
        if (until && at > until) return;
        want.push(['rx' + (n++), at, rxLabel(rx), fmtMinutes(hm(t)) + ' dose. Open Baby Log and tick it off in a check-in.', until]);
      });
    });
    if (S.settings.mute.meds) want = [];
    var sig = JSON.stringify(want);
    if (sig === lastRxSig) return;
    lastRxSig = sig;
    if (!A || !A.scheduleAlarm) return;
    try {
      A.cancelAlarms('rx');
      want.forEach(function (w) {
        if (A.scheduleAlarm2) A.scheduleAlarm2(w[0], w[1], 'Medicine due: ' + w[2], w[3], DAY, w[4]);
        else A.scheduleAlarm(w[0], w[1], 'Medicine due: ' + w[2], w[3], DAY);
      });
    } catch (e) { /* ignore */ }
  }

  /* ================= to-do and appointment reminders ================= */
  var lastTaskSig = null;
  function taskPlan() {
    var want = [], now = Date.now(), mu = S.settings.mute;
    if (!mu.todos) live(S.todos).forEach(function (t) {
      if (!t.done && t.rem && t.rem > now + 15000) want.push(['todo:' + t.id, t.rem, 'To-do: ' + t.text, t.due ? 'Deadline ' + fmtDate(fromInput(t.due)) + '. Open Baby Log to tick it off.' : 'Open Baby Log to tick it off.']);
    });
    if (!mu.appts) live(S.appts).forEach(function (a) {
      var m = +a.rem || 0, at = a.ts - m * MIN;
      if (!a.done && m > 0 && at > now + 15000) want.push(['appt:' + a.id, at, 'Coming up: ' + (a.title || 'Appointment'), fmtWhen(a.ts) + (a.where ? ' · ' + a.where : '')]);
    });
    return want;
  }
  function syncTaskAlarms() {
    var want = taskPlan(), sig = JSON.stringify(want);
    if (sig === lastTaskSig) return;
    lastTaskSig = sig;
    if (!A || !A.scheduleAlarm) return;
    try {
      A.cancelAlarms('todo:');
      A.cancelAlarms('appt:');
      want.forEach(function (w) { A.scheduleAlarm(w[0], w[1], w[2], w[3], 0); });
    } catch (e) { /* ignore */ }
  }
  /* One calendar event with an alert, for iPhone and computers (they can't get Baby Log notifications). */
  function icsOne(o) {
    var stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    function local(ms) { var d = new Date(ms); return d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00'; }
    function txt(v) { return String(v || '').replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1'); }
    var L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Baby Log//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VEVENT', 'UID:babylog-' + o.id + '-' + stamp + '@babylog', 'DTSTAMP:' + stamp, 'DTSTART:' + local(o.start), 'DURATION:PT' + (o.mins || 15) + 'M',
      'SUMMARY:' + txt(o.title)];
    if (o.where) L.push('LOCATION:' + txt(o.where));
    if (o.desc) L.push('DESCRIPTION:' + txt(o.desc));
    if (o.alarm != null) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + txt(o.title), 'TRIGGER:-PT' + o.alarm + 'M', 'END:VALARM');
    L.push('END:VEVENT', 'END:VCALENDAR');
    return L.join('\r\n') + '\r\n';
  }

  /* ================= check-in: log a whole care round at once ================= */
  function lastLogInfo() {
    var es = entries().filter(function (e) { return e.t !== 'growth'; });
    if (!es.length) return null;
    var e = es[0], group = e.r ? es.filter(function (x) { return x.r === e.r; }) : [e];
    group.sort(function (a, b) { return a.s - b.s; });
    return {
      at: group[group.length - 1].e && group[group.length - 1].t === 'sleep' ? group[group.length - 1].e : group[0].s,
      text: group.map(function (x) { return entryTitle(x).replace(' · ', ' '); }).join(', ')
    };
  }
  function lastRound() {
    var best = null;
    S.entries.forEach(function (e) { if (!e.x && e.r && e.t !== 'sleep' && (!best || e.s > best.s)) best = e; });
    return best ? live(S.entries).filter(function (x) { return x.r === best.r && x.t !== 'sleep'; }) : null;
  }
  function ckDefaults() {
    var lb = lastOf(['breast']), lbo = lastOf(['bottle']), lp = lastOf(['pump']), lm = lastOf(['med']);
    return {
      diaper: { pee: true, poo: false, color: '' },
      breast: { l: lb ? lb.d.l : 600, r: lb ? lb.d.r : 600, last: '' },
      bottle: { ml: lbo ? lbo.d.ml : 2 * OZ_ML, milk: lbo ? lbo.d.milk : 'formula' },
      pump: { l: lp ? lp.d.l : null, r: lp ? lp.d.r : null },
      med: { name: lm ? lm.d.name : 'Vitamin D drops', dose: lm ? lm.d.dose : '' },
      temp: { c: null, method: 'Rectal' },
      note: { tags: [], n: '' }
    };
  }
  function ckSection(k, type, label, sub, body, on) {
    var meta = T[type] || EXTRA[type];
    return '<div class="ck' + (on ? ' on' : '') + '" data-k="' + k + '" style="' + tc(meta.color) + '">' +
      '<button class="ck-head" data-act="ckToggle"><span class="badge">' + icon(meta.icon) + '</span>' +
      '<span class="ck-txt"><span class="t">' + esc(label) + '</span>' + (sub ? '<span class="s">' + esc(sub) + '</span>' : '') + '</span>' +
      '<span class="box">' + icon('check') + '</span></button>' +
      (body ? '<div class="ck-body">' + body + '</div>' : '') + '</div>';
  }
  function openCheckin(pre) {
    pre = pre || {};
    var V = ckDefaults(), C = Object.assign({}, pre.checked || {});
    Object.keys(pre.vals || {}).forEach(function (k) { V[k] = Object.assign(V[k], pre.vals[k]); });
    var sl = S.timers.sleep;
    if (sl && C.wake === undefined) C.wake = true;
    var info = lastLogInfo(), lr = lastRound(), lb = lastOf(['breast']), lbo = lastOf(['bottle']);
    var q = U().v === 'ml' ? [30, 60, 90, 120] : [1, 2, 3, 4];
    var h = '<div class="sheet-head"><h2>Check in</h2><button class="iconbtn" data-act="closeSheet" aria-label="Close">' + icon('x') + '</button></div>';
    h += '<div class="note-box" style="margin:-6px 0 12px">' + (info ? 'Last log <b>' + fmtTime(info.at) + '</b> (' + ago(info.at) + '): ' + esc(info.text) : 'Tick everything that happened this round, then save once.') +
      (lr ? '<div><button class="linkbtn small" style="margin-top:8px" data-act="ckSame">' + icon('refresh') + ' Same as last time</button></div>' : '') + '</div>';
    h += ckMedsBlock(pre.doses);
    h += timeField('s', 'When', pre.s || Date.now());
    if (sl) h += ckSection('wake', 'sleep', 'Woke up', 'Ends the sleep that started ' + fmtTime(sl.s) + ' (' + durTxt((Date.now() - sl.s) / 1000) + ')', '', C.wake);
    h += ckSection('diaper', 'diaper', 'Diaper', '', '<div class="field"><div class="toggles" style="' + tcOf('diaper') + '">' +
      '<button class="tog ' + (V.diaper.pee ? 'on' : '') + '" data-act="tog" data-name="pee">Wet</button><button class="tog ' + (V.diaper.poo ? 'on' : '') + '" data-act="tog" data-name="poo">Dirty</button></div></div>' +
      '<div class="field"><label>Poop color (optional)</label><div class="chips">' + STOOL.map(function (c) {
        return '<button class="chip ' + (V.diaper.color === c.k ? 'on' : '') + '" data-act="stool" data-v="' + c.k + '"><span class="sw" style="background:' + c.c + '"></span>' + c.label + '</button>';
      }).join('') + '</div><div class="hint warn" id="stoolWarn" hidden>Pale/white/gray poop or blood: call your pediatrician.</div></div>', C.diaper);
    h += ckSection('breast', 'breast', 'Breastfed', lb && lb.d.last ? 'Last feed ended on the ' + (lb.d.last === 'L' ? 'left' : 'right') : '',
      '<div class="row">' + stepper('bl', 'Left', Math.round((V.breast.l || 0) / 60), 1, 0, 'min') + stepper('br', 'Right', Math.round((V.breast.r || 0) / 60), 1, 0, 'min') + '</div>' +
      seg('blast', 'Ended on', [['L', 'Left'], ['R', 'Right']], V.breast.last), C.breast);
    h += ckSection('bottle', 'bottle', 'Bottle', lbo ? 'Last: ' + fmtVol(lbo.d.ml) + ' ' + ({ breast: 'breast milk', formula: 'formula', mixed: 'mixed' }[lbo.d.milk] || '') : 'Formula or pumped milk',
      stepper('bml', 'Amount', volIn(V.bottle.ml), U().v === 'ml' ? 10 : 0.5, 0, volUnit()) +
      '<div class="chips" style="margin:-6px 0 14px">' + q.map(function (x) { return '<button class="chip" data-act="setNum" data-f="bml" data-v="' + x + '">' + x + ' ' + volUnit() + '</button>'; }).join('') + '</div>' +
      seg('bmilk', 'Milk', [['formula', 'Formula'], ['breast', 'Breast milk'], ['mixed', 'Mixed']], V.bottle.milk), C.bottle);
    h += ckSection('pump', 'pump', 'Pumped', '',
      '<div class="row">' + stepper('pl', 'Left', V.pump.l != null ? volIn(V.pump.l) : '', U().v === 'ml' ? 5 : 0.25, 0, volUnit()) + stepper('pr', 'Right', V.pump.r != null ? volIn(V.pump.r) : '', U().v === 'ml' ? 5 : 0.25, 0, volUnit()) + '</div>', C.pump);
    h += ckSection('med', 'med', 'Medicine', V.med.name ? V.med.name + (V.med.dose ? ', ' + V.med.dose : '') : '',
      textField('mname', 'Medicine', V.med.name, 'e.g. Vitamin D drops', medNames()) + textField('mdose', 'Dose', V.med.dose, 'As directed by your pediatrician'), C.med);
    h += ckSection('temp', 'temp', 'Temperature', '',
      stepper('tc', 'Temperature', V.temp.c != null ? cToDisp(V.temp.c) : '', 0.1, 0, U().t === 'C' ? '°C' : '°F') +
      seg('tmethod', 'Method', [['Rectal', 'Rectal'], ['Armpit', 'Armpit'], ['Forehead', 'Forehead'], ['Ear', 'Ear']], V.temp.method), C.temp);
    h += ckSection('note', 'note', 'Note', 'Spit-up, rash, fussy…',
      '<div class="field"><div class="chips">' + NOTE_TAGS.map(function (t) { return '<button class="chip ' + (V.note.tags.indexOf(t) >= 0 ? 'on' : '') + '" data-act="chipTog" data-v="' + esc(t) + '">' + esc(t) + '</button>'; }).join('') + '</div></div>' +
      '<div class="field"><textarea class="input" name="ntext" placeholder="Details (optional)">' + esc(V.note.n) + '</textarea></div>', C.note);
    h += ckSection('sleep', 'sleep', sl ? 'Back to sleep' : 'Fell asleep', 'Starts the sleep timer now', '', C.sleep);
    h += '<div class="btns"><button class="btn" data-act="ckSave" id="ckSaveBtn">Save</button></div>';
    openSheet(h, { kind: 'checkin' });
    updateCkCount();
  }
  function updateCkCount() {
    var n = $$('#sheet .ck.on').length + $$('#sheet .ckdose.on').length, b = $('#ckSaveBtn');
    if (b) b.textContent = n ? 'Save ' + plural(n, 'item') : 'Save';
  }
  function ckSame() {
    var lr = lastRound();
    if (!lr) return;
    var C = {}, V = {};
    lr.forEach(function (e) {
      var d = e.d || {};
      if (e.t === 'diaper') { C.diaper = true; V.diaper = { pee: !!d.pee, poo: !!d.poo, color: '' }; }
      if (e.t === 'breast') { C.breast = true; V.breast = { l: d.l, r: d.r, last: '' }; }
      if (e.t === 'bottle') { C.bottle = true; V.bottle = { ml: d.ml, milk: d.milk }; }
      if (e.t === 'pump') { C.pump = true; V.pump = { l: d.l, r: d.r }; }
      if (e.t === 'med') { C.med = true; V.med = { name: d.name, dose: d.dose }; }
    });
    var s = fromInput(fv('s')), doses = {};
    $$('#sheet .ckdose.on').forEach(function (x) { doses[x.getAttribute('data-key')] = true; });
    openCheckin({ checked: C, vals: V, s: isNaN(s) ? Date.now() : s, doses: doses });
    toast('Filled in from your last check-in');
  }
  function saveCheckin() {
    var t = fromInput(fv('s'));
    if (isNaN(t)) { toast('Pick a time'); return; }
    if (t > Date.now() + 5 * MIN) { toast('That time is in the future'); return; }
    var on = {}, doseKeys = $$('#sheet .ckdose.on').map(function (x) { return x.getAttribute('data-key'); });
    $$('#sheet .ck.on').forEach(function (el) { on[el.getAttribute('data-k')] = true; });
    if (!Object.keys(on).length && !doseKeys.length) { toast('Tick at least one thing'); return; }
    var sl = S.timers.sleep, prevTimer = sl ? JSON.parse(JSON.stringify(sl)) : null;
    var round = uid(), made = [], k = 0;
    function add(type, d, extra) { var e = Object.assign({ id: uid(), t: type, s: t + (k++) * 1000, d: d, r: round }, extra || {}); made.push(e); return e; }
    if (on.wake && sl && t <= sl.s + MIN) { toast('Wake time must be after the sleep started (' + fmtTime(sl.s) + ')'); return; }
    if (on.sleep && sl && !on.wake) { toast('Tick “Woke up” first, or the current sleep keeps running'); return; }
    if (on.diaper) {
      var pee = !!$('#sheet .tog[data-name="pee"].on'), poo = !!$('#sheet .tog[data-name="poo"].on');
      var ch = $('#sheet [data-act="stool"].on'), color = ch ? ch.getAttribute('data-v') : '';
      if (color) poo = true;
      if (!pee && !poo) { toast('Diaper: choose wet and/or dirty'); return; }
      add('diaper', { pee: pee, poo: poo, color: color });
    }
    if (on.breast) {
      var bl = fnum('bl') || 0, br = fnum('br') || 0;
      if (bl + br <= 0) { toast('Breastfed: add minutes for at least one side'); return; }
      var be = add('breast', { l: Math.round(bl * 60), r: Math.round(br * 60), last: segVal('blast') || '' });
      be.e = be.s + (bl + br) * MIN;
    }
    if (on.bottle) {
      var a = fnum('bml');
      if (!a || a <= 0) { toast('Bottle: enter the amount'); return; }
      add('bottle', { ml: volOut(a), milk: segVal('bmilk') || 'formula' });
    }
    if (on.pump) {
      var pl = fnum('pl'), pr = fnum('pr');
      if (!pl && !pr) { toast('Pumped: enter an amount'); return; }
      add('pump', { l: pl ? volOut(pl) : 0, r: pr ? volOut(pr) : 0, min: 0 });
    }
    if (on.med) {
      var mn = fv('mname');
      if (!mn) { toast('Medicine: enter the name'); return; }
      add('med', { name: mn, dose: fv('mdose') });
    }
    var skipped = [];
    if (doseKeys.length) {
      var todays = rxDoses(Date.now());
      doseKeys.forEach(function (key) {
        var ds = todays.filter(function (x) { return x.key === key; })[0];
        if (!ds) return;
        // Safety: if the other phone already logged this dose, don't log it twice.
        if (ds.done) { skipped.push(ds.rx.name + ' ' + fmtMinutes(hm(ds.time)) + ' (already given ' + fmtTime(ds.done.s) + (ds.done.by ? ' by ' + ds.done.by : '') + ')'); return; }
        add('med', { name: ds.rx.name, dose: ds.rx.dose || '', rx: ds.rx.id, slot: ds.time });
      });
    }
    if (on.temp) {
      var tv = fnum('tc');
      if (tv == null) { toast('Temperature: enter the reading'); return; }
      var c = U().t === 'C' ? tv : (tv - 32) * 5 / 9;
      if (c < 30 || c > 44) { toast('That temperature looks off. Check the number and units'); return; }
      add('temp', { c: +c.toFixed(2), method: segVal('tmethod') || 'Rectal' });
    }
    if (on.note) {
      var tags = $$('#sheet [data-act="chipTog"].on').map(function (x) { return x.getAttribute('data-v'); }), nt = fv('ntext');
      if (!tags.length && !nt) { toast('Note: add a tag or some details'); return; }
      add('note', { tags: tags }, { n: nt });
    }
    if (on.wake && sl) {
      made.unshift({ id: uid(), t: 'sleep', s: sl.s, e: t, d: {}, r: round });
      delete S.timers.sleep;
    }
    made.forEach(function (e) { upsert('entries', e); });
    if (on.sleep) S.timers.sleep = { s: Date.now() };
    if (on.pump && A && A.clearNotification) { try { A.clearNotification('pump'); } catch (err) { } }
    if (doseKeys.length && A && A.clearNotification) { try { A.clearNotification('rx'); } catch (err) { } }
    closeSheet();
    haptic();
    commit();
    var n = made.length;
    if (skipped.length) {
      ask('Some doses were already logged', 'Not logged again:\n' + skipped.join('\n'), 'OK');
      if (!n) return;
    }
    toast((n ? 'Logged ' + plural(n, 'item') : 'Sleep timer started') + (n && on.sleep ? ' · sleep timer on' : ''), 'Undo', function () {
      made.forEach(function (e) { removeItem('entries', e.id); });
      if (prevTimer) S.timers.sleep = prevTimer; else delete S.timers.sleep;
      commit();
    });
  }

  /* ================= actions ================= */
  var H = {
    tab: function (b) { tab = b.getAttribute('data-tab'); $('#view').scrollTop = 0; render(); $('#view').scrollTop = 0; },
    settings: function () { openSettings(false); },
    closeSheet: function () {
      var reopen = sheetCtx && sheetCtx.first && (sheetCtx.kind === 'sync' || sheetCtx.kind === 'syncHelp') && !S.baby.dob;
      closeSheet();
      if (reopen) setTimeout(function () { openSettings(true); }, 280);
    },
    'new': function (b) { newEntry(b.getAttribute('data-type')); },
    newFeed: function () { openFeedChooser(); },
    newBreast: function () { openFeedChooser(); },
    newSleep: function () {
      if (S.timers.sleep) { toast('Sleep timer is already running'); return; }
      openSheet(sheetHead('Sleep', 'sleep') + '<div class="btns" style="margin-top:0;flex-direction:column"><button class="btn" data-act="slStart">' + icon('play') + 'Start sleep timer now</button><button class="btn ghost" data-act="slManual">Log a past sleep</button></div>');
    },
    sleepTile: function () { if (S.timers.sleep) return; H.newSleep(); },
    slStart: function () { S.timers.sleep = { s: Date.now() }; closeSheet(); haptic(); commit({ reminder: false }); },
    slManual: function () { closeSheet(); setTimeout(function () { newEntry('sleep'); }, 200); },
    slFinish: function () {
      var sl = S.timers.sleep; if (!sl) return;
      delete S.timers.sleep;
      if (Date.now() - sl.s < 60000) { toast('Under a minute, so it was not saved'); commit({ reminder: false }); return; }
      var e = { id: uid(), t: 'sleep', s: sl.s, e: Date.now(), d: {} };
      upsert('entries', e); haptic(); commit({ reminder: false });
      toast('Slept ' + durTxt((e.e - e.s) / 1000), 'Edit', function () { openEntry(findIn('entries', e.id), false); });
    },
    slDiscard: function () { ask('Discard sleep timer?', 'The running timer will be deleted.', 'Discard', true).then(function (y) { if (y) { delete S.timers.sleep; commit({ reminder: false }); } }); },
    btStart: function (b) {
      var side = b.getAttribute('data-side'), now = Date.now();
      S.timers.breast = { s: now, seg: [{ side: side, a: now, b: null }] };
      closeSheet(); haptic(); commit();
    },
    btSide: function (b) {
      var bt = S.timers.breast; if (!bt) return;
      var side = b.getAttribute('data-side'), now = Date.now(), cur = curSide(bt);
      if (cur) bt.seg[bt.seg.length - 1].b = now;
      if (cur !== side) bt.seg.push({ side: side, a: now, b: null });
      haptic(); commit({ reminder: false });
    },
    btFinish: function () {
      var bt = S.timers.breast; if (!bt) return;
      var now = Date.now(), lastSeg = bt.seg[bt.seg.length - 1];
      if (lastSeg && !lastSeg.b) lastSeg.b = now;
      var ss = sideSecs(bt);
      var real = bt.seg.filter(function (g) { return g.b - g.a > 3000; });
      var lastSide = (real[real.length - 1] || lastSeg || { side: 'R' }).side;
      delete S.timers.breast;
      if (ss.L + ss.R < 10) { toast('Under 10 seconds, so it was not saved'); commit(); return; }
      var e = { id: uid(), t: 'breast', s: bt.s, e: now, d: { l: Math.round(ss.L), r: Math.round(ss.R), last: lastSide } };
      upsert('entries', e); haptic(); commit();
      toast('Breastfeed saved · ' + durTxt(ss.L + ss.R), 'Edit', function () { openEntry(findIn('entries', e.id), false); });
    },
    btDiscard: function () { ask('Discard this feed?', 'The running timer will be deleted.', 'Discard', true).then(function (y) { if (y) { delete S.timers.breast; commit(); } }); },
    btManual: function () { closeSheet(); setTimeout(function () { newEntry('breast'); }, 200); },
    bottleFromChooser: function () { closeSheet(); setTimeout(function () { newEntry('bottle'); }, 200); },
    edit: function (b) { var e = findIn('entries', b.getAttribute('data-id')); if (e) openEntry(JSON.parse(JSON.stringify(e)), false); },
    sheetSave: function () { if (!sheetCtx) return; if (sheetCtx.kind === 'entry') saveEntry(); else if (sheetCtx.kind === 'rx') saveRx(); else saveOther(); },
    sheetDelete: function () {
      if (!sheetCtx) return;
      var kind = sheetCtx.kind === 'entry' ? 'entries' : sheetCtx.kind, id = sheetCtx.item.id;
      ask('Delete this?', '', 'Delete', true).then(function (y) {
        if (!y) return;
        removeItem(kind, id); closeSheet(); commit();
        toast('Deleted', 'Undo', function () { restoreItem(kind, id); commit(); });
      });
    },
    tshift: function (b) {
      var f = $('#sheet [name="' + b.getAttribute('data-f') + '"]');
      if (f) f.value = toInput(Date.now() - (+b.getAttribute('data-m')) * MIN);
    },
    stepup: function (b) { stepBy(b, 1); },
    stepdn: function (b) { stepBy(b, -1); },
    setNum: function (b) { var f = $('#sheet [name="' + b.getAttribute('data-f') + '"]'); if (f) f.value = b.getAttribute('data-v'); },
    seg: function (b) {
      var g = b.parentNode;
      $$('button', g).forEach(function (x) { x.classList.toggle('on', x === b); });
      g.setAttribute('data-value', b.getAttribute('data-v'));
      if (g.getAttribute('data-name') === 'uw') swapBirthWeight(b.getAttribute('data-v'));
      if (g.getAttribute('data-name') === 'pmode') { $('#pEndField').hidden = b.getAttribute('data-v') !== 'window'; renderPumpPreview(); }
    },
    tog: function (b) { b.classList.toggle('on'); },
    chipTog: function (b) { b.classList.toggle('on'); },
    stool: function (b) {
      var was = b.classList.contains('on');
      $$('#sheet [data-act="stool"]').forEach(function (x) { x.classList.remove('on'); });
      if (!was) { b.classList.add('on'); var poo = $('#sheet .tog[data-name="poo"]'); if (poo) poo.classList.add('on'); }
      var c = stoolOf(b.getAttribute('data-v'));
      $('#stoolWarn').hidden = !(!was && c && c.flag);
    },
    'switch': function (b) { b.classList.toggle('on'); },
    logFilter: function (b) { logFilter = b.getAttribute('data-f'); logDays = 14; render(); },
    logMore: function () { logDays += 14; render(); },
    toggleCk: function () { showAllCheckups = !showAllCheckups; render(); },
    pumpTile: function () { openPumpChooser(); },
    checkin: function () { haptic(); openCheckin(); },
    ckToggle: function (b) { b.closest('.ck').classList.toggle('on'); updateCkCount(); haptic(); },
    ckSame: function () { ckSame(); },
    ckSave: function () { saveCheckin(); },
    ckDoseTog: function (b) { b.classList.toggle('on'); updateCkCount(); haptic(); },
    ckDose: function (b) { var d = {}; d[b.getAttribute('data-key')] = true; haptic(); openCheckin({ doses: d }); },
    rxNew: function () { openRx(null); },
    rxEdit: function (b) { openRx(JSON.parse(JSON.stringify(findIn('rx', b.getAttribute('data-id'))))); },
    rxManage: function () { closeSheet(); tab = 'health'; render(); setTimeout(function () { var el = $('[data-act="rxNew"]'); if (el) el.scrollIntoView({ block: 'center' }); }, 60); },
    rxAddTime: function () {
      var box = $('#rxTimes'), last = $$('input[name="rxt"]', box).map(function (x) { return x.value; }).filter(Boolean).pop();
      var nx = last ? fmtHHMM((hm(last) + 240) % 1440) : '08:00';
      box.insertAdjacentHTML('beforeend', rxTimeRows([nx]));
    },
    rxDelTime: function (b) { if ($$('#rxTimes .rxtime').length > 1) b.closest('.rxtime').remove(); else toast('Keep at least one time'); },
    rxPreset: function (b) { $('#rxTimes').innerHTML = rxTimeRows(b.getAttribute('data-v').split(',')); },
    rxDays: function (b) {
      var n = +b.getAttribute('data-v'), st = fromInput(fv('rxstart'));
      if (isNaN(st)) st = dayStart(Date.now());
      $('#sheet [name="rxend"]').value = n ? toDateInput(addDays(st, n - 1)) : '';
      $$('#sheet [data-act="rxDays"]').forEach(function (x) { x.classList.toggle('on', x === b); });
    },
    rxIcs: function () {
      var rx = readRxForm();
      if (!rx) return;
      saveFileWeb(rxIcs(rx), (rx.name || 'medicine').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-schedule.ics', 'text/calendar', false);
      toast(IS_IOS ? 'Open the downloaded file and tap “Add All”' : 'Calendar file saved');
    },
    pumpLogNow: function () { closeSheet(); setTimeout(function () { newEntry('pump'); }, 200); },
    pumpPlan: function () { closeSheet(); setTimeout(openPumpPlan, 200); },
    pumpSlot: function (b) {
      var at = +b.getAttribute('data-at'), to = +b.getAttribute('data-to'), now = Date.now();
      newEntry('pump', null, to <= now ? at : now);
    },
    savePump: function () { savePump(); },
    pumpIcs: function () {
      var f = readPumpForm();
      saveFileWeb(pumpIcs(f), 'pumping-schedule.ics', 'text/calendar', false);
      toast(IS_IOS ? 'Open the downloaded file and tap “Add All”' : 'Calendar file saved');
    },
    openSync: function () { closeSheet(); setTimeout(function () { openSync(false); }, 200); },
    openSyncFirst: function () { closeSheet(); setTimeout(function () { openSync(true); }, 200); },
    syncHelp: function () { openSyncSetup('new'); },
    syncSetup: function () { openSyncSetup('new'); },
    scriptUpdate: function () { closeSheet(); setTimeout(function () { openSyncSetup('update'); }, 200); },
    scriptCopy: function () {
      var o = readScriptForm();
      if (o.pass && o.pass.length < 8) { toast('Use at least 8 characters, or leave the passphrase blank'); return; }
      var txt = scriptText(o);
      if (!txt) { toast('One moment, loading the script…'); loadSyncScript().then(function () { toast('Ready. Tap Copy script again'); }, function () { toast('Could not load the script. Check your connection'); }); return; }
      if (o.pass) setupPass = o.pass;
      copyText(txt).then(function (ok) { toast(ok ? 'Script copied. Paste it into Apps Script' : 'Could not copy. Try Send to computer'); });
    },
    scriptSend: function () {
      var o = readScriptForm(), mode = sheetCtx && sheetCtx.mode;
      if (o.pass && o.pass.length < 8) { toast('Use at least 8 characters, or leave the passphrase blank'); return; }
      var txt = scriptText(o);
      if (!txt) { toast('One moment, loading the script…'); loadSyncScript().then(function () { toast('Ready. Tap Send to computer again'); }, function () { toast('Could not load the script. Check your connection'); }); return; }
      if (o.pass) setupPass = o.pass;
      shareText(scriptEmail(mode, txt), mode === 'update' ? 'Baby Log: update the sync script' : 'Baby Log: set up sync');
    },
    scriptCheck: function (b) {
      b.disabled = true;
      syncNow(true).then(function () {
        if (!sheetCtx || sheetCtx.kind !== 'syncSetup') return;
        if (S.sync.sv >= SCRIPT_V) { closeSheet(); render(); toast('Script ' + S.sync.sv + ' is in place. Everything syncs now'); }
        else { b.disabled = false; toast(S.sync.lastErr ? 'Sync problem: ' + S.sync.lastErr : 'Still script ' + S.sync.sv + '. Did you choose “New version” when deploying?'); }
      });
    },
    syncOwnPass: function (b) { $('#ownPass').hidden = false; b.remove(); },
    syncBack: function () { openSync(sheetCtx && sheetCtx.first); },
    syncConnect: function (b) { syncConnect(b); },
    syncTap: function () { syncNow(true); },
    syncNowBtn: function () { syncNow(true).then(function () { if (sheetCtx && sheetCtx.kind === 'sync') openSync(sheetCtx.first); }); },
    syncShare: function () { openShareConn(); },
    shareSend: function () { shareText(shareMessage(sheetCtx.link), 'Join our Baby Log'); },
    shareCopy: function () { copyText(sheetCtx.link).then(function (ok) { toast(ok ? 'Link copied. Send it only to your partner' : 'Could not copy'); }); },
    joinCopy: function () { copyText(sheetCtx.join.link).then(function (ok) { toast(ok ? 'Code copied. Now open Baby Log and tap Paste' : 'Could not copy. Long-press to select it instead'); }); },
    joinHere: function () {
      var link = sheetCtx.join.link;
      closeSheet();
      setTimeout(function () {
        openSync(!S.baby.dob);
        var ta = $('#sheet [name="syncUrl"]'), btn = $('#sheet [data-act="syncConnect"]');
        if (ta && btn) { ta.value = link; syncConnect(btn); }
      }, 220);
    },
    syncPaste: function () {
      readClipboard().then(function (t) {
        var ta = $('#sheet [name="syncUrl"]');
        if (t && ta) { ta.value = t.trim(); toast('Pasted. Tap Connect'); }
        else toast('Nothing to paste. Long-press the box and choose Paste');
      });
    },
    checkUpdate: function () { checkUpdate(true); },
    reloadApp: function () { reloadApp(); },
    feedback: function () { openFeedback(); },
    syncDisconnect: function () {
      ask('Disconnect from Google Sheets?', 'This phone stops syncing. Nothing is deleted here or in the Sheet.', 'Disconnect', true).then(function (y) {
        if (!y) return;
        S.sync = defaults().sync; save(); closeSheet(); render(); toast('Sync turned off');
      });
    },
    trendDays: function (b) { trendDays = +b.getAttribute('data-n'); render(); },
    dismiss: function (b, ev) { ev.stopPropagation(); S.settings.dismissed[b.getAttribute('data-key')] = Date.now(); pruneDismissed(); save(); render(); },
    openRef: function (b) {
      var r = b.getAttribute('data-ref');
      if (r === 'backup') { exportData(); return; }
      if (r === 'scriptUpdate') { openSyncSetup('update'); return; }
      if (r === 'getApk') { location.href = APK_URL; return; }
      if (r === 'reloadApp') { reloadApp(); return; }
      if (r === 'forkSync') { window.open(forkRepoUrl() || 'https://github.com/', '_blank', 'noopener'); return; }
      if (r === 'hostGuide') { window.open(HOST_URL, '_blank', 'noopener'); return; }
      var p = r.split(':');
      if (p[0] === 'todo') openTodo(JSON.parse(JSON.stringify(findIn('todos', p[1]))));
      if (p[0] === 'appt') openAppt(JSON.parse(JSON.stringify(findIn('appts', p[1]))));
    },
    reminder: function () { openReminder(); },
    muteTog: function (b) {
      var k = b.getAttribute('data-k'), on = !b.classList.contains('on');
      b.classList.toggle('on', on);
      S.settings.mute[k] = !on;
      if (k === 'feed') syncReminder();
      lastPumpSig = null; lastRxSig = null; lastTaskSig = null;
      commit();
      if (on && A && !A.canNotify()) { pendingNotifSave = true; A.requestNotify(); }
      toast(on ? 'On for this phone' : 'Muted on this phone');
    },
    tremPick: function (b) {
      var d = +b.getAttribute('data-d'), inp = $('#sheet [name="trem"]');
      if (d < 0) { inp.value = ''; return; }
      var due = fv('due');
      if (!due) { toast('Pick a deadline first, or choose a date and time'); return; }
      inp.value = toInput(addDays(fromInput(due), -d) + 9 * HOUR);
    },
    todoIcs: function () {
      var tr = fv('trem'), due = fv('due'), at = tr ? fromInput(tr) : due ? fromInput(due) + 9 * HOUR : NaN;
      if (isNaN(at)) { toast('Set a reminder or a deadline first'); return; }
      saveFileWeb(icsOne({ id: sheetCtx.item.id, start: at, title: fv('text') || 'Baby Log to-do', desc: fv('n'), alarm: 0 }), 'todo.ics', 'text/calendar', false);
      toast(IS_IOS ? 'Open the downloaded file and tap “Add”' : 'Calendar file saved');
    },
    apptIcs: function () {
      var at = fromInput(fv('ts'));
      if (isNaN(at)) { toast('Pick a date and time'); return; }
      var m = +segVal('arem') || 0;
      saveFileWeb(icsOne({ id: sheetCtx.item.id, start: at, mins: 30, title: fv('title') || 'Appointment', where: fv('where'), desc: fv('notes'), alarm: m || null }), 'appointment.ics', 'text/calendar', false);
      toast(IS_IOS ? 'Open the downloaded file and tap “Add”' : 'Calendar file saved');
    },
    remMins: function (b) { $$('#sheet [data-act="remMins"]').forEach(function (x) { x.classList.toggle('on', x === b); }); sheetCtx.mins = +b.getAttribute('data-v'); },
    saveReminder: function () { saveReminder(); },
    saveSettings: function (b) { saveSettings(!!b.getAttribute('data-first')); },
    newTodo: function () { openTodo(null); },
    editTodo: function (b) { openTodo(JSON.parse(JSON.stringify(findIn('todos', b.getAttribute('data-id'))))); },
    toggleTodo: function (b) { var t = findIn('todos', b.getAttribute('data-id')); t.done = !t.done; upsert('todos', t); haptic(); commit(); },
    newQuestion: function () { openQuestion(null); },
    editQ: function (b) { openQuestion(JSON.parse(JSON.stringify(findIn('questions', b.getAttribute('data-id'))))); },
    toggleQ: function (b) { var q = findIn('questions', b.getAttribute('data-id')); q.done = !q.done; upsert('questions', q); haptic(); commit(); },
    newAppt: function () { openAppt(null); },
    editAppt: function (b) { openAppt(JSON.parse(JSON.stringify(findIn('appts', b.getAttribute('data-id'))))); },
    newVaccine: function () { openVaccine(null); },
    editVaccine: function (b) { openVaccine(JSON.parse(JSON.stringify(findIn('vaccines', b.getAttribute('data-id'))))); },
    newMedAgain: function (b) { newEntry('med', { name: b.getAttribute('data-name'), dose: b.getAttribute('data-dose') }); },
    summary: function () { shareSummary(); },
    'export': function () { exportData(); },
    'import': function () { importData(); },
    eraseAll: function () {
      ask('Erase everything?', 'This deletes every entry, appointment, vaccine and setting on this phone. Export a backup first if you might want it later.', 'Erase', true).then(function (y) {
        if (!y) return;
        S = defaults(); save(); closeSheet(); try { if (A) A.cancelReminder(); } catch (e) { }
        applyTheme(); render(); setTimeout(function () { openSettings(true); }, 300);
      });
    },
    dlgYes: function () { closeDialog(true); },
    dlgNo: function () { closeDialog(false); },
    toastAct: function () { var f = toastFn; $('#toast').classList.remove('show'); toastFn = null; if (f) f(); }
  };
  function openFeedChooser() {
    if (S.timers.breast) { toast('A breastfeeding timer is already running'); return; }
    var lb = lastOf(['breast']);
    var hint = lb && lb.d.last ? 'Last feed ended on the ' + (lb.d.last === 'L' ? 'left' : 'right') + ' side, ' + ago(lb.e || lb.s) + '.' : '';
    var h = sheetHead('Breastfeed', 'breast') + (hint ? '<p class="muted" style="margin:-4px 0 14px">' + hint + '</p>' : '') +
      '<div class="flabel">Start timer</div><div class="sides" style="' + tcOf('breast') + '">' +
      '<button class="side" data-act="btStart" data-side="L"><div class="t" style="font-size:20px">Left</div><div class="hint">start now</div></button>' +
      '<button class="side" data-act="btStart" data-side="R"><div class="t" style="font-size:20px">Right</div><div class="hint">start now</div></button></div>' +
      '<div class="btns" style="margin-top:6px"><button class="btn ghost" data-act="btManual">Log a past feed</button></div>';
    openSheet(h);
  }
  function stepBy(btn, dir) {
    var box = btn.parentNode, inp = $('input', box);
    var step = +box.getAttribute('data-step') || 1, min = +box.getAttribute('data-min') || 0;
    var max = box.getAttribute('data-max') ? +box.getAttribute('data-max') : Infinity;
    var v = parseFloat((inp.value || '0').replace(',', '.')) || 0;
    v = Math.min(max, Math.max(min, +(v + dir * step).toFixed(3)));
    inp.value = String(+v.toFixed(2));
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    haptic();
  }
  function swapBirthWeight(unit) {
    var box = $('#bwFields'); if (!box) return;
    var g = null;
    var k = fnum('bwk'), l = fnum('bwl'), o = fnum('bwo');
    if (k) g = k * 1000; else if (l || o) g = ((l || 0) * 16 + (o || 0)) * OZ_G;
    var html;
    if (unit === 'kg') html = stepper('bwk', 'Birth weight', g ? trim(g / 1000, 3) : '', 0.01, 0, 'kg');
    else { var tot = g ? g / OZ_G : 0, lb = g ? Math.floor(tot / 16) : '', oz = g ? trim(tot - lb * 16, 1) : ''; html = '<div class="row">' + stepper('bwl', 'Birth weight', lb, 1, 0, 'lb') + stepper('bwo', '&nbsp;', oz, 0.5, 0, 'oz') + '</div>'; }
    box.innerHTML = html;
    // birth weight is read in the units shown, so remember which ones
    S.settings.units.w = unit;
  }
  function pruneDismissed() {
    var d = S.settings.dismissed, cut = Date.now() - 14 * DAY;
    Object.keys(d).forEach(function (k) { if (d[k] < cut && k.indexOf('install:') !== 0 && k.indexOf('demo:') !== 0) delete d[k]; });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act');
    if (H[act]) { ev.preventDefault(); H[act](b, ev); }
  });

  /* ================= lifecycle ================= */
  window.appBack = function () {
    if ($('#dialog').classList.contains('open')) { closeDialog(false); return true; }
    if ($('#sheet').classList.contains('open')) {
      if (sheetCtx && sheetCtx.kind === 'settings' && sheetCtx.first) return false;
      H.closeSheet(); return true;
    }
    if (tab !== 'today') { tab = 'today'; render(); return true; }
    return false;
  };
  window.onAppResume = function () { load(); applyTheme(); render(); syncNow(false); checkUpdate(false); };
  window.onAppPause = function () { save(); };
  window.onSystemTheme = function () { applyTheme(); render(); };
  if (window.matchMedia) { try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () { applyTheme(); render(); }); } catch (e) { } }

  var resizeTimer = null, lastWide = null;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      var w = isWide();
      if (tab === 'trends' || tab === 'health' || w !== lastWide) render();
      lastWide = w;
    }, 150);
  });
  document.addEventListener('input', function (ev) {
    if (sheetCtx && sheetCtx.kind === 'pump' && ev.target.closest('#sheet')) renderPumpPreview();
  });

  $('#fab').innerHTML = icon('plus') + '<span>Check in</span>';
  if (!A) {
    var secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
    if (secure && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(function () { });
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { }
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') { render(); syncNow(false); checkUpdate(false); }
      else save();
    });
  }
  load();
  applyTheme();
  render();
  syncReminder();
  syncPumpAlarms();
  syncRxAlarms();
  syncTaskAlarms();
  syncNow(false);
  setInterval(function () { if (document.visibilityState !== 'hidden') syncNow(false); }, 120000);
  setInterval(tick, 1000);
  setInterval(function () { if (!$('#sheet').classList.contains('open')) render(); }, 60000);
  var pendingJoin = /^#join=/.test(location.hash) ? parseJoin(location.hash) : null;
  if (/^#join=/.test(location.hash)) { try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { } }
  if (pendingJoin) setTimeout(function () { openJoin(pendingJoin); }, 150);
  else if (!S.baby.dob) setTimeout(function () { openSettings(true); }, 150);
  // A join link opened in a tab where Baby Log is already open only changes the # part
  window.addEventListener('hashchange', function () {
    if (!/^#join=/.test(location.hash)) return;
    var j = parseJoin(location.hash);
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
    if (j) { closeSheet(); setTimeout(function () { openJoin(j); }, 220); }
  });
  setTimeout(function () { checkUpdate(false); }, 3000);

  // exposed for testing in a browser
  window.__babylog = { state: function () { return S; }, load: load, render: render, merge: mergeInto, normalize: normalize, summary: buildSummary, save: save,
    syncNow: syncNow, pumpStatus: pumpStatus, openCheckin: openCheckin, rxDoses: rxDoses, rxAlarms: function () { return lastRxSig; }, taskAlarms: function () { return taskPlan(); }, joinLink: function () { return joinLink(); }, isDemo: isDemo, forkRepoUrl: forkRepoUrl, parseJoin: parseJoin, checkUpdate: checkUpdate, shared: function () { return sharedOut(); }, buildRxIcs: function (id) { return rxIcs(findIn('rx', id)); }, pumpIcs: function () { return pumpIcs(S.pump); }, pumpOffsets: pumpOffsets, alarms: function () { return lastPumpSig; } };
})();

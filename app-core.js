/* Inti aplikasi: util, penyimpanan (IndexedDB + localStorage), konfigurasi, foto, ekspor, WhatsApp. */
(function (G) {
  'use strict';
  var A = G.A = {};
  var p2 = function (n) { return ('0' + n).slice(-2); };
  A.p2 = p2;
  A.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  A.uid = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); };
  A.iso = function (d) { d = d || new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); };
  A.ymOf = function (iso) { return iso.slice(0, 7); };
  A.addMonth = function (ym, n) { var p = ym.split('-'), d = new Date(+p[0], +p[1] - 1 + n, 1); return d.getFullYear() + '-' + p2(d.getMonth() + 1); };
  A.ta = function (d) { d = d || new Date(); var y = d.getFullYear(); return d.getMonth() >= 6 ? y + ' / ' + (y + 1) : (y - 1) + ' / ' + y; };
  A.rp = function (n) { return 'Rp' + G.ZC.dots(n); };
  A.num = function (v) { var n = parseInt(String(v == null ? '' : v).replace(/[^\d-]/g, ''), 10); return isNaN(n) ? 0 : n; };

  /* ---------- SHA-256 (cadangan bila crypto.subtle tidak ada) ---------- */
  A.sha256 = function (str) {
    var K = [], H = [], i, j, p = 2;
    function frac(x) { return ((x - Math.floor(x)) * 4294967296) | 0; }
    for (var c = 0; K.length < 64; p++) { var pr = true; for (j = 2; j * j <= p; j++) if (p % j === 0) { pr = false; break; } if (pr) { if (H.length < 8) H.push(frac(Math.pow(p, .5))); K.push(frac(Math.pow(p, 1 / 3))); } }
    var b = new TextEncoder().encode(str), l = b.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n);
    m.set(b); m[l] = 128; var dv = new DataView(m.buffer); dv.setUint32(n - 4, l * 8 >>> 0); dv.setUint32(n - 8, Math.floor(l * 8 / 4294967296));
    var w = new Array(64);
    function rr(x, k) { return (x >>> k) | (x << (32 - k)); }
    for (var o = 0; o < n; o += 64) {
      for (i = 0; i < 16; i++) w[i] = dv.getUint32(o + i * 4);
      for (i = 16; i < 64; i++) { var s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3), s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10); w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0; }
      var a = H.slice();
      for (i = 0; i < 64; i++) {
        var S1 = rr(a[4], 6) ^ rr(a[4], 11) ^ rr(a[4], 25), ch = (a[4] & a[5]) ^ (~a[4] & a[6]), t1 = (a[7] + S1 + ch + K[i] + w[i]) | 0;
        var S0 = rr(a[0], 2) ^ rr(a[0], 13) ^ rr(a[0], 22), mj = (a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]), t2 = (S0 + mj) | 0;
        a = [(t1 + t2) | 0, a[0], a[1], a[2], (a[3] + t1) | 0, a[4], a[5], a[6]];
      }
      for (i = 0; i < 8; i++) H[i] = (H[i] + a[i]) | 0;
    }
    return H.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  };
  A.hashPass = function (user, pass) { return A.sha256('zto|' + String(user).trim().toLowerCase() + '|' + pass); };

  /* ---------- penyimpanan ---------- */
  var db = null, S = null, timer = null, saves = 0;
  function openDB() {
    return new Promise(function (res) {
      try {
        if (!G.indexedDB) return res(null);
        var q = indexedDB.open('zto-guru', 1);
        q.onupgradeneeded = function () { q.result.createObjectStore('kv'); };
        q.onsuccess = function () { res(q.result); };
        q.onerror = function () { res(null); };
        q.onblocked = function () { res(null); };
      } catch (e) { res(null); }
    });
  }
  function kvGet(k) { return new Promise(function (r) { if (!db) return r(undefined); try { var q = db.transaction('kv').objectStore('kv').get(k); q.onsuccess = function () { r(q.result); }; q.onerror = function () { r(undefined); }; } catch (e) { r(undefined); } }); }
  function kvSet(k, v) { return new Promise(function (r) { if (!db) return r(false); try { var t = db.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = function () { r(true); }; t.onerror = t.onabort = function () { r(false); }; } catch (e) { r(false); } }); }
  function kvDel(k) { return new Promise(function (r) { if (!db) return r(); try { var t = db.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = function () { r(); }; t.onerror = function () { r(); }; } catch (e) { r(); } }); }
  function kvKeys() { return new Promise(function (r) { if (!db) return r([]); try { var q = db.transaction('kv').objectStore('kv').getAllKeys(); q.onsuccess = function () { r(q.result); }; q.onerror = function () { r([]); }; } catch (e) { r([]); } }); }
  A.kvGet = kvGet; A.kvSet = kvSet;

  function defState() {
    return {
      v: 1, profile: { onboarded: false, nama: '', panggilan: '', flc: '', wilayah: '', ta: A.ta(), hp: '', foto: '', rekan: '', koorId: '', korwilId: '', remind: { on: false, time: '17:00' } },
      kontak: [], agenda: [], rab: [], lpj: [],
      anak: { info: { center: '', semester: '', bulan: '', koordinator: '', guru: '' }, list: [] },
      notif: { read: [], lastShown: '' }, log: [], stat: { opens: 0, lastKey: '', lastBackup: '' }, created: A.iso()
    };
  }
  function mergeDef(d, s) { Object.keys(d).forEach(function (k) { if (s[k] === undefined) s[k] = d[k]; else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && typeof s[k] === 'object') mergeDef(d[k], s[k]); }); return s; }
  A.state = function () { return S; };
  A.load = async function () {
    db = await openDB();
    var s = await kvGet('state');
    if (!s) { try { s = JSON.parse(localStorage.getItem('zto_state') || 'null'); } catch (e) { s = null; } }
    if (!s) { var b = await kvGet('state_bak'); if (b) s = b; }
    S = mergeDef(defState(), s || {});
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    return S;
  };
  async function persist() {
    timer = null; saves++;
    var ok = await kvSet('state', S);
    try { localStorage.setItem('zto_state', JSON.stringify(S)); } catch (e) {}
    if (saves % 8 === 1) kvSet('state_bak', JSON.parse(JSON.stringify(S)));
    return ok;
  }
  A.save = function () { if (timer) clearTimeout(timer); timer = setTimeout(persist, 250); };
  A.flush = function () { if (timer) { clearTimeout(timer); return persist(); } return Promise.resolve(); };
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') A.flush(); });
  G.addEventListener('pagehide', function () { A.flush(); });

  /* ---------- konfigurasi (config.json + override admin) ---------- */
  A.cfg = { rev: 0, yayasan: 'Yayasan Tangan Pengharapan', logo: '', koordinator: [], korwil: [], flc: [], pengumuman: [], extra: [], waktu: ['07:30-09:30', '10:00-11:30', '14:00-16:30', '19:00-20:00'], admin: { user: 'admin', hash: '' } };
  A.loadConfig = async function () {
    var remote = null;
    try { var r = await fetch('config.json', { cache: 'no-store' }); if (r.ok) { remote = await r.json(); kvSet('cfgRemote', remote); } } catch (e) {}
    if (!remote) remote = await kvGet('cfgRemote');
    var local = await kvGet('cfgLocal');
    var c = remote || {};
    if (local && (!remote || (local.rev || 0) >= (remote.rev || 0))) c = local;
    A.cfg = Object.assign({}, A.cfg, c);
    A.cfgIsLocal = !!(local && c === local);
    return A.cfg;
  };
  A.saveCfgLocal = function (c) { A.cfg = c; A.cfgIsLocal = true; return kvSet('cfgLocal', c); };
  A.clearCfgLocal = async function () { await kvDel('cfgLocal'); await A.loadConfig(); };

  /* ---------- foto ---------- */
  function readFile(file) { return new Promise(function (res, rej) { var r = new FileReader(); r.onload = function () { res(r.result); }; r.onerror = rej; r.readAsDataURL(file); }); }
  function loadImg(src) { return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = rej; i.src = src; }); }
  A.compress = async function (file, max, q) {
    var img = await loadImg(await readFile(file));
    var sc = Math.min(1, (max || 1400) / Math.max(img.naturalWidth, img.naturalHeight));
    var w = Math.max(1, Math.round(img.naturalWidth * sc)), h = Math.max(1, Math.round(img.naturalHeight * sc));
    var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); cx.drawImage(img, 0, 0, w, h);
    return { data: cv.toDataURL('image/jpeg', q || 0.8), w: w, h: h };
  };
  A.addPhoto = async function (file, max) {
    var p = await A.compress(file, max || 1400, 0.8), id = 'ph_' + A.uid();
    await kvSet(id, p); return id;
  };
  A.getPhoto = function (id) { return kvGet(id); };
  A.delPhoto = function (id) { return kvDel(id); };
  function b64bytes(url) { var b = atob(url.split(',')[1]), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  A.photoBytes = async function (id) { var p = await kvGet(id); return p ? { data: b64bytes(p.data), w: p.w, h: p.h } : null; };
  A.dataUrlToJpeg = async function (url) {
    if (!url) return null;
    var img = await loadImg(url), cv = document.createElement('canvas'), sc = Math.min(1, 600 / Math.max(img.naturalWidth, img.naturalHeight));
    cv.width = Math.round(img.naturalWidth * sc); cv.height = Math.round(img.naturalHeight * sc);
    var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(img, 0, 0, cv.width, cv.height);
    return { data: b64bytes(cv.toDataURL('image/jpeg', 0.85)), w: cv.width, h: cv.height };
  };

  /* ---------- ekspor & WhatsApp ---------- */
  A.makeFile = function (sheet, fmt, title, name) {
    if (fmt === 'pdf') return { blob: new Blob([G.ZP.build(sheet, { title: title })], { type: 'application/pdf' }), name: name + '.pdf', mime: 'application/pdf' };
    return { blob: new Blob([G.ZX.build(sheet, title)], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), name: name + '.xlsx', mime: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
  };
  A.download = function (f) {
    var u = URL.createObjectURL(f.blob), a = document.createElement('a');
    a.href = u; a.download = f.name; a.rel = 'noopener'; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(u); a.remove(); }, 4000);
  };
  A.normWa = function (n) { n = String(n || '').replace(/[^\d+]/g, ''); if (n.charAt(0) === '+') n = n.slice(1); else if (n.charAt(0) === '0') n = '62' + n.slice(1); else if (n.slice(0, 2) === '62') n = n; else if (n.charAt(0) === '8') n = '62' + n; return n.replace(/\D/g, ''); };
  A.waLink = function (n, text) { var x = A.normWa(n); return 'https://wa.me/' + (x ? x : '') + '?text=' + encodeURIComponent(text || ''); };
  A.safeName = function (s) { return String(s).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_'); };
  A.logSend = function (type, ref, via) { S.log.push({ type: type, ref: ref, at: new Date().toISOString(), via: via }); if (S.log.length > 300) S.log.splice(0, S.log.length - 300); A.save(); };
  A.wasSent = function (type, ref) { return S.log.some(function (l) { return l.type === type && l.ref === ref && String(l.via || '').indexOf('wa') === 0; }); };

  /* ---------- kontak ---------- */
  A.contacts = function (peran) {
    var out = [];
    (A.cfg[peran === 'koor' ? 'koordinator' : 'korwil'] || []).forEach(function (c) { out.push(Object.assign({ src: 'admin' }, c)); });
    S.kontak.filter(function (c) { return c.peran === peran; }).forEach(function (c) { out.push(Object.assign({ src: 'saya' }, c)); });
    return out;
  };
  A.recipient = function (peran) {
    var id = S.profile[peran === 'koor' ? 'koorId' : 'korwilId'];
    return A.contacts(peran).filter(function (c) { return c.id === id; })[0] || null;
  };

  /* ---------- statistik ---------- */
  A.monthStats = function (ym) {
    var aj = 0, lb = 0, ses = 0, ht = 0, hn = 0;
    S.agenda.forEach(function (d) {
      if (d.tgl.slice(0, 7) !== ym) return;
      if (d.tipe === 'libur') lb++; else { aj++; d.sesi.forEach(function (s) { ses++; if (s.hadir !== '' && s.hadir != null) { ht += +s.hadir; hn++; } }); }
    });
    return { ajar: aj, libur: lb, sesi: ses, rata: hn ? Math.round(ht / hn) : 0 };
  };
  A.streak = function () {
    var set = {}; S.agenda.forEach(function (d) { set[d.tgl] = 1; });
    var n = 0, d = new Date();
    if (!set[A.iso(d)]) d.setDate(d.getDate() - 1);
    while (set[A.iso(d)]) { n++; d.setDate(d.getDate() - 1); if (d.getDay() === 0 && !set[A.iso(d)]) d.setDate(d.getDate() - 1); }
    return n;
  };
})(window);

/* Antarmuka utama: kerangka, beranda, agenda, profil, ekspor/kirim. */
(function (G) {
  'use strict';
  var A = G.A, h = A.esc, Z = G.ZC, S, ACT = A.act = {};
  var ctx = A.ctx = { ym: A.iso().slice(0, 7), tab: 'rab', q: '', phrase: 0 };
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  A.$ = $; A.$$ = $$;
  var clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  A.clone = clone;

  /* ---------- toast, sheet, confirm ---------- */
  var tt;
  A.toast = function (m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2800); };
  var layers = [];
  A.sheet = function (html, o) {
    o = o || {};
    var host = $('#sheetHost'), ly = document.createElement('div');
    ly.className = 'layer';
    ly.innerHTML = '<div class="scrim"></div><div class="sheet' + (o.tall ? ' tall' : '') + '" role="dialog" aria-modal="true"><div class="grab"></div><div class="sbody">' + html + '</div></div>';
    host.appendChild(ly);
    var api = { el: ly, body: $('.sbody', ly), close: function () { if (!ly.parentNode) return; ly.classList.remove('on'); layers = layers.filter(function (x) { return x !== api; }); setTimeout(function () { ly.remove(); }, 320); if (o.onClose) o.onClose(); } };
    $('.scrim', ly).addEventListener('click', function () { if (!o.lock) api.close(); });
    layers.push(api);
    requestAnimationFrame(function () { requestAnimationFrame(function () { ly.classList.add('on'); }); });
    return api;
  };
  A.closeTop = function () { var l = layers[layers.length - 1]; if (l) l.close(); };
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') A.closeTop(); });
  A.confirm = function (msg, ok, danger) {
    return new Promise(function (res) {
      var done = false, s = A.sheet('<h3>' + h(msg) + '</h3><div class="row" style="margin-top:16px"><button class="btn ghost grow" data-x="n">Batal</button><button class="btn ' + (danger ? 'red' : '') + ' grow" data-x="y">' + h(ok || 'Ya') + '</button></div>', { onClose: function () { if (!done) { done = true; res(false); } } });
      s.el.addEventListener('click', function (e) { var b = e.target.closest('[data-x]'); if (!b) return; done = true; res(b.dataset.x === 'y'); s.close(); });
    });
  };

  /* ---------- utilitas tampilan ---------- */
  var HARI = Z.HARI, BLN = Z.BULAN;
  function dparts(iso) { var p = iso.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function tglIndo(iso) { var d = dparts(iso); return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BLN[d.getMonth()] + ' ' + d.getFullYear(); }
  A.tglIndo = tglIndo;
  function first() { var P = S.profile; return (P.panggilan || P.nama || '').trim().split(' ')[0] || 'Guru'; }
  function guruNama() { return (S.profile.nama || '').trim(); }
  function avatar(sz) { var P = S.profile; return '<div class="avatar" style="' + (sz ? 'width:' + sz + 'px;height:' + sz + 'px' : '') + '">' + (P.foto ? '<img alt="Foto profil" src="' + P.foto + '">' : h((first() || 'G').charAt(0).toUpperCase())) + '</div>'; }
  function ico(n) {
    var p = { home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>', cal: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/>', money: '<rect x="2.5" y="6" width="19" height="12" rx="3"/><circle cx="12" cy="12" r="2.6"/>', kids: '<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M15 14.5c3 0 6 1.5 6 5"/>', me: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>', bell: '<path d="M6 17V11a6 6 0 0 1 12 0v6l2 2H4zM10 21h4"/>' }[n];
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  }
  A.ico = ico;
  function F(label, name, val, o) {
    o = o || {};
    var tag = o.area ? '<textarea name="' + name + '" rows="' + (o.rows || 3) + '"' + (o.ph ? ' placeholder="' + h(o.ph) + '"' : '') + '>' + h(val) + '</textarea>' :
      '<input name="' + name + '" type="' + (o.type || 'text') + '" value="' + h(val) + '"' + (o.ph ? ' placeholder="' + h(o.ph) + '"' : '') + (o.list ? ' list="' + o.list + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + (o.ac ? ' autocomplete="' + o.ac + '"' : ' autocomplete="off"') + '>';
    return '<label class="f">' + h(label) + tag + '</label>';
  }
  A.F = F;
  var KELAS = ['PAUD', 'TK', 'I', 'II', 'III', 'IV', 'V', 'VI', 'BIMBEL'];

  /* ---------- notifikasi ---------- */
  A.notifs = function () {
    var out = [], now = new Date(), today = A.iso(now), ym = today.slice(0, 7), P = S.profile;
    (A.cfg.pengumuman || []).forEach(function (p) {
      if ((!p.mulai || p.mulai <= today) && (!p.sampai || p.sampai >= today)) out.push({ id: 'p-' + p.id + '-' + (p.rev || ''), t: p.judul || 'Pengumuman', x: p.isi || '', c: 'p', icon: 'Info' });
    });
    if (!A.recipient('koor') || !A.recipient('korwil')) out.push({ id: 'k-kontak', t: 'Tambahkan kontak pengiriman', x: 'Pilih Koordinator Pendidikan (untuk agenda) dan Koordinator Wilayah (untuk RAB dan LPJ) di tab Profil supaya kirim lewat WhatsApp langsung ke nomor tujuan.', c: 'o', go: '#/profil' });
    var hasToday = S.agenda.some(function (d) { return d.tgl === today; });
    if (!hasToday && now.getDay() !== 0 && now.getHours() >= 13) out.push({ id: 'j-' + today, t: 'Jurnal hari ini belum diisi', x: 'Catat sesi mengajar dan jumlah hadir selagi masih segar.', c: 'o', act: 'newday' });
    var cnt = S.agenda.filter(function (d) { return d.tgl.slice(0, 7) === ym; }).length;
    if (cnt && now.getDate() >= 25 && !A.wasSent('agenda', ym)) out.push({ id: 'a-' + ym, t: 'Agenda bulan ini belum dikirim', x: 'Kirim agenda ' + Z.BULAN[+ym.slice(5) - 1] + ' ke Koordinator Pendidikan.', c: 'g', go: '#/agenda' });
    S.rab.forEach(function (r) { if (!A.wasSent('rab', r.id) && r.items.length) out.push({ id: 'r-' + r.id, t: 'RAB belum dikirim', x: r.bulan + ' - ' + A.rp(rabTotal(r)), c: 'p', go: '#/anggaran' }); });
    S.lpj.forEach(function (r) { if (!A.wasSent('lpj', r.id) && r.items.length) out.push({ id: 'l-' + r.id, t: 'LPJ belum dikirim', x: r.bulan, c: 'p', go: '#/anggaran' }); });
    var lb = S.stat.lastBackup;
    if (S.agenda.length + S.rab.length + S.lpj.length + S.anak.list.length > 3 && (!lb || (Date.now() - new Date(lb).getTime()) > 30 * 864e5)) out.push({ id: 'b-' + ym, t: 'Saatnya cadangkan data', x: 'Data tersimpan di HP ini. Simpan cadangan di Profil agar aman bila HP hilang atau diganti.', c: 'r', go: '#/profil' });
    return out;
  };
  function rabTotal(r) { return r.items.reduce(function (a, i) { return a + (Math.round(+i.qty || 0) * Math.round(+i.harga || 0)); }, 0); }
  A.rabTotal = rabTotal;
  function unread() { return A.notifs().filter(function (n) { return S.notif.read.indexOf(n.id) < 0; }); }

  /* ---------- kerangka & router ---------- */
  var TABS = [['home', 'Beranda', 'home'], ['agenda', 'Agenda', 'cal'], ['anggaran', 'Anggaran', 'money'], ['anak', 'Anak', 'kids'], ['profil', 'Profil', 'me']];
  var route = 'home', V = A.views = {};
  function render() {
    var r = (location.hash || '#/home').replace('#/', '').split('?')[0] || 'home';
    if (!S.profile.onboarded && r !== 'admin') r = 'welcome';
    if (r === 'admin' && !sessionStorage.getItem('zto_admin')) r = 'home';
    route = r;
    var f = V[r] || V.home, app = $('#app');
    app.innerHTML = f();
    if (f.after) f.after();
    var tb = $('#tabbar'), show = TABS.some(function (t) { return t[0] === r; });
    tb.hidden = !show;
    tb.innerHTML = TABS.map(function (t) { return '<a href="#/' + t[0] + '" class="' + (t[0] === r ? 'on' : '') + '" aria-label="' + t[1] + '"' + (t[0] === r ? ' aria-current="page"' : '') + '>' + ico(t[2]) + '<span>' + t[1] + '</span></a>'; }).join('');
    document.title = 'Guru FLC';
    window.scrollTo(0, 0);
  }
  A.render = render;
  A.rerender = function () { var y = window.scrollY; render(); window.scrollTo(0, y); };
  window.addEventListener('hashchange', function () { layers.slice().forEach(function (l) { l.close(); }); render(); });

  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-a]');
    if (!t) return;
    var f = ACT[t.dataset.a];
    if (f) { try { var r = f(t, e); if (r && r.catch) r.catch(function (er) { console.error(er); A.toast('Terjadi kendala: ' + (er && er.message || er)); }); } catch (er) { console.error(er); A.toast('Terjadi kendala: ' + (er && er.message || er)); } }
  });
  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t.closest && t.closest('[data-form=profil]')) { readProfil(); if (t.name === 'flc') flcPick(t.value); }
  });

  /* ---------- PASANG APLIKASI ---------- */
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); A.installEvt = e; });
  window.addEventListener('appinstalled', function () { A.installEvt = null; A.toast('Aplikasi terpasang. Buka dari layar utama HP.'); setTimeout(function () { if (A.rerender) A.rerender(); }, 300); });
  function isStandalone() { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || document.referrer.indexOf('android-app://') === 0; } catch (e) { return false; } }
  function installCard(full) {
    if (isStandalone()) return full ? '<div class="glass card"><h3>Pasang aplikasi</h3><p class="sub">Aplikasi sudah terpasang di perangkat ini.</p></div>' : '';
    if (!full) { var d = 0; try { d = +localStorage.getItem('zto_inst_dismiss') || 0; } catch (e) {} if (Date.now() - d < 7 * 864e5) return ''; }
    return '<div class="glass card"><div class="row"><img src="icon-192.png" alt="" width="52" height="52" style="border-radius:14px;background:#fff"><div class="grow"><b>Pasang di HP</b><div class="sub">Buka lebih cepat dari layar utama, tampil layar penuh, dan jalan tanpa internet.</div></div></div><div class="row wrap" style="margin-top:10px"><button class="btn sm grow" data-a="install">Pasang aplikasi</button>' + (full ? '' : '<button class="btn sm ghost" data-a="instlater">Nanti</button>') + '</div></div>';
  }
  ACT.instlater = function () { try { localStorage.setItem('zto_inst_dismiss', String(Date.now())); } catch (e) {} A.rerender(); };
  ACT.install = async function () {
    if (A.installEvt) {
      var ev = A.installEvt; A.installEvt = null;
      try { ev.prompt(); var r = await ev.userChoice; A.toast(r && r.outcome === 'accepted' ? 'Memasang aplikasi...' : 'Pemasangan dibatalkan.'); } catch (e) { installGuide(); }
      return;
    }
    installGuide();
  };
  function installGuide() {
    var ua = navigator.userAgent || '', ios = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1), and = /android/i.test(ua), inapp = /FBAN|FBAV|Instagram|Line\/|WhatsApp|; wv\)/i.test(ua);
    var steps = ios ? ['Buka alamat aplikasi di <b>Safari</b> (bukan dari dalam WhatsApp).', 'Ketuk tombol <b>Bagikan</b> (kotak dengan panah ke atas).', 'Pilih <b>Tambah ke Layar Utama</b>, lalu ketuk <b>Tambah</b>.', 'Buka aplikasi dari ikon di layar utama.']
      : and ? ['Buka alamat aplikasi di <b>Chrome</b>.', 'Ketuk menu <b>&#8942;</b> (titik tiga di pojok kanan atas).', 'Pilih <b>Pasang aplikasi</b> atau <b>Tambahkan ke layar utama</b>, lalu ketuk <b>Pasang</b>.', 'Buka aplikasi dari ikon di layar utama atau laci aplikasi.']
      : ['Buka alamat aplikasi di <b>Chrome</b> atau <b>Edge</b>.', 'Klik ikon <b>Pasang</b> di sebelah kanan kolom alamat, atau menu &#8942; lalu <b>Pasang Guru FLC</b>.', 'Buka aplikasi dari ikon di desktop atau menu Start.'];
    A.sheet('<h3>Cara memasang aplikasi</h3>' + (inapp ? '<div class="notif unread"><b>Kamu sedang membuka dari dalam aplikasi lain.</b><div class="sub">Ketuk menu &#8942; lalu pilih <b>Buka di Chrome</b> (atau Safari), baru pasang.</div></div>' : '') + '<ol style="padding-left:20px;line-height:1.7">' + steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>' + (ios ? '<div class="notif"><b>Penting untuk iPhone:</b><div class="sub">Pasang dulu sebelum mengisi data. Data di Safari dan di aplikasi layar utama tersimpan terpisah.</div></div>' : '') + '<button class="btn block" style="margin-top:14px" data-a="closetop">Mengerti</button>');
  }
  ACT.closetop = function () { A.closeTop(); };

  /* ---------- BERANDA ---------- */
  function chartMonths() {
    var out = [], ym = ctx.ym0 || A.iso().slice(0, 7);
    for (var i = 5; i >= 0; i--) { var m = A.addMonth(ym, -i), st = A.monthStats(m); out.push({ ym: m, ajar: st.ajar, libur: st.libur, rata: st.rata }); }
    return out;
  }
  function chartHtml() {
    var ms = chartMonths(), mx = Math.max.apply(null, ms.map(function (m) { return m.ajar + m.libur; }).concat([1]));
    var any = ms.some(function (m) { return m.ajar + m.libur > 0; });
    var bars = ms.map(function (m) {
      var tot = m.ajar + m.libur;
      return '<div class="col"><b>' + (tot || '') + '</b><div class="stack" title="' + Z.BULAN[+m.ym.slice(5) - 1] + ': ' + m.ajar + ' mengajar, ' + m.libur + ' libur">' +
        (m.libur ? '<i style="height:' + (m.libur / mx * 100) + '%;background:var(--orange)"></i>' : '') + (m.ajar ? '<i style="height:' + (m.ajar / mx * 100) + '%;background:linear-gradient(180deg,var(--blue),var(--blue2))"></i>' : '') +
        '</div><small>' + Z.BLN3[+m.ym.slice(5) - 1] + '</small></div>';
    }).join('');
    // tren hadir 14 hari terakhir
    var days = S.agenda.filter(function (d) { return d.tipe !== 'libur'; }).sort(function (a, b) { return a.tgl < b.tgl ? -1 : 1; }).slice(-14).map(function (d) {
      var t = 0, n = 0; d.sesi.forEach(function (s) { if (s.hadir !== '' && s.hadir != null) { t += +s.hadir; n++; } }); return { tgl: d.tgl, v: n ? t / n : null };
    }).filter(function (d) { return d.v != null; });
    var spark = '';
    if (days.length >= 2) {
      var mxv = Math.max.apply(null, days.map(function (d) { return d.v; })), mnv = Math.min.apply(null, days.map(function (d) { return d.v; })), rng = Math.max(1, mxv - mnv), W = 300, H = 80;
      var pts = days.map(function (d, i) { return [8 + i * (W - 16) / (days.length - 1), 8 + (H - 20) * (1 - (d.v - mnv) / rng)]; });
      spark = '<svg class="spark" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none" role="img" aria-label="Tren rata-rata hadir"><polyline fill="none" stroke="var(--green)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" points="' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' ') + '"/>' + pts.map(function (p) { return '<circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="3.5" fill="var(--green)"/>'; }).join('') + '</svg><div class="muted">Rata-rata hadir anak per hari mengajar (' + days.length + ' hari terakhir)</div>';
    }
    if (!any) return '<div class="empty"><b>Grafik muncul setelah ada jurnal</b>Isi jurnal pertamamu, grafik mengajar dan libur akan tumbuh di sini.</div>';
    return '<div class="bars">' + bars + '</div><div class="legend"><span><i style="background:var(--blue)"></i>Mengajar</span><span><i style="background:var(--orange)"></i>Libur</span></div>' + (spark ? '<div class="hr"></div>' + spark : '');
  }
  function phrase() {
    var now = new Date();
    var o = G.ZPH.pick(first(), now, S.stat.opens + ctx.phrase, S.stat.lastKey, A.cfg.extra);
    S.stat.lastKey = o.key; A.save();
    return o;
  }
  V.home = function () {
    var now = new Date(), today = A.iso(now), ym = today.slice(0, 7), P = S.profile, ph = ctx.ph || (ctx.ph = phrase());
    var td = S.agenda.filter(function (d) { return d.tgl === today; })[0], st = A.monthStats(ym), un = unread().length, strk = A.streak();
    var hadirHari = td && td.tipe !== 'libur' ? td.sesi.reduce(function (a, s) { return a + (+s.hadir || 0); }, 0) : 0;
    var todayCard = td ? '<div class="row between wrap"><div><span class="pill ' + (td.tipe === 'libur' ? 'o' : 'g') + '">' + (td.tipe === 'libur' ? 'Libur hari ini' : 'Sudah tercatat') + '</span><div style="margin-top:6px;font-weight:700">' + (td.tipe === 'libur' ? h(td.kendala || 'Tidak mengajar') : td.sesi.length + ' sesi, ' + hadirHari + ' kehadiran anak') + '</div></div><button class="btn sm ghost" data-a="editday" data-v="' + td.id + '">Ubah</button></div>'
      : '<div class="row between wrap"><div><b>Jurnal hari ini belum ada</b><div class="muted">Catat sesi mengajar atau tandai libur.</div></div><div class="row"><button class="btn sm" data-a="newday">Isi jurnal</button></div></div>';
    var hero = '<div class="glass hero card"><div class="row"><div class="grow"><div class="sub" id="clock">' + tglIndo(today) + ' &middot; ' + A.p2(now.getHours()) + '.' + A.p2(now.getMinutes()) + '</div><h2>' + h(ph.head) + '</h2></div>' + avatar() + '</div><p>' + h(ph.body) + '</p>' + (ph.prompt ? '<p style="font-weight:700">' + h(ph.prompt) + '</p>' : '') + '<div class="muted" style="margin-top:8px"><button class="btn sm ghost" data-a="phr" style="color:#fff;background:rgba(255,255,255,.18);border-color:rgba(255,255,255,.3)">Kalimat lain</button></div></div>';
    var tasks = [['agenda', 'Agenda ' + Z.BULAN[+ym.slice(5) - 1], A.wasSent('agenda', ym), '#/agenda'], ['rab', 'RAB', S.rab.length && S.rab.every(function (r) { return A.wasSent('rab', r.id); }), '#/anggaran'], ['lpj', 'LPJ', S.lpj.length && S.lpj.every(function (r) { return A.wasSent('lpj', r.id); }), '#/anggaran']];
    return '<div class="top"><div class="grow"><div class="brandbox"><img src="' + h(A.cfg.logo || 'logo-yayasan.jpg') + '" alt="Tangan Pengharapan"></div><div class="muted" style="margin-top:4px">Guru FLC ' + h(P.flc || '') + (P.wilayah ? ' &middot; ' + h(P.wilayah) : '') + '</div></div><button class="ibtn" data-a="notif" aria-label="Notifikasi">' + ico('bell') + (un ? '<span class="badge">' + un + '</span>' : '') + '</button></div>' +
      hero + installCard(false) + '<div class="glass card">' + todayCard + '</div>' +
      '<div class="grid3"><div class="glass stat"><b>' + st.ajar + '</b><span>Hari mengajar</span></div><div class="glass stat"><b>' + st.libur + '</b><span>Hari libur</span></div><div class="glass stat"><b>' + (st.rata || 0) + '</b><span>Rata hadir</span></div></div>' +
      '<div class="cols"><div class="glass card"><div class="row between"><h3>Grafik 6 bulan</h3><span class="pill g">Runtun ' + strk + ' hari</span></div>' + chartHtml() + '</div>' +
      '<div class="glass card"><h3>Tugas bulan ini</h3><div class="list" style="margin-top:6px">' + tasks.map(function (t) { return '<a class="item row between" style="text-decoration:none;color:inherit" href="' + t[3] + '"><span>' + t[1] + '</span><span class="pill ' + (t[2] ? 'g' : 'o') + '">' + (t[2] ? 'Sudah dikirim' : 'Belum dikirim') + '</span></a>'; }).join('') + '</div></div></div>' +
      '<div class="grid2"><a class="btn ghost" href="#/agenda">Agenda mengajar</a><a class="btn ghost" href="#/anggaran">RAB dan LPJ</a><a class="btn ghost" href="#/anak">Data anak</a><button class="btn ghost" data-a="notif">Notifikasi' + (un ? ' (' + un + ')' : '') + '</button></div>' +
      '<p class="muted" style="text-align:center;margin-top:22px"><span data-a="secret" style="padding:10px;display:inline-block">Zero To One &middot; v1.0.6</span><br>Data tersimpan di HP ini dan bisa dipakai tanpa internet.</p>';
  };
  ACT.phr = function () { if (ctx.ph) S.stat.lastKey = ctx.ph.key; ctx.phrase++; ctx.ph = null; render(); };
  ACT.notif = function () {
    var list = A.notifs();
    var s = A.sheet('<h3>Notifikasi</h3>' + (list.length ? list.map(function (n) { var un = S.notif.read.indexOf(n.id) < 0; return '<div class="notif ' + (un ? 'unread' : '') + '"><div class="row between"><b>' + h(n.t) + '</b></div><div class="sub">' + h(n.x) + '</div>' + (n.go ? '<a class="btn sm ghost" style="margin-top:8px" href="' + n.go + '">Buka</a>' : '') + (n.act ? '<button class="btn sm" style="margin-top:8px" data-a="' + n.act + '">Isi sekarang</button>' : '') + '</div>'; }).join('') : '<div class="empty"><b>Semua beres</b>Tidak ada pemberitahuan saat ini.</div>'));
    list.forEach(function (n) { if (S.notif.read.indexOf(n.id) < 0) S.notif.read.push(n.id); });
    if (S.notif.read.length > 200) S.notif.read.splice(0, 100);
    A.save();
    s.el.addEventListener('click', function (e) { if (e.target.closest('a,[data-a]')) s.close(); });
    var bd = $('.badge'); if (bd) bd.remove();
  };
  var secretN = 0, secretT;
  ACT.secret = function () { secretN++; clearTimeout(secretT); secretT = setTimeout(function () { secretN = 0; }, 2500); if (secretN >= 5) { secretN = 0; if (V.adminLogin) V.adminLogin(); } };

  /* ---------- AGENDA ---------- */
  function monthDays(ym) { return S.agenda.filter(function (d) { return d.tgl.slice(0, 7) === ym; }).sort(function (a, b) { return a.tgl < b.tgl ? 1 : -1; }); }
  V.agenda = function () {
    var ym = ctx.ym, st = A.monthStats(ym), days = monthDays(ym), p = ym.split('-');
    var cards = days.map(function (d) {
      var dt = dparts(d.tgl);
      return '<div class="glass day ' + (d.tipe === 'libur' ? 'libur' : '') + '"><div class="row" style="align-items:flex-start"><div class="date"><b>' + dt.getDate() + '</b><span>' + Z.HARI[dt.getDay()].slice(0, 3).toUpperCase() + '</span></div><div class="grow">' +
        (d.tipe === 'libur' ? '<span class="pill o">Libur / tidak mengajar</span><div class="sub" style="margin-top:4px">' + h(d.kendala || '') + '</div>' :
          d.sesi.map(function (s) { return '<div class="ses"><div class="row between wrap"><b>' + h(s.mulai ? s.mulai.replace(':', '.') + ' - ' + s.selesai.replace(':', '.') : 'Sesi') + '</b>' + (s.hadir !== '' && s.hadir != null ? '<span class="pill g">' + h(s.hadir) + ' hadir</span>' : '') + '</div><div>' + h(s.kelas) + (s.materi ? ' &middot; ' + h(s.materi) : '') + '</div><div class="muted">' + h(s.guru) + '</div></div>'; }).join('') + (d.kendala ? '<div class="sub" style="margin-top:6px">Kendala: ' + h(d.kendala) + '</div>' : '')) +
        '</div><button class="ibtn" data-a="editday" data-v="' + d.id + '" aria-label="Ubah">&#9998;</button></div></div>';
    }).join('');
    var koor = A.recipient('koor');
    return '<div class="top"><div><div class="large">Agenda</div><div class="sub">Jurnal harian mengajar</div></div><button class="ibtn" data-a="notif" aria-label="Notifikasi">' + ico('bell') + '</button></div>' +
      '<div class="glass card"><div class="row between"><button class="ibtn" data-a="mo" data-v="-1" aria-label="Bulan sebelumnya">&#8249;</button><div style="text-align:center"><b style="font-size:18px">' + Z.BULAN[+p[1] - 1] + ' ' + p[0] + '</b><div class="muted">' + st.ajar + ' mengajar &middot; ' + st.libur + ' libur &middot; ' + st.sesi + ' sesi</div></div><button class="ibtn" data-a="mo" data-v="1" aria-label="Bulan berikutnya">&#8250;</button></div>' +
      '<div class="row wrap" style="margin-top:12px"><button class="btn sm ghost grow" data-a="agx" data-m="unduh">Ekspor</button><button class="btn sm wa grow" data-a="agx" data-m="wa">Kirim WA</button></div>' +
      '<div class="muted" style="margin-top:8px">Tujuan kirim: ' + (koor ? '<b>' + h(koor.nama) + '</b> (Koordinator Pendidikan)' : '<b>belum dipilih</b> <a href="#/profil">atur kontak</a>') + '</div></div>' +
      (cards || '<div class="glass card empty"><b>Belum ada jurnal bulan ini</b>Ketuk tombol Jurnal baru untuk mulai mencatat.</div>') +
      '<button class="btn fab" data-a="newday">+ Jurnal baru</button>';
  };
  ACT.mo = function (t) { ctx.ym = A.addMonth(ctx.ym, +t.dataset.v); A.rerender(); };
  ACT.newday = function () { $$('.layer').forEach(function (l) { l.remove(); }); layers = []; openDay(null); };
  ACT.editday = function (t) { openDay(t.dataset.v); };
  function newSes(prev) { return { id: A.uid(), mulai: prev ? prev.mulai : '', selesai: prev ? prev.selesai : '', guru: prev ? prev.guru : guruName(), kelas: prev ? prev.kelas : '', materi: '', hadir: '' }; }
  function guruName() { var P = S.profile, r = (P.rekan || '').trim(); return P.nama + (r ? ' & ' + r : ''); }
  function dayForm(d) {
    var tpl = (A.cfg.waktu || []);
    var ses = d.sesi.map(function (s, i) {
      return '<div class="itemrow" data-i="' + i + '"><div class="row between"><b>Sesi ' + (i + 1) + '</b>' + (d.sesi.length > 1 ? '<button class="btn sm ghost" data-a="delses" data-i="' + i + '">Hapus</button>' : '') + '</div>' +
        '<div class="chips">' + tpl.map(function (t) { return '<button type="button" class="chip" data-a="tpl" data-i="' + i + '" data-v="' + h(t) + '">' + h(t.replace(/:/g, '.').replace('-', ' - ')) + '</button>'; }).join('') + '</div>' +
        '<div class="grid2"><label class="f">Mulai<input type="time" name="m' + i + '" value="' + h(s.mulai) + '"></label><label class="f">Selesai<input type="time" name="s' + i + '" value="' + h(s.selesai) + '"></label></div>' +
        F('Nama guru', 'g' + i, s.guru) + F('Kelas', 'k' + i, s.kelas, { ph: 'Mis. I, II' }) +
        '<div class="chips">' + KELAS.map(function (k) { return '<button type="button" class="chip' + (s.kelas.split(/\s*,\s*/).indexOf(k) >= 0 ? ' on' : '') + '" data-a="kchip" data-i="' + i + '" data-v="' + k + '">' + k + '</button>'; }).join('') + '</div>' +
        F('Materi pembelajaran', 't' + i, s.materi, { area: true, rows: 2, ph: 'Mis. Penjumlahan, perkalian' }) + F('Jumlah hadir', 'h' + i, s.hadir, { type: 'number', mode: 'numeric', ph: '0' }) + '</div>';
    }).join('');
    return '<div class="seg" role="tablist"><button type="button" class="' + (d.tipe === 'mengajar' ? 'on' : '') + '" data-a="dtipe" data-v="mengajar">Mengajar</button><button type="button" class="' + (d.tipe === 'libur' ? 'on' : '') + '" data-a="dtipe" data-v="libur">Libur</button></div>' +
      F('Tanggal', 'tgl', d.tgl, { type: 'date' }) +
      (d.tipe === 'mengajar' ? ses + '<div class="row wrap" style="margin-top:10px"><button class="btn sm ghost" data-a="addses">+ Tambah sesi</button><button class="btn sm ghost" data-a="copyprev">Salin hari lalu</button></div>' : '') +
      F(d.tipe === 'libur' ? 'Alasan libur' : 'Kendala hari ini', 'kendala', d.kendala, { area: true, rows: 2, ph: d.tipe === 'libur' ? 'Mis. sakit, hari libur, turun kota' : 'Kosongkan bila tidak ada' });
  }
  var DD = null, DS = null;
  function readDay() {
    if (!DS) return;
    var b = DS.body, v = function (n) { var e = $('[name="' + n + '"]', b); return e ? e.value : ''; };
    DD.tgl = v('tgl') || DD.tgl; DD.kendala = v('kendala');
    if (DD.tipe === 'mengajar') DD.sesi.forEach(function (s, i) { s.mulai = v('m' + i); s.selesai = v('s' + i); s.guru = v('g' + i).trim(); s.kelas = v('k' + i).trim(); s.materi = v('t' + i).trim(); s.hadir = v('h' + i); });
  }
  function redrawDay() { $('#dayBody', DS.body).innerHTML = dayForm(DD); }
  function openDay(id) {
    var ex = id ? S.agenda.filter(function (d) { return d.id === id; })[0] : null;
    DD = ex ? clone(ex) : { id: A.uid(), tgl: A.iso(), tipe: 'mengajar', kendala: '', sesi: [newSes(lastSes())] };
    if (!ex && ctx.ym !== DD.tgl.slice(0, 7) && ctx.ym !== A.iso().slice(0, 7)) DD.tgl = ctx.ym + '-01';
    DS = A.sheet('<h3>' + (ex ? 'Ubah jurnal' : 'Jurnal baru') + '</h3><div id="dayBody">' + dayForm(DD) + '</div><div class="stick">' + (ex ? '<button class="btn red" data-a="delday">Hapus</button>' : '') + '<button class="btn grow" data-a="saveday">Simpan jurnal</button></div>', { tall: true });
  }
  function lastSes() { var a = S.agenda.filter(function (d) { return d.tipe !== 'libur' && d.sesi.length; }).sort(function (x, y) { return x.tgl < y.tgl ? 1 : -1; })[0]; return a ? a.sesi[a.sesi.length - 1] : null; }
  ACT.dtipe = function (t) { readDay(); DD.tipe = t.dataset.v; if (DD.tipe === 'mengajar' && !DD.sesi.length) DD.sesi = [newSes(lastSes())]; redrawDay(); };
  ACT.addses = function () { readDay(); DD.sesi.push(newSes(DD.sesi[DD.sesi.length - 1])); DD.sesi[DD.sesi.length - 1].materi = ''; DD.sesi[DD.sesi.length - 1].hadir = ''; redrawDay(); };
  ACT.delses = function (t) { readDay(); DD.sesi.splice(+t.dataset.i, 1); redrawDay(); };
  ACT.tpl = function (t) { var i = t.dataset.i, p = t.dataset.v.split('-'); $('[name=m' + i + ']', DS.body).value = p[0]; $('[name=s' + i + ']', DS.body).value = p[1]; $$('.chip[data-a=tpl][data-i="' + i + '"]', DS.body).forEach(function (c) { c.classList.toggle('on', c === t); }); };
  ACT.kchip = function (t) {
    var i = t.dataset.i, inp = $('[name=k' + i + ']', DS.body), arr = inp.value.split(/\s*,\s*/).filter(Boolean), k = t.dataset.v, ix = arr.indexOf(k);
    if (ix >= 0) arr.splice(ix, 1); else arr.push(k);
    var ord = KELAS.concat(arr.filter(function (x) { return KELAS.indexOf(x) < 0; })); arr.sort(function (a, b) { return ord.indexOf(a) - ord.indexOf(b); });
    inp.value = arr.join(', '); t.classList.toggle('on', ix < 0);
  };
  ACT.copyprev = function () {
    readDay();
    var prev = S.agenda.filter(function (d) { return d.tipe !== 'libur' && d.tgl < DD.tgl && d.id !== DD.id; }).sort(function (a, b) { return a.tgl < b.tgl ? 1 : -1; })[0];
    if (!prev) return A.toast('Belum ada jurnal sebelumnya.');
    DD.sesi = prev.sesi.map(function (s) { return { id: A.uid(), mulai: s.mulai, selesai: s.selesai, guru: s.guru, kelas: s.kelas, materi: '', hadir: '' }; });
    redrawDay(); A.toast('Jam, guru, dan kelas disalin. Isi materi dan hadir.');
  };
  ACT.saveday = async function () {
    readDay();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(DD.tgl)) return A.toast('Tanggal belum benar.');
    if (DD.tipe === 'mengajar') {
      DD.sesi = DD.sesi.filter(function (s) { return s.mulai || s.materi || s.kelas || s.hadir !== ''; });
      if (!DD.sesi.length) return A.toast('Isi minimal satu sesi (jam, kelas, atau materi).');
      for (var i = 0; i < DD.sesi.length; i++) {
        var s = DD.sesi[i];
        if (s.hadir !== '' && (isNaN(+s.hadir) || +s.hadir < 0 || +s.hadir > 999)) return A.toast('Jumlah hadir sesi ' + (i + 1) + ' tidak valid.');
        if (s.mulai && s.selesai && s.selesai <= s.mulai) return A.toast('Jam selesai sesi ' + (i + 1) + ' harus setelah jam mulai.');
        s.hadir = s.hadir === '' ? '' : Math.round(+s.hadir);
      }
    } else DD.sesi = [];
    var dup = S.agenda.filter(function (d) { return d.tgl === DD.tgl && d.id !== DD.id; })[0];
    if (dup) { var ok = await A.confirm('Tanggal ini sudah punya jurnal. Ganti dengan yang baru?', 'Ganti'); if (!ok) return; S.agenda = S.agenda.filter(function (d) { return d.id !== dup.id; }); }
    var ix = -1; S.agenda.forEach(function (d, k) { if (d.id === DD.id) ix = k; });
    if (ix >= 0) S.agenda[ix] = DD; else S.agenda.push(DD);
    ctx.ym = DD.tgl.slice(0, 7); ctx.ph = null; A.save(); DS.close(); A.toast('Jurnal tersimpan'); A.rerender();
  };
  ACT.delday = async function () { var id = DD.id; if (!(await A.confirm('Hapus jurnal tanggal ini?', 'Hapus', true))) return; S.agenda = S.agenda.filter(function (d) { return d.id !== id; }); A.save(); DS.close(); A.toast('Jurnal dihapus'); A.rerender(); };
  ACT.agx = function (t) {
    var ym = ctx.ym, days = monthDays(ym);
    if (!days.length) return A.toast('Belum ada jurnal di bulan ini.');
    var P = S.profile, label = Z.BULAN[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4);
    A.exportSheet({ mode: t.dataset.m, who: 'koor', title: 'Agenda Mengajar ' + label, docName: 'Agenda Mengajar bulan ' + label, file: 'Agenda_Mengajar_' + Z.BULAN[+ym.slice(5) - 1] + '_' + ym.slice(0, 4) + '_' + A.safeName(P.nama), type: 'agenda', ref: ym,
      build: async function () { var lg = await A.dataUrlToJpeg(A.cfg.logo || 'logo-yayasan.jpg'), rc = A.recipient('koor'); return G.ZS.agenda({ ym: ym, flc: P.flc, wilayah: P.wilayah, ta: P.ta, koordinator: rc ? rc.nama : '', yayasan: A.cfg.yayasan, logo: lg, hari: days.slice().reverse() }); } });
  };

  /* ---------- EKSPOR / KIRIM ---------- */
  function sapaWaktu() { var s = G.ZPH.slot(new Date().getHours()); return s === 'subuh' ? 'pagi' : s; }
  A.exportSheet = function (spec) {
    var P = S.profile, wa = spec.mode === 'wa', rc = spec.who ? A.recipient(spec.who) : null, last = null;
    var sh = A.sheet('', {});
    function head() {
      var role = spec.who === 'koor' ? 'Koordinator Pendidikan' : 'Koordinator Wilayah';
      return '<h3>' + (wa ? 'Kirim lewat WhatsApp' : 'Ekspor dokumen') + '</h3><p class="sub">' + h(spec.title) + '</p>' +
        (wa ? '<div class="glass card" style="margin:10px 0"><div class="muted">Tujuan (' + role + ')</div>' + (rc ? '<div class="row between"><div class="grow"><b>' + h(rc.nama) + '</b><div class="sub">+' + h(A.normWa(rc.wa)) + '</div></div><button class="btn sm ghost" data-a="xchg">Ganti</button></div>' : '<div class="sub">Belum ada kontak tujuan. Disarankan menambahkannya dulu agar WhatsApp langsung terbuka ke nomor yang benar.</div><button class="btn sm" style="margin-top:8px" data-a="xchg">Pilih atau tambah kontak</button>') + '</div>' : '');
    }
    function pick() {
      sh.body.innerHTML = head() + '<h3 style="margin-top:12px">Pilih format file</h3><div class="grid2" style="margin-top:10px"><button class="btn green block" data-a="xfmt" data-v="xlsx" style="min-height:64px;flex-direction:column;gap:2px">Excel<small style="font-weight:500">.xlsx, bisa diedit</small></button><button class="btn red block" data-a="xfmt" data-v="pdf" style="min-height:64px;flex-direction:column;gap:2px">PDF<small style="font-weight:500">rapi, siap cetak</small></button></div><button class="btn ghost block" style="margin-top:12px" data-a="xclose">Batal</button>';
    }
    function done(fmt, file, link, mode) {
      var nm = rc ? rc.nama : '', no = rc ? '+' + A.normWa(rc.wa) : '';
      var info = mode === 'dl' ? 'File sudah diunduh ke perangkat.' : 'File siap dikirim.';
      sh.body.innerHTML = '<h3>' + (wa ? 'File siap dikirim' : 'File tersimpan') + '</h3><p class="sub" style="margin-top:6px">' + h(file.name) + ' (' + Math.max(1, Math.round(file.blob.size / 1024)) + ' KB). ' + info + '</p>' +
        (wa ? '<div class="glass card" style="margin:12px 0"><div class="sub">Agar <b>file ikut terkirim</b>, ketuk <b>Kirim file ke WhatsApp</b>, pilih WhatsApp, lalu pilih chat ' + (nm ? '<b>' + h(nm) + '</b> (' + h(no) + ')' : 'tujuan') + '. WhatsApp tidak mengizinkan nomor dipilih otomatis bila ada file.</div></div><button class="btn wa block" data-a="xshare">Kirim file ke WhatsApp</button>' +
          (link ? '<a class="btn ghost block" style="margin-top:10px" href="' + link + '" target="_blank" rel="noopener">Buka chat ' + (nm ? h(nm) : 'tujuan') + ' (teks saja)</a>' : '') : '<button class="btn block" data-a="xshare">Bagikan file</button>') +
        '<div class="grid2" style="margin-top:10px"><button class="btn ghost" data-a="xagain">Unduh file</button><button class="btn ghost" data-a="xclose">Selesai</button></div>';
    }
    sh.xchg = async function () { sh.el.style.display = 'none'; await A.pickContact(spec.who); rc = A.recipient(spec.who); sh.el.style.display = ''; pick(); };
    function canShareFile(f) { try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: [f] })); } catch (e) { return false; } }
    async function shareNow(text) {
      var f = new File([last.blob], last.name, { type: last.mime });
      if (!canShareFile(f)) return 'na';
      try { await navigator.share({ files: [f], title: spec.title, text: text || spec.docName }); return 'ok'; }
      catch (e) { return e && e.name === 'AbortError' ? 'cancel' : 'na'; }
    }
    sh.fmt = async function (fmt) {
      try {
        A.toast('Menyiapkan file...');
        var sheet = await spec.build(); last = A.makeFile(sheet, fmt, spec.title, spec.file); last.fmt = fmt;
        var link = null, mode = 'dl';
        if (wa) {
          var nm = rc ? rc.nama : '';
          sh.text = 'Selamat ' + sapaWaktu() + (nm ? ', Kak ' + nm : '') + '. Saya ' + P.nama + ', guru FLC ' + P.flc + (P.wilayah ? ' (' + P.wilayah + ')' : '') + '. Berikut saya kirimkan ' + spec.docName + ' dalam format ' + (fmt === 'pdf' ? 'PDF' : 'Excel') + '. Mohon diperiksa. Terima kasih.';
          link = A.waLink(rc ? rc.wa : '', sh.text);
          var r = await shareNow(sh.text);
          if (r === 'ok') { mode = 'shared'; A.logSend(spec.type, spec.ref, 'wa-' + fmt); }
          else if (r === 'cancel') mode = 'cancel';
          else { A.download(last); setTimeout(function () { try { window.open(link, '_blank', 'noopener'); } catch (e) {} }, 700); A.logSend(spec.type, spec.ref, 'wa-' + fmt); }
        } else { A.download(last); A.logSend(spec.type, spec.ref, 'unduh-' + fmt); }
        done(fmt, last, link, mode);
      } catch (e) { console.error(e); A.toast('Gagal membuat file: ' + (e.message || e)); }
    };
    sh.share = async function () {
      if (!last) return;
      var r = await shareNow(sh.text);
      if (r === 'ok' && wa) { A.logSend(spec.type, spec.ref, 'wa-' + last.fmt); A.toast('Terkirim ke WhatsApp'); }
      if (r === 'na') { A.download(last); A.toast('Perangkat ini belum mendukung berbagi file. File diunduh, lampirkan dari folder Unduhan.'); }
    };
    sh.again = function () { if (last) A.download(last); };
    A.curExport = sh; pick();
  };
  ACT.xfmt = function (t) { A.curExport.fmt(t.dataset.v); };
  ACT.xchg = function () { A.curExport.xchg(); };
  ACT.xshare = function () { A.curExport.share(); };
  ACT.xagain = function () { A.curExport.again(); };
  ACT.xclose = function () { A.curExport.close(); };

  /* ---------- KONTAK ---------- */
  A.pickContact = function (peran) {
    return new Promise(function (res) {
      var P = S.profile, key = peran === 'koor' ? 'koorId' : 'korwilId', role = peran === 'koor' ? 'Koordinator Pendidikan' : 'Koordinator Wilayah', fin = false;
      var s = A.sheet('', { onClose: function () { if (!fin) { fin = true; res(); } } });
      function draw(addMode) {
        var cs = A.contacts(peran);
        s.body.innerHTML = '<h3>' + role + '</h3><p class="sub">Pilih dari daftar atau tambahkan kontak sendiri. Nomor WhatsApp dipakai untuk mengirim dokumen.</p>' +
          (addMode ? '<div class="itemrow">' + F('Nama', 'cn', '') + F('Nomor WhatsApp', 'cw', '', { type: 'tel', mode: 'tel', ph: '08xx atau 628xx' }) + F('Wilayah (opsional)', 'cl', '') + '<div class="row" style="margin-top:12px"><button class="btn ghost grow" data-x="back">Batal</button><button class="btn grow" data-x="add">Simpan</button></div></div>' :
            (cs.length ? '<div class="list" style="margin-top:8px">' + cs.map(function (c) { return '<button class="item row between" style="width:100%;background:none;border:0;color:inherit;text-align:left;font:inherit" data-x="sel" data-id="' + h(c.id) + '"><div class="grow"><b>' + h(c.nama) + '</b><div class="muted">+' + h(A.normWa(c.wa)) + (c.wilayah ? ' &middot; ' + h(c.wilayah) : '') + '</div></div>' + (P[key] === c.id ? '<span class="pill g">Dipilih</span>' : '') + '</button>'; }).join('') + '</div>' : '<div class="empty"><b>Daftar kosong</b>Tambahkan kontak sendiri.</div>') +
            '<button class="btn block" style="margin-top:12px" data-x="new">+ Tambah kontak</button>');
      }
      draw(false);
      s.el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-x]'); if (!b) return; var x = b.dataset.x;
        if (x === 'sel') { P[key] = b.dataset.id; A.save(); fin = true; s.close(); res(); }
        if (x === 'new') draw(true); if (x === 'back') draw(false);
        if (x === 'add') {
          var n = $('[name=cn]', s.body).value.trim(), w = $('[name=cw]', s.body).value.trim();
          if (!n || A.normWa(w).length < 9) return A.toast('Isi nama dan nomor WhatsApp yang benar.');
          var c = { id: 'u' + A.uid(), peran: peran, nama: n, wa: w, wilayah: $('[name=cl]', s.body).value.trim() };
          S.kontak.push(c); P[key] = c.id; A.save(); fin = true; s.close(); res(); A.toast('Kontak tersimpan');
        }
      });
    });
  };

  /* ---------- PROFIL ---------- */
  function profilFields(first) {
    var P = S.profile, flcs = A.cfg.flc || [];
    var kc = A.contacts('koor'), wc = A.contacts('korwil');
    function sel(name, list, cur) { return '<select name="' + name + '"><option value="">Belum dipilih</option>' + list.map(function (c) { return '<option value="' + h(c.id) + '"' + (c.id === cur ? ' selected' : '') + '>' + h(c.nama) + (c.wilayah ? ' - ' + h(c.wilayah) : '') + '</option>'; }).join('') + '</select>'; }
    return '<datalist id="flcs">' + flcs.map(function (f) { return '<option value="' + h(f.nama) + '">'; }).join('') + '</datalist>' +
      F('Nama lengkap', 'nama', P.nama, { ac: 'name' }) + F('Nama panggilan (untuk sapaan)', 'panggilan', P.panggilan, { ph: 'Mis. Max' }) +
      F('Nama FLC', 'flc', P.flc, { list: 'flcs', ph: 'Mis. Orahuahili' }) + F('Wilayah', 'wilayah', P.wilayah, { ph: 'Mis. Nias Selatan' }) +
      F('Tahun ajaran', 'ta', P.ta) + F('Nomor WhatsApp kamu', 'hp', P.hp, { type: 'tel', mode: 'tel' }) + F('Guru rekan (opsional)', 'rekan', P.rekan, { ph: 'Mis. Ferdi' }) +
      '<label class="f">Koordinator Pendidikan (penerima agenda)' + sel('koorId', kc, P.koorId) + '</label><button class="btn sm ghost" style="margin-top:8px" data-a="addk" data-v="koor">+ Tambah kontak sendiri</button>' +
      '<label class="f">Koordinator Wilayah (penerima RAB dan LPJ)' + sel('korwilId', wc, P.korwilId) + '</label><button class="btn sm ghost" style="margin-top:8px" data-a="addk" data-v="korwil">+ Tambah kontak sendiri</button>' +
      '<p class="muted" style="margin-top:8px">Disarankan mengisi kedua kontak ini supaya tombol Kirim WA langsung membuka chat ke nomor yang tepat.</p>';
  }
  function readProfil() {
    var f = $('[data-form=profil]'); if (!f) return; var P = S.profile;
    ['nama', 'panggilan', 'flc', 'wilayah', 'ta', 'hp', 'rekan', 'koorId', 'korwilId'].forEach(function (k) { var e = $('[name=' + k + ']', f); if (e) P[k] = e.value.trim(); });
    A.save();
  }
  function flcPick(v) {
    var m = (A.cfg.flc || []).filter(function (f) { return f.nama.toLowerCase() === String(v).trim().toLowerCase(); })[0];
    var w = $('[name=wilayah]'); if (m && w && !w.value && m.wilayah) { w.value = m.wilayah; readProfil(); }
  }
  ACT.addk = async function (t) { readProfil(); await A.pickContact(t.dataset.v); A.rerender(); };
  ACT.foto = function () { var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async function () { if (!i.files[0]) return; try { var p = await A.compress(i.files[0], 256, 0.85); S.profile.foto = p.data; A.save(); A.toast('Foto profil diperbarui'); A.rerender(); } catch (e) { A.toast('Foto tidak bisa dibaca.'); } }; i.click(); };
  ACT.delfoto = function () { S.profile.foto = ''; A.save(); A.rerender(); };
  V.welcome = function () {
    return '<div style="text-align:center;margin:20px 0 6px"><div class="brandbox" style="display:inline-block;padding:8px 14px"><img src="' + h(A.cfg.logo || 'logo-yayasan.jpg') + '" alt="Tangan Pengharapan" style="height:84px"></div><div class="large" style="margin-top:12px">Selamat datang</div><p class="sub" style="margin-top:6px">Isi profil dulu ya. Data ini dipakai otomatis di agenda, RAB, dan LPJ.</p></div>' + installCard(true) + '<div class="glass card" data-form="profil">' + profilFields(true) + '<button class="btn block" style="margin-top:16px" data-a="startapp">Mulai memakai</button></div>';
  };
  ACT.startapp = function () { readProfil(); var P = S.profile; if (!P.nama || !P.flc) return A.toast('Nama lengkap dan nama FLC wajib diisi.'); if (!P.panggilan) P.panggilan = P.nama.split(' ')[0]; P.onboarded = true; A.save(); location.hash = '#/home'; render(); };
  V.profil = function () {
    var P = S.profile, own = S.kontak;
    return '<div class="top"><div><div class="large">Profil</div><div class="sub">Tersimpan otomatis</div></div></div>' +
      '<div class="glass card"><div class="row">' + avatar(64) + '<div class="grow"><b>' + h(P.nama) + '</b><div class="muted">' + h(P.flc) + '</div></div></div><div class="row wrap" style="margin-top:10px"><button class="btn sm" data-a="foto">' + (P.foto ? 'Ganti foto' : 'Tambah foto') + '</button>' + (P.foto ? '<button class="btn sm ghost" data-a="delfoto">Hapus foto</button>' : '') + '</div></div>' +
      installCard(true) + '<div class="glass card" data-form="profil">' + profilFields(false) + '</div>' +
      (own.length ? '<div class="glass card"><h3>Kontak saya</h3><div class="list">' + own.map(function (c) { return '<div class="item row between"><div class="grow"><b>' + h(c.nama) + '</b><div class="muted">' + (c.peran === 'koor' ? 'Koordinator Pendidikan' : 'Koordinator Wilayah') + ' &middot; +' + h(A.normWa(c.wa)) + '</div></div><button class="btn sm ghost" data-a="delk" data-v="' + h(c.id) + '">Hapus</button></div>'; }).join('') + '</div></div>' : '') +
      '<div class="glass card"><h3>Pengingat</h3><p class="sub">Notifikasi pengingat mengisi jurnal. Muncul saat aplikasi terbuka atau berjalan di latar belakang, tergantung HP.</p>' +
      '<label class="row" style="margin-top:10px"><input type="checkbox" style="width:22px;min-height:22px;margin:0" data-a="remind" ' + (P.remind.on ? 'checked' : '') + '><span>Ingatkan saya mengisi jurnal</span></label>' + '<label class="f">Jam pengingat<input type="time" name="rtime" value="' + h(P.remind.time) + '" data-a="rtime"></label></div>' +
      '<div class="glass card"><h3>Cadangan data</h3><p class="sub">Semua data ada di HP ini. Simpan cadangan secara berkala.</p><div class="row wrap" style="margin-top:10px"><button class="btn sm" data-a="bk">Simpan cadangan</button><button class="btn sm ghost" data-a="rs">Pulihkan</button></div><div class="muted" style="margin-top:8px">Cadangan terakhir: ' + (S.stat.lastBackup ? new Date(S.stat.lastBackup).toLocaleDateString('id-ID') : 'belum pernah') + '</div></div>' +
      '<div class="glass card"><h3>Tampilan</h3><div class="seg"><button class="' + (!localStorage.getItem('zto_theme') ? 'on' : '') + '" data-a="theme" data-v="">Otomatis</button><button class="' + (localStorage.getItem('zto_theme') === 'light' ? 'on' : '') + '" data-a="theme" data-v="light">Terang</button><button class="' + (localStorage.getItem('zto_theme') === 'dark' ? 'on' : '') + '" data-a="theme" data-v="dark">Gelap</button></div></div>';
  };
  ACT.delk = async function (t) { if (!(await A.confirm('Hapus kontak ini?', 'Hapus', true))) return; var id = t.dataset.v; S.kontak = S.kontak.filter(function (c) { return c.id !== id; }); if (S.profile.koorId === id) S.profile.koorId = ''; if (S.profile.korwilId === id) S.profile.korwilId = ''; A.save(); A.rerender(); };
  ACT.theme = function (t) { try { if (t.dataset.v) localStorage.setItem('zto_theme', t.dataset.v); else localStorage.removeItem('zto_theme'); } catch (e) {} applyTheme(); A.rerender(); };
  function applyTheme() { var v = null; try { v = localStorage.getItem('zto_theme'); } catch (e) {} if (v) document.documentElement.dataset.theme = v; else delete document.documentElement.dataset.theme; }
  ACT.remind = async function (t) {
    S.profile.remind.on = t.checked;
    if (t.checked && 'Notification' in window && Notification.permission === 'default') { try { var r = await Notification.requestPermission(); if (r !== 'granted') A.toast('Izin notifikasi ditolak. Pengingat hanya tampil di dalam aplikasi.'); } catch (e) {} }
    A.save();
  };
  ACT.rtime = function (t) { S.profile.remind.time = t.value || '17:00'; A.save(); };
  document.addEventListener('change', function (e) { var t = e.target; if (t.dataset && t.dataset.a === 'rtime') ACT.rtime(t); });
  ACT.bk = async function () {
    await A.flush();
    var keys = {}; var out = { app: 'guru-flc', v: 1, at: new Date().toISOString(), state: S, photos: {} };
    var ids = []; S.lpj.forEach(function (l) { ids = ids.concat(l.fotoBarang || [], l.fotoNota || []); });
    for (var i = 0; i < ids.length; i++) { var p = await A.getPhoto(ids[i]); if (p) out.photos[ids[i]] = p; }
    var blob = new Blob([JSON.stringify(out)], { type: 'application/json' });
    A.download({ blob: blob, name: 'Cadangan_Guru_FLC_' + A.iso() + '.json' });
    S.stat.lastBackup = new Date().toISOString(); A.save(); A.toast('Cadangan diunduh'); A.rerender();
  };
  ACT.rs = function () {
    var i = document.createElement('input'); i.type = 'file'; i.accept = 'application/json,.json';
    i.onchange = async function () {
      try {
        var j = JSON.parse(await i.files[0].text());
        if (j.app !== 'guru-flc' || !j.state || !Array.isArray(j.state.agenda)) throw new Error('bukan file cadangan Guru FLC');
        if (!(await A.confirm('Data di HP ini akan diganti dengan isi cadangan. Lanjutkan?', 'Pulihkan', true))) return;
        for (var k in (j.photos || {})) await A.kvSet(k, j.photos[k]);
        Object.keys(S).forEach(function (k) { delete S[k]; }); Object.assign(S, j.state);
        await A.flush(); A.save(); await A.flush(); A.toast('Data dipulihkan'); location.hash = '#/home'; ctx.ph = null; render();
      } catch (e) { A.toast('Gagal memulihkan: ' + (e.message || e)); }
    };
    i.click();
  };

  /* ---------- boot ---------- */
  function tickClock() { var c = $('#clock'); if (c && route === 'home') { var n = new Date(); c.innerHTML = tglIndo(A.iso(n)) + ' &middot; ' + A.p2(n.getHours()) + '.' + A.p2(n.getMinutes()); } }
  function reminderTick() {
    var P = S.profile; if (!P.remind || !P.remind.on || !P.nama) return;
    var n = new Date(), today = A.iso(n), hm = A.p2(n.getHours()) + ':' + A.p2(n.getMinutes());
    if (hm < P.remind.time || S.notif.lastShown === today || n.getDay() === 0) return;
    if (S.agenda.some(function (d) { return d.tgl === today; })) return;
    S.notif.lastShown = today; A.save();
    var msg = 'Kak ' + first() + ', jurnal mengajar hari ini belum diisi.';
    A.toast(msg);
    try { if ('Notification' in window && Notification.permission === 'granted') { if (navigator.serviceWorker && navigator.serviceWorker.ready) navigator.serviceWorker.ready.then(function (r) { r.showNotification('Guru FLC', { body: msg, icon: 'icon-192.png', badge: 'icon-192.png', tag: 'jurnal' }); }); else new Notification('Guru FLC', { body: msg, icon: 'icon-192.png' }); } } catch (e) {}
  }
  A.boot = async function () {
    applyTheme();
    S = await A.load();
    await A.loadConfig();
    S.stat.opens++; A.save();
    if (A.mod2) A.mod2(); // modul tambahan (anggaran, anak, admin)
    render();
    setInterval(function () { tickClock(); reminderTick(); }, 30000);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') { var sl = G.ZPH.slot(new Date().getHours()); if (ctx.ph && ctx.ph.slot !== sl) { ctx.ph = null; if (route === 'home') render(); } } });
    if ('serviceWorker' in navigator) {
      var had = !!navigator.serviceWorker.controller, rel = false;
      navigator.serviceWorker.addEventListener('controllerchange', function () { if (!had || rel) return; rel = true; if (layers.length) A.toast('Versi baru siap. Tutup dan buka lagi aplikasi.'); else location.reload(); });
      navigator.serviceWorker.register('sw.js').then(function (r) { r.update(); }).catch(function () {});
    }
  };
  A.boot().catch(function (e) { console.error(e); document.getElementById('app').innerHTML = '<div class="glass card"><h3>Aplikasi gagal dimuat</h3><p class="sub">' + A.esc(e && e.message || e) + '</p></div>'; });
})(window);

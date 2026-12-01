/* Modul: Anggaran (RAB + LPJ), Data Anak, Panel Admin. */
(function (G) {
  'use strict';
  var A = G.A, h = A.esc, Z = G.ZC, F, S, ACT = A.act, V = A.views, ctx = A.ctx, $, $$, clone = function (o) { return JSON.parse(JSON.stringify(o)); };
  var SATUAN = ['kotak', 'karton', 'kg', 'kaleng', 'botol', 'pak', 'pcs', 'buah', 'liter', 'bungkus', 'lembar', 'mobil', 'orang'];

  A.mod2 = function () { S = A.state(); F = A.F; $ = A.$; $$ = A.$$; };

  function money(n) { return A.rp(n); }
  function itemsTotal(items) { return items.reduce(function (a, i) { return a + Math.round(+i.qty || 0) * Math.round(+i.harga || 0); }, 0); }
  function bulanSekarang() { var d = new Date(); return Z.BULAN[d.getMonth()] + ' ' + d.getFullYear(); }
  function korwil() { return A.recipient('korwil'); }

  /* ======================= ANGGARAN ======================= */
  V.anggaran = function () {
    var tab = ctx.tab, list = tab === 'rab' ? S.rab : S.lpj, kr = korwil();
    var cards = list.slice().sort(function (a, b) { return (b.created || '') > (a.created || '') ? 1 : -1; }).map(function (r) {
      var total = itemsTotal(r.items), sent = A.wasSent(tab, r.id);
      var extra = tab === 'lpj' ? '<div class="kv"><span>Dana diterima</span><b>' + money(Math.round(+r.dana || 0)) + '</b></div><div class="kv"><span>Sisa dana</span><b>' + money(Math.round(+r.dana || 0) - total) + '</b></div><div class="kv"><span>Foto</span><b>' + (r.fotoBarang || []).length + ' barang, ' + (r.fotoNota || []).length + ' nota</b></div>' : '<div class="kv"><span>Jumlah anak</span><b>' + h(r.jumlahAnak || 0) + ' orang</b></div>';
      return '<div class="glass card"><div class="row between wrap"><div class="grow"><b style="font-size:17px">' + h(r.bulan || 'Tanpa judul') + '</b><div class="muted">' + r.items.length + ' item</div></div><span class="pill ' + (sent ? 'g' : 'o') + '">' + (sent ? 'Sudah dikirim' : 'Belum dikirim') + '</span></div><div class="kv" style="margin-top:6px"><span>Total belanja</span><b>' + money(total) + '</b></div>' + extra +
        '<div class="row wrap" style="margin-top:10px"><button class="btn sm ghost grow" data-a="angedit" data-v="' + r.id + '">Ubah</button><button class="btn sm ghost grow" data-a="angx" data-m="unduh" data-v="' + r.id + '">Ekspor</button><button class="btn sm wa grow" data-a="angx" data-m="wa" data-v="' + r.id + '">Kirim WA</button></div></div>';
    }).join('');
    return '<div class="top"><div><div class="large">Anggaran</div><div class="sub">RAB dan LPJ feeding</div></div><button class="ibtn" data-a="notif" aria-label="Notifikasi">' + A.ico('bell') + '</button></div>' +
      '<div class="seg"><button class="' + (tab === 'rab' ? 'on' : '') + '" data-a="atab" data-v="rab">RAB (pengajuan)</button><button class="' + (tab === 'lpj' ? 'on' : '') + '" data-a="atab" data-v="lpj">LPJ (laporan)</button></div>' +
      '<div class="muted">Tujuan kirim: ' + (kr ? '<b>' + h(kr.nama) + '</b> (Koordinator Wilayah)' : '<b>belum dipilih</b> <a href="#/profil">atur kontak</a>') + '</div>' +
      (cards || '<div class="glass card empty"><b>Belum ada ' + tab.toUpperCase() + '</b>' + (tab === 'rab' ? 'Buat pengajuan anggaran belanja feeding.' : 'Buat laporan pertanggungjawaban, foto barang dan nota tertempel otomatis.') + '</div>') +
      '<button class="btn fab" data-a="angnew">+ ' + tab.toUpperCase() + ' baru</button>';
  };
  ACT.atab = function (t) { ctx.tab = t.dataset.v; A.rerender(); };
  ACT.angnew = function () { ctx.tab === 'rab' ? openRab(null) : openLpj(null); };
  ACT.angedit = function (t) { ctx.tab === 'rab' ? openRab(t.dataset.v) : openLpj(t.dataset.v); };

  function itemRows(items, kind) {
    return items.map(function (it, i) {
      return '<div class="itemrow" data-i="' + i + '"><div class="row between"><b>Item ' + (i + 1) + '</b><button class="btn sm ghost" data-a="delitem" data-i="' + i + '">Hapus</button></div>' +
        F(kind === 'lpj' ? 'Kegiatan / barang' : 'Keterangan', 'ket' + i, it.ket, { ph: 'Mis. Susu Dancow Cokelat' }) +
        '<div class="grid3"><label class="f">Banyak<input name="q' + i + '" value="' + h(it.qty) + '" inputmode="numeric" data-calc="1"></label><label class="f">Satuan<input name="u' + i + '" value="' + h(it.satuan) + '" list="satuan"></label><label class="f">Harga satuan<input name="p' + i + '" value="' + h(it.harga) + '" inputmode="numeric" data-calc="1"></label></div>' +
        '<div class="row between" style="margin-top:8px"><span class="muted">Jumlah</span><b data-sub="' + i + '">' + money(Math.round(+it.qty || 0) * Math.round(+it.harga || 0)) + '</b></div></div>';
    }).join('') + '<datalist id="satuan">' + SATUAN.map(function (s) { return '<option value="' + s + '">'; }).join('') + '</datalist>';
  }
  function tokoFields(t) { t = t || {}; return '<h3 style="margin-top:16px">Toko / rekening tujuan</h3>' + F('Nama toko', 'tnama', t.nama || '') + F('Nomor rekening', 'trek', t.rek || '', { ph: 'Mis. BRI 8039xxxx', mode: 'numeric' }) + F('Atas nama', 'tan', t.an || '') + F('No. HP / WA toko', 'twa', t.wa || '', { type: 'tel' }); }

  /* ---- RAB ---- */
  var RD = null, RS = null;
  function readCommon(D, kind) {
    var b = RS.body, v = function (n) { var e = $('[name="' + n + '"]', b); return e ? e.value : ''; };
    D.items.forEach(function (it, i) { it.ket = v('ket' + i).trim(); it.qty = v('q' + i).trim(); it.satuan = v('u' + i).trim(); it.harga = v('p' + i).trim(); });
    D.toko = { nama: v('tnama').trim(), rek: v('trek').trim(), an: v('tan').trim(), wa: v('twa').trim() };
    return v;
  }
  function readRab() {
    var v = readCommon(RD, 'rab');
    RD.bulan = v('bulan').trim(); RD.jumlahAnak = v('jumlahAnak').trim(); RD.catatan = v('catatan').split('\n').map(function (x) { return x.replace(/^\s*\d+[.)]\s*/, '').trim(); }).filter(Boolean);
    RD.kota = v('kota').trim(); RD.tanggal = v('tanggal') || RD.tanggal; RD.korwilNama = v('korwilNama').trim(); RD.korwilJudul = v('korwilJudul').trim(); RD.guruNama = v('guruNama').trim();
  }
  function rabForm() {
    var D = RD;
    return F('Periode / bulan', 'bulan', D.bulan, { ph: 'Mis. November & Desember 2026' }) + F('Jumlah anak', 'jumlahAnak', D.jumlahAnak, { mode: 'numeric' }) +
      '<h3 style="margin-top:16px">Daftar belanja</h3><div id="items">' + itemRows(D.items, 'rab') + '</div><button class="btn sm ghost" style="margin-top:10px" data-a="additem">+ Tambah item</button>' +
      '<div class="glass card" style="margin:12px 0"><div class="row between"><b>TOTAL</b><b id="gt" style="font-size:20px">' + money(itemsTotal(D.items)) + '</b></div></div>' +
      tokoFields(D.toko) + F('Catatan (satu baris satu catatan)', 'catatan', D.catatan.join('\n'), { area: true, rows: 4 }) +
      '<h3 style="margin-top:16px">Pengesahan</h3>' + F('Kota', 'kota', D.kota, { ph: 'Mis. Nias' }) + F('Tanggal surat', 'tanggal', D.tanggal, { type: 'date' }) + F('Nama Koordinator Wilayah (mengetahui)', 'korwilNama', D.korwilNama) + F('Jabatan', 'korwilJudul', D.korwilJudul) + F('Nama guru (penyusun)', 'guruNama', D.guruNama);
  }
  function openRab(id) {
    var ex = id ? S.rab.filter(function (r) { return r.id === id; })[0] : null, kr = korwil(), P = S.profile;
    RD = ex ? clone(ex) : { id: A.uid(), created: new Date().toISOString(), bulan: bulanSekarang(), jumlahAnak: S.anak.list.length || '', items: [{ ket: '', qty: '', satuan: '', harga: '' }], toko: {}, catatan: [], kota: '', tanggal: A.iso(), korwilNama: kr ? kr.nama : '', korwilJudul: 'Koordinator Wilayah' + (kr && kr.wilayah ? ' ' + kr.wilayah : ''), guruNama: P.nama };
    RS = A.sheet('<h3>' + (ex ? 'Ubah RAB' : 'RAB baru') + '</h3><div id="form">' + rabForm() + '</div><div class="stick">' + (ex ? '<button class="btn red" data-a="rabdel">Hapus</button><button class="btn ghost" data-a="rabdup">Salin</button>' : '') + '<button class="btn grow" data-a="rabsave">Simpan RAB</button></div>', { tall: true });
    RS.kind = 'rab';
  }
  function redrawForm(kind) { var y = RS.el.querySelector('.sheet').scrollTop; $('#form', RS.body).innerHTML = kind === 'rab' ? rabForm() : lpjForm(); RS.el.querySelector('.sheet').scrollTop = y; if (kind === 'lpj') fillThumbs(); }
  ACT.additem = function () { var D = RS.kind === 'rab' ? RD : LD; (RS.kind === 'rab' ? readRab : readLpj)(); D.items.push({ ket: '', qty: '', satuan: '', harga: '' }); redrawForm(RS.kind); var els = $$('[name^=ket]', RS.body); if (els.length) els[els.length - 1].focus(); };
  ACT.delitem = function (t) { var D = RS.kind === 'rab' ? RD : LD; (RS.kind === 'rab' ? readRab : readLpj)(); D.items.splice(+t.dataset.i, 1); if (!D.items.length) D.items.push({ ket: '', qty: '', satuan: '', harga: '' }); redrawForm(RS.kind); };
  document.addEventListener('input', function (e) {
    var t = e.target; if (!t.dataset || !t.dataset.calc || !RS || !RS.el.parentNode) return;
    var tot = 0; $$('.itemrow', RS.body).forEach(function (row) {
      var i = row.dataset.i, q = Math.round(+($('[name=q' + i + ']', row).value.replace(/\D/g, '')) || 0), p = Math.round(+($('[name=p' + i + ']', row).value.replace(/\D/g, '')) || 0);
      $('[data-sub="' + i + '"]', row).textContent = money(q * p); tot += q * p;
    });
    var g = $('#gt', RS.body); if (g) g.textContent = money(tot);
    var s = $('#sisa', RS.body); if (s) { var d = Math.round(+($('[name=dana]', RS.body).value.replace(/\D/g, '')) || 0); s.textContent = money(d - tot); }
  });
  function cleanItems(D) {
    D.items = D.items.filter(function (i) { return i.ket || i.qty || i.harga; });
    for (var k = 0; k < D.items.length; k++) { var i = D.items[k]; i.qty = A.num(i.qty); i.harga = A.num(i.harga); if (!i.ket) return 'Item ' + (k + 1) + ' belum ada nama.'; if (i.qty <= 0) return 'Banyak pada "' + i.ket + '" harus lebih dari 0.'; if (i.harga < 0) return 'Harga pada "' + i.ket + '" tidak valid.'; }
    if (!D.items.length) return 'Tambahkan minimal satu item.';
    return '';
  }
  ACT.rabsave = function () {
    readRab(); var err = cleanItems(RD); if (err) { if (!RD.items.length) RD.items = [{ ket: '', qty: '', satuan: '', harga: '' }]; return A.toast(err); }
    if (!RD.bulan) return A.toast('Isi periode / bulan.');
    RD.jumlahAnak = A.num(RD.jumlahAnak);
    var ix = -1; S.rab.forEach(function (r, k) { if (r.id === RD.id) ix = k; }); if (ix >= 0) S.rab[ix] = RD; else S.rab.push(RD);
    ctx.tab = 'rab'; A.save(); RS.close(); A.toast('RAB tersimpan'); A.rerender();
  };
  ACT.rabdel = async function () { var id = RD.id; if (!(await A.confirm('Hapus RAB ini?', 'Hapus', true))) return; S.rab = S.rab.filter(function (r) { return r.id !== id; }); A.save(); RS.close(); A.rerender(); };
  ACT.rabdup = function () { readRab(); var c = clone(RD); c.id = A.uid(); c.created = new Date().toISOString(); RS.close(); RD = c; ACT.rabsave2(); };
  ACT.rabsave2 = function () { var err = cleanItems(RD); if (err) return A.toast(err); RD.jumlahAnak = A.num(RD.jumlahAnak); S.rab.push(RD); A.save(); A.toast('RAB disalin'); A.rerender(); };

  /* ---- LPJ ---- */
  var LD = null;
  function readLpj() {
    var v = readCommon(LD, 'lpj'); RS.kind = 'lpj';
    LD.bulan = v('bulan').trim(); LD.tglTerima = v('tglTerima'); LD.sumber = v('sumber').trim(); LD.dana = v('dana').trim(); LD.tglSisa = v('tglSisa'); LD.guruNama = v('guruNama').trim();
  }
  function lpjForm() {
    var D = LD, tot = itemsTotal(D.items), dana = A.num(D.dana);
    return '<div class="row wrap"><button class="btn sm ghost" data-a="lpjfromrab">Ambil dari RAB</button></div>' + F('Periode / bulan', 'bulan', D.bulan) +
      '<div class="grid2">' + F('Tanggal terima dana', 'tglTerima', D.tglTerima, { type: 'date' }) + F('Dana diterima (Rp)', 'dana', D.dana, { mode: 'numeric' }).replace('<input', '<input data-calc="1"') + '</div>' + F('Sumber dana', 'sumber', D.sumber, { ph: 'Mis. rek. Fahuwuli Laia' }) +
      '<h3 style="margin-top:16px">Belanja</h3><div id="items">' + itemRows(D.items, 'lpj') + '</div><button class="btn sm ghost" style="margin-top:10px" data-a="additem">+ Tambah item</button>' +
      '<div class="glass card" style="margin:12px 0"><div class="kv"><span>Total pengeluaran</span><b id="gt">' + money(tot) + '</b></div><div class="kv"><span>Sisa dana</span><b id="sisa">' + money(dana - tot) + '</b></div></div>' +
      F('Tanggal sisa dana ditransfer', 'tglSisa', D.tglSisa, { type: 'date' }) + tokoFields(D.toko) +
      '<h3 style="margin-top:16px">Foto barang</h3><div class="thumbs" id="th-barang"></div>' +
      '<h3 style="margin-top:16px">Foto nota</h3><div class="thumbs" id="th-nota"></div><p class="muted">Foto otomatis dikecilkan dan ditempel rapi di kolom FOTO BARANG dan FOTO NOTA pada LPJ.</p>' + F('Nama guru (penyusun)', 'guruNama', D.guruNama);
  }
  async function fillThumbs() {
    for (var kind of ['barang', 'nota']) {
      var key = kind === 'barang' ? 'fotoBarang' : 'fotoNota', box = $('#th-' + kind, RS.body), html = '';
      for (var id of LD[key]) { var p = await A.getPhoto(id); html += '<div class="th"><img alt="Foto ' + kind + '" src="' + (p ? p.data : '') + '"><button data-a="delph" data-k="' + key + '" data-id="' + id + '" aria-label="Hapus foto">&#10005;</button></div>'; }
      if (LD[key].length < 6) html += '<div class="add" data-a="addph" data-k="' + key + '" role="button" aria-label="Tambah foto ' + kind + '" tabindex="0">+</div>';
      if (box) box.innerHTML = html;
    }
  }
  function openLpj(id) {
    var ex = id ? S.lpj.filter(function (r) { return r.id === id; })[0] : null, P = S.profile, rb = S.rab.slice().sort(function (a, b) { return a.created < b.created ? 1 : -1; })[0];
    LD = ex ? clone(ex) : { id: A.uid(), created: new Date().toISOString(), rabId: rb ? rb.id : '', bulan: rb ? rb.bulan : bulanSekarang(), tglTerima: A.iso(), sumber: '', dana: rb ? itemsTotal(rb.items) : '', items: rb ? clone(rb.items) : [{ ket: '', qty: '', satuan: '', harga: '' }], toko: rb ? clone(rb.toko) : {}, tglSisa: '', guruNama: P.nama, fotoBarang: [], fotoNota: [] };
    RS = A.sheet('<h3>' + (ex ? 'Ubah LPJ' : 'LPJ baru') + '</h3><div id="form">' + lpjForm() + '</div><div class="stick">' + (ex ? '<button class="btn red" data-a="lpjdel">Hapus</button>' : '') + '<button class="btn grow" data-a="lpjsave">Simpan LPJ</button></div>', { tall: true });
    RS.kind = 'lpj'; fillThumbs();
  }
  ACT.lpjfromrab = function () {
    if (!S.rab.length) return A.toast('Belum ada RAB untuk diambil.');
    var s = A.sheet('<h3>Ambil data dari RAB</h3><div class="list">' + S.rab.map(function (r) { return '<button class="item row between" style="width:100%;background:none;border:0;color:inherit;text-align:left;font:inherit" data-x="' + r.id + '"><div class="grow"><b>' + h(r.bulan) + '</b><div class="muted">' + r.items.length + ' item</div></div><b>' + money(itemsTotal(r.items)) + '</b></button>'; }).join('') + '</div>');
    s.el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-x]'); if (!b) return; var r = S.rab.filter(function (x) { return x.id === b.dataset.x; })[0];
      readLpj(); LD.rabId = r.id; LD.bulan = r.bulan; LD.items = clone(r.items); LD.toko = clone(r.toko || {}); LD.dana = itemsTotal(r.items); s.close(); redrawForm('lpj'); A.toast('Data RAB dimasukkan');
    });
  };
  ACT.addph = function (t) {
    var key = t.dataset.k, i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.multiple = true;
    i.onchange = async function () {
      readLpj(); var n = 0;
      for (var f of Array.prototype.slice.call(i.files)) { if (LD[key].length >= 6) break; try { LD[key].push(await A.addPhoto(f, 1400)); n++; } catch (e) { A.toast('Satu foto tidak bisa dibaca.'); } }
      redrawForm('lpj'); if (n) A.toast(n + ' foto ditambahkan');
    };
    i.click();
  };
  ACT.delph = function (t) { readLpj(); var k = t.dataset.k; LD[k] = LD[k].filter(function (x) { return x !== t.dataset.id; }); A.delPhoto(t.dataset.id); redrawForm('lpj'); };
  ACT.lpjsave = function () {
    readLpj(); var err = cleanItems(LD); if (err) { if (!LD.items.length) LD.items = [{ ket: '', qty: '', satuan: '', harga: '' }]; return A.toast(err); }
    if (!LD.bulan) return A.toast('Isi periode / bulan.');
    LD.dana = A.num(LD.dana);
    var ix = -1; S.lpj.forEach(function (r, k) { if (r.id === LD.id) ix = k; }); if (ix >= 0) S.lpj[ix] = LD; else S.lpj.push(LD);
    ctx.tab = 'lpj'; A.save(); RS.close(); A.toast('LPJ tersimpan'); A.rerender();
  };
  ACT.lpjdel = async function () { var id = LD.id; if (!(await A.confirm('Hapus LPJ ini beserta fotonya?', 'Hapus', true))) return; (LD.fotoBarang.concat(LD.fotoNota)).forEach(function (p) { A.delPhoto(p); }); S.lpj = S.lpj.filter(function (r) { return r.id !== id; }); A.save(); RS.close(); A.rerender(); };

  ACT.angx = function (t) {
    var tab = ctx.tab, r = (tab === 'rab' ? S.rab : S.lpj).filter(function (x) { return x.id === t.dataset.v; })[0], P = S.profile; if (!r) return;
    var nm = tab.toUpperCase(), label = nm + ' Feeding FLC ' + P.flc + ' ' + r.bulan;
    A.exportSheet({ mode: t.dataset.m, who: 'korwil', title: label, docName: nm + ' Feeding FLC ' + P.flc + ' bulan ' + r.bulan, file: nm + '_Feeding_' + A.safeName(P.flc) + '_' + A.safeName(r.bulan), type: tab, ref: r.id,
      build: async function () {
        var kr = korwil();
        if (tab === 'rab') return G.ZS.rab({ flc: P.flc, bulan: r.bulan, jumlahAnak: r.jumlahAnak, items: r.items, toko: r.toko, catatan: r.catatan, kota: r.kota, tanggal: r.tanggal, korwilNama: r.korwilNama || (kr ? kr.nama : ''), korwilJudul: r.korwilJudul || 'Koordinator Wilayah', guruNama: r.guruNama || P.nama });
        var fb = [], fn = [], id;
        for (id of r.fotoBarang) { var a = await A.photoBytes(id); if (a) fb.push(a); }
        for (id of r.fotoNota) { var b = await A.photoBytes(id); if (b) fn.push(b); }
        return G.ZS.lpj({ flc: P.flc, bulan: r.bulan, tglTerima: r.tglTerima, sumber: r.sumber, dana: r.dana, items: r.items, toko: r.toko, tglSisa: r.tglSisa, guruNama: r.guruNama || P.nama, fotoBarang: fb, fotoNota: fn });
      } });
  };

  /* ======================= DATA ANAK ======================= */
  var KL = ['PAUD', 'TK', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'];
  function semesterNow() { return new Date().getMonth() >= 6 ? 'Ganjil' : 'Genap'; }
  V.anak = function () {
    var L = S.anak.list, q = (ctx.q || '').toLowerCase(), info = S.anak.info;
    var shown = L.filter(function (a) { return !q || a.nama.toLowerCase().indexOf(q) >= 0 || String(a.kelas).toLowerCase() === q; });
    var lk = L.filter(function (a) { return a.jk === 'L'; }).length, pr = L.filter(function (a) { return a.jk === 'P'; }).length;
    var by = {}; L.forEach(function (a) { by[a.kelas] = (by[a.kelas] || 0) + 1; });
    var items = shown.map(function (a) { var kc = G.ZS.KC[String(a.kelas).toUpperCase()] || ['EEE', '000']; return '<button class="item row" style="width:100%;background:none;border:0;color:inherit;text-align:left;font:inherit" data-a="anakedit" data-v="' + a.id + '"><span class="pill" style="background:#' + kc[0] + ';color:#' + kc[1] + ';min-width:44px;justify-content:center">' + h(a.kelas) + '</span><div class="grow"><b>' + h(a.nama) + '</b><div class="muted">' + h(a.jk) + ' &middot; ' + h(a.usia) + ' th &middot; ' + h(a.bb) + ' kg &middot; ' + h(a.tb) + ' cm</div></div></button>'; }).join('');
    return '<div class="top"><div><div class="large">Data Anak</div><div class="sub">' + h(info.center || ('FLC ' + (S.profile.flc || ''))) + '</div></div><button class="ibtn" data-a="notif" aria-label="Notifikasi">' + A.ico('bell') + '</button></div>' +
      '<div class="grid3"><div class="glass stat"><b>' + L.length + '</b><span>Total anak</span></div><div class="glass stat"><b>' + lk + '</b><span>Laki-laki</span></div><div class="glass stat"><b>' + pr + '</b><span>Perempuan</span></div></div>' +
      '<div class="glass card"><div class="row wrap"><button class="btn sm ghost grow" data-a="anakinfo">Info center</button><button class="btn sm ghost grow" data-a="anakimp">Tempel dari Excel</button></div><div class="row wrap" style="margin-top:8px"><button class="btn sm ghost grow" data-a="anakx" data-m="unduh">Ekspor</button><button class="btn sm wa grow" data-a="anakx" data-m="wa">Kirim WA</button></div>' +
      '<div class="muted" style="margin-top:8px">' + Object.keys(by).map(function (k) { return h(k) + ': ' + by[k]; }).join(' &middot; ') + '</div></div>' +
      '<input type="search" placeholder="Cari nama atau kelas" value="' + h(ctx.q || '') + '" data-a="anakq" aria-label="Cari anak">' +
      '<div class="glass card"><div class="list">' + (items || '<div class="empty"><b>' + (L.length ? 'Tidak ditemukan' : 'Belum ada data anak') + '</b>Ketuk Tambah anak atau tempel dari Excel.</div>') + '</div></div>' +
      '<button class="btn fab" data-a="anakadd">+ Tambah anak</button>';
  };
  document.addEventListener('input', function (e) {
    var t = e.target; if (t.dataset && t.dataset.a === 'anakq') { ctx.q = t.value; var pos = t.selectionStart; A.render(); var n = document.querySelector('[data-a=anakq]'); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) {} } }
  });
  var AD = null, AS = null;
  function anakForm(a) {
    return F('Nama anak', 'nama', a.nama) + '<div class="grid2"><label class="f">Kelas<select name="kelas">' + KL.map(function (k) { return '<option' + (String(a.kelas) === k ? ' selected' : '') + '>' + k + '</option>'; }).join('') + '</select></label><label class="f">Jenis kelamin<select name="jk"><option value="L"' + (a.jk === 'L' ? ' selected' : '') + '>L (laki-laki)</option><option value="P"' + (a.jk === 'P' ? ' selected' : '') + '>P (perempuan)</option></select></label></div>' +
      '<div class="grid3">' + F('Usia', 'usia', a.usia, { type: 'number', mode: 'numeric' }) + F('Berat (kg)', 'bb', a.bb, { type: 'number', mode: 'numeric' }) + F('Tinggi (cm)', 'tb', a.tb, { type: 'number', mode: 'numeric' }) + '</div>' + F('Pekerjaan orangtua', 'kerja', a.kerja) +
      '<div class="grid3">' + F('Ukuran baju', 'baju', a.baju, { type: 'number', mode: 'numeric' }) + F('Kaki (penggaris)', 'kakiG', a.kakiG, { type: 'number', mode: 'numeric' }) + F('Kaki (sepatu)', 'kakiS', a.kakiS, { type: 'number', mode: 'numeric' }) + '</div>';
  }
  function openAnak(id) {
    var ex = id ? S.anak.list.filter(function (a) { return a.id === id; })[0] : null, last = S.anak.list[S.anak.list.length - 1] || {};
    AD = ex ? clone(ex) : { id: A.uid(), nama: '', kelas: last.kelas || '1', jk: 'L', usia: '', bb: '', tb: '', kerja: last.kerja || 'Petani', baju: '', kakiG: '', kakiS: '' };
    AS = A.sheet('<h3>' + (ex ? 'Ubah data anak' : 'Tambah anak') + '</h3><div>' + anakForm(AD) + '</div><div class="stick">' + (ex ? '<button class="btn red" data-a="anakdel">Hapus</button>' : '') + (!ex ? '<button class="btn ghost" data-a="anaksave" data-more="1">Simpan dan tambah lagi</button>' : '') + '<button class="btn grow" data-a="anaksave">Simpan</button></div>', { tall: true });
  }
  ACT.anakadd = function () { openAnak(null); };
  ACT.anakedit = function (t) { openAnak(t.dataset.v); };
  function numOrBlank(v) { v = String(v).trim(); if (v === '') return ''; var n = Number(v.replace(',', '.')); return isNaN(n) ? '' : n; }
  ACT.anaksave = function (t) {
    var b = AS.body, v = function (n) { return $('[name=' + n + ']', b).value; };
    var a = AD; a.nama = v('nama').trim(); a.kelas = v('kelas'); a.jk = v('jk'); a.usia = numOrBlank(v('usia')); a.bb = numOrBlank(v('bb')); a.tb = numOrBlank(v('tb')); a.kerja = v('kerja').trim(); a.baju = numOrBlank(v('baju')); a.kakiG = numOrBlank(v('kakiG')); a.kakiS = numOrBlank(v('kakiS'));
    if (!a.nama) return A.toast('Nama anak wajib diisi.');
    if (a.usia !== '' && (a.usia < 0 || a.usia > 25)) return A.toast('Usia tidak masuk akal.');
    if (a.bb !== '' && (a.bb < 2 || a.bb > 150)) return A.toast('Berat badan tidak masuk akal.');
    if (a.tb !== '' && (a.tb < 30 || a.tb > 220)) return A.toast('Tinggi badan tidak masuk akal.');
    var ix = -1; S.anak.list.forEach(function (x, k) { if (x.id === a.id) ix = k; }); if (ix >= 0) S.anak.list[ix] = a; else S.anak.list.push(a);
    A.save(); AS.close(); A.toast('Data anak tersimpan'); A.rerender(); if (t.dataset.more) setTimeout(function () { openAnak(null); }, 380);
  };
  ACT.anakdel = async function () { var id = AD.id; if (!(await A.confirm('Hapus data anak ini?', 'Hapus', true))) return; S.anak.list = S.anak.list.filter(function (a) { return a.id !== id; }); A.save(); AS.close(); A.rerender(); };
  ACT.anakinfo = function () {
    var i = S.anak.info, P = S.profile, kr = korwil(), s = A.sheet('<h3>Info center</h3>' + F('Nama center', 'center', i.center || ('FLC ' + P.flc)) + F('Semester', 'semester', i.semester || semesterNow()) + F('Bulan penimbangan', 'bulan', i.bulan || bulanSekarang()) + F('Koordinator', 'koor', i.koordinator || (kr ? kr.nama : '')) + F('Guru', 'guru', i.guru || P.nama) + '<div class="stick"><button class="btn grow" data-x="ok">Simpan</button></div>');
    s.el.addEventListener('click', function (e) { if (!e.target.closest('[data-x=ok]')) return; var g = function (n) { return $('[name=' + n + ']', s.body).value.trim(); }; S.anak.info = { center: g('center'), semester: g('semester'), bulan: g('bulan'), koordinator: g('koor'), guru: g('guru') }; A.save(); s.close(); A.rerender(); });
  };
  function parsePaste(txt) {
    var out = [], bad = 0;
    txt.split(/\r?\n/).forEach(function (ln) {
      if (!ln.trim()) return;
      var c = (ln.indexOf('\t') >= 0 ? ln.split('\t') : ln.indexOf(';') >= 0 ? ln.split(';') : ln.split(',')).map(function (x) { return x.trim(); });
      if (/^no$/i.test(c[0]) || /^nama/i.test(c[0])) return;
      if (/^\d+$/.test(c[0]) && c.length >= 10 && !/^\d+$/.test(c[1])) c.shift();
      if (!c[0] || c.length < 3) { bad++; return; }
      var k = String(c[1] || '').toUpperCase(); if (KL.indexOf(k) < 0) k = (/^\d+$/.test(k) && +k >= 1 && +k <= 12) ? String(+k) : '1';
      var jk = String(c[2] || '').toUpperCase().charAt(0) === 'P' ? 'P' : 'L';
      out.push({ id: A.uid(), nama: c[0], kelas: k, jk: jk, usia: numOrBlank(c[3] || ''), bb: numOrBlank(c[4] || ''), tb: numOrBlank(c[5] || ''), kerja: c[6] || '', baju: numOrBlank(c[7] || ''), kakiG: numOrBlank(c[8] || ''), kakiS: numOrBlank(c[9] || '') });
    });
    return { rows: out, bad: bad };
  }
  ACT.anakimp = function () {
    var s = A.sheet('<h3>Tempel dari Excel</h3><p class="sub">Salin baris dari Excel lalu tempel di sini. Urutan kolom: Nama, Kelas, JK, Usia, Berat, Tinggi, Pekerjaan, Baju, Kaki penggaris, Kaki sepatu. Kolom No di depan boleh ada.</p><textarea name="paste" rows="8" placeholder="jeve giawa&#9;1&#9;L&#9;6&#9;20&#9;107&#9;Petani&#9;11&#9;17&#9;28"></textarea><div class="stick"><button class="btn grow" data-x="ok">Impor</button></div>', { tall: true });
    s.el.addEventListener('click', async function (e) {
      if (!e.target.closest('[data-x=ok]')) return; var r = parsePaste($('[name=paste]', s.body).value);
      if (!r.rows.length) return A.toast('Tidak ada baris yang bisa dibaca.');
      if (!(await A.confirm('Tambahkan ' + r.rows.length + ' anak' + (r.bad ? ' (' + r.bad + ' baris dilewati)' : '') + '?', 'Tambahkan'))) return;
      S.anak.list = S.anak.list.concat(r.rows); A.save(); s.close(); A.toast(r.rows.length + ' anak ditambahkan'); A.rerender();
    });
  };
  ACT.anakx = function (t) {
    if (!S.anak.list.length) return A.toast('Belum ada data anak.');
    var P = S.profile, i = S.anak.info, kr = korwil();
    A.exportSheet({ mode: t.dataset.m, who: 'korwil', title: 'Data Anak FLC ' + P.flc, docName: 'Data Anak FLC ' + P.flc, file: 'Data_Anak_FLC_' + A.safeName(P.flc), type: 'anak', ref: 'anak',
      build: async function () { return G.ZS.anak({ center: i.center || ('FLC ' + P.flc), ta: P.ta, semester: i.semester || semesterNow(), bulan: i.bulan || bulanSekarang(), koordinator: i.koordinator || (kr ? kr.nama : ''), guru: i.guru || P.nama, list: S.anak.list }); } });
  };

  /* ======================= ADMIN ======================= */
  V.adminLogin = function () {
    var s = A.sheet('<h3>Masuk admin</h3>' + F('Nama pengguna', 'au', '', { ac: 'username' }) + F('Kata sandi', 'ap', '', { type: 'password', ac: 'current-password' }) + '<div class="stick"><button class="btn grow" data-x="go">Masuk</button></div>');
    s.el.addEventListener('click', async function (e) {
      if (!e.target.closest('[data-x=go]')) return;
      var lock = +(sessionStorage.getItem('zto_lock') || 0); if (Date.now() < lock) return A.toast('Terlalu banyak percobaan. Coba lagi sebentar.');
      var u = $('[name=au]', s.body).value, p = $('[name=ap]', s.body).value, ad = A.cfg.admin || {}, ok = ad.hash && String(u).trim().toLowerCase() === String(ad.user || '').toLowerCase() && A.hashPass(u, p) === ad.hash;
      if (!ok) { var n = +(sessionStorage.getItem('zto_fail') || 0) + 1; sessionStorage.setItem('zto_fail', n); if (n >= 5) { sessionStorage.setItem('zto_lock', Date.now() + 60000); sessionStorage.setItem('zto_fail', 0); } return A.toast('Nama pengguna atau kata sandi salah.'); }
      sessionStorage.setItem('zto_admin', '1'); sessionStorage.setItem('zto_fail', 0); s.close(); location.hash = '#/admin'; A.render();
    });
  };
  function commit(mut, msg) { var c = clone(A.cfg); mut(c); c.rev = (c.rev || 0) + 1; return A.saveCfgLocal(c).then(function () { A.toast(msg || 'Tersimpan'); A.rerender(); }); }
  var ADM = {
    koordinator: { t: 'Koordinator Pendidikan', note: 'Penerima agenda mengajar', f: [['nama', 'Nama'], ['wa', 'Nomor WhatsApp', 'tel'], ['wilayah', 'Wilayah']] },
    korwil: { t: 'Koordinator Wilayah', note: 'Penerima RAB, LPJ, dan data anak', f: [['nama', 'Nama'], ['wa', 'Nomor WhatsApp', 'tel'], ['wilayah', 'Wilayah']] },
    flc: { t: 'Daftar FLC', note: 'Saran nama FLC saat guru mengisi profil', f: [['nama', 'Nama FLC'], ['wilayah', 'Wilayah']] },
    pengumuman: { t: 'Pengumuman', note: 'Tampil di notifikasi semua guru pada rentang tanggal', f: [['judul', 'Judul'], ['isi', 'Isi pengumuman', 'area'], ['mulai', 'Mulai tampil', 'date'], ['sampai', 'Sampai', 'date']] }
  };
  V.admin = function () {
    var c = A.cfg;
    var sec = Object.keys(ADM).map(function (k) {
      var d = ADM[k], list = c[k] || [];
      return '<div class="glass card"><div class="row between"><div><h3>' + d.t + '</h3><div class="muted">' + d.note + '</div></div><button class="btn sm" data-a="adm-add" data-k="' + k + '">+ Tambah</button></div><div class="list" style="margin-top:6px">' + (list.length ? list.map(function (it) { return '<button class="item row between" style="width:100%;background:none;border:0;color:inherit;text-align:left;font:inherit" data-a="adm-edit" data-k="' + k + '" data-id="' + h(it.id) + '"><div class="grow"><b>' + h(it.nama || it.judul) + '</b><div class="muted">' + h(it.wa ? '+' + A.normWa(it.wa) : (it.isi || '')) + (it.wilayah ? ' &middot; ' + h(it.wilayah) : '') + '</div></div><span>&#8250;</span></button>'; }).join('') : '<div class="empty">Belum ada.</div>') + '</div></div>';
    }).join('');
    return '<div class="top"><div><div class="large">Admin</div><div class="sub">Panel pengelola</div></div><button class="btn sm ghost" data-a="adm-out">Keluar</button></div>' +
      '<div class="glass card"><b>Perubahan ' + (A.cfgIsLocal ? 'belum' : 'sudah') + ' dipublikasikan</b><p class="sub" style="margin-top:4px">Perubahan di panel ini tersimpan di HP ini. Agar sampai ke semua guru: Ekspor config.json lalu unggah ke GitHub (timpa file config.json). Guru menerimanya saat aplikasi dibuka dengan internet. Versi data: ' + (c.rev || 0) + '.</p><div class="row wrap" style="margin-top:10px"><button class="btn sm" data-a="adm-exp">Ekspor config.json</button><button class="btn sm ghost" data-a="adm-imp">Impor config.json</button><button class="btn sm ghost" data-a="adm-reset">Pakai versi publik</button></div></div>' + sec +
      '<div class="glass card"><h3>Yayasan dan logo</h3>' + F('Nama yayasan', 'yy', c.yayasan || '') + '<div class="row" style="margin-top:10px">' + (c.logo ? '<img class="logo-sm" style="width:56px;height:56px" alt="Logo yayasan" src="' + c.logo + '">' : '<span class="muted">Belum ada logo (muncul di pojok kanan atas Agenda).</span>') + '</div><div class="row wrap" style="margin-top:10px"><button class="btn sm" data-a="adm-yy">Simpan nama</button><button class="btn sm ghost" data-a="adm-logo">Unggah logo</button>' + (c.logo ? '<button class="btn sm ghost" data-a="adm-logo0">Hapus logo</button>' : '') + '</div></div>' +
      '<div class="glass card"><h3>Kalimat penyemangat tambahan</h3><p class="sub">Satu kalimat per baris. Ikut diacak bersama kalimat bawaan.</p>' + F('Kalimat', 'ex', (c.extra || []).join('\n'), { area: true, rows: 5 }) + '<button class="btn sm" style="margin-top:10px" data-a="adm-ex">Simpan kalimat</button></div>' +
      '<div class="glass card"><h3>Template jam sesi</h3><p class="sub">Dipisah koma, format 07:30-09:30.</p>' + F('Jam', 'wk', (c.waktu || []).join(', ')) + '<button class="btn sm" style="margin-top:10px" data-a="adm-wk">Simpan jam</button></div>' +
      '<div class="glass card"><h3>Akun admin</h3>' + F('Nama pengguna', 'nu', (c.admin || {}).user || 'admin') + F('Kata sandi baru', 'np', '', { type: 'password', ac: 'new-password' }) + '<button class="btn sm" style="margin-top:10px" data-a="adm-pw">Ganti akun</button><p class="muted" style="margin-top:8px">Catatan: panel ini hanya menyaring tampilan di aplikasi, bukan pengaman server. Jangan simpan data rahasia di config.json.</p></div>';
  };
  ACT['adm-out'] = function () { sessionStorage.removeItem('zto_admin'); location.hash = '#/home'; A.render(); };
  function fldForm(k, it) { return ADM[k].f.map(function (f) { return F(f[1], 'f_' + f[0], it[f[0]] || '', { type: f[2] === 'tel' ? 'tel' : f[2] === 'date' ? 'date' : 'text', area: f[2] === 'area', rows: 3 }); }).join(''); }
  function admEditor(k, id) {
    var it = id ? (A.cfg[k] || []).filter(function (x) { return x.id === id; })[0] : {}, s = A.sheet('<h3>' + (id ? 'Ubah' : 'Tambah') + ' ' + ADM[k].t + '</h3>' + fldForm(k, it || {}) + '<div class="stick">' + (id ? '<button class="btn red" data-x="del">Hapus</button>' : '') + '<button class="btn grow" data-x="ok">Simpan</button></div>');
    s.el.addEventListener('click', async function (e) {
      var b = e.target.closest('[data-x]'); if (!b) return;
      if (b.dataset.x === 'del') { if (!(await A.confirm('Hapus data ini?', 'Hapus', true))) return; s.close(); return commit(function (c) { c[k] = (c[k] || []).filter(function (x) { return x.id !== id; }); }, 'Dihapus'); }
      var o = id ? clone(it) : { id: 'a' + A.uid() }; ADM[k].f.forEach(function (f) { o[f[0]] = $('[name=f_' + f[0] + ']', s.body).value.trim(); });
      if (!(o.nama || o.judul)) return A.toast('Isi nama atau judul.');
      if (o.wa !== undefined && A.normWa(o.wa).length < 9) return A.toast('Nomor WhatsApp belum benar.');
      if (k === 'pengumuman') o.rev = Date.now();
      s.close(); commit(function (c) { var l = c[k] || (c[k] = []), ix = -1; l.forEach(function (x, i) { if (x.id === o.id) ix = i; }); if (ix >= 0) l[ix] = o; else l.push(o); });
    });
  }
  ACT['adm-add'] = function (t) { admEditor(t.dataset.k, null); };
  ACT['adm-edit'] = function (t) { admEditor(t.dataset.k, t.dataset.id); };
  ACT['adm-yy'] = function () { var v = $('[name=yy]').value.trim(); commit(function (c) { c.yayasan = v; }); };
  ACT['adm-ex'] = function () { var v = $('[name=ex]').value.split('\n').map(function (x) { return x.trim(); }).filter(Boolean); commit(function (c) { c.extra = v; }); ctx.ph = null; };
  ACT['adm-wk'] = function () { var v = $('[name=wk]').value.split(',').map(function (x) { return x.trim(); }).filter(function (x) { return /^\d{1,2}[:.]\d{2}\s*-\s*\d{1,2}[:.]\d{2}$/.test(x); }).map(function (x) { return x.replace(/\./g, ':').replace(/\s+/g, ''); }); if (!v.length) return A.toast('Format harus seperti 07:30-09:30'); commit(function (c) { c.waktu = v; }); };
  ACT['adm-logo'] = function () { var i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.onchange = async function () { if (!i.files[0]) return; var p = await A.compress(i.files[0], 400, 0.85); commit(function (c) { c.logo = p.data; }, 'Logo disimpan'); }; i.click(); };
  ACT['adm-logo0'] = function () { commit(function (c) { c.logo = ''; }); };
  ACT['adm-pw'] = function () {
    var u = $('[name=nu]').value.trim(), p = $('[name=np]').value;
    if (!u) return A.toast('Nama pengguna wajib diisi.'); if (p.length < 8) return A.toast('Kata sandi minimal 8 karakter.');
    commit(function (c) { c.admin = { user: u, hash: A.hashPass(u, p) }; }, 'Akun admin diganti');
  };
  ACT['adm-exp'] = function () { var blob = new Blob([JSON.stringify(A.cfg, null, 2)], { type: 'application/json' }); A.download({ blob: blob, name: 'config.json' }); A.toast('Unggah file ini ke GitHub untuk menerbitkan.'); };
  ACT['adm-imp'] = function () { var i = document.createElement('input'); i.type = 'file'; i.accept = '.json,application/json'; i.onchange = async function () { try { var j = JSON.parse(await i.files[0].text()); if (typeof j !== 'object' || !j.admin) throw new Error('bukan config.json yang valid'); await A.saveCfgLocal(Object.assign({}, A.cfg, j)); A.toast('Diimpor'); A.rerender(); } catch (e) { A.toast('Gagal impor: ' + (e.message || e)); } }; i.click(); };
  ACT['adm-reset'] = async function () { if (!(await A.confirm('Buang perubahan lokal dan pakai config.json yang terbit?', 'Buang', true))) return; await A.clearCfgLocal(); A.toast('Memakai versi publik'); A.rerender(); };
})(window);

/* Inti lembar kerja: metrik huruf, pembangun lembar, geometri.
   Dipakai bersama oleh penulis XLSX dan PDF agar hasilnya identik. */
(function (G) {
  'use strict';

  // Lebar huruf Helvetica/Arial (per 1000 em) untuk ASCII 32..126
  var WR = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,
    556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,
    667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,
    278,278,278,469,556,333,
    556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,
    334,260,334,584];
  var WB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,
    556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,
    722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,
    333,278,333,584,556,333,
    556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,
    389,280,389,584];
  if (WR.length !== 95 || WB.length !== 95) throw new Error('tabel lebar huruf rusak ' + WR.length + '/' + WB.length);

  function cw(ch, b) {
    var c = ch.charCodeAt(0);
    if (c >= 32 && c <= 126) return (b ? WB : WR)[c - 32];
    return 556;
  }
  function tw(t, sz, b) { var w = 0; for (var i = 0; i < t.length; i++) w += cw(t[i], b); return w * sz / 1000; }

  function wrap(text, sz, b, maxW) {
    var out = [];
    String(text).split('\n').forEach(function (para) {
      if (para === '') { out.push(''); return; }
      var words = para.split(' '), line = '';
      words.forEach(function (wd) {
        var tryL = line === '' ? wd : line + ' ' + wd;
        if (tw(tryL, sz, b) <= maxW) { line = tryL; return; }
        if (line !== '') { out.push(line); line = ''; }
        if (tw(wd, sz, b) <= maxW) { line = wd; return; }
        var cur = '';
        for (var i = 0; i < wd.length; i++) {
          if (tw(cur + wd[i], sz, b) > maxW && cur !== '') { out.push(cur); cur = ''; }
          cur += wd[i];
        }
        line = cur;
      });
      out.push(line);
    });
    return out;
  }

  var BULAN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  var BLN3 = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  var HARI = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];

  function dots(n) {
    n = Math.round(Number(n) || 0);
    var neg = n < 0; n = Math.abs(n);
    var s = String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + s;
  }
  function rp(n) { return 'Rp' + dots(n); }

  function norm(s) {
    s = s || {};
    return {
      sz: s.sz || 10, b: !!s.b, i: !!s.i, color: s.color || '000000', bg: s.bg || null,
      bd: s.bd === true ? 'all' : (s.bd || ''), h: s.h || null, v: s.v || 'center',
      wrap: !!s.wrap, fmt: s.fmt || null, bdc: s.bdc || '000000', u: !!s.u
    };
  }
  function bdSides(bd) {
    if (!bd) return { t: 0, r: 0, b: 0, l: 0 };
    if (bd === 'all') return { t: 1, r: 1, b: 1, l: 1 };
    return { t: bd.indexOf('t') >= 0 ? 1 : 0, r: bd.indexOf('r') >= 0 ? 1 : 0, b: bd.indexOf('b') >= 0 ? 1 : 0, l: bd.indexOf('l') >= 0 ? 1 : 0 };
  }

  function SB(cols, opts) {
    this.cols = cols.slice();
    this.opts = opts || {};
    this.rows = [];
    this.merges = [];
    this.images = [];
  }
  SB.prototype._row = function (r) {
    while (this.rows.length <= r) this.rows.push({ h: null, cells: {} });
    return this.rows[r];
  };
  SB.prototype.set = function (r, c, v, s, f) {
    this._row(r).cells[c] = { v: v == null ? '' : v, s: norm(s), f: f || null };
    return this;
  };
  SB.prototype.h = function (r, pt) { this._row(r).h = pt; return this; };
  SB.prototype.merge = function (r1, c1, r2, c2) { this.merges.push([r1, c1, r2, c2]); this._row(r2); return this; };
  SB.prototype.img = function (o) { this.images.push(o); return this; };
  // isi gaya ke rentang (untuk garis tepi sel gabungan)
  SB.prototype.paint = function (r1, c1, r2, c2, s) {
    for (var r = r1; r <= r2; r++) for (var c = c1; c <= c2; c++) {
      var row = this._row(r);
      if (!row.cells[c]) row.cells[c] = { v: '', s: norm(s), f: null };
    }
    return this;
  };

  SB.prototype.finalize = function () {
    var S = this, PAD = 6;
    S.colPx = S.cols.map(function (w) { return Math.trunc(w * 7 + 5); });
    S.colX = [0]; S.colPx.forEach(function (p, i) { S.colX.push(S.colX[i] + p); });
    S.W = S.colX[S.colX.length - 1];
    var nrows = S.rows.length;
    S.mergeAt = {};
    S.merges.forEach(function (m) {
      var tl = S._row(m[0]).cells[m[1]];
      if (!tl) { S.set(m[0], m[1], '', {}); tl = S.rows[m[0]].cells[m[1]]; }
      for (var r = m[0]; r <= m[2]; r++) for (var c = m[1]; c <= m[3]; c++) {
        S.mergeAt[r + ',' + c] = { r1: m[0], c1: m[1], r2: m[2], c2: m[3], top: r === m[0] && c === m[1] };
        if (!(r === m[0] && c === m[1])) {
          var row = S._row(r);
          row.cells[c] = { v: '', s: tl.s, f: null, covered: true };
        }
      }
    });
    nrows = S.rows.length;
    var minH = S.opts.minH || 15;
    var needV = []; // sel gabungan vertikal butuh tinggi
    for (var r = 0; r < nrows; r++) {
      var row = S.rows[r];
      if (row.h != null) continue;
      var h = minH;
      Object.keys(row.cells).forEach(function (ck) {
        var c = +ck, cell = row.cells[c];
        if (cell.covered) return;
        var txt = textOf(cell);
        if (txt === '') return;
        var m = S.mergeAt[r + ',' + c];
        if (m && m.r2 > m.r1) return;
        var span = m ? m.c2 - m.c1 + 1 : 1, wpx = 0;
        for (var k = 0; k < span; k++) wpx += S.colPx[c + k];
        var maxW = (wpx - PAD) * 0.75;
        var lines = cell.s.wrap || txt.indexOf('\n') >= 0 ? wrap(txt, cell.s.sz * (S.opts.fw || 1), cell.s.b, maxW).length : 1;
        h = Math.max(h, lines * cell.s.sz * 1.22 + 4);
      });
      row.h = Math.round(h * 4) / 4;
    }
    S.rows.forEach(function (rw) { if (rw.h == null) rw.h = minH; });
    // sel gabungan vertikal: tambah tinggi baris terakhir bila kurang
    S.merges.forEach(function (m) {
      if (m[2] === m[0]) return;
      var cell = S.rows[m[0]].cells[m[1]], txt = textOf(cell);
      if (txt === '') return;
      var wpx = 0; for (var c = m[1]; c <= m[3]; c++) wpx += S.colPx[c];
      var lines = wrap(txt, cell.s.sz * (S.opts.fw || 1), cell.s.b, (wpx - PAD) * 0.75).length;
      var need = lines * cell.s.sz * 1.22 + 4, have = 0;
      for (var r2 = m[0]; r2 <= m[2]; r2++) have += S.rows[r2].h;
      if (need > have) S.rows[m[2]].h += Math.ceil((need - have) * 4) / 4;
    });
    S.rowPx = S.rows.map(function (rw) { return rw.h / 0.75; });
    S.rowY = [0]; S.rowPx.forEach(function (p, i) { S.rowY.push(S.rowY[i] + p); });
    S.H = S.rowY[S.rowY.length - 1];
    // gambar: hitung kotak piksel
    S.pics = [];
    S.images.forEach(function (im) {
      var box;
      if (im.cells) {
        var a = im.cells;
        box = { x: S.colX[a[1]], y: S.rowY[a[0]], w: S.colX[a[3] + 1] - S.colX[a[1]], h: S.rowY[a[2] + 1] - S.rowY[a[0]] };
      } else { box = { x: im.box.x, y: im.box.y, w: im.box.w, h: im.box.h }; if (im.boxCol != null) box.x = S.colX[im.boxCol] + (im.boxOff || 0); }
      if (im.n && im.n > 1) box = tileBox(box, im.idx, im.n);
      var pad = im.pad == null ? 4 : im.pad;
      var bw = box.w - pad * 2, bh = box.h - pad * 2;
      var sc = Math.min(bw / im.iw, bh / im.ih);
      var w = im.iw * sc, h = im.ih * sc;
      S.pics.push({ data: im.data, iw: im.iw, ih: im.ih, mime: im.mime || 'image/jpeg', x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w: w, h: h, name: im.name || 'gambar' });
    });
    return S;
  };

  function tileBox(box, idx, n) {
    var cols = n <= 1 ? 1 : (n === 2 ? 2 : 2), rows = Math.ceil(n / cols);
    if (n === 2) { cols = 2; rows = 1; }
    var cwid = box.w / cols, rh = box.h / rows;
    return { x: box.x + (idx % cols) * cwid, y: box.y + Math.floor(idx / cols) * rh, w: cwid, h: rh };
  }

  var MEN = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  function serialStr(v) { var d = new Date(Date.UTC(1899, 11, 30) + v * 864e5); return d.getUTCDate() + '-' + MEN[d.getUTCMonth()] + '-' + String(d.getUTCFullYear()).slice(2); }
  function serial(iso) { var p = iso.split('-'); return Math.round((Date.UTC(+p[0], +p[1] - 1, +p[2]) - Date.UTC(1899, 11, 30)) / 864e5); }
  function textOf(cell) {
    if (!cell) return '';
    var v = cell.v;
    if (v === '' || v == null) return '';
    if (typeof v === 'number') {
      if (cell.s.fmt === 'date') return serialStr(v);
      if (cell.s.fmt === 'rp') return v === 0 ? 'Rp -' : 'Rp ' + dots(v);
      if (cell.s.fmt === 'int') return dots(v);
      return String(v);
    }
    return String(v);
  }

  G.ZC = { serial: serial, SB: SB, tw: tw, wrap: wrap, textOf: textOf, bdSides: bdSides, norm: norm, BULAN: BULAN, BLN3: BLN3, HARI: HARI, dots: dots, rp: rp, tileBox: tileBox };
})(typeof window !== 'undefined' ? window : globalThis);

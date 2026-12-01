/* Penulis PDF tanpa pustaka: dari lembar (SB) -> A4, tabel, gambar JPEG, banyak halaman. */
(function (G) {
  'use strict';
  var Z = G.ZC;
  var WIN = { 0x2013: 0x96, 0x2014: 0x97, 0x2022: 0x95, 0x2019: 0x92, 0x2018: 0x91, 0x201C: 0x93, 0x201D: 0x94, 0x2026: 0x85 };

  function enc(t) {
    var o = '';
    for (var i = 0; i < t.length; i++) {
      var c = t.charCodeAt(i), b;
      if (c < 256 && !(c >= 128 && c < 160)) b = c; else b = WIN[c] || 63;
      if (b === 40 || b === 41 || b === 92) o += '\\' + String.fromCharCode(b);
      else if (b < 32 || b > 126) o += '\\' + ('00' + b.toString(8)).slice(-3);
      else o += String.fromCharCode(b);
    }
    return o;
  }
  function hex(c) {
    c = c || '000000';
    return [0, 2, 4].map(function (i) { return (parseInt(c.substr(i, 2), 16) / 255).toFixed(3); }).join(' ');
  }
  function f(n) { return (Math.round(n * 100) / 100).toString(); }

  function build(S, o) {
    o = o || {};
    var land = o.landscape != null ? o.landscape : !!S.opts.landscape;
    var PW = land ? 842 : 595, PH = land ? 595 : 842, M = 28;
    var fit = Math.min(1, (PW - 2 * M) / S.W / 0.75);
    var k = 0.75 * fit; // px -> pt di halaman
    var offX = (PW - S.W * k) / 2;
    var availH = (PH - 2 * M) / k; // dalam px lembar

    // blok baris tak terpisah (sel gabung vertikal)
    var n = S.rows.length, blockEnd = [], i;
    for (i = 0; i < n; i++) blockEnd[i] = i;
    S.merges.forEach(function (m) { for (var r = m[0]; r < m[2]; r++) blockEnd[r] = Math.max(blockEnd[r], m[2]); });
    var repL = S.opts.repeatRows ? (function (a) { var o = []; for (var q = a[0]; q <= a[1]; q++) o.push(q); return o; })(S.opts.repeatRows) : (S.opts.repeatRow != null ? [S.opts.repeatRow] : []);
    var rep = repL.length ? repL[0] : -1, repH = 0; repL.forEach(function (q) { repH += S.rowPx[q]; });
    var pages = [], cur = [], used = 0, r = 0;
    while (r < n) {
      var e = blockEnd[r];
      for (var q = r; q <= e; q++) if (blockEnd[q] > e) e = blockEnd[q];
      var bh = 0; for (q = r; q <= e; q++) bh += S.rowPx[q];
      var limit = availH - (pages.length > 0 && rep >= 0 ? repH : 0);
      if (used + bh > limit && cur.length > 0) { pages.push(cur); cur = []; used = 0; }
      for (q = r; q <= e; q++) cur.push(q);
      used += bh; r = e + 1;
    }
    if (cur.length) pages.push(cur);

    // objek
    var objs = [null]; // 1-index
    function add(x) { objs.push(x); return objs.length - 1; }
    var fontIds = [add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),
      add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>'),
      add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>'),
      add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-BoldOblique /Encoding /WinAnsiEncoding >>')];
    var imgIds = S.pics.map(function (p) {
      return add({ dict: '<< /Type /XObject /Subtype /Image /Width ' + p.iw + ' /Height ' + p.ih + ' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ' + p.data.length + ' >>', data: p.data });
    });
    var pagesId = add(null);
    var pageIds = [];
    var total = pages.length;

    pages.forEach(function (rows, pi) {
      var ops = [], y0, yy = 0;
      var list = rows.slice();
      if (pi > 0 && rep >= 0 && list[0] !== rep) list = repL.concat(list);
      // posisi y per baris pada halaman ini
      var ypos = {}; yy = 0;
      list.forEach(function (rr) { ypos[rr] = yy; yy += S.rowPx[rr]; });
      var pageTop = M, usedRows = {};
      list.forEach(function (rr) { usedRows[rr] = 1; });
      function X(px) { return offX + px * k; }
      function Y(py) { return PH - M - py * k; }

      list.forEach(function (rr) {
        var row = S.rows[rr];
        Object.keys(row.cells).map(Number).sort(function (a, b) { return a - b; }).forEach(function (c) {
          var cell = row.cells[c];
          if (cell.covered) return;
          var mg = S.mergeAt[rr + ',' + c], c2 = c, r2 = rr;
          if (mg) { c2 = mg.c2; r2 = mg.r2; }
          var x = S.colX[c], w = S.colX[c2 + 1] - x, h = 0;
          for (var q = rr; q <= r2; q++) h += S.rowPx[q];
          var y = ypos[rr], s = cell.s;
          var rx = X(x), ry = Y(y + h), rw = w * k, rh = h * k;
          if (s.bg) ops.push(hex(s.bg) + ' rg ' + f(rx) + ' ' + f(ry) + ' ' + f(rw) + ' ' + f(rh) + ' re f');
          var sd = Z.bdSides(s.bd);
          if (sd.t || sd.r || sd.b || sd.l) {
            ops.push(hex(s.bdc) + ' RG 0.5 w');
            if (sd.t) ops.push(f(rx) + ' ' + f(ry + rh) + ' m ' + f(rx + rw) + ' ' + f(ry + rh) + ' l S');
            if (sd.b) ops.push(f(rx) + ' ' + f(ry) + ' m ' + f(rx + rw) + ' ' + f(ry) + ' l S');
            if (sd.l) ops.push(f(rx) + ' ' + f(ry) + ' m ' + f(rx) + ' ' + f(ry + rh) + ' l S');
            if (sd.r) ops.push(f(rx + rw) + ' ' + f(ry) + ' m ' + f(rx + rw) + ' ' + f(ry + rh) + ' l S');
          }
          var txt = Z.textOf(cell);
          if (txt === '') return;
          var fi = fontIds[(s.b ? 1 : 0) + (s.i ? 2 : 0)], fw = S.opts.fw || 1, sz = s.sz * fw * k;
          var pad = 3 * k;
          ops.push('q ' + f(rx) + ' ' + f(ry) + ' ' + f(rw) + ' ' + f(rh) + ' re W n');
          ops.push(hex(s.color) + ' rg ' + hex(s.color) + ' RG');
          if (txt === '√') { // centang
            var cx = rx + rw / 2, cy = ry + rh / 2, u = Math.min(rw, rh, s.sz * k * 2.4) * 0.28;
            ops.push('1 w ' + f(cx - u) + ' ' + f(cy) + ' m ' + f(cx - u * 0.25) + ' ' + f(cy - u * 0.8) + ' l ' + f(cx + u) + ' ' + f(cy + u * 0.9) + ' l S');
            ops.push('Q'); return;
          }
          var isRp = s.fmt === 'rp' && typeof cell.v === 'number';
          var lines;
          if (isRp) lines = [cell.v === 0 ? '-' : Z.dots(cell.v)];
          else if (s.wrap || txt.indexOf('\n') >= 0) lines = Z.wrap(txt, s.sz * fw, s.b, (w - 6) * 0.75);
          else lines = [txt];
          var lh = s.sz * 1.22 * k, blockH = lines.length * lh;
          var top = s.v === 'top' ? ry + rh - 2 * k : (s.v === 'bottom' ? ry + blockH + 2 * k : ry + rh / 2 + blockH / 2);
          var al = s.h || (s.fmt ? 'right' : 'left');
          lines.forEach(function (ln, li) {
            var tw = Z.tw(ln, s.sz * fw, s.b) * k, tx;
            if (al === 'center') tx = rx + (rw - tw) / 2; else if (al === 'right') tx = rx + rw - tw - pad; else tx = rx + pad;
            var base = top - li * lh - lh * 0.5 - sz * 0.35;
            ops.push('BT /F' + (fontIds.indexOf(fi) + 1) + ' ' + f(sz) + ' Tf ' + f(tx) + ' ' + f(base) + ' Td (' + enc(ln) + ') Tj ET');
            if (s.u) ops.push('0.5 w ' + f(tx) + ' ' + f(base - sz * 0.12) + ' m ' + f(tx + tw) + ' ' + f(base - sz * 0.12) + ' l S');
          });
          if (isRp) ops.push('BT /F' + (fontIds.indexOf(fi) + 1) + ' ' + f(sz) + ' Tf ' + f(rx + pad) + ' ' + f(top - lh * 0.5 - sz * 0.35) + ' Td (Rp) Tj ET');
          ops.push('Q');
        });
      });
      // gambar yang jatuh pada halaman ini
      var xo = {};
      S.pics.forEach(function (p, idx) {
        var ri = 0; while (ri < S.rowY.length - 2 && S.rowY[ri + 1] <= p.y + 0.01) ri++;
        if (!usedRows[ri] || (pi > 0 && repL.indexOf(ri) >= 0 && rows.indexOf(ri) < 0)) return;
        var dy = ypos[ri] - S.rowY[ri];
        var ix = X(p.x), iy = Y(p.y + dy + p.h), iw = p.w * k, ih = p.h * k;
        ops.push('q ' + f(iw) + ' 0 0 ' + f(ih) + ' ' + f(ix) + ' ' + f(iy) + ' cm /Im' + (idx + 1) + ' Do Q');
        xo['Im' + (idx + 1)] = imgIds[idx];
      });
      if (o.footer !== false) {
        ops.push('BT /F1 7 Tf 0.5 0.5 0.5 rg ' + f(PW - M - 60) + ' ' + f(14) + ' Td (Hal. ' + (pi + 1) + '/' + total + ') Tj ET');
        if (o.footerText) ops.push('BT /F1 7 Tf 0.5 0.5 0.5 rg ' + f(M) + ' 14 Td (' + enc(o.footerText) + ') Tj ET');
      }
      var content = ops.join('\n');
      var cid = add({ dict: '<< /Length ' + content.length + ' >>', data: new TextEncoder().encode(content) });
      var xobj = Object.keys(xo).map(function (kk) { return '/' + kk + ' ' + xo[kk] + ' 0 R'; }).join(' ');
      var pid = add('<< /Type /Page /Parent ' + pagesId + ' 0 R /MediaBox [0 0 ' + PW + ' ' + PH + '] /Contents ' + cid + ' 0 R /Resources << /Font << ' +
        fontIds.map(function (id, j) { return '/F' + (j + 1) + ' ' + id + ' 0 R'; }).join(' ') + ' >> /XObject << ' + xobj + ' >> >> >>');
      pageIds.push(pid);
    });
    objs[pagesId] = '<< /Type /Pages /Kids [' + pageIds.map(function (p) { return p + ' 0 R'; }).join(' ') + '] /Count ' + pageIds.length + ' >>';
    var cat = add('<< /Type /Catalog /Pages ' + pagesId + ' 0 R >>');
    var info = add('<< /Title (' + enc(o.title || 'Dokumen') + ') /Producer (Zero To One) >>');

    var chunks = [], pos = 0, offs = [];
    var te = new TextEncoder();
    function push(u8) { chunks.push(u8); pos += u8.length; }
    function pushS(s) { var b = new Uint8Array(s.length); for (var j = 0; j < s.length; j++) b[j] = s.charCodeAt(j) & 255; push(b); }
    pushS('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n');
    for (i = 1; i < objs.length; i++) {
      offs[i] = pos;
      pushS(i + ' 0 obj\n');
      var ob = objs[i];
      if (typeof ob === 'string') pushS(ob);
      else { pushS(ob.dict + '\nstream\n'); push(ob.data); pushS('\nendstream'); }
      pushS('\nendobj\n');
    }
    var xs = pos;
    pushS('xref\n0 ' + objs.length + '\n0000000000 65535 f \n');
    for (i = 1; i < objs.length; i++) pushS(('0000000000' + offs[i]).slice(-10) + ' 00000 n \n');
    pushS('trailer\n<< /Size ' + objs.length + ' /Root ' + cat + ' 0 R /Info ' + info + ' 0 R >>\nstartxref\n' + xs + '\n%%EOF');
    var out = new Uint8Array(pos), p = 0;
    chunks.forEach(function (c) { out.set(c, p); p += c.length; });
    return out;
  }
  G.ZP = { build: build };
})(typeof window !== 'undefined' ? window : globalThis);

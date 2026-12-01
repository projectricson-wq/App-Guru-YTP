/* Penulis XLSX tanpa pustaka: ZIP (tanpa kompresi) + OOXML. */
(function (G) {
  'use strict';
  var enc = new TextEncoder();

  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(u8) { var c = 0xFFFFFFFF; for (var i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

  function zip(files) {
    var parts = [], cen = [], off = 0;
    function u16(v) { return [v & 255, (v >> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = f.data, crc = crc32(data);
      var lh = [0x50, 0x4b, 3, 4].concat(u16(20), u16(0x0800), u16(0), u16(0x6000), u16(0x5821), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array(lh), name, data);
      var ch = [0x50, 0x4b, 1, 2].concat(u16(20), u16(20), u16(0x0800), u16(0), u16(0x6000), u16(0x5821), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(off));
      cen.push(new Uint8Array(ch), name);
      off += lh.length + name.length + data.length;
    });
    var cenSize = 0; cen.forEach(function (p) { cenSize += p.length; });
    var end = [0x50, 0x4b, 5, 6].concat(u16(0), u16(0), u16(files.length), u16(files.length), u32(cenSize), u32(off), u16(0));
    var all = parts.concat(cen, [new Uint8Array(end)]);
    var total = 0; all.forEach(function (p) { total += p.length; });
    var out = new Uint8Array(total), o = 0;
    all.forEach(function (p) { out.set(p, o); o += p.length; });
    return out;
  }

  function esc(s) {
    return String(s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function colL(n) { var s = ''; n++; while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; }
  function ref(r, c) { return colL(c) + (r + 1); }

  function build(S, sheetName) {
    sheetName = String(sheetName || S.opts.name || 'Lembar1').replace(/[\\\/\?\*\[\]:']/g, '').slice(0, 31) || 'Lembar1';
    var fonts = [], fills = [], borders = [], xfs = [], fk = {}, flk = {}, bk = {}, xk = {};
    function reg(list, map, key, val) { if (map[key] == null) { map[key] = list.length; list.push(val); } return map[key]; }
    // bawaan
    var FN = S.opts.font || 'Arial';
    reg(fonts, fk, 'def', '<font><sz val="10"/><name val="' + FN + '"/><family val="2"/></font>');
    reg(fills, flk, 'n', '<fill><patternFill patternType="none"/></fill>');
    reg(fills, flk, 'g', '<fill><patternFill patternType="gray125"/></fill>');
    reg(borders, bk, 'n', '<border><left/><right/><top/><bottom/><diagonal/></border>');
    function xf(s) {
      var key = JSON.stringify(s);
      if (xk[key] != null) return xk[key];
      var fx = reg(fonts, fk, [s.sz, s.b, s.i, s.color, s.u].join('|'),
        '<font>' + (s.b ? '<b/>' : '') + (s.i ? '<i/>' : '') + (s.u ? '<u/>' : '') + '<sz val="' + s.sz + '"/><color rgb="FF' + s.color + '"/><name val="' + FN + '"/><family val="2"/></font>');
      var fi = s.bg ? reg(fills, flk, s.bg, '<fill><patternFill patternType="solid"><fgColor rgb="FF' + s.bg + '"/><bgColor indexed="64"/></patternFill></fill>') : 0;
      var sd = G.ZC.bdSides(s.bd), bkey = [sd.t, sd.r, sd.b, sd.l, s.bdc].join('');
      var side = function (on, tag) { return on ? '<' + tag + ' style="thin"><color rgb="FF' + s.bdc + '"/></' + tag + '>' : '<' + tag + '/>'; };
      var bi = reg(borders, bk, bkey, '<border>' + side(sd.l, 'left') + side(sd.r, 'right') + side(sd.t, 'top') + side(sd.b, 'bottom') + '<diagonal/></border>');
      var nf = s.fmt === 'rp' ? 164 : (s.fmt === 'int' ? 3 : (s.fmt === 'date' ? 15 : 0));
      var h = s.h || (s.fmt ? 'right' : 'left');
      var al = '<alignment horizontal="' + h + '" vertical="' + (s.v === 'top' ? 'top' : s.v === 'bottom' ? 'bottom' : 'center') + '"' + (s.wrap ? ' wrapText="1"' : '') + '/>';
      var x = '<xf numFmtId="' + nf + '" fontId="' + fx + '" fillId="' + fi + '" borderId="' + bi + '" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">' + al + '</xf>';
      xk[key] = xfs.length; xfs.push(x);
      return xk[key];
    }
    xf(G.ZC.norm({}));

    var rowsXml = [];
    S.rows.forEach(function (row, r) {
      var cs = Object.keys(row.cells).map(Number).sort(function (a, b) { return a - b; });
      var cx = cs.map(function (c) {
        var cell = row.cells[c], s = xf(cell.s), a = ref(r, c), v = cell.v;
        if (cell.f != null) return '<c r="' + a + '" s="' + s + '"><f>' + esc(cell.f) + '</f><v>' + (Number(v) || 0) + '</v></c>';
        if (v === '' || v == null) return '<c r="' + a + '" s="' + s + '"/>';
        if (typeof v === 'number') return '<c r="' + a + '" s="' + s + '"><v>' + v + '</v></c>';
        return '<c r="' + a + '" s="' + s + '" t="inlineStr"><is><t xml:space="preserve">' + esc(v) + '</t></is></c>';
      }).join('');
      rowsXml.push('<row r="' + (r + 1) + '" ht="' + row.h + '" customHeight="1">' + cx + '</row>');
    });

    var maxC = S.cols.length - 1, maxR = S.rows.length - 1;
    var colsXml = '<cols>' + S.cols.map(function (w, i) { return '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + (w + 0.7109375) + '" customWidth="1"/>'; }).join('') + '</cols>';
    var mergeXml = S.merges.length ? '<mergeCells count="' + S.merges.length + '">' + S.merges.map(function (m) { return '<mergeCell ref="' + ref(m[0], m[1]) + ':' + ref(m[2], m[3]) + '"/>'; }).join('') + '</mergeCells>' : '';
    var hasPics = S.pics.length > 0;
    var landscape = !!S.opts.landscape;
    var sheet = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<dimension ref="A1:' + ref(maxR, maxC) + '"/>' +
      '<sheetViews><sheetView showGridLines="0" workbookViewId="0"' + (S.opts.freezeRow ? '' : '') + '>' +
      (S.opts.freezeRow ? '<pane ySplit="' + S.opts.freezeRow + '" topLeftCell="A' + (S.opts.freezeRow + 1) + '" activePane="bottomLeft" state="frozen"/>' : '') +
      '</sheetView></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="15" customHeight="1"/>' + colsXml +
      '<sheetData>' + rowsXml.join('') + '</sheetData>' + mergeXml +
      '<printOptions horizontalCentered="1"/>' +
      '<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>' +
      '<pageSetup paperSize="9" orientation="' + (landscape ? 'landscape' : 'portrait') + '" fitToWidth="1" fitToHeight="0"/>' +
      (hasPics ? '<drawing r:id="rId1"/>' : '') + '</worksheet>';

    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="1"><numFmt numFmtId="164" formatCode="_(&quot;Rp&quot;* #,##0_);_(&quot;Rp&quot;* \\-#,##0_);_(&quot;Rp&quot;* &quot;-&quot;_);_(@_)"/></numFmts>' +
      '<fonts count="' + fonts.length + '">' + fonts.join('') + '</fonts>' +
      '<fills count="' + fills.length + '">' + fills.join('') + '</fills>' +
      '<borders count="' + borders.length + '">' + borders.join('') + '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="' + xfs.length + '">' + xfs.join('') + '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

    var rr = S.opts.repeatRows || (S.opts.repeatRow != null ? [S.opts.repeatRow, S.opts.repeatRow] : null);
    var print = rr ? '<definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">' + esc("'" + sheetName + "'") + '!$' + (rr[0] + 1) + ':$' + (rr[1] + 1) + '</definedName></definedNames>' : '';
    var workbook = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<bookViews><workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/></bookViews>' +
      '<sheets><sheet name="' + esc(sheetName) + '" sheetId="1" r:id="rId1"/></sheets>' + print + '</workbook>';

    var files = [];
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="png" ContentType="image/png"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      (hasPics ? '<Override PartName="/xl/drawings/drawing1.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>' : '') + '</Types>';
    files.push({ name: '[Content_Types].xml', data: enc.encode(ct) });
    files.push({ name: '_rels/.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>') });
    files.push({ name: 'xl/workbook.xml', data: enc.encode(workbook) });
    files.push({ name: 'xl/_rels/workbook.xml.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>') });
    files.push({ name: 'xl/styles.xml', data: enc.encode(styles) });
    files.push({ name: 'xl/worksheets/sheet1.xml', data: enc.encode(sheet) });

    if (hasPics) {
      files.push({ name: 'xl/worksheets/_rels/sheet1.xml.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing1.xml"/></Relationships>') });
      var drels = '', dr = '';
      S.pics.forEach(function (p, i) {
        var ext = p.mime === 'image/png' ? 'png' : 'jpeg';
        files.push({ name: 'xl/media/image' + (i + 1) + '.' + ext, data: p.data });
        drels += '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/image' + (i + 1) + '.' + ext + '"/>';
        // cari kolom/baris awal
        var ci = 0; while (ci < S.colX.length - 2 && S.colX[ci + 1] <= p.x) ci++;
        var ri = 0; while (ri < S.rowY.length - 2 && S.rowY[ri + 1] <= p.y) ri++;
        var cx = Math.round(p.w * 9525), cy = Math.round(p.h * 9525);
        dr += '<xdr:oneCellAnchor><xdr:from><xdr:col>' + ci + '</xdr:col><xdr:colOff>' + Math.round((p.x - S.colX[ci]) * 9525) + '</xdr:colOff><xdr:row>' + ri + '</xdr:row><xdr:rowOff>' + Math.round((p.y - S.rowY[ri]) * 9525) + '</xdr:rowOff></xdr:from>' +
          '<xdr:ext cx="' + cx + '" cy="' + cy + '"/><xdr:pic><xdr:nvPicPr><xdr:cNvPr id="' + (i + 2) + '" name="' + esc(p.name + ' ' + (i + 1)) + '"/><xdr:cNvPicPr><a:picLocks noChangeAspect="1"/></xdr:cNvPicPr></xdr:nvPicPr>' +
          '<xdr:blipFill><a:blip r:embed="rId' + (i + 1) + '"/><a:stretch><a:fillRect/></a:stretch></xdr:blipFill>' +
          '<xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></xdr:spPr></xdr:pic><xdr:clientData/></xdr:oneCellAnchor>';
      });
      files.push({ name: 'xl/drawings/drawing1.xml', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' + dr + '</xdr:wsDr>') });
      files.push({ name: 'xl/drawings/_rels/drawing1.xml.rels', data: enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + drels + '</Relationships>') });
    }
    return zip(files);
  }

  G.ZX = { build: build, zip: zip, crc32: crc32 };
})(typeof window !== 'undefined' ? window : globalThis);

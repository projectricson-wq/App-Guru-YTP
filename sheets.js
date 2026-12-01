/* Pembuat lembar: Agenda Mengajar, RAB, LPJ, Data Anak (meniru format contoh). */
(function (G) {
  'use strict';
  var Z = G.ZC, SB = Z.SB;
  var BLUE = '95B3D7', YEL = 'FFFF00';

  function tglPendek(iso) { var p = iso.split('-'); return (+p[2]) + '-' + Z.BLN3[+p[1] - 1].replace('Mei', 'May').replace('Agu', 'Aug').replace('Okt', 'Oct').replace('Des', 'Dec') + '-' + p[0].slice(2); }
  function tglPanjang(iso) { if (!iso) return ''; var p = iso.split('-'); return (+p[2]) + ' ' + Z.BULAN[+p[1] - 1] + ' ' + p[0]; }
  function jam(s) { return String(s || '').replace(':', '.'); }
  function bulanLabel(ym) { var p = ym.split('-'); return Z.BULAN[+p[1] - 1] + ' ' + p[0]; }

  /* ---------- AGENDA (meniru file Agenda_Mengajar_*.xlsx asli) ---------- */
  function agenda(d) {
    // d: {ym, flc, wilayah, ta, koordinator, yayasan, logo, hari:[{tgl,tipe,kendala,sesi:[...]}]}
    var cols = [5, 16.6, 12.2, 19.1, 11.2, 32.6, 10.4, 11, 30.2];
    var bln = Z.BULAN[+d.ym.split('-')[1] - 1];
    var S = new SB(cols, { font: 'Calibri', fw: 0.9, repeatRows: [6, 7], name: bln + ' ' + d.ym.slice(0, 4), minH: 14.25 });
    var B = { b: true, sz: 12, h: 'left' }, V = { sz: 11, h: 'left' };
    var judul = 'AGENDA MENGAJAR GURU ' + String(d.yayasan || 'Yayasan Tangan Pengharapan').toUpperCase() + (d.wilayah ? '\nWILAYAH ' + String(d.wilayah).toUpperCase() : '');
    S.set(0, 0, judul, { b: true, sz: 12, h: 'center', wrap: true }).merge(0, 0, 0, 8);
    S.h(0, d.wilayah ? 33 : 17);
    var L = [['FLC', d.flc, 'T.A.', d.ta], ['Wilayah', d.wilayah, 'Bulan', bln], ['Koordinator Pendidikan', d.koordinator, '', '']];
    L.forEach(function (rw, i) {
      var r = i + 1;
      S.set(r, 0, rw[0], B).merge(r, 0, r, 1);
      S.set(r, 2, ': ' + (rw[1] || ''), V).merge(r, 2, r, 3);
      if (rw[2]) { S.set(r, 5, rw[2], B); S.set(r, 6, ': ' + (rw[3] || ''), V).merge(r, 6, r, 7); }
      S.h(r, 15);
    });
    S.h(4, 14.25); S.h(5, 14.25);
    if (d.logo) S.img({ box: { x: 0, y: 1, w: 137, h: 78 }, boxCol: 7, boxOff: 41, data: d.logo.data, iw: d.logo.w, ih: d.logo.h, mime: 'image/jpeg', pad: 0, name: 'logo' });
    var H = { b: true, sz: 12, h: 'center', bg: '8EAADB', bd: true, wrap: true };
    ['No', 'Tanggal', 'Waktu', 'Nama Guru', 'Kelas', 'Materi Pembelajaran', 'Jumlah Hadir', 'Ttd', 'Kendala hari ini'].forEach(function (t, c) {
      S.set(6, c, t, H); S.set(7, c, '', H); S.merge(6, c, 7, c);
    });
    var r = 8, no = 0, sz = 11;
    var hari = d.hari.slice().sort(function (a, b) { return a.tgl < b.tgl ? -1 : 1; });
    hari.forEach(function (hr, hi) {
      no++;
      var libur = hr.tipe === 'libur';
      var ses = libur ? [{ mulai: '', selesai: '', guru: '', kelas: '', materi: 'LIBUR / TIDAK MENGAJAR', hadir: '' }] : (hr.sesi.length ? hr.sesi : [{ mulai: '', selesai: '', guru: '', kelas: '', materi: '', hadir: '' }]);
      ses.forEach(function (s, i) {
        var top = i === 0 ? 't' : '', bot = i === ses.length - 1 ? 'b' : '', grp = 'lr' + top + bot, all = 'lrtb';
        var C = { sz: sz, h: 'center', wrap: true, bd: all };
        S.set(r, 0, i === 0 ? no : '', { sz: sz, h: 'center', bd: grp });
        if (i === 0) S.set(r, 1, G.ZC.serial(hr.tgl), { sz: sz, h: 'center', bd: grp, fmt: 'date' }); else S.set(r, 1, '', { sz: sz, bd: grp });
        S.set(r, 2, s.mulai ? jam(s.mulai) + ' - ' + jam(s.selesai) : '', C);
        S.set(r, 3, s.guru || '', C); S.set(r, 4, s.kelas || '', C);
        S.set(r, 5, s.materi || '', Object.assign({}, C, libur ? { b: true } : {}));
        S.set(r, 6, s.hadir === '' || s.hadir == null ? '' : +s.hadir, C);
        S.set(r, 7, libur ? '' : '\u221A', C);
        S.set(r, 8, i === 0 ? (hr.kendala || '') : '', { sz: sz, h: 'left', wrap: true, v: 'top', bd: grp });
        r++;
      });
      if (hi < hari.length - 1) { S.h(r, 14.25); r++; }
    });
    return S.finalize();
  }

  /* ---------- RAB ---------- */
  function rab(d) {
    // d: {flc, bulan, jumlahAnak, items:[{ket,qty,satuan,harga}], toko:{nama,rek,an,wa}, catatan:[], kota, tanggal, korwilNama, guruNama, korwilJudul}
    var cols = [5, 36, 9, 10, 15, 17, 26];
    var S = new SB(cols, { name: 'RAB', minH: 16 });
    var Y = { b: true, h: 'center', bg: YEL, sz: 10 };
    [['PENGAJUAN RANCANGAN ANGGARAN BELANJA'], ['FEEDING FLC ' + String(d.flc || '').toUpperCase()], ['BULAN: ' + String(d.bulan || '').toUpperCase()]].forEach(function (t, i) { S.set(i, 0, t[0], Y).merge(i, 0, i, 5).paint(i, 0, i, 5, Y); });
    S.set(3, 0, 'Jumlah anak: ' + (d.jumlahAnak || 0) + ' orang', { i: false, sz: 10 }).merge(3, 0, 3, 3);
    var H = { b: true, h: 'center', bg: BLUE, bd: true };
    ['No', 'Keterangan', 'Banyak', 'Satuan', 'Harga Satuan', 'Jumlah'].forEach(function (t, c) { S.set(4, c, t, H); });
    var r = 5, total = 0, first = r;
    d.items.forEach(function (it, i) {
      var q = Math.round(+it.qty || 0), h = Math.round(+it.harga || 0), j = q * h; total += j;
      S.set(r, 0, i + 1, { bd: true, h: 'center' }); S.set(r, 1, it.ket || '', { bd: true, wrap: true });
      S.set(r, 2, q, { bd: true, h: 'center' }); S.set(r, 3, it.satuan || '', { bd: true, h: 'center' });
      S.set(r, 4, h, { bd: true, fmt: 'rp' }); S.set(r, 5, j, { bd: true, fmt: 'rp' }, 'C' + (r + 1) + '*E' + (r + 1));
      r++;
    });
    var last = r - 1;
    S.set(r, 0, 'TOTAL', { b: true, h: 'center', bg: BLUE, bd: true }).merge(r, 0, r, 4).paint(r, 0, r, 4, { b: true, bg: BLUE, bd: true, h: 'center' });
    S.set(r, 5, total, { b: true, bg: BLUE, bd: true, fmt: 'rp' }, last >= first ? 'SUM(F' + (first + 1) + ':F' + (last + 1) + ')' : null);
    // kotak toko
    var t = d.toko || {};
    var tk = [t.nama, t.rek ? 'Rek. ' + t.rek : '', t.an ? 'a/n ' + t.an : '', t.wa ? 'No. HP/WA: ' + t.wa : ''].filter(Boolean).join('\n');
    if (tk) { S.set(5, 6, tk, { b: true, sz: 8, h: 'center', wrap: true, bd: true }); S.merge(5, 6, Math.max(r, 6), 6); S.paint(5, 6, Math.max(r, 6), 6, { bd: true }); }
    r++;
    S.set(r, 0, 'Catatan:', { sz: 10 }).merge(r, 0, r, 5); r++;
    (d.catatan || []).forEach(function (c, i) { S.set(r, 0, (i + 1) + '. ' + c, { wrap: true, sz: 10, v: 'top' }).merge(r, 0, r, 6); r++; });
    r++;
    S.set(r, 4, (d.kota || '') + (d.kota && d.tanggal ? ', ' : '') + tglPanjang(d.tanggal), { h: 'center', sz: 10 }).merge(r, 4, r, 6); r++;
    S.set(r, 1, 'Mengetahui', { h: 'center' }); S.set(r, 4, 'Disusun oleh', { h: 'center' }).merge(r, 4, r, 6); r++;
    S.set(r, 1, d.korwilJudul || 'Koordinator Wilayah', { h: 'center' }); S.set(r, 4, 'Guru FLC ' + (d.flc || ''), { h: 'center' }).merge(r, 4, r, 6); r++;
    S.h(r, 54); r++;
    S.set(r, 1, d.korwilNama || '', { b: true, u: true, h: 'center' }); S.set(r, 4, d.guruNama || '', { b: true, u: true, h: 'center' }).merge(r, 4, r, 6);
    return S.finalize();
  }

  /* ---------- LPJ ---------- */
  function lpj(d) {
    // d: {flc, bulan, tglTerima, sumber, dana, items, toko, tglSisa, guruNama, fotoBarang:[{data,w,h}], fotoNota:[...]}
    var cols = [13, 32, 8, 9, 15, 17, 24];
    var S = new SB(cols, { name: 'LPJ', minH: 16 });
    var Y = { b: true, h: 'center', bg: YEL };
    [['LAPORAN PERTANGGUNGJAWABAN'], ['FEEDING FLC ' + String(d.flc || '').toUpperCase()], ['BULAN: ' + String(d.bulan || '').toUpperCase()]].forEach(function (t, i) { S.set(i, 0, t[0], Y).merge(i, 0, i, 5).paint(i, 0, i, 5, Y); });
    var H = { b: true, h: 'center', bg: 'D9D9D9', bd: true };
    ['Tanggal', 'Kegiatan', 'Qty', 'Satuan', 'Harga Satuan', 'Total Harga', 'No. Rek'].forEach(function (t, c) { S.set(4, c, t, H); });
    S.h(3, 6);
    var r = 5, dana = Math.round(+d.dana || 0);
    S.set(r, 0, tglPendekID(d.tglTerima), { bd: true, h: 'center' });
    S.set(r, 1, 'Terima dana' + (d.sumber ? ' (' + d.sumber + ')' : ''), { bd: true, wrap: true }).merge(r, 1, r, 4).paint(r, 1, r, 4, { bd: true });
    S.set(r, 5, dana, { bd: true, fmt: 'rp', b: true });
    var rek = d.toko ? [d.toko.nama, d.toko.rek ? 'Rek. ' + d.toko.rek : '', d.toko.an ? 'a/n ' + d.toko.an : '', d.toko.wa ? 'WA: ' + d.toko.wa : ''].filter(Boolean).join('\n') : '';
    var first = r + 1; r++;
    var total = 0;
    d.items.forEach(function (it) {
      var q = Math.round(+it.qty || 0), h = Math.round(+it.harga || 0), j = q * h; total += j;
      S.set(r, 0, '', { bd: 'lr' }); S.set(r, 1, it.ket || '', { bd: true, wrap: true }); S.set(r, 2, q, { bd: true, h: 'center' });
      S.set(r, 3, it.satuan || '', { bd: true, h: 'center' }); S.set(r, 4, h, { bd: true, fmt: 'rp' });
      S.set(r, 5, j, { bd: true, fmt: 'rp' }, 'C' + (r + 1) + '*E' + (r + 1)); r++;
    });
    var last = r - 1;
    if (rek) { S.set(first, 6, rek, { b: true, sz: 8, h: 'center', wrap: true, bd: true }); S.merge(first, 6, Math.max(last, first + 5), 6); S.paint(first, 6, Math.max(last, first + 5), 6, { bd: true }); }
    S.set(r, 0, 'TOTAL PENGELUARAN', { b: true, bd: true, h: 'center' }).merge(r, 0, r, 4).paint(r, 0, r, 4, { b: true, bd: true, h: 'center' });
    S.set(r, 5, total, { b: true, bd: true, fmt: 'rp' }, last >= first ? 'SUM(F' + (first + 1) + ':F' + (last + 1) + ')' : null);
    var rt = r; r++;
    var sisa = dana - total;
    S.set(r, 0, 'SISA DANA DITRANSFER PADA TGL ' + (d.tglSisa ? tglPendekID(d.tglSisa) : ''), { b: true, bg: YEL, bd: true, h: 'center' }).merge(r, 0, r, 4).paint(r, 0, r, 4, { b: true, bg: YEL, bd: true, h: 'center' });
    S.set(r, 5, sisa, { b: true, bg: YEL, bd: true, fmt: 'rp' }, 'F' + (6) + '-F' + (rt + 1));
    r += 2;
    var Lb = { b: true, h: 'center', bd: true, bg: 'F2F2F2' };
    S.set(r, 0, 'FOTO BARANG', Lb).merge(r, 0, r, 2).paint(r, 0, r, 2, Lb);
    S.set(r, 3, 'FOTO NOTA', Lb).merge(r, 3, r, 5).paint(r, 3, r, 5, Lb);
    S.set(r, 6, 'DISUSUN OLEH GURU FLC ' + String(d.flc || '').toUpperCase(), Object.assign({ wrap: true }, Lb));
    r++;
    var rp0 = r;
    S.h(r, 250);
    S.paint(r, 0, r, 6, { bd: true });
    S.set(r, 6, '\n\n' + (d.guruNama || ''), { bd: true, h: 'center', v: 'bottom', b: true, wrap: true });
    var fb = d.fotoBarang || [], fn = d.fotoNota || [];
    fb.forEach(function (p, i) { S.img({ cells: [r, 0, r, 2], data: p.data, iw: p.w, ih: p.h, n: fb.length, idx: i, name: 'foto barang' }); });
    fn.forEach(function (p, i) { S.img({ cells: [r, 3, r, 5], data: p.data, iw: p.w, ih: p.h, n: fn.length, idx: i, name: 'foto nota' }); });
    return S.finalize();
  }
  function tglPendekID(iso) { if (!iso) return ''; var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }

  /* ---------- DATA ANAK ---------- */
  var KC = { PAUD: ['DDEBF7', '000000'], TK: ['FCE4D6', '000000'], '1': ['FFC000', '000000'], '2': ['375623', 'FFFFFF'], '3': ['C0504D', 'FFFFFF'], '4': ['8EA9DB', '000000'], '5': ['66FF66', '000000'], '6': ['66FF66', '000000'], '7': ['CC99FF', '000000'], '8': ['FFE1E8', '000000'], '9': ['FFF2CC', '000000'], '10': ['D9D9D9', '000000'], '11': ['D9D9D9', '000000'], '12': ['D9D9D9', '000000'] };
  function anak(d) {
    // d: {center, ta, semester, bulan, koordinator, guru, bulanTimbang, list:[...]}
    var cols = [5, 28, 8, 9, 7, 9, 9, 16, 11, 12, 12];
    var S = new SB(cols, { landscape: false, repeatRow: 8, name: 'Data Anak', minH: 15 });
    var Y = { b: true, h: 'center', bg: 'FFC000' };
    S.set(0, 0, 'DATA ANAK FEEDING AND LEARNING CENTER', Y).merge(0, 0, 0, 10).paint(0, 0, 0, 10, Y);
    S.set(1, 0, 'YAYASAN TANGAN PENGHARAPAN', Y).merge(1, 0, 1, 10).paint(1, 0, 1, 10, Y);
    S.h(2, 6);
    var info = [['Tahun Ajaran', d.ta, 'Koordinator', d.koordinator], ['Semester', d.semester, 'Guru', d.guru], ['Nama Center', d.center, 'Bulan', d.bulan]];
    info.forEach(function (rw, i) {
      var r = 3 + i;
      S.set(r, 0, rw[0], { b: true }).merge(r, 0, r, 1); S.set(r, 2, ': ' + (rw[1] || ''), {}).merge(r, 2, r, 4);
      S.set(r, 5, rw[2], { b: true }).merge(r, 5, r, 6); S.set(r, 7, ': ' + (rw[3] || ''), { wrap: true }).merge(r, 7, r, 10);
    });
    S.h(6, 6);
    S.set(7, 0, 'kelas diisi dengan PAUD dan/atau angka 1-12', { i: true, sz: 9 }).merge(7, 0, 7, 10);
    var H = { b: true, h: 'center', bg: 'FFC000', bd: true, wrap: true, sz: 9 };
    ['No', 'Nama Anak', 'Kelas', 'Jenis Kelamin', 'Usia', 'Berat Badan', 'Tinggi Badan', 'Pekerjaan Orangtua', 'Ukuran Baju Kaos anak', 'Nomor kaki berdasarkan Ukuran Penggaris', 'Nomor kaki berdasarkan Ukuran Sepatu'].forEach(function (t, c) { S.set(8, c, t, H); });
    var r = 9;
    d.list.forEach(function (a, i) {
      var kc = KC[String(a.kelas).toUpperCase()] || ['FFFFFF', '000000'];
      var st = { bd: true, bg: kc[0], color: kc[1], h: 'center' };
      S.set(r, 0, i + 1, st); S.set(r, 1, a.nama || '', { bd: true, bg: kc[0], color: kc[1], wrap: true });
      S.set(r, 2, a.kelas, st); S.set(r, 3, a.jk, st);
      [a.usia, a.bb, a.tb].forEach(function (v, j) { S.set(r, 4 + j, v === '' || v == null ? '' : +v, st); });
      S.set(r, 7, a.kerja || '', st);
      [a.baju, a.kakiG, a.kakiS].forEach(function (v, j) { S.set(r, 8 + j, v === '' || v == null ? '' : +v, st); });
      r++;
    });
    return S.finalize();
  }

  G.ZS = { agenda: agenda, rab: rab, lpj: lpj, anak: anak, tglPanjang: tglPanjang, tglPendek: tglPendek, bulanLabel: bulanLabel, KC: KC };
})(typeof window !== 'undefined' ? window : globalThis);

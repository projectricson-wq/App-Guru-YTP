/* Kalimat sambutan & penyemangat. Dipilih berdasarkan jam, tanggal, dan jumlah buka aplikasi
   supaya hampir tidak pernah sama dalam 3 bulan. */
(function (G) {
  'use strict';
  var P = {
    subuh: {
      sapa: ['Selamat subuh', 'Subuh yang tenang', 'Pagi-pagi sekali', 'Masih gelap, tapi semangatmu sudah menyala', 'Subuh-subuh sudah bangun', 'Selamat dini hari'],
      isi: [
        'Persiapan yang tenang hari ini akan membuat kelas terasa lebih hangat.',
        'Pelan-pelan saja, tarik napas dulu sebelum hari yang ramai dimulai.',
        'Anak-anak belum bangun, tapi kamu sudah memikirkan mereka. Itu hebat.',
        'Cek lagi materi hari ini, lalu siapkan senyum terbaikmu.',
        'Satu rencana kecil yang matang lebih berharga daripada seribu rencana besar.',
        'Hari ini kamu mungkin menjadi alasan seorang anak berani bermimpi.',
        'Minum air dulu, sarapan dulu, baru kita taklukkan hari.',
        'Dunia belum ramai, ini waktu yang pas untuk menata niat mengajar.',
        'Tidak perlu sempurna, cukup hadir dan tulus untuk anak-anak.',
        'Siapkan alat peraga sederhana, anak-anak akan menyukainya.',
        'Kalau badan terasa berat, ingat wajah-wajah kecil yang menunggumu.',
        'Pagi yang sunyi adalah waktu terbaik untuk menulis tujuan belajar hari ini.',
        'Jangan lupa isi jurnal nanti ya, supaya ceritamu hari ini tercatat rapi.',
        'Langkah pertamamu hari ini sudah cukup untuk memulai perubahan.',
        'Kamu tidak sendirian, banyak guru lain juga sedang bersiap pagi ini.',
        'Bawa ceria ke kelas, anak-anak pasti menirunya.'],
      tutup: ['Semangat ya!', 'Pelan tapi pasti.', 'Kamu pasti bisa.', 'Selamat bersiap.', 'Sampai jumpa di kelas.', 'Semoga lancar.']
    },
    pagi: {
      sapa: ['Selamat pagi', 'Pagi yang cerah', 'Pagi, pahlawan kecil', 'Selamat pagi, penebar ilmu', 'Pagi yang indah', 'Pagi yang penuh harapan', 'Pagi yang manis', 'Selamat pagi dan selamat mengajar'],
      isi: [
        'Semangat mengajar hari ini ya, anak-anak menunggumu.',
        'Senyum pertamamu di kelas bisa membuat hari seorang anak lebih baik.',
        'Mulai hari dengan niat baik, sisanya akan mengalir.',
        'Hari ini ada anak yang akan mengerti sesuatu berkat penjelasanmu.',
        'Jangan lupa sarapan supaya suaramu kuat sampai siang.',
        'Satu pelajaran sederhana yang disampaikan dengan hati lebih diingat daripada seribu rumus.',
        'Kelas yang ramai itu tanda anak-anak merasa aman bersamamu.',
        'Kalau ada anak yang sulit, coba cara lain, bukan menyerah.',
        'Catat hal kecil yang lucu hari ini, nanti jadi cerita di jurnal.',
        'Mengajar itu menanam, hasilnya mungkin baru terlihat bertahun-tahun lagi.',
        'Pujilah usaha anak, bukan hanya hasilnya.',
        'Mulailah dengan permainan singkat, suasana kelas langsung hidup.',
        'Hari baru, kesempatan baru untuk membuat belajar jadi menyenangkan.',
        'Tidak semua hari mudah, tapi semua hari berarti.',
        'Ajaklah anak bertanya, jawabannya sering membuatmu tersenyum.',
        'Bawa semangat, bawa sabar, bawa sayang.',
        'Kamu sudah berjalan sejauh ini, hari ini lanjut lagi dengan hati ringan.',
        'Jangan lupa kehadiran anak dicatat supaya agenda hari ini rapi.',
        'Hari ini tujuanmu cukup satu: anak-anak pulang dengan merasa dihargai.',
        'Buat kelas hari ini terasa seperti rumah kedua mereka.',
        'Awali dengan salam, akhiri dengan tawa.',
        'Sedikit persiapan hari ini menghemat banyak kebingungan nanti.',
        'Ceritakan kisah singkat sebelum materi, perhatian anak langsung terkumpul.',
        'Guru yang bahagia melahirkan kelas yang bahagia.',
        'Ingat, kamu sedang mengajar manusia kecil, bukan hanya mata pelajaran.'],
      tutup: ['Semangat mengajar!', 'Selamat beraktivitas.', 'Ayo mulai.', 'Kamu luar biasa.', 'Sukses hari ini.', 'Salam hangat.', 'Tetap tersenyum.']
    },
    siang: {
      sapa: ['Selamat siang', 'Siang yang hangat', 'Siang yang semangat', 'Siang, guru hebat', 'Selamat istirahat siang', 'Siang ini tetap semangat'],
      isi: [
        'Separuh hari sudah terlewati, kamu sudah melakukan banyak hal baik.',
        'Sempatkan makan siang dan minum yang cukup ya.',
        'Kalau kelas pagi terasa berat, kelas berikutnya adalah kesempatan baru.',
        'Catat dulu agenda pagi tadi sebelum lupa, supaya jurnal tidak menumpuk.',
        'Istirahat sebentar bukan malas, itu cara menjaga semangat tetap panjang.',
        'Anak-anak mungkin lelah, bantu mereka dengan permainan singkat.',
        'Apa yang paling berkesan dari kelas pagi tadi? Tulis satu kalimat saja.',
        'Cuaca panas, ajak anak minum air putih dulu sebelum lanjut belajar.',
        'Sebagian besar guru hebat merasa lelah di jam seperti ini, kamu tidak sendiri.',
        'Tarik napas panjang, hembuskan pelan, lanjut lagi dengan senyum.',
        'Jam segini biasanya kelas bimbel menanti, semoga lancar ya.',
        'Hasil kerjamu hari ini terlihat di wajah anak-anak yang mengerti.',
        'Satu pelukan hangat atau tepuk tangan bisa memulihkan semangat kelas.',
        'Jangan lupa isi jumlah hadir anak selagi masih segar ingatannya.',
        'Kerja kerasmu dilihat, meski kadang tidak ada yang bilang.',
        'Siang ini boleh pelan, yang penting terus bergerak.'],
      tutup: ['Semangat lagi!', 'Sedikit lagi.', 'Tetap kuat.', 'Kamu keren.', 'Terus maju.', 'Istirahat yang cukup ya.']
    },
    sore: {
      sapa: ['Selamat sore', 'Sore yang teduh', 'Sore yang tenang', 'Sore, guru tangguh', 'Sore ini kelas bimbel menanti', 'Selamat sore dan terima kasih untuk hari ini'],
      isi: [
        'Hari hampir selesai, saatnya merapikan catatan mengajar.',
        'Sore adalah waktu yang pas untuk mengisi jurnal sebelum lelah mengalahkan.',
        'Terima kasih sudah hadir untuk anak-anak hari ini.',
        'Apa yang berhasil hari ini? Catat, itu bekal untuk besok.',
        'Anak yang pulang dengan senyum adalah bayaran terbaik.',
        'Kalau ada kendala hari ini, tulis di jurnal supaya koordinator tahu.',
        'Pelan-pelan rapikan alat belajar, besok tinggal pakai.',
        'Langit sore mengingatkan bahwa setiap hari punya akhir yang indah.',
        'Perjalananmu hari ini mungkin melelahkan, tapi sangat berarti.',
        'Satu-dua kalimat di jurnal sudah cukup, tidak perlu panjang.',
        'Sebelum pulang, cek apakah jumlah hadir anak sudah dicatat.',
        'Kamu sudah melakukan yang terbaik dengan sumber daya yang ada.',
        'Ingat, guru juga manusia: istirahat itu bagian dari pekerjaan.',
        'Sore ini cocok untuk menyiapkan materi besok dengan santai.',
        'Kelas sore sering paling seru, nikmati bersama anak-anak.',
        'Syukuri hal kecil: anak yang bertanya, anak yang tertawa, anak yang mencoba.'],
      tutup: ['Semangat menutup hari!', 'Hampir selesai.', 'Terima kasih ya.', 'Hati-hati di jalan.', 'Bangga padamu.', 'Sampai besok.']
    },
    malam: {
      sapa: ['Selamat malam', 'Malam yang tenang', 'Malam yang damai', 'Malam, guru hebat', 'Selamat beristirahat', 'Malam ini waktunya bernapas lega'],
      isi: [
        'Bagaimana mengajarmu hari ini? Ceritakan singkat di jurnal.',
        'Apa satu momen yang paling membuatmu tersenyum hari ini?',
        'Hari ini selesai. Kamu sudah cukup, kamu sudah baik.',
        'Tulis satu hal yang berhasil dan satu hal yang ingin diperbaiki besok.',
        'Anak mana yang hari ini membuatmu bangga? Simpan dalam jurnal.',
        'Istirahatlah, besok anak-anak akan senang melihatmu segar kembali.',
        'Kalau hari ini berat, tidak apa-apa. Besok halaman baru.',
        'Sebelum tidur, pastikan agenda hari ini tercatat dan hadir anak terisi.',
        'Malam adalah waktu yang baik untuk menyusun LPJ atau RAB dengan tenang.',
        'Terima kasih sudah memberi waktu, tenaga, dan hati hari ini.',
        'Bagaimana suasana kelas tadi: ramai, tenang, atau penuh tawa?',
        'Jangan bandingkan harimu dengan hari guru lain, kamu punya cerita sendiri.',
        'Ceritakan kendala hari ini, supaya tidak kamu pikul sendiri.',
        'Matikan layar sebentar, tarik napas, lalu tidur yang nyenyak.',
        'Satu catatan jujur lebih berharga daripada seribu laporan indah.',
        'Hari ini ada anak yang belajar sesuatu darimu, percayalah.',
        'Semoga malam ini mimpimu seindah harapan anak-anak yang kamu dampingi.',
        'Besok bisa dimulai dengan satu hal kecil yang lebih baik dari hari ini.'],
      tutup: ['Selamat istirahat.', 'Tidur yang nyenyak.', 'Sampai besok.', 'Kamu hebat hari ini.', 'Terima kasih ya.', 'Mimpi indah.']
    }
  };
  var PROMPT = ['Bagaimana hari ini mengajarnya?', 'Apa yang paling berkesan hari ini?', 'Siapa anak yang membuatmu tersenyum hari ini?', 'Apa kendala terbesar hari ini?', 'Apa yang ingin kamu coba besok?', 'Materi apa yang paling seru hari ini?', 'Ada anak yang butuh perhatian lebih hari ini?'];

  function slot(h) { return h >= 3 && h < 6 ? 'subuh' : h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam'; }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  function pick(nama, now, opens, lastKey, extra) {
    var sl = slot(now.getHours()), d = P[sl], isi = d.isi.concat((extra || []).filter(Boolean));
    var day = now.getFullYear() + '-' + (now.getMonth() + 1) + '-' + now.getDate();
    var key, tries = 0, a, b, c;
    do {
      var seed = hash(day + '|' + sl + '|' + opens + '|' + tries);
      a = seed % d.sapa.length; b = (Math.floor(now.getTime() / 864e5) * 7 + opens * 3 + tries) % isi.length; c = hash('c' + seed) % d.tutup.length;
      key = sl + a + '.' + b + '.' + c; tries++;
    } while (key === lastKey && tries < 6);
    var head = 'Haloo Kak ' + nama + ', ' + d.sapa[a].charAt(0).toLowerCase() + d.sapa[a].slice(1) + '!';
    if (a === 0) head = 'Haloo Kak ' + nama + ', ' + d.sapa[0].toLowerCase() + '!';
    var prompt = sl === 'malam' ? PROMPT[hash('p' + day + opens) % PROMPT.length] : '';
    return { slot: sl, key: key, head: head, body: isi[b] + ' ' + d.tutup[c], prompt: prompt };
  }
  G.ZPH = { pick: pick, slot: slot, P: P };
})(typeof window !== 'undefined' ? window : globalThis);

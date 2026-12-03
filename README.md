# Guru FLC (PWA siap APK)

Aplikasi offline untuk guru FLC: Agenda mengajar + jurnal, RAB, LPJ (foto barang dan nota tertempel otomatis), Data Anak, dashboard sapaan, notifikasi, grafik, dan Panel Admin tersembunyi. Ekspor Excel (.xlsx) atau PDF, kirim lewat WhatsApp ke nomor koordinator.

## Isi folder (datar, tanpa subfolder)
index.html, style.css, core.js, xlsx.js, pdf.js, sheets.js, phrases.js, app-core.js, app-ui.js, app-ui2.js, sw.js, manifest.json, config.json, offline.html, privasi.html, ikon PNG.

## Deploy ke GitHub + Vercel
1. Buat repo GitHub baru, unggah semua file di folder ini (di root repo).
2. Vercel > Add New > Project > pilih repo > Framework: Other > Deploy. Tidak perlu build.
3. Buka URL Vercel di Chrome HP, menu > Instal aplikasi, lalu uji offline (mode pesawat).

## Mengedit dan upgrade
- Ubah tampilan di style.css, fitur di app-ui.js (Beranda, Agenda, Profil) dan app-ui2.js (Anggaran, Anak, Admin).
- Format Excel/PDF ada di sheets.js. Tiap lembar = satu fungsi (agenda, rab, lpj, anak).
- Tab baru: tambah entri di TABS (app-ui.js), buat `V.namatab = function(){...}`, dan daftarkan aksi di `ACT`.
- Setiap rilis: naikkan `V` di sw.js (mis. guru-flc-v1.0.1) agar HP guru memuat versi baru.

## Panel Admin (tersembunyi)
Di Beranda, ketuk tulisan "Zero To One - v1.0" di bagian bawah 5 kali dalam 2,5 detik, lalu masuk.
- Akun awal: pengguna `admin`, kata sandi `ZeroToOne#2026`. GANTI segera di panel Admin > Akun admin.
- Kelola: kontak Koordinator Pendidikan, Koordinator Wilayah, daftar FLC, pengumuman, nama yayasan + logo, kalimat penyemangat tambahan, template jam sesi.
- Agar perubahan sampai ke semua guru: Admin > Ekspor config.json, lalu timpa config.json di GitHub. Guru menerima saat membuka aplikasi dengan internet (offline memakai versi terakhir).
- Penting: ini penyaring tampilan di sisi aplikasi, bukan pengaman server. Jangan taruh data rahasia di config.json. Bila lupa sandi, ganti nilai "admin" di config.json lewat GitHub (hash = SHA-256 dari `zto|<pengguna huruf kecil>|<sandi>`).

## Kirim WhatsApp
Aplikasi mengunduh file (Excel/PDF sesuai pilihan) lalu membuka wa.me ke nomor tujuan dengan pesan siap kirim. WhatsApp tidak mengizinkan lampiran otomatis lewat tautan, jadi guru melampirkan file dari Unduhan (ikon klip > Dokumen), atau memakai tombol Bagikan file.

## Memperbarui aplikasi (tanpa menyentuh config.json)
Gunakan ZIP `Guru_FLC_UPDATE_*.zip`: isinya semua file aplikasi KECUALI `config.json`. Ekstrak lalu unggah semua isinya ke repo (Add file > Upload files), GitHub menimpa file bernama sama. Data guru dan pengaturan admin aman. Cek versi di teks kecil bagian bawah Beranda.

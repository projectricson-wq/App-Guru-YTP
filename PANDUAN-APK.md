# Membuat APK (PWABuilder)
1. Pastikan situs sudah live di HTTPS (Vercel) dan lolos uji offline.
2. Buka pwabuilder.com, tempel URL, Package for stores > Android.
3. Package ID: id.zerotoone.guruflc (boleh diganti, jangan diubah lagi setelah rilis). Nama: Guru FLC. Versi: 1.0.0 (kode versi 1).
4. Pilih "Signing key: New" lalu SIMPAN file .keystore dan kata sandinya baik-baik (hilang = tidak bisa memperbarui aplikasi).
5. Unduh paket. Di dalamnya ada APK untuk uji dan AAB untuk Play Store, serta assetlinks.json.
6. Letakkan assetlinks.json di `.well-known/assetlinks.json` pada situs (di Vercel, buat folder .well-known di repo). Tanpa ini aplikasi tampil dengan bilah alamat.
7. Ikon: icon-192, icon-512, maskable-512 sudah tersedia (logo di zona aman 80%).
8. Play Store (bila dipakai): tautan kebijakan privasi `https://DOMAIN/privasi.html`, isi Data safety (data tersimpan di perangkat, tidak dikirim ke server), rating konten.
9. Uji di HP asli: pasang APK, mode pesawat, buka aplikasi, isi jurnal, ekspor Excel dan PDF, uji tombol Kirim WA.

## Rotasi layar
Manifest memakai `"orientation": "any"`. Di PWABuilder pada bagian Android, set Display ke Standalone dan Orientation ke Default (ikut perangkat), jangan Portrait.

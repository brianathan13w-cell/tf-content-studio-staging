# Admin Center untuk staging

Buka menu **Admin Center** atau tambahkan `?admin=1` ke URL staging. Semua orang yang memakai login staging bersama dapat mengubah data. Jangan bagikan login ke tim luas sebelum akses per pengguna tersedia.

## Mulai dengan aman

Unduh cadangan sebelum impor besar. Jika workspace lama di Vercel masih perlu dipindahkan, selesaikan migrasi sebelum menyimpan perubahan pertama di D1. Skrip migrasi awal mensyaratkan target kosong. Membuka menu Admin Center saja tidak menulis data kerja.

- **Produk** mendukung pencarian, filter kategori, penambahan, suntingan dan ekspor CSV sesuai filter. Arsip menyembunyikan SKU dari pilihan aktif dan tetap menyimpan riwayat. Gunakan Arsip lalu Pulihkan untuk mengembalikannya.
- **Impor katalog** membaca CSV UTF-8, XLSX (sheet1, nilai teks), atau tabel PDF teks. Gunakan urutan kolom SKU, Nama, Kategori, Spesifikasi, Sumber. Tulis SKU sebagai teks agar nol di depan tetap ada. Berkas diproses di browser. Maksimal 10 MB, 1.000 baris atau 100 halaman PDF. Untuk PDF, pakai satu baris per produk dan cek setiap kolom di pratinjau. Gunakan CSV untuk layout kompleks atau hasil scan yang sudah ditranskripsi.
- **Tinjau impor.** Dua SKU yang hanya berbeda spasi, huruf besar atau tanda baca dianggap sama. Duplikat dalam file, SKU yang diarsipkan dan baris tidak lengkap dilewati. Klik baris untuk membandingkan nilai. Penggantian SKU lama harus dipilih secara eksplisit. Tunggu status Tersimpan.
- **Kompetitor** mengelola catatan manual per SKU. Pengambilan data otomatis hanya memakai sumber yang sudah diizinkan. Mengarsipkan catatan tidak menonaktifkan sumber web tersebut.
- **Panduan brand** memperbarui pedoman workspace dan teks yang disiapkan untuk chat. Periksa lalu simpan setelah memuat contoh awal.
- **Cadangan** mengunduh JSON berupa data kerja dan cover unggahan hingga total 36 MB. Katalog dasar, cache sinkronisasi, konfigurasi aplikasi dan password tidak disalin. Simpan file secara privat. JSON lama tanpa gambar memerlukan cover asli di D1. Pemulihan mengganti semua data kerja setelah pratinjau, konfirmasi PULIHKAN dan pengunduhan cadangan sebelumnya. Periksa unduhan dan tunggu status Tersimpan.

Dokumen kerja dibatasi 1.600.000 byte, terpisah dari file cover. Jika versi bentrok, unduh salinan dan muat ulang sebelum melanjutkan. Pengaturan teknis dan pengujian ada di README.

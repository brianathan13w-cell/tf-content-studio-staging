# Content Studio · Total Fitness Indonesia

**Cloudflare Pages · staging privat**  
Branch khusus `cloudflare-pages` memakai frontend React yang sama, Pages Functions melalui `_worker.js`, dan Cloudflare D1. Branch GitHub `staging` di Vercel tetap menjadi cadangan selama transisi. Jangan gabungkan konfigurasi ini ke branch produksi atau staging lama.

## Konfigurasi project Pages

1. Di Cloudflare, buat database D1 kosong khusus staging, misalnya `tf-content-studio-staging`. Jangan gunakan database produksi.
2. Dari Workers & Pages, pilih Pages dan impor repo GitHub privat `brianathan13w-cell/tf-content-studio-staging`. Batasi akses GitHub ke repo ini. Buat project Pages khusus staging dengan nama berawalan `tf-content-studio`.
3. Untuk project staging ini, pilih **Production branch** `cloudflare-pages`. Pilih preset None, root repo, build command `npm run build`, output `pages-dist`, serta `NODE_VERSION=24`. Nonaktifkan build preview branch lain. Build sengaja menolak branch selain `cloudflare-pages`.
4. Di Settings → Bindings, hubungkan D1 dengan nama variabel **DB**. Di Variables and Secrets, buat secret terenkripsi **STUDIO_PASSWORD** berupa kata sandi acak unik 32–64 karakter alfanumerik. Simpan di pengelola sandi dan masukkan langsung di dashboard. Jangan menyimpan nilai ini di GitHub, pesan chat, atau file publik. Gunakan compatibility date 2026-04-20 atau yang lebih baru.
5. Deploy ulang setelah mengatur binding dan secret. Sebelum keduanya lengkap, aplikasi mengembalikan HTTP 503 tanpa mengirim isi aplikasi. Setelah lengkap, buka URL Pages dari dashboard melalui HTTPS. Masuk dengan nama pengguna `studio` dan secret tadi. Semua aset privat dikemas di dalam Worker sehingga folder statis hanya punya halaman cadangan tanpa data.
6. Periksa `/api/health` setelah login. Pastikan `platform` berisi Cloudflare Pages, `storage` ready, `catalog` 86, `competitors` 29 dan `matching` true. Akses tanpa autentikasi harus mendapat 401. Verifikasi versi deploy terhadap commit GitHub.

**Akses.** Login HTTP Basic dipakai bersama untuk tahap uji. Model ini tidak memisahkan hak akses atau riwayat per orang. Gunakan Cloudflare Access dan kebijakan akun individual sebelum memperluas akses tim. Jangan masukkan kata sandi di URL. Matikan preview atau isolasi binding dan secret preview dari data kerja.

## Memindahkan data lama

Aplikasi awal memuat data contoh hingga workspace pertama disimpan. Jangan mengedit workspace tujuan sebelum impor. Tabel dibuat otomatis saat permintaan API pertama yang sudah terautentikasi.

- Hentikan sementara pengeditan di staging lama, tunggu indikator Tersimpan, dan unduh cadangan JSON melalui Panduan. Cover privat ada di storage terpisah.
- Untuk menyalin data kerja beserta cover yang dipakai kartu dan ide, jalankan `npm ci` di komputer tepercaya. Siapkan variabel lokal lewat pengelola secret, lalu jalankan `npm run import:staging`. Skrip menggunakan `@vercel/blob` hanya untuk membaca sumber lama.
- `BLOB_READ_WRITE_TOKEN` harus berasal dari Blob staging lama dan hanya dipakai di komputer saat impor. `PAGES_URL` adalah alamat HTTPS resmi project staging di pages.dev. `CONFIRM_TARGET` harus berisi nama host persis tanpa https://. `STUDIO_PASSWORD` adalah secret yang sama dengan project Pages. Jangan tambahkan token Vercel ke Cloudflare.
- Skrip memeriksa status tujuan, menolak workspace yang sudah terisi, menyalin cover aktif, memeriksa isi file, lalu menyimpan dan memverifikasi data kerja. Revisi baru dimulai dari 1. Cache riset pasar dibangun ulang melalui Sinkronkan katalog. Riwayat revisi dan cover yang sudah tidak dipakai tidak ikut disalin. Jika impor terputus, sebagian cover mungkin sudah tersimpan. Periksa tujuan sebelum mencoba lagi.
- Bandingkan kartu, produk tambahan, catatan, dan cover dengan staging lama. Coba cari TL-146, buka Kompetitor, simpan satu draft uji, lalu muat ulang. Bagikan link baru setelah pemeriksaan lulus. Untuk kembali ke Vercel, hentikan pengeditan dan ekspor dulu perubahan terbaru di Cloudflare karena data kedua sistem tidak tersinkron otomatis.

## Pengembangan lokal

Gunakan Node.js 24 dari root repo.

```sh
npm ci
npm run build
npm install --no-save --package-lock=false miniflare@4.20260426.0
npm test
```

Tes memakai D1 lokal sementara pada 127.0.0.1 port 8795. Untuk menjalankan aplikasi secara interaktif, buat file lokal `.dev.vars` berisi STUDIO_PASSWORD dengan nilai acak khusus pengujian, kemudian jalankan `npx wrangler pages dev pages-dist --d1 DB --compatibility-date 2026-04-20`. Jangan commit file lokal tersebut.

## Struktur

- `src/` dan `public/` memuat antarmuka, katalog, histori, analisis, dan aset.
- `cloudflare/worker.ts` mengatur autentikasi, routing, dan health check.
- `cloudflare/store.ts` menangani revisi dokumen dan potongan cover dalam transaksi D1. Batas dokumen 1,6 MB dan cover 4 MB per file.
- `cloudflare/market.ts` dan `cloudflare/sources.ts` menangani pembacaan sumber publik. Periksa akses situs dan batas runtime sesudah deployment.
- `cloudflare/import.mjs` dan `cloudflare/test.mjs` berjalan di Node.js lokal. Keduanya tidak masuk bundle Worker.
- File Vercel lama di repo tidak dipakai oleh build Pages. Folder deploy harus selalu `pages-dist`, jangan pilih root atau `dist`.

Dokumentasi resmi · [Git integration](https://developers.cloudflare.com/pages/get-started/git-integration/) · [D1 bindings](https://developers.cloudflare.com/pages/functions/bindings/) · [Pages advanced mode](https://developers.cloudflare.com/pages/functions/advanced-mode/)

# Content Studio • Staging Total Fitness

Sumber staging terpisah dari produksi. Katalog awal dan contoh konten ada di repo ini. Simpan di repository privat. Data kerja dan cover pengguna disimpan terpisah di Vercel Blob. Jangan unggah file .env, token, atau salinan data kerja.

## Rilis staging

- Proyek Vercel yang dituju adalah tf-content-studio-staging milik brianathan13w-9663.
- Gunakan main sebagai branch default GitHub dan staging untuk pembaruan aplikasi uji. Biarkan Production Branch Vercel pada main. Build produksi dan deployment otomatis dari main dinonaktifkan di salinan ini.
- Hubungkan repo privat melalui Settings → Git di proyek staging dan izinkan Vercel GitHub App untuk repo itu. Pertahankan Vercel Authentication. Gunakan URL preview branch staging untuk memeriksa commit terbaru.
- Setelah Git terhubung, push ke staging memicu pengujian dan build. Periksa status Ready dan commit pada deployment sebelum mengarahkan alias staging yang sudah ada.
- Pastikan /api/health mengembalikan storage ready dan matching true. Uji pencarian TL-146 dan tab Kompetitor. Data produksi tidak ikut berubah.

## Pengembangan

Gunakan Node.js 24 dan npm. Jalankan perintah ini dari direktori utama.

```sh
npm ci
npm test
npx tsc --noEmit
npm run build
```

Edit antarmuka di src/ dan fungsi di server/. Build menghasilkan berkas siap deploy di api/ dan dist/. Sertakan perubahan api/ dalam commit supaya pemrosesan fungsi Vercel tetap sesuai source. Jangan masukkan dist/ atau node_modules/ ke Git.

GitHub Actions tidak membutuhkan token Vercel. Koneksi Git bawaan Vercel menangani deployment setelah diaktifkan. File ini tidak menghubungkan akun secara otomatis.

# Universitas Kuningan — Virtual Campus Showcase

Peta interaktif Kampus I dengan 19 lokasi, tur berpemandu, dan alat penelusuran poligon SVG. FKOM dapat ditambahkan saat foto kompleks Kampus II tersedia.

## Menjalankan aplikasi

Gunakan Node.js 22.12 atau yang lebih baru dan npm.

```sh
npm ci
npm run dev
```

Buka alamat lokal yang ditampilkan Vite. Gunakan roda tetikus atau gerakan cubit untuk memperbesar peta. Seret peta untuk berpindah. Saat tur berlangsung, gunakan panah kiri dan kanan untuk berganti lokasi. Tekan Escape untuk menutup panel atau menghentikan tur.

## Mode Maket

Tombol **Maket** menampilkan denah vektor dengan posisi kamera yang sama seperti **Satelit**. Tekan ikon mata untuk menyembunyikan atau menampilkan nama lokasi. Atap dan sisi gedung tetap bisa dipilih saat nama disembunyikan.

Kedua mode menggunakan titik atap yang sama dari `src/data/buildings.ts`. Di `src/components/CampusModel.tsx`, nilai `depths` mengatur proyeksi dinding dalam piksel gambar. Gunakan 0 untuk permukaan datar. Ketinggian, material, dan vegetasi bersifat ilustratif. Bidang atap diatur di `src/components/ModelRoofs.tsx` dan tekstur serta pepohonan di `src/components/ModelLandscape.tsx`. Jalan dan bangunan di sekitar kampus digambar dari pratinjau foto selebar 1800 piksel di `src/data/sitePlan.ts`.

## Memperbarui lokasi

1. Buka alamat lokal dengan tambahan `?dev=true` atau tekan ikon pena di kanan bawah.
2. Perbesar area yang diinginkan. Klik sudut-sudut atap secara berurutan tanpa mengulangi titik pertama. Untuk bergeser, seret peta.
3. Tekan **Copy SVG Points** setelah menandai sedikitnya tiga titik. Tempel properti `points` dan `center` ke entri terkait dalam `src/data/buildings.ts`. Salin sebelum memuat ulang halaman. Titik yang sedang digambar hanya disimpan dalam memori.
4. Bila satu lokasi memiliki beberapa atap, masukkan string titik setiap atap tambahan ke `otherRoofs`. Contohnya FEB. Seluruh atap akan disorot bersama. Untuk bentuk cekung, pindahkan `center` secara manual jika titik pusat luas poligon berada di luar atap.
5. Urutan data menentukan rute tur. Ikon per lokasi diatur dalam `src/components/Icons.tsx`.

Koordinat X dan Y dihitung dari sudut kiri atas foto dalam piksel. Foto utama `public/uniku-hd.webp` dan cadangan `public/uniku.jpg` berukuran 8192 × 4044 piksel. Jika mengganti foto, pertahankan sudut pengambilan dan resolusi kedua versi tetap sama. Perbarui poligon dan pembingkaian awal di `src/camera.ts` jika komposisi berubah.

## Pemeriksaan dan publikasi

- `npm run typecheck` memeriksa TypeScript.
- `npm test` menjalankan Playwright dengan Google Chrome lokal dan port 5174.
- `npm run build` menghasilkan situs statis di `dist/`. Sajikan dari akar domain menggunakan HTTPS untuk mendukung Clipboard API.
- `npm run preview` menyajikan hasil build secara lokal.

Jam operasional dan rincian fasilitas masih berupa data contoh. Konfirmasikan kepada pengelola kampus sebelum publikasi. Tombol tur dalam ruangan menampilkan pemberitahuan sampai panorama tersedia. Foto berasal dari berkas Google Earth yang disediakan untuk proyek ini. Pastikan izin penggunaan dan atribusinya sesuai sebelum dipublikasikan.

Referensi fasilitas termasuk [UNIKU](https://uniku.ac.id/fasilitaslayanan/), [Fakultas Ekonomi dan Bisnis](https://feb.uniku.ac.id/fasilitas/), dan [Perpustakaan Kahari](https://pbsi.uniku.ac.id/perpustakaan-kahari-prawirasujasa-universitas-kuningan-jantung-literasi-dan-pusat-referensi-akademik/).

# Universitas Kuningan — Virtual Campus Showcase

Peta interaktif Kampus 1 dan Kampus 2 dengan 66 lokasi, tur berpemandu, dan alat penelusuran poligon SVG. Tampilan Satelit dan Maket berbagi satu kamera MapLibre GL JS.

## Demo video

[![Cuplikan demo FKOM dan Kampus 1 Universitas Kuningan](docs/demo.gif)](https://raw.githubusercontent.com/ghiffa08/maket-uniku/main/demo/UNIKU-Virtual-Campus-Showcase-720p.mp4)

**[Buka video lengkap · 2 menit · MP4 720p · 13 MB](https://raw.githubusercontent.com/ghiffa08/maket-uniku/main/demo/UNIKU-Virtual-Campus-Showcase-720p.mp4)**

Jelajahi fasad 3D dan denah setiap lantai FKOM di Kampus 2, lalu beralih ke Kampus 1 untuk mencoba direktori dan tur berpemandu.

## Menjalankan aplikasi

Gunakan Node.js 22.12 atau yang lebih baru dan npm.

```sh
npm ci
npm run dev
```

Buka alamat lokal yang ditampilkan Vite di peramban dengan WebGL aktif. Koneksi internet diperlukan untuk mengambil tile satelit.

## Navigasi

- Seret untuk menggeser. Gunakan roda tetikus atau cubit untuk memperbesar dan memperkecil.
- Putar dengan menyeret sambil menahan tombol kanan tetikus, memutar dua jari di layar sentuh, atau menekan tombol putar 30°.
- Kompas mengarahkan utara ke atas. Tombol **Atur ulang peta** mengembalikan orientasi kampus, posisi, dan zoom awal.
- Saat tur berlangsung, gunakan panah kiri dan kanan untuk berganti lokasi. Tekan Escape untuk menutup panel atau menghentikan tur.

## Berpindah kampus

- Peta dibuka di **Kampus 2 · FKOM**. Klik **Kampus 1** di Jalan Pramuka untuk berpindah. Untuk kembali, pilih **Kampus 2 · FKOM** di gerbang Kampus 1.
- Kamera MapLibre melintas di atas kota selama 3,3 detik. Mode Maket menggunakan citra satelit selama transisi lalu kembali ke Maket di tujuan. Dengan preferensi pengurangan gerakan, kamera langsung menuju tujuan.
- Di Kampus 2, pilih **Tampak depan** di sebelah **Maket** atau **Lihat tampak depan** di panel FKOM. Di mode Atap, klik fasad biru dan kuning untuk membuka [model 3D](docs/fkom-depan.png). Model Three.js memakai poligon atap dari denah FKOM dan detail fasad dari tiga referensi Street View pengguna. Tinggi, ornamen, dan lambang merupakan perkiraan visual. Geser untuk memutar kamera, gunakan roda tetikus atau cubit untuk memperbesar, lalu pilih **Kembali ke peta** atau tekan Esc. **Buka denah** membuka Lantai 1 di Maket.
- Direktori mencakup kedua kampus. Cari FKOM atau Kampus 2 untuk langsung memilih tujuan. Filter kategori mengikuti kampus yang sedang dibuka. Tur dimulai di kampus aktif dan mencakup kedua kampus.
- Sorotan gedung FKOM mengikuti batas bangunan yang tampak di setiap lantai. Sayap paling kiri memanjang sampai sudut belakang kampus. Gedung belakang menyambung ke sisi dalam sayap kiri. Di setiap sisi lapangan, bangunan yang menjorok ke dalam terpisah dari sayap luar. Di depan ASLAB terdapat area terbuka beratap yang menyambungkan kedua deret laboratorium. Pada tampilan awal peta, deretan kiri terdiri dari Lab Fotografi, Gambar, dan RPL. Deretan kanan terdiri dari Lab Multimedia, Aplikasi, dan Pemrograman. Lebar lab merupakan perkiraan. Filter **Laboratorium** menampilkan ketujuh ruang di Lantai 1 dan Lab Teknik Sipil di Ground. Dua gedung depan memiliki poligon terpisah. Atap gedung kiri dibagi menjadi tiga poligon dengan luas hampir sama. Urutan dari Jalan Pramuka ke dalam kampus adalah Sekretariat UKM Timbal, Sekretariat BEM FKOM, lalu Kantin FKOM. Batas tiap ruang merupakan perkiraan. Gedung kanan adalah Perpustakaan FKOM. Lapangan tengah dapat dipilih tersendiri. Batas mengikuti penafsiran visual citra Esri dan bukan hasil pengukuran tanah.

## Satelit dan koordinat

MapLibre memuat tile raster [Esri World Imagery](https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer) secara langsung. Sumber di `src/components/SatelliteLayer.tsx` dibatasi sampai level 18 karena tile level 19 di Kampus I menampilkan bidang kosong saat diuji. Zoom lebih dekat memperbesar tile level terakhir. Lapisan wilayah pada level 12 menyediakan cakupan dasar selama perpindahan kamera. Lapisan GeoJSON memakai satu MultiPolygon per lokasi, termasuk tiga atap FEB.

`src/data/geo.ts` menghubungkan kisi SVG 8192 × 4044 dengan Web Mercator. Kedua kampus memakai acuan kalibrasi 1600 × 1300 dengan arah −74°. Kampus 1 berpusat di 108.500701° BT, 6.975032° LS pada zoom 18,3. Kampus 2 berpusat di 108.4775544° BT, 6.9758710° LS pada zoom 19,6. Sudut elevasi dikunci pada 0° agar bidang Maket dan citra satelit selalu sejajar. Pusat pada panel informasi ditampilkan dalam lintang dan bujur. Koordinat dan batas atap yang tertutup pepohonan merupakan perkiraan visual.

## Mode Maket

Maket FKOM dan Tampak depan menggunakan model Three.js yang sama dari `src/components/fkomScene.ts`. Maket memakai kamera ortografis yang mengikuti rotasi dan skala peta. Denah ruangan serta area klik tetap menggunakan SVG. Jika model 3D gagal dimuat, Maket menampilkan versi SVG.

Tombol **Maket** menampilkan denah vektor dengan posisi kamera yang sama seperti **Satelit**. Tekan ikon mata untuk menyembunyikan atau menampilkan nama lokasi. Atap dan sisi gedung tetap bisa dipilih saat nama disembunyikan.

Di Kampus 1 kedua mode menggunakan titik atap dari `src/data/buildings.ts`. Untuk [Maket FKOM](docs/maket-fkom.png), `src/data/pramukaPlan.ts` menyusun ruangan di atas satu kisi bersudut siku-siku. Seluruh denah diputar 18° terhadap kisi kalibrasi agar sejajar dengan gedung di Jalan Pramuka. Ukuran ruangan bersifat ilustratif. Sorotan dan area klik mengikuti bentuk yang terlihat di tiap mode.

Di `src/components/CampusModel.tsx`, nilai `depths` mengatur proyeksi dinding dalam satuan kisi SVG. Gunakan 0 untuk permukaan datar. Ketinggian, material, dan vegetasi bersifat ilustratif. Bidang atap diatur di `src/components/ModelRoofs.tsx`, tekstur serta pepohonan di `src/components/ModelLandscape.tsx`, dan lalu lintas kendaraan beserta NPC mahasiswa di `src/components/ModelLife.tsx`. Jalan dan bangunan sekitar memakai acuan kalibrasi di `src/data/sitePlan.ts` untuk Kampus 1 dan `src/components/PramukaLandscape.tsx` untuk Kampus 2.

### Denah per lantai di FKOM

Saat memasuki Kampus 2 dalam mode Maket (menghadap dari arah depan di Jalan Pramuka), tampilan [Atap](docs/maket-fkom.png) menutupi ruangan dengan sembilan atap limasan. Ketuk atap untuk membuka lantai yang sesuai atau gunakan pemilih lantai. Lapangan tetap terlihat.

| Lantai | Gedung belakang, dari kiri ke kanan pada tampilan awal | Ruang lain yang sudah dipetakan |
| --- | --- | --- |
| [Lantai 1](docs/maket-fkom-lantai-1.png) | A · B · C · D · E · F · PBK · HIMA DKV | Kelas O–S, enam laboratorium dan Ruang ASLAB |
| [Ground](docs/maket-fkom-ground.png) | L · K · J · I · H · G · HIMA TI · HIMA SI | Ruang dosen dan prodi (termasuk Prodi DKV & Teknik Sipil), parkiran, UKM Timbal, BEM, kantin, perpustakaan, aula, WC, musala, Lab Teknik Sipil, Kelas M dan pantry |
| [Basement](docs/maket-fkom-basement.png) | — | Parkiran yang menyatu dengan Ground di bawah Kelas O–S |

Kelas L tepat di bawah A dan G di bawah F. Pembagian lebar ruang merupakan perkiraan. Lima bangunan satu lantai tetap beratap saat Lantai 1 dibuka. Dari perpustakaan menuju gedung kelas di sayap kiri, terdapat aula, WC dan musala. Aula menempati bagian terpanjang. Di ujung kanan gedung belakang, dua sekretariat berbagi lebar bangunan di depannya: PBK bersebelahan dengan Kelas F (HIMA TI tepat di bawahnya) dan HIMA DKV di sisi parkiran (HIMA SI tepat di bawahnya). Di sayap kanan luar, Kelas O berada di ujung dekat Kelas G, lalu berurutan P, Q, R dan S menuju kantin. Ground di bawah deretan ini terbuka dan menyatu dengan parkiran Basement. Marka parkir bersifat ilustratif. Denah Basement mencakup area parkir ini.

Di sisi kiri lapangan, bangunan satu lantai berisi Lab Teknik Sipil, Kelas M, lalu pantry di ujung dekat gedung belakang (perkiraan proporsi 40%, 40% dan 20%). Di seberangnya, bangunan satu lantai di sisi kanan lapangan dibagi dua untuk Ruang Prodi DKV (dekat deretan ruang dosen) dan Ruang Prodi Teknik Sipil (dekat deretan sekretariat).

Di bawah laboratorium, urutan ruang Ground mengikuti batas ruang di Lantai 1: sisi kiri dari arah Jalan Pramuka berisi Dekan, Wakil Dekan dan Tata Usaha, sedangkan sisi kanan berisi Prodi TI, Prodi SI dan Ruang Dosen. Pilih **Administrasi** untuk memperbesar seluruh ruang administrasi dan prodi di Ground.

Gunakan filter **Ruang Kelas** untuk membandingkan dua lantai dalam mode Maket atau Satelit. Direktori mendukung pencarian `Lantai 1`, `Ground`, `Basement`, atau nama seperti `Kelas O` dan `Prodi TI`. Direktori dan tur membuka lantai tujuan secara otomatis.

Daftar lantai ada di `src/components/FkomFloors.tsx`. Pasangan kelas pada `classroomBays` di `src/data/buildings.ts` berbagi batas yang sama di Satelit. Di Maket, `src/data/pramukaPlan.ts` menggunakan indeks pasangan yang sama untuk menentukan posisi kedua ruang.

## Memperbarui lokasi

1. Pilih kampus tujuan, lalu tekan ikon pena di kanan bawah. Alamat dengan tambahan `?dev=true` membuka tracer di Kampus 1.
2. Perbesar area yang diinginkan. Klik sudut-sudut atap secara berurutan tanpa mengulangi titik pertama. Untuk bergeser, seret peta.
3. Tekan **Copy SVG Points** setelah menandai sedikitnya tiga titik. Tempel properti `points` dan `center` ke entri terkait dalam `src/data/buildings.ts`. Untuk Kampus 2 gunakan daftar `pramuka` dengan `campus: 2`. Tempel string titik langsung tanpa fungsi `trace()` karena tracer sudah memberikan koordinat kisi SVG. Salin sebelum menutup tracer atau memuat ulang halaman. Titik yang sedang digambar hanya disimpan dalam memori.
4. Bila satu lokasi memiliki beberapa atap, masukkan string titik setiap atap tambahan ke `otherRoofs`. Contohnya FEB. Seluruh atap akan disorot bersama. Untuk bentuk cekung, pindahkan `center` secara manual jika titik pusat luas poligon berada di luar atap.
5. Urutan data menentukan rute tur. Ikon per lokasi diatur dalam `src/components/Icons.tsx`.

Tracer menyimpan titik pada kisi SVG yang sama di kedua mode. Rotasi, pergeseran, dan zoom dibalik melalui transformasi SVG sebelum koordinat disalin. Perubahan batas di `buildings.ts` langsung digunakan untuk GeoJSON dan Maket Kampus 1. Untuk menyesuaikan bentuk Maket Kampus 2, perbarui juga `pramukaPlan.ts`. Periksa kembali garis atap bila penyedia memperbarui citra satelit.

## Pemeriksaan dan publikasi

- `npm run typecheck` memeriksa TypeScript.
- `npm test` menjalankan Playwright dengan Google Chrome lokal dan port 5174.
- `npm run build` menghasilkan situs statis di `dist/`. Sajikan dari akar domain menggunakan HTTPS untuk mendukung Clipboard API.
- `npm run preview` menyajikan hasil build secara lokal.

Jam operasional dan rincian fasilitas masih berupa data contoh. Konfirmasikan kepada pengelola kampus sebelum publikasi. Tombol tur dalam ruangan menampilkan pemberitahuan sampai panorama tersedia. Pertahankan atribusi dan periksa syarat penggunaan penyedia citra untuk rencana publikasi Anda. Pengujian otomatis menggunakan tile pengganti lokal agar hasilnya tidak bergantung pada jaringan.

Alamat dan layanan FKOM mengikuti [FAQ resmi FKOM](https://fkom.uniku.ac.id/id/pmb/faq/). Referensi fasilitas lainnya termasuk [UNIKU](https://uniku.ac.id/fasilitaslayanan/), [Fakultas Ekonomi dan Bisnis](https://feb.uniku.ac.id/fasilitas/), dan [Perpustakaan Kahari](https://pbsi.uniku.ac.id/perpustakaan-kahari-prawirasujasa-universitas-kuningan-jantung-literasi-dan-pusat-referensi-akademik/).

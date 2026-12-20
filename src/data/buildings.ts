export const categories = ['Administrasi', 'Fakultas', 'Fasilitas Umum', 'Olahraga'] as const
export type Category = typeof categories[number]
export type Filter = Category | 'Semua'
export type Point = { x: number; y: number }

export type Building = {
  id: string
  name: string
  label: string
  category: Category
  points: string
  otherRoofs?: string[]
  center: Point
  description: string
  hours: string
  facilities: string[]
}

export function outlines(building: Building) {
  return [building.points, ...(building.otherRoofs ?? [])]
}

// Ordered by tour stop. Points refer to the original 8192 × 4044 image.
// Hours and room lists are illustrative until confirmed by campus staff.
const weekday = 'Senin–Jumat · 08.00–16.00 WIB'
const daily = 'Setiap hari · 06.00–18.00 WIB'

export const buildings: Building[] = [
  {
    id: 'rektorat',
    name: 'Gedung Rektorat',
    label: 'Gedung Rektorat',
    category: 'Administrasi',
    points: '3116,928 3574,936 3541,1174 3766,1182 3724,1484 3530,1478 3548,1340 3465,1338 3436,1520 3269,1515 3286,1393 3220,1391 3206,1468 3018,1462',
    center: { x: 3402, y: 1204 },
    description: 'Pusat administrasi Universitas Kuningan. Di sini, mahasiswa dapat mencari informasi akademik dan mengurus dokumen perkuliahan.',
    hours: weekday,
    facilities: ['Ruang rektor', 'Biro administrasi akademik', 'Ruang rapat pimpinan', 'Loket informasi mahasiswa'],
  },
  {
    id: 'taman',
    name: 'Taman Literasi',
    label: 'Taman Literasi',
    category: 'Fasilitas Umum',
    points: '3274,853 3663,849 3656,944 3575,941 3262,928',
    center: { x: 3454, y: 894 },
    description: 'Di belakang Gedung Rektorat, Taman Literasi menjadi tempat untuk membaca dan berdiskusi di ruang terbuka.',
    hours: daily,
    facilities: ['Area baca luar ruangan', 'Tempat duduk', 'Jalur pejalan kaki'],
  },
  {
    id: 'parkiran',
    name: 'Parkiran Kampus',
    label: 'Parkiran',
    category: 'Fasilitas Umum',
    points: '3052,105 3668,165 3624,388 3383,344 3250,348 3150,391 2938,361 2956,323 3010,322',
    otherRoofs: ['2830,482 3090,467 3384,512 3325,603 3100,584 2956,620 2785,605'],
    center: { x: 3274, y: 251 },
    description: 'Dua area parkir di belakang Taman Literasi terpisah oleh deretan pepohonan. Ikuti petunjuk petugas saat memilih tempat parkir.',
    hours: 'Mengikuti jam akses kampus',
    facilities: ['Area parkir utama', 'Area parkir dekat taman', 'Jalur keluar masuk kendaraan'],
  },
  {
    id: 'pascasarjana',
    name: 'Gedung Pascasarjana',
    label: 'Pascasarjana',
    category: 'Fakultas',
    points: '2632,806 2810,818 2642,1686 2148,1670 2192,1514 2470,1523',
    center: { x: 2632, y: 1386 },
    description: 'Gedung berbentuk L di samping Perpustakaan Kahari ini menjadi tempat perkuliahan, seminar, dan konsultasi penelitian mahasiswa pascasarjana.',
    hours: weekday,
    facilities: ['Ruang perkuliahan', 'Ruang seminar', 'Sekretariat pascasarjana'],
  },
  {
    id: 'perpustakaan',
    name: 'Perpustakaan Kahari Prawirasujasa',
    label: 'Perpustakaan Kahari',
    category: 'Fasilitas Umum',
    points: '2102,1790 2566,1800 2539,1904 2642,1907 2608,2035 2505,2032 2476,2146 2010,2136',
    center: { x: 2310, y: 1962 },
    description: 'Perpustakaan pusat UNIKU menyimpan skripsi, jurnal, dan laporan penelitian di lantai satu. Di lantai dua, pengunjung bisa membaca koleksi sastra atau mengerjakan tugas.',
    hours: 'Senin–Jumat · 08.00–15.30 WIB',
    facilities: ['Ruang baca', 'Koleksi skripsi dan jurnal', 'Layanan peminjaman buku', 'Koleksi sastra'],
  },
  {
    id: 'kantin',
    name: 'Kantin Kampus',
    label: 'Kantin',
    category: 'Fasilitas Umum',
    points: '1835,2266 2531,2298 2490,2488 1765,2470',
    center: { x: 2133, y: 2364 },
    description: 'Bangunan beratap putih di sebelah perpustakaan ini menyediakan tempat makan dan istirahat di sela perkuliahan.',
    hours: 'Senin–Sabtu · 07.00–17.00 WIB',
    facilities: ['Gerai makanan', 'Gerai minuman', 'Area makan bersama'],
  },
  {
    id: 'atm',
    name: 'ATM',
    label: 'ATM',
    category: 'Fasilitas Umum',
    points: '2610,2472 2616,2432 2669,2413 2700,2410 2726,2373 2773,2371 2779,2403 2770,2471',
    center: { x: 2693, y: 2430 },
    description: 'ATM berada di antara kantin dan pos satpam, dekat Gedung Yayasan Sang Adipati Kuningan.',
    hours: 'Mengikuti jam akses kampus',
    facilities: ['Mesin ATM', 'Area transaksi'],
  },
  {
    id: 'pos-satpam',
    name: 'Pos Satpam',
    label: 'Pos Satpam',
    category: 'Fasilitas Umum',
    points: '2782,2350 2940,2348 3067,2358 3019,2419 2892,2420 2848,2450 2785,2443',
    center: { x: 2936, y: 2385 },
    description: 'Pos keamanan di sebelah kanan ATM pada peta. Pengunjung dapat bertanya arah atau meminta bantuan petugas di sini.',
    hours: 'Sesuai jadwal piket petugas',
    facilities: ['Meja petugas keamanan', 'Layanan informasi pengunjung'],
  },
  {
    id: 'yayasan',
    name: 'Gedung Yayasan Sang Adipati Kuningan',
    label: 'Yayasan Sang Adipati',
    category: 'Administrasi',
    points: '2535,2522 2784,2527 2773,2608 2805,2614 2814,2674 2770,2760 2748,2760 2722,2895 2463,2891',
    center: { x: 2624, y: 2702 },
    description: 'Kantor Yayasan Sang Adipati Kuningan berada di dekat kantin kampus. Gedung ini digunakan untuk kegiatan pengurus dan layanan administrasi yayasan.',
    hours: weekday,
    facilities: ['Kantor pengurus', 'Ruang administrasi yayasan', 'Ruang pertemuan'],
  },
  {
    id: 'masjid',
    name: "Masjid Daarul Muta'alimiin",
    label: "Masjid Daarul Muta'alimiin",
    category: 'Fasilitas Umum',
    points: '4142,1798 4240,1800 4242,1750 4460,1756 4460,1804 4592,1818 4580,2114 4462,2108 4456,2170 4214,2164 4220,2096 4126,2092',
    center: { x: 4358, y: 1940 },
    description: 'Tempat ibadah bagi mahasiswa, dosen, dan pengunjung kampus. Selain salat berjemaah, masjid menjadi tempat kajian dan kegiatan kerohanian mahasiswa.',
    hours: 'Setiap hari · 04.00–20.00 WIB',
    facilities: ['Ruang salat utama', 'Area salat putri', 'Tempat wudu', 'Rak sepatu dan penitipan barang'],
  },
  {
    id: 'student-center',
    name: 'Gedung Student Center',
    label: 'Student Center',
    category: 'Fasilitas Umum',
    points: '4192,1032 4624,1040 4710,1188 4700,1474 4504,1467 4498,1538 4320,1532 4325,1461 4174,1456',
    center: { x: 4432, y: 1298 },
    description: 'Aula utama kampus untuk wisuda, seminar, dan pentas seni mahasiswa. Di belakang gedung terdapat lapangan basket dan sekretariat UKM.',
    hours: 'Sesuai jadwal kegiatan kampus',
    facilities: ['Aula serbaguna', 'Panggung pertunjukan', 'Area penonton'],
  },
  {
    id: 'lapangan-ukm',
    name: 'Lapangan Basket UKM',
    label: 'Lapangan UKM',
    category: 'Olahraga',
    points: '4222,886 4626,897 4624,1036 4218,1028',
    center: { x: 4360, y: 959 },
    description: 'Lapangan basket di belakang Student Center berada di tengah bangunan sekretariat UKM. Mahasiswa dapat berlatih bersama di sela kegiatan organisasi.',
    hours: daily,
    facilities: ['Lapangan basket', 'Ring basket', 'Area latihan bersama'],
  },
  {
    id: 'ukm',
    name: 'Sekretariat UKM',
    label: 'Sekretariat UKM',
    category: 'Fasilitas Umum',
    points: '4120,1046 4148,889 4210,846 4448,805 4758,812 4744,1054 4624,1040 4626,897 4222,886 4218,1028',
    center: { x: 4628, y: 851 },
    description: 'Sekretariat Unit Kegiatan Mahasiswa (UKM) mengelilingi lapangan di belakang Student Center. Di sini mahasiswa merencanakan kegiatan, rapat, dan latihan organisasi.',
    hours: 'Sesuai jadwal masing-masing UKM',
    facilities: ['Ruang sekretariat', 'Ruang rapat', 'Penyimpanan perlengkapan'],
  },
  {
    id: 'digicorner',
    name: 'Digicorner',
    label: 'Digicorner',
    category: 'Fasilitas Umum',
    points: '4082,453 4170,439 4204,495 4214,535 4188,601 4069,603 4079,540',
    center: { x: 4140, y: 532 },
    description: 'Bangunan beratap putih di dekat Fakultas Kehutanan ini menjadi tempat mahasiswa mengakses sumber belajar digital dan mengerjakan tugas bersama.',
    hours: weekday,
    facilities: ['Area belajar', 'Akses internet', 'Meja diskusi'],
  },
  {
    id: 'kehutanan',
    name: 'Fakultas Kehutanan',
    label: 'Kehutanan',
    category: 'Fakultas',
    points: '4140,102 4295,102 4342,108 4597,111 4598,166 4245,163 4264,396 4111,389 4117,269 4050,271 4062,203 4127,194',
    center: { x: 4188, y: 224 },
    description: 'Gedung Fakultas Kehutanan berada di belakang Digicorner. Kegiatan perkuliahan di sini membahas pengelolaan hutan, silvikultur, dan konservasi alam.',
    hours: weekday,
    facilities: ['Ruang kuliah', 'Laboratorium silvikultur', 'Sekretariat fakultas'],
  },
  {
    id: 'feb',
    name: 'Fakultas Ekonomi & Bisnis (FEB)',
    label: 'FEB',
    category: 'Fakultas',
    points: '5050,838 5750,864 5735,772 5820,715 5902,776 5958,1067 5782,1068 5770,985 5569,975 5558,1020 5424,1015 5410,971 5052,952',
    otherRoofs: [
      '4986,628 5880,664 5902,776 5820,715 5735,772 5050,740 4984,731',
      '5656,1126 5964,1122 6050,1569 5720,1547',
    ],
    center: { x: 5482, y: 928 },
    description: 'Kompleks FEB terdiri dari dua gedung di atas lapangan olahraga pada peta dan satu gedung di sisi kanannya. Mahasiswa mempelajari manajemen, akuntansi, dan bisnis digital.',
    hours: weekday,
    facilities: ['Lab komputer manajemen', 'Lab komputer akuntansi', 'Lab multimedia bisnis digital', 'Ruang kuliah'],
  },
  {
    id: 'hukum',
    name: 'Fakultas Hukum',
    label: 'Hukum',
    category: 'Fakultas',
    points: '4938,1070 5238,1089 5272,1533 4932,1520',
    center: { x: 5080, y: 1315 },
    description: 'Gedung Fakultas Hukum (FH) berada di sisi kiri lapangan olahraga pada peta. Kegiatan perkuliahan meliputi kajian hukum, diskusi perkara, dan simulasi persidangan.',
    hours: weekday,
    facilities: ['Ruang kuliah', 'Ruang praktik peradilan', 'Sekretariat fakultas'],
  },
  {
    id: 'lapangan',
    name: 'Lapangan Olahraga & Student Area',
    label: 'Lapangan',
    category: 'Olahraga',
    points: '5242,1122 5658,1136 5714,1526 5273,1512',
    center: { x: 5470, y: 1322 },
    description: 'Terletak di antara Fakultas Hukum dan FEB, area terbuka ini digunakan untuk latihan tim, pertandingan antarfakultas, dan kegiatan komunitas.',
    hours: daily,
    facilities: ['Lapangan basket', 'Lapangan serbaguna', 'Area berkumpul mahasiswa'],
  },
  {
    id: 'fkip',
    name: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    label: 'FKIP',
    category: 'Fakultas',
    points: '5060,1712 5314,1719 5336,2012 5506,2016 5494,1724 5980,1740 6045,2380 5134,2344 5118,2072 5022,2068 5014,1934 5074,1936',
    center: { x: 5594, y: 2110 },
    description: 'Gedung besar di bawah lapangan olahraga pada peta ini menjadi pusat kegiatan FKIP. Mahasiswa calon guru mempelajari metode pembelajaran dan berlatih mengajar.',
    hours: weekday,
    facilities: ['Ruang kuliah', 'Laboratorium microteaching', 'Ruang dosen', 'Sekretariat fakultas'],
  },
]

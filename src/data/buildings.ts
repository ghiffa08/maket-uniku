import { onPlan, type Campus } from './geo'

export const categories = ['Administrasi', 'Fakultas', 'Laboratorium', 'Fasilitas Umum', 'Olahraga'] as const
export type Category = typeof categories[number]
export type Filter = Category | 'Semua'
export type Point = { x: number; y: number }

export type Building = {
  campus?: Campus
  roofSection?: -1 | 0 | 1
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

// Ordered by tour stop. Roof traces on the georeferenced SVG grid in geo.ts.
// Hours and room lists are illustrative until confirmed by campus staff.
const weekday = 'Senin–Jumat · 08.00–16.00 WIB'
const daily = 'Setiap hari · 06.00–18.00 WIB'

export const buildings: Building[] = [
  {
    id: 'rektorat',
    name: 'Gedung Rektorat',
    label: 'Gedung Rektorat',
    category: 'Administrasi',
    points: '3342,1243 3719,1246 3728,1545 3893,1559 3905,1864 3748,1864 3742,1594 3716,1594 3719,1783 3678,1783 3678,1902 3504,1902 3502,1788 3522,1788 3522,1559 3490,1559 3490,1849 3322,1852 3325,1554 3359,1554 3359,1527 3342,1527',
    center: { x: 3618, y: 1551 },
    description: 'Pusat administrasi Universitas Kuningan. Di sini, mahasiswa dapat mencari informasi akademik dan mengurus dokumen perkuliahan.',
    hours: weekday,
    facilities: ['Ruang rektor', 'Biro administrasi akademik', 'Ruang rapat pimpinan', 'Loket informasi mahasiswa'],
  },
  {
    id: 'taman',
    name: 'Taman Literasi',
    label: 'Taman Literasi',
    category: 'Fasilitas Umum',
    points: '3458,1139 3748,1165 3751,1240 3458,1234',
    center: { x: 3600, y: 1188 },
    description: 'Di belakang Gedung Rektorat, Taman Literasi menjadi tempat untuk membaca dan berdiskusi di ruang terbuka.',
    hours: daily,
    facilities: ['Area baca luar ruangan', 'Tempat duduk', 'Jalur pejalan kaki'],
  },
  {
    id: 'parkiran',
    name: 'Parkiran Kampus',
    label: 'Parkiran',
    category: 'Fasilitas Umum',
    points: '3182,220 3687,202 3716,515 3603,538 3432,512 3275,568 3116,536 3162,396',
    otherRoofs: [
      '3049,710 3264,666 3502,710 3502,849 3214,875 3000,881',
    ],
    center: { x: 3420, y: 364 },
    description: 'Dua area parkir di belakang Taman Literasi terpisah oleh deretan pepohonan. Ikuti petunjuk petugas saat memilih tempat parkir.',
    hours: 'Mengikuti jam akses kampus',
    facilities: ['Area parkir utama', 'Area parkir dekat taman', 'Jalur keluar masuk kendaraan'],
  },
  {
    id: 'pascasarjana',
    name: 'Gedung Pascasarjana',
    label: 'Pascasarjana',
    category: 'Fakultas',
    points: '2922,1118 3081,1118 3093,2073 2655,2067 2658,1919 2916,1925',
    center: { x: 2997, y: 1745 },
    description: 'Gedung berbentuk L di samping Perpustakaan Kahari ini menjadi tempat perkuliahan, seminar, dan konsultasi penelitian mahasiswa pascasarjana.',
    hours: weekday,
    facilities: ['Ruang perkuliahan', 'Ruang seminar', 'Sekretariat pascasarjana'],
  },
  {
    id: 'perpustakaan',
    name: 'Perpustakaan Kahari Prawirasujasa',
    label: 'Perpustakaan Kahari',
    category: 'Fasilitas Umum',
    points: '2710,2162 3055,2160 3061,2293 3142,2308 3139,2389 3064,2403 3061,2502 2707,2502',
    center: { x: 2898, y: 2334 },
    description: 'Perpustakaan pusat UNIKU menyimpan skripsi, jurnal, dan laporan penelitian di lantai satu. Di lantai dua, pengunjung bisa membaca koleksi sastra atau mengerjakan tugas.',
    hours: 'Senin–Jumat · 08.00–15.30 WIB',
    facilities: ['Ruang baca', 'Koleksi skripsi dan jurnal', 'Layanan peminjaman buku', 'Koleksi sastra'],
  },
  {
    id: 'kantin',
    name: 'Kantin Kampus',
    label: 'Kantin',
    category: 'Fasilitas Umum',
    points: '2611,2563 2974,2571 3087,2609 3098,2763 2565,2783',
    center: { x: 2837, y: 2679 },
    description: 'Bangunan beratap putih di sebelah perpustakaan ini menyediakan tempat makan dan istirahat di sela perkuliahan.',
    hours: 'Senin–Sabtu · 07.00–17.00 WIB',
    facilities: ['Gerai makanan', 'Gerai minuman', 'Area makan bersama'],
  },
  {
    id: 'atm',
    name: 'ATM',
    label: 'ATM',
    category: 'Fasilitas Umum',
    points: '3127,2763 3148,2714 3243,2705 3267,2682 3319,2682 3313,2763',
    center: { x: 3246, y: 2731 },
    description: 'ATM berada di antara kantin dan pos satpam, dekat Gedung Yayasan Sang Adipati Kuningan.',
    hours: 'Mengikuti jam akses kampus',
    facilities: ['Mesin ATM', 'Area transaksi'],
  },
  {
    id: 'pos-satpam',
    name: 'Pos Satpam',
    label: 'Pos Satpam',
    category: 'Fasilitas Umum',
    points: '3328,2673 3507,2664 3493,2728 3374,2728 3342,2748 3325,2737',
    center: { x: 3423, y: 2708 },
    description: 'Pos keamanan di sebelah kanan ATM pada peta. Pengunjung dapat bertanya arah atau meminta bantuan petugas di sini.',
    hours: 'Sesuai jadwal piket petugas',
    facilities: ['Meja petugas keamanan', 'Layanan informasi pengunjung'],
  },
  {
    id: 'yayasan',
    name: 'Gedung Yayasan Sang Adipati Kuningan',
    label: 'Yayasan Sang Adipati',
    category: 'Administrasi',
    points: '3136,2809 3293,2806 3319,2896 3339,2896 3339,3006 3304,3030 3307,3105 3139,3105',
    otherRoofs: [
      '3330,2780 3502,2777 3504,2879 3336,2882',
    ],
    center: { x: 3223, y: 2969 },
    description: 'Kantor Yayasan Sang Adipati Kuningan berada di dekat kantin kampus. Gedung ini digunakan untuk kegiatan pengurus dan layanan administrasi yayasan.',
    hours: weekday,
    facilities: ['Kantor pengurus', 'Ruang administrasi yayasan', 'Ruang pertemuan'],
  },
  {
    id: 'masjid',
    name: "Masjid Daarul Muta'alimiin",
    label: "Masjid Daarul Muta'alimiin",
    category: 'Fasilitas Umum',
    points: '4209,2157 4258,2157 4258,2102 4441,2104 4444,2157 4537,2160 4537,2435 4432,2435 4430,2487 4293,2487 4284,2432 4212,2424',
    center: { x: 4366, y: 2305 },
    description: 'Tempat ibadah bagi mahasiswa, dosen, dan pengunjung kampus. Selain salat berjemaah, masjid menjadi tempat kajian dan kegiatan kerohanian mahasiswa.',
    hours: 'Setiap hari · 04.00–20.00 WIB',
    facilities: ['Ruang salat utama', 'Area salat putri', 'Tempat wudu', 'Rak sepatu dan penitipan barang'],
  },
  {
    id: 'student-center',
    name: 'Gedung Student Center',
    label: 'Student Center',
    category: 'Fasilitas Umum',
    points: '4226,1339 4635,1348 4624,1466 4667,1507 4659,1687 4618,1710 4615,1806 4485,1803 4479,1875 4314,1872 4302,1803 4250,1803 4247,1716 4206,1684 4206,1507 4232,1481',
    center: { x: 4427, y: 1614 },
    description: 'Aula utama kampus untuk wisuda, seminar, dan pentas seni mahasiswa. Di belakang gedung terdapat lapangan basket dan sekretariat UKM.',
    hours: 'Sesuai jadwal kegiatan kampus',
    facilities: ['Aula serbaguna', 'Panggung pertunjukan', 'Area penonton'],
  },
  {
    id: 'lapangan-ukm',
    name: 'Lapangan Basket UKM',
    label: 'Lapangan UKM',
    category: 'Olahraga',
    points: '4241,1156 4569,1156 4574,1342 4238,1336',
    center: { x: 4403, y: 1246 },
    description: 'Lapangan basket di belakang Student Center berada di tengah bangunan sekretariat UKM. Mahasiswa dapat berlatih bersama di sela kegiatan organisasi.',
    hours: daily,
    facilities: ['Lapangan basket', 'Ring basket', 'Area latihan bersama'],
  },
  {
    id: 'ukm',
    name: 'Sekretariat UKM',
    label: 'Sekretariat UKM',
    category: 'Fasilitas Umum',
    points: '4163,1339 4168,1116 4241,1072 4586,1072 4670,1095 4670,1350 4574,1342 4569,1156 4241,1156 4238,1336',
    center: { x: 4586, y: 1121 },
    description: 'Sekretariat Unit Kegiatan Mahasiswa (UKM) mengelilingi lapangan di belakang Student Center. Di sini mahasiswa merencanakan kegiatan, rapat, dan latihan organisasi.',
    hours: 'Sesuai jadwal masing-masing UKM',
    facilities: ['Ruang sekretariat', 'Ruang rapat', 'Penyimpanan perlengkapan'],
  },
  {
    id: 'digicorner',
    name: 'Digicorner',
    label: 'Digicorner',
    category: 'Fasilitas Umum',
    points: '4058,704 4113,695 4253,718 4250,826 4067,828',
    center: { x: 4154, y: 773 },
    description: 'Bangunan beratap putih di dekat Fakultas Kehutanan ini menjadi tempat mahasiswa mengakses sumber belajar digital dan mengerjakan tugas bersama.',
    hours: weekday,
    facilities: ['Area belajar', 'Akses internet', 'Meja diskusi'],
  },
  {
    id: 'kehutanan',
    name: 'Fakultas Kehutanan',
    label: 'Kehutanan',
    category: 'Fakultas',
    points: '4145,164 4308,170 4577,205 4574,304 4279,298 4273,599 4142,585 4148,443 4096,437 4096,350 4151,333',
    center: { x: 4215, y: 391 },
    description: 'Gedung Fakultas Kehutanan berada di belakang Digicorner. Kegiatan perkuliahan di sini membahas pengelolaan hutan, silvikultur, dan konservasi alam.',
    hours: weekday,
    facilities: ['Ruang kuliah', 'Laboratorium silvikultur', 'Sekretariat fakultas'],
  },
  {
    id: 'feb',
    name: 'Fakultas Ekonomi & Bisnis (FEB)',
    label: 'FEB',
    category: 'Fakultas',
    points: '4853,1104 5471,1110 5471,997 5584,927 5653,1008 5650,1345 5511,1345 5505,1258 5337,1255 5323,1292 5207,1292 5184,1258 4850,1249',
    otherRoofs: [
      '4862,846 5645,860 5653,1008 5584,927 5471,997 4859,994',
      '5384,1423 5648,1411 5650,1893 5389,1902',
    ],
    center: { x: 5253, y: 1194 },
    description: 'Kompleks FEB terdiri dari dua gedung di atas lapangan olahraga pada peta dan satu gedung di sisi kanannya. Mahasiswa mempelajari manajemen, akuntansi, dan bisnis digital.',
    hours: weekday,
    facilities: ['Lab komputer manajemen', 'Lab komputer akuntansi', 'Lab multimedia bisnis digital', 'Ruang kuliah'],
  },
  {
    id: 'hukum',
    name: 'Fakultas Hukum',
    label: 'Hukum',
    category: 'Fakultas',
    points: '4830,1406 5065,1414 5065,1887 4792,1893 4795,1582 4827,1568',
    center: { x: 4946, y: 1655 },
    description: 'Gedung Fakultas Hukum (FH) berada di sisi kiri lapangan olahraga pada peta. Kegiatan perkuliahan meliputi kajian hukum, diskusi perkara, dan simulasi persidangan.',
    hours: weekday,
    facilities: ['Ruang kuliah', 'Ruang praktik peradilan', 'Sekretariat fakultas'],
  },
  {
    id: 'lapangan',
    name: 'Lapangan Olahraga & Student Area',
    label: 'Lapangan',
    category: 'Olahraga',
    points: '5068,1417 5381,1423 5389,1870 5070,1878',
    center: { x: 5227, y: 1655 },
    description: 'Terletak di antara Fakultas Hukum dan FEB, area terbuka ini digunakan untuk latihan tim, pertandingan antarfakultas, dan kegiatan komunitas.',
    hours: daily,
    facilities: ['Lapangan basket', 'Lapangan serbaguna', 'Area berkumpul mahasiswa'],
  },
  {
    id: 'fkip',
    name: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    label: 'FKIP',
    category: 'Fakultas',
    points: '4830,2055 5073,2055 5073,2351 5233,2351 5227,2058 5572,2061 5563,2661 4798,2653 4798,2345 4748,2336 4748,2203 4824,2200',
    center: { x: 5184, y: 2418 },
    description: 'Gedung besar di bawah lapangan olahraga pada peta ini menjadi pusat kegiatan FKIP. Mahasiswa calon guru mempelajari metode pembelajaran dan berlatih mengajar.',
    hours: weekday,
    facilities: ['Ruang kuliah', 'Laboratorium microteaching', 'Ruang dosen', 'Sekretariat fakultas'],
  },
]

// FKOM survey in the 1600 × 1300 control view. Keep the courtyard clear.
function trace(roof: string) {
  return roof.split(' ').map(pair => {
    const [x, y] = pair.split(',').map(Number)
    const point = onPlan(x, y)
    return point.x + ',' + point.y
  }).join(' ')
}

// Approximate equal-area sections of one roof, ordered from Jalan Pramuka.
// Adjacent sections share the same two endpoints.
export const studentRoofCenter = onPlan(521, 338)

// Each pair joins the back and front eaves of the laboratory wing.
// The shared vertices ensure that the six rooms meet without gaps.
const divisions = [
  ['556,424', '499,578'],
  ['646,448', '590,606'],
  ['727,470', '681,633'],
  ['798,565', '773,661'],
  ['913,533', '864,689'],
  ['1001,561', '955,716'],
  ['1089,589', '1046,744'],
]
const labRooms = [
  ['fotografi', 'Fotografi', 572, 517, 'Teknik pengambilan gambar dan pencahayaan'],
  ['gambar', 'Gambar', 662, 541, 'Latihan menggambar dan komposisi visual'],
  ['rpl', 'RPL', 741, 582, 'Rekayasa Perangkat Lunak (RPL)'],
  ['multimedia', 'Multimedia', 849, 609, 'Pengolahan audio, gambar, dan video'],
  ['aplikasi', 'Aplikasi', 932, 625, 'Praktikum penggunaan aplikasi'],
  ['pemrograman', 'Pemrograman', 1023, 653, 'Penulisan dan pengujian program'],
] as const

export const laboratories: Building[] = labRooms.map(([key, label, x, y, activity], i) => {
  const [left, bottomLeft] = divisions[i]
  const [right, bottomRight] = divisions[i + 1]
  // RPL and Multimedia follow the inset edges of the assistant room.
  const extra = key === 'rpl' ? ['750,548'] : key === 'multimedia' ? ['890,526'] : []
  const boundary = [left, ...extra, right, bottomRight, bottomLeft]
  if (i === 0) boundary.push('516,481')
  return {
    id: 'lab-' + key, campus: 2, name: 'Lab ' + label, label,
    category: 'Laboratorium', points: trace(boundary.join(' ')), center: onPlan(x, y),
    description: `Lab ${label} berada di deretan laboratorium FKOM yang menghadap lapangan Kampus 2. Pada orientasi awal peta, ruang ini berada di urutan ke-${i + 1} dari kiri.`,
    hours: 'Belum dikonfirmasi', facilities: [activity],
  }
})
export const assistantRoom: Building = {
  id: 'aslab', campus: 2, name: 'Ruang ASLAB (Asisten Laboratorium)', label: 'ASLAB',
  category: 'Laboratorium',
  points: trace('727,470 748,416 882,458 890,526 798,565 750,548'),
  center: onPlan(808, 484),
  description: 'Ruang Asisten Laboratorium FKOM berada di bagian tengah gedung yang menjorok ke arah Jalan Pramuka, di antara Lab RPL dan Lab Multimedia.',
  hours: 'Belum dikonfirmasi', facilities: ['Ruang asisten laboratorium'],
}

export const pramuka: Building[] = [
  {
    id: 'fkom', campus: 2,
    name: 'Fakultas Ilmu Komputer (FKOM)',
    label: 'FKOM',
    category: 'Fakultas',
    points: trace('376,751 1107,974 1007,1080 841,1034 811,1117 678,1076 701,995 335,880'),
    otherRoofs: [
      trace('433,384 476,441 520,433 481,570 530,593 587,611 524,793 376,751 346,837 246,776'),
      trace('1094,624 1159,657 1214,676 1107,974 869,895 936,711 1046,744'),
    ],
    center: onPlan(750, 940),
    description: 'Kampus 2 Universitas Kuningan berada di Jl. Pramuka No. 67, Purwawinangun. Gedung FKOM mengelilingi lapangan tengah, dengan pintu masuk menghadap Jalan Pramuka.',
    hours: 'Layanan admisi · Senin–Sabtu · 08.00–16.00 WIB',
    facilities: ['Ruang kuliah', ...laboratories.map(room => room.name), assistantRoom.name],
  },
  ...laboratories,
  assistantRoom,
  {
    id: 'ukm-timbal', campus: 2, roofSection: -1,
    name: 'Sekretariat UKM Timbal',
    label: 'UKM Timbal',
    category: 'Fasilitas Umum',
    points: trace('499,233 615,267 592,327 474,291'),
    center: onPlan(545, 280),
    description: 'Sekretariat UKM Timbal berada di sisi gedung FKOM yang paling dekat dengan Jalan Pramuka, di sebelah ruang BEM.',
    hours: 'Belum dikonfirmasi',
    facilities: ['Ruang sekretariat UKM Timbal'],
  },
  {
    id: 'bem-fkom', campus: 2, roofSection: 0,
    name: 'Sekretariat BEM FKOM',
    label: 'BEM',
    category: 'Fasilitas Umum',
    points: trace('474,291 592,327 570,386 449,347'),
    center: studentRoofCenter,
    description: 'Sekretariat Badan Eksekutif Mahasiswa FKOM berada di antara kantin dan ruang UKM Timbal.',
    hours: 'Belum dikonfirmasi',
    facilities: ['Ruang sekretariat BEM'],
  },
  {
    id: 'kantin-fkom', campus: 2, roofSection: 1,
    name: 'Kantin FKOM',
    label: 'Kantin',
    category: 'Fasilitas Umum',
    points: trace('449,347 570,386 556,424 476,441 433,384'),
    center: onPlan(499, 395),
    description: 'Kantin FKOM berada di sisi gedung yang menghadap ke dalam kampus, bersebelahan dengan ruang BEM.',
    hours: 'Belum dikonfirmasi',
    facilities: ['Area makan dan minum'],
  },
  {
    id: 'perpustakaan-fkom', campus: 2,
    name: 'Perpustakaan FKOM',
    label: 'Perpustakaan',
    category: 'Fasilitas Umum',
    points: trace('1168,438 1284,477 1214,676 1159,657 1094,624'),
    center: onPlan(1190, 551),
    description: 'Perpustakaan FKOM berada di gedung depan sebelah kanan pada peta, dekat pintu masuk Kampus 2 di Jalan Pramuka.',
    hours: 'Belum dikonfirmasi',
    facilities: ['Ruang baca', 'Koleksi buku dan referensi'],
  },
  {
    id: 'lapangan-fkom', campus: 2,
    name: 'Lapangan Kampus 2',
    label: 'Lapangan',
    category: 'Olahraga',
    points: trace('627,623 927,718 875,847 584,751'),
    center: onPlan(755, 734),
    description: 'Lapangan terbuka di tengah kompleks Fakultas Ilmu Komputer, di antara dua sayap gedung Kampus 2.',
    hours: daily,
    facilities: ['Lapangan olahraga', 'Area kegiatan mahasiswa'],
  },
]

export const sitesByCampus = { 1: buildings, 2: pramuka }
export const allLocations = [...buildings, ...pramuka]

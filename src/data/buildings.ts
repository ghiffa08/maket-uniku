import { onPlan, type Campus } from './geo'

export const categories = ['Administrasi', 'Fakultas', 'Laboratorium', 'Ruang Kelas', 'Fasilitas Umum', 'Olahraga'] as const
export type Category = typeof categories[number]
export type Filter = Category | 'Semua'
export type Point = { x: number; y: number }

export type Building = {
  campus?: Campus
  floor?: 1 | 'G'
  classroomBay?: number
  singleStorey?: boolean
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

export function floorLabel(building: Building) {
  if (building.id === 'parkir-fkom') return 'Ground · Basement'
  return building.floor === 'G' ? 'Ground' : building.floor ? `Lantai ${building.floor}` : ''
}

export function outlines(building: Building) {
  return [building.points, ...(building.otherRoofs ?? [])]
}

// Ordered by tour stop. Roof traces on the georeferenced SVG grid in geo.ts.
const weekday = 'Senin–Jumat · 08.00–16.00 WIB'
const fkomHours = 'Senin–Sabtu · 08.00–16.00 WIB'
const lectureHours = 'Senin–Sabtu · 07.30–17.00 WIB'
const daily = 'Setiap hari · 06.00–18.00 WIB'

export const buildings: Building[] = [
  {
    id: 'rektorat',
    name: 'Gedung Rektorat',
    label: 'Gedung Rektorat',
    category: 'Administrasi',
    points: '3342,1243 3719,1246 3728,1545 3893,1559 3905,1864 3748,1864 3742,1594 3716,1594 3719,1783 3678,1783 3678,1902 3504,1902 3502,1788 3522,1788 3522,1559 3490,1559 3490,1849 3322,1852 3325,1554 3359,1554 3359,1527 3342,1527',
    center: { x: 3618, y: 1551 },
    description: 'Pusat pimpinan dan layanan administrasi Universitas Kuningan (UNIKU) di Kampus I Cijoho. Gedung ini melayani administrasi akademik, kemahasiswaan, keuangan, kerja sama, serta penelitian dan pengabdian masyarakat.',
    hours: weekday,
    facilities: [
      'Ruang Rektor & Wakil Rektor',
      'Biro Administrasi Akademik, Kemahasiswaan & Kerja Sama (BAAK)',
      'Biro Administrasi Umum & Keuangan (BAUK)',
      'Lembaga Penelitian & Pengabdian kepada Masyarakat (LPPM)',
      'Ruang Sidang Senat & Layanan Informasi Akademik',
    ],
  },
  {
    id: 'taman',
    name: 'Taman Literasi',
    label: 'Taman Literasi',
    category: 'Fasilitas Umum',
    points: '3458,1139 3748,1165 3751,1240 3458,1234',
    center: { x: 3600, y: 1188 },
    description: 'Ruang terbuka hijau di belakang Gedung Rektorat yang difungsikan sebagai taman baca, area diskusi kelompok, dan kegiatan literasi luar ruang sivitas akademika UNIKU.',
    hours: daily,
    facilities: ['Area baca & diskusi terbuka', 'Bangku taman & jalur pedestrian teduh', 'Akses jaringan Wi-Fi kampus'],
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
    description: 'Kantong parkir terpadu dua zona di utara Taman Literasi untuk kendaraan roda empat dan sepeda motor dosen, tenaga kependidikan, mahasiswa, serta tamu Kampus I.',
    hours: 'Senin–Sabtu · 06.00–21.00 WIB',
    facilities: ['Zona parkir mobil dosen & tamu', 'Zona parkir sepeda motor mahasiswa', 'Jalur sirkulasi keluar-masuk kendaraan'],
  },
  {
    id: 'pascasarjana',
    name: 'Sekolah Pascasarjana (SPs)',
    label: 'Pascasarjana',
    category: 'Fakultas',
    points: '2922,1118 3081,1118 3093,2073 2655,2067 2658,1919 2916,1925',
    center: { x: 2997, y: 1745 },
    description: 'Gedung Sekolah Pascasarjana Universitas Kuningan yang menyelenggarakan pendidikan jenjang Magister (S2) multidisiplin, bimbingan riset, seminar proposal, dan ujian sidang tesis.',
    hours: 'Senin–Sabtu · 08.00–16.30 WIB',
    facilities: [
      'S2 Magister Pendidikan Ekonomi (Terakreditasi Unggul)',
      'S2 Magister Manajemen (Terakreditasi Baik Sekali)',
      'S2 Magister Pendidikan Biologi (Terakreditasi Baik Sekali)',
      'S2 Magister Pendidikan Dasar',
      'Ruang Sidang Tesis, Seminar & Sekretariat Pascasarjana',
    ],
  },
  {
    id: 'perpustakaan',
    name: 'Perpustakaan Kahari Prawirasujasa',
    label: 'Perpustakaan Kahari',
    category: 'Fasilitas Umum',
    points: '2710,2162 3055,2160 3061,2293 3142,2308 3139,2389 3064,2403 3061,2502 2707,2502',
    center: { x: 2898, y: 2334 },
    description: 'UPT Perpustakaan Pusat UNIKU berlantai dua yang dinamai untuk menghormati tokoh perintis dan mantan Rektor UNIKU, Drs. H. Kahari Prawirasujasa, M.Pd. Terintegrasi dengan katalog digital SIPUS dan portal lib.uniku.ac.id.',
    hours: weekday,
    facilities: [
      'Layanan sirkulasi & katalog daring OPAC (SIPUS)',
      'Repositori skripsi, tesis, laporan riset & jurnal ilmiah',
      'Koleksi buku teks perkuliahan, referensi & sastra',
      'Ruang baca tenang, meja diskusi & akses e-resources',
    ],
  },
  {
    id: 'kantin',
    name: 'Kantin Kampus',
    label: 'Kantin',
    category: 'Fasilitas Umum',
    points: '2611,2563 2974,2571 3087,2609 3098,2763 2565,2783',
    center: { x: 2837, y: 2679 },
    description: 'Sentra kuliner Kampus I Cijoho di samping UPT Perpustakaan yang menyediakan beragam gerai makanan harian, minuman, dan ruang makan komunal bagi sivitas akademika.',
    hours: 'Senin–Sabtu · 07.00–17.00 WIB',
    facilities: ['Gerai makanan harian & kuliner lokal', 'Kedai minuman & kudapan', 'Area makan komunal & wastafel'],
  },
  {
    id: 'atm',
    name: 'ATM',
    label: 'ATM',
    category: 'Fasilitas Umum',
    points: '3127,2763 3148,2714 3243,2705 3267,2682 3319,2682 3313,2763',
    center: { x: 3246, y: 2731 },
    description: 'Gerai Anjungan Tunai Mandiri di dekat gerbang utama Kampus I Jl. Cut Nyak Dhien untuk layanan tarik tunai dan transaksi perbankan mahasiswa maupun masyarakat umum.',
    hours: 'Setiap hari · 06.00–22.00 WIB',
    facilities: ['Mesin ATM perbankan', 'Layanan tarik tunai, transfer & pembayaran'],
  },
  {
    id: 'pos-satpam',
    name: 'Pos Satpam',
    label: 'Pos Satpam',
    category: 'Fasilitas Umum',
    points: '3328,2673 3507,2664 3493,2728 3374,2728 3342,2748 3325,2737',
    center: { x: 3423, y: 2708 },
    description: 'Pos satuan pengamanan utama di pintu masuk Kampus I Cijoho yang bertugas mengatur lalu lintas gerbang, menerima tamu, serta menjaga ketertiban kampus sepanjang hari.',
    hours: 'Setiap hari · 24 jam',
    facilities: ['Pos penjagaan keamanan 24 jam', 'Layanan informasi arah & penerimaan tamu', 'Pengawasan akses keluar-masuk gerbang utama'],
  },
  {
    id: 'yayasan',
    name: 'Gedung Yayasan Pendidikan Sang Adipati Kuningan',
    label: 'Yayasan Sang Adipati',
    category: 'Administrasi',
    points: '3136,2809 3293,2806 3319,2896 3339,2896 3339,3006 3304,3030 3307,3105 3139,3105',
    otherRoofs: [
      '3330,2780 3502,2777 3504,2879 3336,2882',
    ],
    center: { x: 3223, y: 2969 },
    description: 'Kantor pusat Yayasan Pendidikan Sang Adipati Kuningan (YPSAK) selaku badan penyelenggara Universitas Kuningan yang membina tata kelola kelembagaan dan pengembangan infrastruktur kampus.',
    hours: weekday,
    facilities: ['Ruang Pembina, Pengurus & Pengawas YPSAK', 'Sekretariat & administrasi yayasan', 'Ruang rapat kelembagaan'],
  },
  {
    id: 'masjid',
    name: "Masjid Daarul Muta'alimiin",
    label: "Masjid Daarul Muta'alimiin",
    category: 'Fasilitas Umum',
    points: '4209,2157 4258,2157 4258,2102 4441,2104 4444,2157 4537,2160 4537,2435 4432,2435 4430,2487 4293,2487 4284,2432 4212,2424',
    center: { x: 4366, y: 2305 },
    description: "Masjid kampus di jantung Kampus I Cijoho yang menjadi pusat ibadah salat berjemaah, salat Jumat, kajian Islam ilmiah, peringatan hari besar Islam, serta pembinaan LDK Al-Kahfi UNIKU.",
    hours: 'Setiap hari · 04.00–21.00 WIB',
    facilities: ['Ruang salat utama & serambi masjid', 'Area salat jemaah putri', 'Tempat wudu pria & wanita', 'Pusat kajian & kegiatan DKM'],
  },
  {
    id: 'student-center',
    name: 'Gedung Student Center Iman Hidayat',
    label: 'Student Center',
    category: 'Fasilitas Umum',
    points: '4226,1339 4635,1348 4624,1466 4667,1507 4659,1687 4618,1710 4615,1806 4485,1803 4479,1875 4314,1872 4302,1803 4250,1803 4247,1716 4206,1684 4206,1507 4232,1481',
    center: { x: 4427, y: 1614 },
    description: 'Auditorium utama Universitas Kuningan (SC Iman Hidayat) yang menjadi lokasi prosesi wisuda, sidang terbuka senat, pengenalan kehidupan kampus (PKKMB), seminar nasional, dan pergelaran seni mahasiswa.',
    hours: 'Senin–Sabtu · 08.00–17.00 WIB (sesuai jadwal acara)',
    facilities: ['Auditorium serbaguna berkapasitas besar', 'Panggung utama, tata suara & pencahayaan', 'Ruang transit VIP & sekretariat kepanitiaan'],
  },
  {
    id: 'lapangan-ukm',
    name: 'Lapangan Basket UKM',
    label: 'Lapangan UKM',
    category: 'Olahraga',
    points: '4241,1156 4569,1156 4574,1342 4238,1336',
    center: { x: 4403, y: 1246 },
    description: 'Lapangan olahraga terbuka di tengah kompleks Sekretariat UKM belakang Student Center Iman Hidayat yang aktif digunakan untuk latihan UKM Bola Basket, bela diri, dan apel kegiatan kemahasiswaan.',
    hours: daily,
    facilities: ['Lapangan bola basket outdoor', 'Ring basket standar', 'Pelataran latihan bersama UKM'],
  },
  {
    id: 'ukm',
    name: 'Sekretariat UKM',
    label: 'Sekretariat UKM',
    category: 'Fasilitas Umum',
    points: '4163,1339 4168,1116 4241,1072 4586,1072 4670,1095 4670,1350 4574,1342 4569,1156 4241,1156 4238,1336',
    center: { x: 4586, y: 1121 },
    description: 'Kompleks sekretariat Unit Kegiatan Mahasiswa (UKM) tingkat universitas yang mengelilingi lapangan belakang Student Center sebagai pusat kaderisasi, rapat organisasi, dan pengembangan minat-bakat.',
    hours: 'Senin–Sabtu · 08.00–20.00 WIB',
    facilities: [
      'UKM Olahraga & Bela Diri (Bola Basket, BKC, Hikmatul Iman)',
      'UKM Seni & Budaya (Paduan Suara Mahasiswa, Dapur Sastra)',
      'Menwa Mahawarman, Pramuka, Mapala, KSR PMI & Korps Protokoler (KPM)',
      'LDK Al-Kahfi, KOPMA, ForSESy & Pers Mahasiswa',
    ],
  },
  {
    id: 'digicorner',
    name: 'Digicorner',
    label: 'Digicorner',
    category: 'Fasilitas Umum',
    points: '4058,704 4113,695 4253,718 4250,826 4067,828',
    center: { x: 4154, y: 773 },
    description: 'Digicorner Galeri Wirausaha Mahasiswa yang dikelola Kantor Pusat Pengembangan Kewirausahaan (KP2K) UNIKU sebagai ruang inkubasi bisnis, kolaborasi kreatif, dan galeri produk wirausaha mahasiswa.',
    hours: weekday,
    facilities: ['Galeri produk wirausaha mahasiswa (KP2K)', 'Ruang inkubasi bisnis & diskusi kreatif', 'Akses internet & pojok literasi digital'],
  },
  {
    id: 'kehutanan',
    name: 'Fakultas Kehutanan dan Lingkungan (FHUT)',
    label: 'Kehutanan',
    category: 'Fakultas',
    points: '4145,164 4308,170 4577,205 4574,304 4279,298 4273,599 4142,585 4148,443 4096,437 4096,350 4151,333',
    center: { x: 4215, y: 391 },
    description: 'Gedung Fakultas Kehutanan dan Lingkungan UNIKU yang menyelenggarakan pendidikan serta riset pengelolaan ekosistem hutan lestari, silvikultur, konservasi alam, dan ilmu lingkungan hidup.',
    hours: weekday,
    facilities: [
      'S1 Kehutanan (Terakreditasi Baik Sekali)',
      'S1 Ilmu Lingkungan',
      'Laboratorium Silvikultur & Laboratorium Lingkungan Hidup',
      'Studio Analisis Data dan Informasi Spasial (GIS)',
    ],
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
    description: 'Kompleks tiga gedung perkuliahan Fakultas Ekonomi dan Bisnis UNIKU yang mengembangkan keilmuan manajemen bisnis, akuntansi keuangan, kewirausahaan, pasar modal, dan ekonomi digital.',
    hours: weekday,
    facilities: [
      'S1 Manajemen & S1 Akuntansi',
      'S1 Bisnis Digital',
      'Lab Komputer Manajemen & Lab Komputer Akuntansi',
      'Lab Multimedia Bisnis Digital & Galeri Investasi',
    ],
  },
  {
    id: 'hukum',
    name: 'Fakultas Hukum',
    label: 'Hukum',
    category: 'Fakultas',
    points: '4830,1406 5065,1414 5065,1887 4792,1893 4795,1582 4827,1568',
    center: { x: 4946, y: 1655 },
    description: 'Gedung Fakultas Hukum (FH) Universitas Kuningan yang menyelenggarakan pendidikan hukum jenjang sarjana serta kemahiran praktik peradilan, penyusunan kontrak, dan konsultasi bantuan hukum.',
    hours: weekday,
    facilities: [
      'S1 Ilmu Hukum (Terakreditasi Baik Sekali) & S2 Magister Hukum',
      'Laboratorium Hukum & Ruang Praktik Peradilan Semu (Moot Court)',
      'Klinik & Biro Konsultasi Bantuan Hukum',
      'Ruang Kuliah & Sekretariat Fakultas Hukum',
    ],
  },
  {
    id: 'lapangan',
    name: 'Lapangan Olahraga & Student Area',
    label: 'Lapangan',
    category: 'Olahraga',
    points: '5068,1417 5381,1423 5389,1870 5070,1878',
    center: { x: 5227, y: 1655 },
    description: 'Gelanggang olahraga terbuka dengan dua lapangan berdampingan di antara Fakultas Hukum dan kompleks FEB yang digunakan untuk pertandingan antarfakultas, latihan bola basket/voli, dan ruang komunal mahasiswa.',
    hours: daily,
    facilities: ['Dua lapangan olahraga multifungsi (basket & voli)', 'Area berkumpul mahasiswa di tepi lapangan', 'Arena turnamen olahraga antarfakultas'],
  },
  {
    id: 'fkip',
    name: 'Fakultas Keguruan dan Ilmu Pendidikan (FKIP)',
    label: 'FKIP',
    category: 'Fakultas',
    points: '4830,2055 5073,2055 5073,2351 5233,2351 5227,2058 5572,2061 5563,2661 4798,2653 4798,2345 4748,2336 4748,2203 4824,2200',
    center: { x: 5184, y: 2418 },
    description: 'Pusat pendidikan calon guru dan tenaga kependidikan Universitas Kuningan di zona timur Kampus I yang menaungi enam program studi sarjana kependidikan serta Program Pendidikan Profesi Guru (PPG).',
    hours: weekday,
    facilities: [
      'S1 Pend. Bahasa & Sastra Indonesia, Pend. Bahasa Inggris & Pend. Ekonomi',
      'S1 Pend. Biologi, Pend. Matematika & Pend. Guru Sekolah Dasar (PGSD)',
      'Program Pendidikan Profesi Guru (PPG)',
      'Laboratorium Microteaching, Laboratorium Bahasa & Biologi',
    ],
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

// Shared eaves within each bank of three rooms. The roof between the banks
// belongs to FKOM, separate from both the labs and the projecting ASLAB room.
const labBanks = [
  [
    ['556,424', '499,578'],
    ['613,439', '560,596'],
    ['670,455', '620,615'],
    ['727,470', '681,633'],
  ],
  [
    ['890,526', '864,689'],
    ['956,547', '925,707'],
    ['1023,568', '985,726'],
    ['1089,589', '1046,744'],
  ],
]
const labRooms = [
  ['fotografi', 'Fotografi', 567, 510,
    'Studio & laboratorium praktikum fotografi Prodi DKV FKOM untuk latihan teknik pencahayaan, komposisi, dan pemotretan studio.',
    ['Studio fotografi & pencahayaan', 'Praktikum pemotretan & produksi visual DKV']],
  ['gambar', 'Gambar', 626, 530,
    'Laboratorium gambar Prodi DKV FKOM untuk praktikum sketsa, ilustrasi, tipografi, dan perancangan komposisi visual.',
    ['Meja gambar & ruang studio ilustrasi', 'Praktikum sketsa & desain komunikasi visual']],
  ['rpl', 'RPL', 686, 549,
    'Laboratorium Rekayasa Perangkat Lunak FKOM untuk praktikum analisis sistem, pemodelan perangkat lunak, basis data, dan pengembangan aplikasi.',
    ['Komputer praktikum rekayasa perangkat lunak', 'Pengembangan sistem informasi & basis data']],
  ['multimedia', 'Multimedia', 928, 628,
    'Laboratorium multimedia FKOM untuk praktikum pengolahan grafis, animasi, audio-video, dan desain antarmuka interaktif.',
    ['Workstation grafis & penyuntingan audio-video', 'Praktikum animasi & media interaktif']],
  ['aplikasi', 'Aplikasi', 988, 647,
    'Laboratorium aplikasi komputer FKOM untuk praktikum perangkat lunak perkantoran, sistem informasi bisnis, dan komputasi terapan.',
    ['Komputer praktikum aplikasi terapan', 'Praktikum sistem informasi & komputasi']],
  ['pemrograman', 'Pemrograman', 1048, 667,
    'Laboratorium pemrograman FKOM untuk praktikum algoritma, struktur data, pemrograman web, mobile, dan pengujian perangkat lunak.',
    ['Komputer praktikum pemrograman', 'Pengembangan web, mobile & kecerdasan buatan']],
] as const

export const laboratories: Building[] = labRooms.map(([key, label, x, y, desc, facilities], i) => {
  const bank = labBanks[Math.floor(i / 3)]
  const [left, bottomLeft] = bank[i % 3]
  const [right, bottomRight] = bank[i % 3 + 1]
  const boundary = [left, right, bottomRight]
  // Follow the corners where the two courtyard buildings meet the labs.
  if (key === 'gambar') boundary.push('587,605')
  if (key === 'aplikasi') boundary.push('936,711')
  boundary.push(bottomLeft)
  if (key === 'fotografi') boundary.push('516,481')
  return {
    id: 'lab-' + key, campus: 2, floor: 1, name: 'Lab ' + label, label,
    category: 'Laboratorium', points: trace(boundary.join(' ')), center: onPlan(x, y),
    description: `${desc} Terletak di Lantai 1 deretan ${i < 3 ? 'kanan' : 'kiri'} dari arah Jalan Pramuka.`,
    hours: fkomHours, facilities: [...facilities],
  }
})
export const assistantRoom: Building = {
  id: 'aslab', campus: 2, floor: 1, name: 'Ruang ASLAB (Asisten Laboratorium)', label: 'ASLAB',
  category: 'Laboratorium',
  points: trace('727,470 748,416 882,458 890,526 798,565 750,548'),
  center: onPlan(808, 484),
  description: 'Ruang kerja dan koordinasi Asisten Laboratorium FKOM UNIKU di Lantai 1 sisi depan, menghadap selasar di antara dua deret laboratorium komputasi.',
  hours: fkomHours, facilities: ['Koordinasi jadwal & layanan praktikum', 'Pemeliharaan perangkat laboratorium komputer', 'Bimbingan praktikum mahasiswa'],
}

// Split the surveyed rear roof at shared front/back eaves. Keep its original
// intermediate corners where it borders the courtyard and the side wings.
const classroomBays = [
  ['A', 'L', '1010,942 1107,974 1007,1080 917,1055', 1010, 1008],
  ['B', 'K', '913,910 986,934 1010,942 917,1055 841,1034 827,1030', 918, 981],
  ['C', 'J', '816,879 869,895 913,910 827,1030 738,1005', 824, 953],
  ['D', 'I', '718,850 816,879 738,1005 648,978', 730, 928],
  ['E', 'H', '621,822 718,850 648,978 600,963 558,950', 636, 900],
  ['F', 'G', '524,793 621,822 558,950 468,922', 543, 872],
] as const

// Each pair shares the same surveyed footprint. Bays run from left to right when facing FKOM from the front.
type Classroom = Building & { classroomBay: number }
function classroomRow(floor: 1 | 'G'): Classroom[] {
  return classroomBays.map(([upper, ground, points, x, y], classroomBay): Classroom => {
    const upstairs = floor === 1
    const letter = upstairs ? upper : ground
    const position = upstairs ? `di atas Kelas ${ground}` : `di bawah Kelas ${upper}`
    return {
      id: 'kelas-' + letter.toLowerCase(), campus: 2, floor, classroomBay,
      name: 'Ruang Kelas ' + letter, label: 'Kelas ' + letter, category: 'Ruang Kelas',
      points: trace(points), center: onPlan(x, y),
      description: `Ruang Kelas ${letter} berada di ${upstairs ? 'Lantai 1' : 'Ground'} gedung belakang FKOM UNIKU, tepat ${position}, menghadap lapangan tengah kampus.`,
      hours: lectureHours, facilities: ['Ruang perkuliahan reguler FKOM', 'Proyektor, layar & papan tulis', 'Pendingin ruangan & akses Wi-Fi kampus'],
    }
  })
}

export const classrooms = [...classroomRow(1), ...classroomRow('G').reverse()]

// The two secretariats together span exactly the width of the small
// building opposite them. Each pair of rooms shares one vertical bay.
const secretariatInfo: Record<string, [string, string[]]> = {
  'HIMA DKV': [
    'Sekretariat Himpunan Mahasiswa Desain Komunikasi Visual (HIMA DKV) FKOM UNIKU sebagai pusat kegiatan pameran karya, lokakarya desain, dan organisasi mahasiswa DKV.',
    ['Sekretariat HIMA DKV FKOM UNIKU', 'Ruang rapat & koordinasi pameran karya visual'],
  ],
  'HIMA SI': [
    'Sekretariat Himpunan Mahasiswa Sistem Informasi (HIMA SI) FKOM UNIKU untuk kegiatan keilmuan sistem informasi, seminar, dan kaderisasi mahasiswa.',
    ['Sekretariat HIMA SI FKOM UNIKU', 'Ruang rapat & pusat kegiatan mahasiswa Sistem Informasi'],
  ],
  PBK: [
    'Sekretariat Paguyuban Barudak Komputer (PBK) FKOM UNIKU, organisasi kemahasiswaan yang aktif dalam pengembangan keterampilan komputer, pengabdian masyarakat, dan kunjungan industri.',
    ['Sekretariat UKM Paguyuban Barudak Komputer (PBK)', 'Ruang diskusi teknologi, pelatihan & pengabdian masyarakat'],
  ],
  'HIMA TI': [
    'Sekretariat Himpunan Mahasiswa Teknik Informatika (HIMA TI) FKOM UNIKU untuk koordinasi kegiatan akademik, kompetisi pemrograman, dan organisasi mahasiswa Teknik Informatika.',
    ['Sekretariat HIMA TI FKOM UNIKU', 'Ruang rapat & kegiatan mahasiswa Teknik Informatika'],
  ],
}
const secretariatBays = [
  ['HIMA DKV', 'HIMA SI', '438,768 481,780 432,910 396,899', 437, 839],
  ['PBK', 'HIMA TI', '481,780 524,793 468,922 432,910', 476, 851],
] as const
export const secretariats = secretariatBays.flatMap(([upper, ground, points, x, y], bay) =>
  ([1, 'G'] as const).map(floor => {
    const label = floor === 1 ? upper : ground
    const relation = floor === 1 ? `di atas Sekretariat ${ground}` : `di bawah Sekretariat ${upper}`
    const [detail, facilities] = secretariatInfo[label]
    return {
      id: 'sekre-' + label.toLowerCase().replace(' ', '-'), campus: 2, floor, bay,
      category: 'Fasilitas Umum', name: 'Sekretariat ' + label, label,
      points: trace(points), center: onPlan(x, y),
      description: `${detail} Berada di ujung kanan gedung belakang FKOM, ${relation}, bersebelahan dengan Kelas ${floor === 1 ? 'F' : 'G'}.`,
      hours: 'Senin–Sabtu · 08.00–17.00 WIB', facilities,
    } satisfies Building & { bay: number }
  })
)

// From the library towards the rear classrooms. The hall is the longest.
const facilityBays = [
  ['aula', 'Aula', '1094,624 1159,657 1214,676 1155,840 1028,801 1046,744', 1110, 745,
    'Aula serbaguna di sayap kiri Ground FKOM sebelah perpustakaan yang digunakan untuk kuliah umum, seminar, pameran inovasi (FKOM Tech Expo), dan kegiatan kemahasiswaan.',
    fkomHours, ['Ruang seminar & kuliah umum', 'Pameran inovasi mahasiswa & acara fakultas', 'Tata suara & proyektor presentasi']],
  ['wc', 'WC', '1028,801 1155,840 1137,891 1014,847 1022,820', 1083, 845,
    'Fasilitas toilet umum di sayap kiri Ground FKOM yang berada di antara Aula dan Mushola.',
    'Senin–Sabtu · 06.30–18.00 WIB', ['Toilet pria & wanita', 'Wastafel & area sanitasi']],
  ['mushola', 'Mushola', '1014,847 1137,891 1107,974 986,934 997,899', 1058, 921,
    'Musala Kampus II FKOM di sayap kiri Ground dekat deretan kelas belakang untuk ibadah salat harian mahasiswa, dosen, dan staf.',
    'Setiap hari · 05.00–20.00 WIB', ['Ruang salat berjemaah', 'Tempat wudu & perlengkapan salat']],
] as const
export const rightFacilities: Building[] = facilityBays.map(([key, label, points, x, y, description, hours, facilities]) => ({
  id: key + '-fkom', campus: 2, floor: 'G', singleStorey: true,
  category: 'Fasilitas Umum', name: label + ' FKOM', label,
  points: trace(points), center: onPlan(x, y), description,
  hours, facilities: [...facilities],
}))

// Single-storey block between the court and the hall. The outer corners
// also occur in the adjoining WC and prayer room traces.
export const courtRooms: Building[] = [
  {
    id: 'lab-teknik-sipil', campus: 2, floor: 'G', singleStorey: true,
    name: 'Lab Teknik Sipil', label: 'Lab Teknik Sipil', category: 'Laboratorium',
    points: trace('936,711 985,726 1046,744 1028,801 1022,820 909,785'),
    center: onPlan(978, 768),
    description: 'Laboratorium Program Studi S1 Teknik Sipil FKOM UNIKU di Ground sisi kiri lapangan untuk praktikum ilmu ukur tanah, mekanika bahan, dan pengujian material konstruksi.',
    hours: fkomHours, facilities: ['Perangkat praktikum & pengujian material Teknik Sipil', 'Ruang praktik struktur & ukur tanah'],
  },
  {
    id: 'kelas-m', campus: 2, floor: 'G', singleStorey: true,
    name: 'Ruang Kelas M', label: 'Kelas M', category: 'Ruang Kelas',
    points: trace('909,785 1022,820 1014,847 997,899 882,858'),
    center: onPlan(952, 843),
    description: 'Ruang perkuliahan di Ground FKOM yang berada di antara Lab Teknik Sipil dan Pantry di sisi kiri lapangan tengah.',
    hours: lectureHours, facilities: ['Ruang perkuliahan reguler FKOM', 'Proyektor, layar & papan tulis'],
  },
  {
    id: 'pantry-fkom', campus: 2, floor: 'G', singleStorey: true,
    name: 'Pantry FKOM', label: 'Pantry', category: 'Fasilitas Umum',
    points: trace('882,858 997,899 986,934 913,910 869,895'),
    center: onPlan(931, 898),
    description: 'Area pantry internal FKOM di sisi kiri lapangan, di antara Kelas M dan deretan kelas belakang, untuk penyiapan konsumsi dosen, staf, dan kegiatan rapat fakultas.',
    hours: fkomHours, facilities: ['Area penyiapan minuman & konsumsi', 'Dukungan logistik rapat & kegiatan fakultas'],
  },
]

// The outer wing above parking is open underneath. O starts at the rear, next to the
// F/G bay, and S ends at the canteen. Each boundary is shared by two rooms.
const sideBays = [
  ['O', '261,752 424,803 396,899 335,880 226,846', 325, 827],
  ['P', '303,659 457,708 438,768 424,803 261,752 274,720', 360, 729],
  ['Q', '346,568 488,613 457,708 303,659', 396, 636],
  ['R', '389,476 510,516 499,578 488,613 346,568', 434, 545],
  ['S', '433,384 476,441 556,424 516,481 510,516 389,476', 465, 462],
] as const
export const sideClassrooms: Building[] = sideBays.map(([letter, points, x, y]) => ({
  id: 'kelas-' + letter.toLowerCase(), campus: 2, floor: 1,
  name: 'Ruang Kelas ' + letter, label: 'Kelas ' + letter, category: 'Ruang Kelas',
  points: trace(points), center: onPlan(x, y),
  description: `Ruang Kelas ${letter} berada di Lantai 1 sayap kanan FKOM UNIKU di atas area parkir terbuka, berurutan dari Kelas O dekat deretan belakang hingga Kelas S dekat kantin.`,
  hours: lectureHours, facilities: ['Ruang perkuliahan reguler FKOM', 'Proyektor, layar & papan tulis', 'Pendingin ruangan & akses Wi-Fi kampus'],
}))

const parking: Building = {
  id: 'parkir-fkom', campus: 2, floor: 'G', category: 'Fasilitas Umum',
  name: 'Parkiran FKOM', label: 'Parkir',
  points: trace('433,384 476,441 556,424 516,481 499,578 438,768 396,899 335,880 226,846 274,720'),
  center: onPlan(406, 635),
  description: 'Area parkir teduh di bawah deretan Kelas O–S sayap kanan Kampus II FKOM yang terhubung langsung antara lantai Ground dan Basement.',
  hours: 'Senin–Sabtu · 06.30–21.00 WIB', facilities: ['Area parkir sepeda motor & mobil bawah gedung', 'Jalur akses terhubung Ground dan Basement'],
}

// Ground offices follow the same six bays as the laboratories above.
const officeBays = [
  ['dosen', 'Dosen', 'Dosen',
    'Ruang kerja bersama dan konsultasi akademik dosen Fakultas Ilmu Komputer Universitas Kuningan.',
    ['Ruang kerja dosen FKOM', 'Area bimbingan skripsi & konsultasi perwalian']],
  ['prodi-si', 'Prodi Sistem Informasi', 'Prodi SI',
    'Kantor Program Studi S1 Sistem Informasi (S.Kom.) FKOM UNIKU untuk layanan kurikulum, perwalian, dan administrasi mahasiswa.',
    ['Layanan Program Studi S1 Sistem Informasi', 'Konsultasi akademik, KRS & tugas akhir']],
  ['prodi-ti', 'Prodi Teknik Informatika', 'Prodi TI',
    'Kantor Program Studi S1 Teknik Informatika (S.Kom.) dan D3 Manajemen Informatika FKOM UNIKU untuk layanan akademik dan bimbingan studi.',
    ['Layanan Program Studi S1 Teknik Informatika', 'Koordinasi D3 Manajemen Informatika & tugas akhir']],
  ['tu', 'Tata Usaha', 'TU',
    'Bagian Tata Usaha FKOM UNIKU yang melayani surat-menyurat akademik, legalisasi dokumen, jadwal perkuliahan, dan administrasi umum fakultas.',
    ['Layanan surat keterangan & administrasi mahasiswa', 'Pengelolaan jadwal kuliah & arsip akademik']],
  ['wadek', 'Wakil Dekan', 'Wadek',
    'Ruang kerja Wakil Dekan FKOM UNIKU bidang akademik, administrasi umum, keuangan, dan kemahasiswaan.',
    ['Ruang kerja Wakil Dekan I & II FKOM', 'Layanan koordinasi akademik & kemahasiswaan']],
  ['dekan', 'Dekan', 'Dekan',
    'Ruang kerja Dekan Fakultas Ilmu Komputer Universitas Kuningan untuk pimpinan fakultas, rapat koordinasi, dan penerimaan tamu resmi.',
    ['Ruang kerja Dekan FKOM UNIKU', 'Ruang rapat pimpinan & kerja sama fakultas']],
] as const
export const offices: Building[] = officeBays.map(([key, title, label, desc, facilities], index) => {
  const lab = laboratories[index]
  return {
    id: 'kantor-' + key, campus: 2, floor: 'G', category: 'Administrasi',
    name: 'Ruang ' + title, label, points: lab.points, center: lab.center,
    description: `${desc} Berada di Ground FKOM tepat di bawah ${lab.name}.`,
    hours: fkomHours, facilities: [...facilities],
  }
})

// Single-storey block on the right side of the court, opposite courtRooms.
export const leftCourtRooms: Building[] = [
  {
    id: 'kantor-prodi-dkv', campus: 2, floor: 'G', singleStorey: true,
    name: 'Ruang Prodi DKV', label: 'Prodi DKV', category: 'Administrasi',
    points: trace('499,578 560,596 587,605 556,699 469,673'),
    center: onPlan(528, 639),
    description: 'Kantor Program Studi S1 Desain Komunikasi Visual (S.Ds.) FKOM UNIKU di Ground sisi kanan lapangan, berbatasan dengan deretan Ruang Dosen.',
    hours: fkomHours, facilities: ['Layanan Program Studi S1 Desain Komunikasi Visual (DKV)', 'Konsultasi kurikulum, studio & tugas akhir karya visual'],
  },
  {
    id: 'kantor-prodi-teknik-sipil', campus: 2, floor: 'G', singleStorey: true,
    name: 'Ruang Prodi Teknik Sipil', label: 'Prodi Teknik Sipil', category: 'Administrasi',
    points: trace('469,673 556,699 524,793 438,768'),
    center: onPlan(497, 733),
    description: 'Kantor Program Studi S1 Teknik Sipil (S.T.) FKOM UNIKU di Ground sisi kanan lapangan, di antara Ruang Prodi DKV dan deretan sekretariat himpunan.',
    hours: fkomHours, facilities: ['Layanan Program Studi S1 Teknik Sipil', 'Konsultasi akademik, praktikum & tugas akhir teknik sipil'],
  },
]

// Satellite and model show only one occupant where floors overlap.
export function onMappedFloor(b: Building, floor: 1 | 'G') {
  if (b.campus !== 2 || !b.floor) return true
  if (b.singleStorey) return true
  return b.floor === floor
}

export const pramuka: Building[] = [
  {
    id: 'fkom', campus: 2,
    name: 'Fakultas Ilmu Komputer (FKOM)',
    label: 'FKOM',
    category: 'Fakultas',
    points: trace('727,470 750,548 798,565 890,526 864,689 681,633'),
    center: onPlan(800, 610),
    description: 'Kampus II Universitas Kuningan di Jl. Pramuka No. 67, Purwawinangun yang menaungi Fakultas Ilmu Komputer (FKOM). Gedung mengelilingi lapangan tengah dengan gerbang utama menghadap Jalan Pramuka.',
    hours: fkomHours,
    facilities: [
      'S1 Teknik Informatika, S1 Sistem Informasi & D3 Manajemen Informatika',
      'S1 Desain Komunikasi Visual (DKV) & S1 Teknik Sipil',
      '6 Laboratorium Komputasi, Lab Teknik Sipil & Ruang ASLAB',
      'Ruang Kelas A–F & O–S (Lantai 1), Kelas G–M & Kantor Prodi (Ground)',
      'Perpustakaan, Aula, Mushola, Kantin & Parkiran Ground–Basement',
    ],
  },
  ...laboratories,
  assistantRoom,
  ...classrooms.filter(room => room.floor === 1),
  ...secretariats.filter(room => room.floor === 1),
  ...sideClassrooms,
  ...secretariats.filter(room => room.floor === 'G'),
  ...classrooms.filter(room => room.floor === 'G'),
  ...offices,
  ...leftCourtRooms,
  ...courtRooms,
  ...rightFacilities,
  parking,
  {
    id: 'ukm-timbal', campus: 2, floor: 'G', singleStorey: true, roofSection: -1,
    name: 'Sekretariat UKM Timbal',
    label: 'UKM Timbal',
    category: 'Fasilitas Umum',
    points: trace('499,233 615,267 592,327 474,291'),
    center: onPlan(545, 280),
    description: 'Sekretariat Mapala Timbal (Mahasiswa Pecinta Alam Tim Barudak Leuweung) FKOM UNIKU di sisi depan kanan dekat Jalan Pramuka, bergerak di bidang kepecintaalaman, konservasi lingkungan, dan mitigasi bencana.',
    hours: 'Senin–Sabtu · 08.00–17.00 WIB',
    facilities: ['Sekretariat Mapala Timbal FKOM UNIKU', 'Penyimpanan perlengkapan ekspedisi & kegiatan konservasi'],
  },
  {
    id: 'bem-fkom', campus: 2, floor: 'G', singleStorey: true, roofSection: 0,
    name: 'Sekretariat BEM FKOM',
    label: 'BEM',
    category: 'Fasilitas Umum',
    points: trace('474,291 592,327 570,386 449,347'),
    center: studentRoofCenter,
    description: 'Sekretariat Badan Eksekutif Mahasiswa (BEM) Fakultas Ilmu Komputer Universitas Kuningan, berada di antara Kantin FKOM dan Sekretariat Mapala Timbal.',
    hours: 'Senin–Sabtu · 08.00–17.00 WIB',
    facilities: ['Sekretariat BEM FKOM UNIKU', 'Ruang rapat & koordinasi kegiatan kemahasiswaan fakultas'],
  },
  {
    id: 'kantin-fkom', campus: 2, floor: 'G', singleStorey: true, roofSection: 1,
    name: 'Kantin FKOM',
    label: 'Kantin',
    category: 'Fasilitas Umum',
    points: trace('449,347 570,386 556,424 476,441 433,384'),
    center: onPlan(499, 395),
    description: 'Kantin Kampus II FKOM di sisi kanan dekat akses parkiran dan ruang BEM yang menyediakan makanan, minuman, dan ruang istirahat di sela jadwal kuliah maupun praktikum.',
    hours: 'Senin–Sabtu · 07.00–17.00 WIB',
    facilities: ['Gerai makanan & minuman', 'Area makan & istirahat mahasiswa'],
  },
  {
    id: 'perpustakaan-fkom', campus: 2, floor: 'G', singleStorey: true,
    name: 'Perpustakaan FKOM',
    label: 'Perpustakaan',
    category: 'Fasilitas Umum',
    points: trace('1168,438 1284,477 1214,676 1159,657 1094,624'),
    center: onPlan(1190, 551),
    description: 'Perpustakaan dan ruang baca Fakultas Ilmu Komputer di gedung depan sebelah kiri dekat gerbang Jalan Pramuka, menyimpan referensi bidang informatika, sistem informasi, DKV, teknik sipil, serta arsip skripsi.',
    hours: fkomHours,
    facilities: ['Koleksi buku teks informatika, DKV & teknik sipil', 'Arsip skripsi & laporan kerja praktik', 'Ruang baca tenang & meja diskusi'],
  },
  {
    id: 'lapangan-fkom', campus: 2,
    name: 'Lapangan Kampus 2',
    label: 'Lapangan',
    category: 'Olahraga',
    points: trace('627,623 927,718 875,847 584,751'),
    center: onPlan(755, 734),
    description: 'Lapangan olahraga terbuka di tengah kompleks Kampus II FKOM UNIKU yang digunakan untuk pertandingan futsal, senam, bazar, dan berbagai agenda kemahasiswaan.',
    hours: daily,
    facilities: ['Lapangan futsal & olahraga serbaguna', 'Pelataran kegiatan & bazar mahasiswa FKOM'],
  },
]

export const sitesByCampus = { 1: buildings, 2: pramuka }
export const allLocations = [...buildings, ...pramuka]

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
  ['fotografi', 'Fotografi', 567, 510, 'Teknik pengambilan gambar dan pencahayaan'],
  ['gambar', 'Gambar', 626, 530, 'Latihan menggambar dan komposisi visual'],
  ['rpl', 'RPL', 686, 549, 'Rekayasa Perangkat Lunak (RPL)'],
  ['multimedia', 'Multimedia', 928, 628, 'Pengolahan audio, gambar, dan video'],
  ['aplikasi', 'Aplikasi', 988, 647, 'Praktikum penggunaan aplikasi'],
  ['pemrograman', 'Pemrograman', 1048, 667, 'Penulisan dan pengujian program'],
] as const

export const laboratories: Building[] = labRooms.map(([key, label, x, y, activity], i) => {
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
    description: `Pada tampilan awal peta dari arah Jalan Pramuka, Lab ${label} berada di deretan ${i < 3 ? 'kanan' : 'kiri'} area terbuka beratap di depan Ruang ASLAB, urutan ke-${3 - i % 3} dari kiri dalam deretan tersebut.`,
    hours: 'Belum dikonfirmasi', facilities: [activity],
  }
})
export const assistantRoom: Building = {
  id: 'aslab', campus: 2, floor: 1, name: 'Ruang ASLAB (Asisten Laboratorium)', label: 'ASLAB',
  category: 'Laboratorium',
  points: trace('727,470 748,416 882,458 890,526 798,565 750,548'),
  center: onPlan(808, 484),
  description: 'Ruang Asisten Laboratorium FKOM menghadap area terbuka beratap di antara dua deret laboratorium, di sisi depan Kampus 2.',
  hours: 'Belum dikonfirmasi', facilities: ['Ruang asisten laboratorium'],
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
      description: `Ruang Kelas ${letter} berada di ${upstairs ? 'Lantai 1' : 'Ground'} gedung belakang FKOM, tepat ${position}. Gedung ini menghadap lapangan di seberang laboratorium.`,
      hours: 'Mengikuti jadwal perkuliahan', facilities: ['Ruang perkuliahan'],
    }
  })
}

export const classrooms = [...classroomRow(1), ...classroomRow('G').reverse()]

// The two secretariats together span exactly the width of the small
// building opposite them. Each pair of rooms shares one vertical bay.
const secretariatBays = [
  ['HIMA DKV', 'HIMA SI', '438,768 481,780 432,910 396,899', 437, 839],
  ['PBK', 'HIMA TI', '481,780 524,793 468,922 432,910', 476, 851],
] as const
export const secretariats = secretariatBays.flatMap(([upper, ground, points, x, y], bay) =>
  ([1, 'G'] as const).map(floor => {
    const label = floor === 1 ? upper : ground
    const relation = floor === 1 ? `di atas Sekretariat ${ground}` : `di bawah Sekretariat ${upper}`
    return {
      id: 'sekre-' + label.toLowerCase().replace(' ', '-'), campus: 2, floor, bay,
      category: 'Fasilitas Umum', name: 'Sekretariat ' + label, label,
      points: trace(points), center: onPlan(x, y),
      description: `Sekretariat ${label} berada di ujung kanan gedung belakang FKOM, ${relation}. Deretan sekretariat ini bersebelahan dengan Kelas ${floor === 1 ? 'F' : 'G'}.`,
      hours: 'Belum dikonfirmasi', facilities: ['Ruang kegiatan organisasi mahasiswa'],
    } satisfies Building & { bay: number }
  })
)

// From the library towards the rear classrooms. The hall is the longest.
const facilityBays = [
  ['aula', 'Aula', '1094,624 1159,657 1214,676 1155,840 1028,801 1046,744', 1110, 745,
    'Aula berada di sebelah perpustakaan dan menempati bagian terpanjang sayap kiri FKOM.', 'Ruang pertemuan dan kegiatan mahasiswa'],
  ['wc', 'WC', '1028,801 1155,840 1137,891 1014,847 1022,820', 1083, 845,
    'WC berada di antara aula dan musala di sayap kiri FKOM.', 'Toilet'],
  ['mushola', 'Mushola', '1014,847 1137,891 1107,974 986,934 997,899', 1058, 921,
    'Musala berada setelah WC dari arah perpustakaan, dekat gedung kelas di belakang FKOM.', 'Ruang salat'],
] as const
export const rightFacilities: Building[] = facilityBays.map(([key, label, points, x, y, description, facility]) => ({
  id: key + '-fkom', campus: 2, floor: 'G', singleStorey: true,
  category: 'Fasilitas Umum', name: label + ' FKOM', label,
  points: trace(points), center: onPlan(x, y), description,
  hours: 'Belum dikonfirmasi', facilities: [facility],
}))

// Single-storey block between the court and the hall. The outer corners
// also occur in the adjoining WC and prayer room traces.
export const courtRooms: Building[] = [
  {
    id: 'lab-teknik-sipil', campus: 2, floor: 'G', singleStorey: true,
    name: 'Lab Teknik Sipil', label: 'Lab Teknik Sipil', category: 'Laboratorium',
    points: trace('936,711 985,726 1046,744 1028,801 1022,820 909,785'),
    center: onPlan(978, 768),
    description: 'Laboratorium Teknik Sipil berada di Ground, di ujung gedung samping lapangan yang paling dekat dengan deretan ruang administrasi.',
    hours: 'Mengikuti jadwal praktikum', facilities: ['Ruang praktikum Teknik Sipil'],
  },
  {
    id: 'kelas-m', campus: 2, floor: 'G', singleStorey: true,
    name: 'Ruang Kelas M', label: 'Kelas M', category: 'Ruang Kelas',
    points: trace('909,785 1022,820 1014,847 997,899 882,858'),
    center: onPlan(952, 843),
    description: 'Kelas M berada di Ground, di antara Lab Teknik Sipil dan pantry di sisi kiri lapangan FKOM.',
    hours: 'Mengikuti jadwal perkuliahan', facilities: ['Ruang perkuliahan'],
  },
  {
    id: 'pantry-fkom', campus: 2, floor: 'G', singleStorey: true,
    name: 'Pantry FKOM', label: 'Pantry', category: 'Fasilitas Umum',
    points: trace('882,858 997,899 986,934 913,910 869,895'),
    center: onPlan(931, 898),
    description: 'Pantry berada di ujung gedung samping lapangan, di antara Kelas M dan deretan kelas belakang.',
    hours: 'Belum dikonfirmasi', facilities: ['Area persiapan makanan dan minuman'],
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
  description: `Kelas ${letter} berada di Lantai 1 sayap kanan FKOM, di atas area parkir terbuka. Urutan kelas dimulai dari O di ujung dekat Kelas G hingga S di ujung dekat kantin.`,
  hours: 'Mengikuti jadwal perkuliahan', facilities: ['Ruang perkuliahan'],
}))

const parking: Building = {
  id: 'parkir-fkom', campus: 2, floor: 'G', category: 'Fasilitas Umum',
  name: 'Parkiran FKOM', label: 'Parkir',
  points: trace('433,384 476,441 556,424 516,481 499,578 438,768 396,899 335,880 226,846 274,720'),
  center: onPlan(406, 635),
  description: 'Di bawah Kelas O–S, area parkir terbuka di Ground menyatu dengan parkiran Basement.',
  hours: 'Belum dikonfirmasi', facilities: ['Area parkir bawah gedung', 'Akses ke Basement'],
}

// Ground offices follow the same six bays as the laboratories above.
const officeBays = [
  ['dosen', 'Dosen', 'Dosen', 'Ruang kerja dosen'],
  ['prodi-si', 'Prodi Sistem Informasi', 'Prodi SI', 'Layanan Program Studi Sistem Informasi'],
  ['prodi-ti', 'Prodi Teknik Informatika', 'Prodi TI', 'Layanan Program Studi Teknik Informatika'],
  ['tu', 'Tata Usaha', 'TU', 'Layanan administrasi fakultas'],
  ['wadek', 'Wakil Dekan', 'Wadek', 'Ruang kerja wakil dekan'],
  ['dekan', 'Dekan', 'Dekan', 'Ruang kerja dekan'],
] as const
export const offices: Building[] = officeBays.map(([key, title, label, service], index) => {
  const lab = laboratories[index]
  return {
    id: 'kantor-' + key, campus: 2, floor: 'G', category: 'Administrasi',
    name: 'Ruang ' + title, label, points: lab.points, center: lab.center,
    description: `Ruang ${title} berada di Ground FKOM, di bawah ${lab.name}.`,
    hours: 'Belum dikonfirmasi', facilities: [service],
  }
})

// Single-storey block on the right side of the court, opposite courtRooms.
export const leftCourtRooms: Building[] = [
  {
    id: 'kantor-prodi-dkv', campus: 2, floor: 'G', singleStorey: true,
    name: 'Ruang Prodi DKV', label: 'Prodi DKV', category: 'Administrasi',
    points: trace('499,578 560,596 587,605 556,699 469,673'),
    center: onPlan(528, 639),
    description: 'Ruang Program Studi Desain Komunikasi Visual (DKV) berada di Ground FKOM, di ujung gedung sisi kanan lapangan yang berbatasan dengan deretan ruang dosen.',
    hours: 'Belum dikonfirmasi', facilities: ['Layanan Program Studi Desain Komunikasi Visual'],
  },
  {
    id: 'kantor-prodi-teknik-sipil', campus: 2, floor: 'G', singleStorey: true,
    name: 'Ruang Prodi Teknik Sipil', label: 'Prodi Teknik Sipil', category: 'Administrasi',
    points: trace('469,673 556,699 524,793 438,768'),
    center: onPlan(497, 733),
    description: 'Ruang Program Studi Teknik Sipil berada di Ground FKOM, di antara Ruang Prodi DKV dan deretan sekretariat himpunan di sisi kanan lapangan.',
    hours: 'Belum dikonfirmasi', facilities: ['Layanan Program Studi Teknik Sipil'],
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
    description: 'Kampus 2 Universitas Kuningan berada di Jl. Pramuka No. 67, Purwawinangun. Gedung FKOM mengelilingi lapangan tengah, dengan pintu masuk menghadap Jalan Pramuka.',
    hours: 'Layanan admisi · Senin–Sabtu · 08.00–16.00 WIB',
    facilities: ['Kelas A–F dan O–S di Lantai 1', 'Kelas G–M dan administrasi di Ground', 'Parkiran terbuka di bawah sayap kanan', ...laboratories.map(room => room.name), assistantRoom.name],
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
    description: 'Sekretariat UKM Timbal berada di sisi gedung FKOM yang paling dekat dengan Jalan Pramuka, di sebelah ruang BEM.',
    hours: 'Belum dikonfirmasi',
    facilities: ['Ruang sekretariat UKM Timbal'],
  },
  {
    id: 'bem-fkom', campus: 2, floor: 'G', singleStorey: true, roofSection: 0,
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
    id: 'kantin-fkom', campus: 2, floor: 'G', singleStorey: true, roofSection: 1,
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
    id: 'perpustakaan-fkom', campus: 2, floor: 'G', singleStorey: true,
    name: 'Perpustakaan FKOM',
    label: 'Perpustakaan',
    category: 'Fasilitas Umum',
    points: trace('1168,438 1284,477 1214,676 1159,657 1094,624'),
    center: onPlan(1190, 551),
    description: 'Perpustakaan FKOM berada di gedung depan sebelah kiri pada peta, dekat pintu masuk Kampus 2 di Jalan Pramuka.',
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

import {
  HardHat, Coffee, Camera, PencilRuler, CodeXml, Clapperboard, AppWindow, Terminal, UserRoundCog,
  Building2, CircleParking, CreditCard, ShieldCheck, Monitor, TreePine, BookOpen, ChartNoAxesCombined, GraduationCap, Landmark, Library, MoonStar,
  Presentation, Scale, Trees, Users, UsersRound, Utensils, Volleyball, Theater, Dribbble,
} from 'lucide-react'

const icons: Record<string, typeof Landmark> = {
  'lab-fotografi': Camera, 'lab-gambar': PencilRuler, 'lab-rpl': CodeXml,
  'lab-multimedia': Clapperboard, 'lab-aplikasi': AppWindow, 'lab-pemrograman': Terminal,
  'lab-teknik-sipil': HardHat, 'pantry-fkom': Coffee,
  'aula-fkom': Theater, 'wc-fkom': Users, 'mushola-fkom': MoonStar,
  aslab: UserRoundCog, 'parkir-fkom': CircleParking,
  'kantor-dosen': Users, 'kantor-prodi-si': GraduationCap, 'kantor-prodi-ti': Monitor,
  'kantor-prodi-dkv': PencilRuler, 'kantor-prodi-teknik-sipil': HardHat, 'kantor-tu': Landmark,
  'kantor-wadek': UserRoundCog, 'kantor-dekan': UserRoundCog,
  'bem-fkom': Users, 'ukm-timbal': UsersRound,
  fkom: Monitor, 'kantin-fkom': Utensils, 'perpustakaan-fkom': BookOpen, 'lapangan-fkom': Volleyball,
  atm: CreditCard, 'pos-satpam': ShieldCheck,
  yayasan: Building2, parkiran: CircleParking, digicorner: Monitor, kehutanan: TreePine,
  rektorat: Landmark, feb: ChartNoAxesCombined, hukum: Scale, fkip: Presentation,
  perpustakaan: BookOpen, masjid: MoonStar, lapangan: Volleyball, pascasarjana: GraduationCap,
  taman: Trees, kantin: Utensils, ukm: Users, 'student-center': Theater, 'lapangan-ukm': Dribbble,
}

export function BuildingIcon({ id, size = 18 }: { id: string; size?: number }) {
  const Icon = id.startsWith('kelas-') ? Presentation : id.startsWith('sekre-') ? UsersRound : icons[id] ?? Library
  return <Icon aria-hidden size={size} />
}

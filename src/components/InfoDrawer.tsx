import { Building2, Clock3, Crosshair, MapPin, ScanEye, X } from 'lucide-react'
import { toLngLat } from '../data/geo'
import { floorLabel, type Building } from '../data/buildings'
import { BuildingIcon } from './Icons'

type Props = { onFront: () => void; building: Building; onClose: () => void; notify: (message: string) => void }

const campusAddresses = {
  1: 'Kampus I · Jl. Cut Nyak Dhien No. 36A, Cijoho, Kuningan 45513',
  2: 'Kampus II · Jl. Pramuka No. 67, Purwawinangun, Kuningan 45512',
} as const

export function InfoDrawer({ onFront, building, onClose, notify }: Props) {
  const campus = building.campus ?? 1
  const [lng, lat] = toLngLat(building.center, campus)
  return (
    <aside className="panel info" aria-labelledby="location-title">
      <div className="info-bar flex items-center justify-between">
        <span className="category"><BuildingIcon id={building.id} size={16} />{building.category}{building.floor && ` · ${floorLabel(building)}`}</span>
        <button className="icon-button" aria-label="Tutup informasi" onClick={onClose}><X size={20} /></button>
      </div>
      <h2 id="location-title" className="mt-2 mb-2 text-2xl font-bold tracking-tight">{building.name}</h2>
      <p className="flex items-center gap-2 font-mono text-xs text-slate-500">
        <Crosshair size={14} /> {lat.toFixed(6)}, {lng.toFixed(6)}
      </p>
      <p className="mt-1.5 flex items-start gap-2 text-xs text-slate-500">
        <MapPin size={14} className="mt-0.5 shrink-0" /> <span>{campusAddresses[campus]}</span>
      </p>
      {building.id === 'fkom' && <button onClick={onFront} aria-haspopup="dialog"
        className="mt-3 rounded-full bg-slate-100 px-4 py-2 text-xs font-bold text-slate-800 hover:bg-amber-100">
        <Building2 size={16} /> Lihat tampak depan
      </button>}
      <p className="my-4 text-sm leading-relaxed text-slate-700">{building.description}</p>
      <section className="hours">
        <h3 className="eyebrow flex items-center gap-2"><Clock3 size={15} />Jam operasional</h3>
        <p className="mt-2 text-sm">{building.hours}</p>
      </section>
      <h3 className="eyebrow mt-4">Program, ruang &amp; fasilitas</h3>
      <ul className="list-disc pl-4 my-2 space-y-1 text-sm marker:text-amber-600 text-slate-700">
        {building.facilities.map(f => <li key={f}>{f}</li>)}
      </ul>
      <button className="indoor mt-4 flex items-center justify-center gap-3 w-full" onClick={() =>
        notify('Tur 360° segera hadir. Panorama interaktif Pannellum/Three.js akan tersedia setelah pemotretan ruangan selesai.')}>
        <ScanEye size={22} /><span>Tur 360° Dalam Ruangan <span className="block text-xs font-medium">(Segera Hadir)</span></span>
      </button>
    </aside>
  )
}

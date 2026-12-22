import { useState } from 'react'
import { ArrowUpRight, Search, X } from 'lucide-react'
import { allLocations, floorLabel, type Building } from '../data/buildings'
import { BuildingIcon } from './Icons'

type Props = { onSelect: (building: Building) => void; onClose: () => void }

export function DirectoryPanel({ onSelect, onClose }: Props) {
  const [query, setQuery] = useState('')
  const search = query.trim().toLowerCase().replace(/\bsekre\b/g, 'sekretariat')
    .replace(/\blaboratorium (?=\w)/, 'lab ').replace(/\b(?:photography|fotography)\b/, 'fotografi')
  const exactClass = /^(?:ruang )?kelas [a-s]$/.test(search)
  const matches = allLocations.filter(b =>
    ['lantai 1', 'ground', 'basement'].includes(search) ? floorLabel(b).toLowerCase().includes(search) :
    exactClass ? b.name.toLowerCase().endsWith(search) : [
      b.name, b.label, b.campus === 2 && b.floor ? 'FKOM' : '',
      floorLabel(b), `Kampus ${b.campus ?? 1}`,
      b.category, b.description, ...b.facilities,
    ].join(' ').toLowerCase().includes(search),
  )
  return (
    <aside id="directory" className="glass panel directory flex flex-col" aria-label="Direktori kampus">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">Direktori Kampus</h2>
        <button className="icon-button" aria-label="Tutup direktori" onClick={onClose}><X size={19} /></button>
      </div>
      <label className="search-box flex items-center gap-2">
        <Search size={17} aria-hidden />
        <input autoFocus type="search" aria-label="Cari lokasi" placeholder="Cari gedung atau fasilitas..." value={query}
          onChange={e => setQuery(e.target.value)} className="w-full outline-none" />
      </label>
      <p role="status" className="eyebrow">{matches.length} lokasi</p>
      <div className="overflow-y-auto overscroll-contain">
        {matches.map(b => (
          <button key={b.id} className="location-row group flex items-center gap-3 w-full text-left" onClick={() => onSelect(b)}>
            <span className="location-icon"><BuildingIcon id={b.id} /></span>
            <span className="flex-1">
              <strong className="block">{b.name}</strong>
              <span className="mt-1 block text-xs text-slate-400">{b.category} · Kampus {b.campus ?? 1}{b.floor && ` · ${floorLabel(b)}`}</span>
            </span>
            <ArrowUpRight size={16} className="text-slate-500 group-hover:text-amber-400" />
          </button>
        ))}
        {!matches.length && <div className="py-6 text-center text-sm text-slate-300">
          Tidak ada lokasi yang cocok.
          <button className="block mx-auto mt-3 text-amber-400" onClick={() => setQuery('')}>Hapus pencarian</button>
        </div>}
      </div>
    </aside>
  )
}

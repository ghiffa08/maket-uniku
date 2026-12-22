import { ArrowLeft, ArrowRight, Play, Square } from 'lucide-react'
import type { Campus } from '../data/geo'
import { allLocations, sitesByCampus, categories, type Filter } from '../data/buildings'

type Props = {
  campus: Campus
  filter: Filter
  onFilter: (filter: Filter) => void
  step: number | null
  onStep: (index: number | null) => void
}

const filters: Filter[] = ['Semua', ...categories]
const compactNames: Partial<Record<Filter,string>> = {
  Administrasi: 'Admin', 'Ruang Kelas': 'Kelas', Laboratorium: 'Lab', 'Fasilitas Umum': 'Fasilitas',
}
const pad = (num: number) => String(num).padStart(2, '0')

export function TourControls({ campus, filter, onFilter, step, onStep }: Props) {
  if (step !== null) {
    const last = step === allLocations.length - 1
    return (
      <nav className="dock tour" aria-label="Tur kampus">
        <button className="stop" onClick={() => onStep(null)}><Square size={13} fill="currentColor" /> Berhenti</button>
        <span className="divider" />
        <button aria-label="Sebelumnya" className="icon-button" disabled={!step} onClick={() => onStep(step - 1)}><ArrowLeft size={18} /></button>
        <span className="font-mono text-slate-400" aria-live="polite"><b className="text-amber-400">{pad(step + 1)}</b> / {pad(allLocations.length)}</span>
        <button className="primary" onClick={() => onStep(last ? null : step + 1)}>
          {last ? 'Selesai' : 'Berikutnya'} <ArrowRight size={17} />
        </button>
      </nav>
    )
  }
  return (
    <nav className="dock overview" aria-label="Kategori dan tur kampus">
      <div className="filters">
        {filters.filter(f => f === 'Semua' || sitesByCampus[campus].some(b => b.category === f)).map(f => {
          const short = campus === 2 && compactNames[f]
          return <button key={f} aria-label={f} aria-pressed={filter === f} onClick={() => onFilter(f)}>
            {short ? <><span className="filter-full">{f}</span><span className="filter-short">{short}</span></> : f}
          </button>
        })}
      </div>
      <button className="primary start" onClick={() => onStep(0)}><span><Play size={14} fill="currentColor" /></span>Mulai Tur Kampus</button>
    </nav>
  )
}

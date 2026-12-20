import { ArrowLeft, ArrowRight, Play, Square } from 'lucide-react'
import { buildings, categories, type Filter } from '../data/buildings'

type Props = {
  filter: Filter
  onFilter: (filter: Filter) => void
  step: number | null
  onStep: (index: number | null) => void
}

const filters: Filter[] = ['Semua', ...categories]
const pad = (num: number) => String(num).padStart(2, '0')

export function TourControls({ filter, onFilter, step, onStep }: Props) {
  if (step !== null) {
    const last = step === buildings.length - 1
    return (
      <nav className="dock tour" aria-label="Tur kampus">
        <button className="stop" onClick={() => onStep(null)}><Square size={13} fill="currentColor" /> Berhenti</button>
        <span className="divider" />
        <button aria-label="Sebelumnya" className="icon-button" disabled={!step} onClick={() => onStep(step - 1)}><ArrowLeft size={18} /></button>
        <span className="font-mono text-slate-400" aria-live="polite"><b className="text-amber-400">{pad(step + 1)}</b> / {pad(buildings.length)}</span>
        <button className="primary" onClick={() => onStep(last ? null : step + 1)}>
          {last ? 'Selesai' : 'Berikutnya'} <ArrowRight size={17} />
        </button>
      </nav>
    )
  }
  return (
    <nav className="dock overview" aria-label="Kategori dan tur kampus">
      <div className="filters">
        {filters.map(f => {
          return <button key={f} aria-pressed={filter === f} onClick={() => onFilter(f)}>{f}</button>
        })}
      </div>
      <button className="primary start" onClick={() => onStep(0)}><span><Play size={14} fill="currentColor" /></span>Mulai Tur Kampus</button>
    </nav>
  )
}

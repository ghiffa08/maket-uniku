import { Check, House, Layers3 } from 'lucide-react'

const levels = [
  { id: 'roof', label: 'Atap', code: null },
  { id: '1', label: 'Lantai 1', code: '1' },
  { id: 'G', label: 'Ground', code: 'G' },
  { id: 'B', label: 'Basement', code: 'B' },
] as const

export type FkomLevel = typeof levels[number]['id']

type Props = {
  satellite: boolean
  active: FkomLevel
  onChange: (floor: FkomLevel) => void
}

export function FkomFloors({ satellite, active, onChange }: Props) {
  return (
    <nav className="fkom-floors" aria-label="Denah lantai FKOM">
      <h2><Layers3 size={16} />Denah FKOM</h2>
      {levels.filter(level => !satellite || level.id === 'G' || level.id === '1').map(level => (
        <button key={level.id} type="button" aria-label={level.label}
          data-level={level.id}
          aria-pressed={active === level.id}
          title={level.label} onClick={() => onChange(level.id)}>
          <b>{level.code ?? <House size={16} />}</b>
          <span>{level.label}</span>
          {active === level.id && <Check size={15} />}
        </button>
      ))}
    </nav>
  )
}

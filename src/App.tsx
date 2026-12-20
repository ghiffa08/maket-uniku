import { useEffect, useState } from 'react'
import { Box, CircleCheck, List, PenTool, Satellite, X } from 'lucide-react'
import { buildings, type Building, type Filter, type Point } from './data/buildings'
import { CampusMap } from './components/CampusMap'
import { DevTracer } from './components/DevTracer'
import { DirectoryPanel } from './components/DirectoryPanel'
import { InfoDrawer } from './components/InfoDrawer'
import { TourControls } from './components/TourControls'

export default function App() {
  const [model, setModel] = useState(false)
  const [directory, setDirectory] = useState(false)
  const [filter, setFilter] = useState<Filter>('Semua')
  const [selected, setSelected] = useState<Building | null>(null)
  const [step, setStep] = useState<number | null>(null)
  const [revision, setRevision] = useState(0)
  const [tracing, setTracing] = useState(() => new URLSearchParams(location.search).get('dev') === 'true')
  const [points, setPoints] = useState<Point[]>([])
  const [toast, setToast] = useState<{ message: string } | null>(null)
  const notify = (message: string) => setToast({ message })

  function reset(nextFilter: Filter = 'Semua') {
    setDirectory(false)
    setStep(null)
    setSelected(null)
    setFilter(nextFilter)
    setRevision(r => r + 1)
  }
  function focus(building: Building, index: number | null = null) {
    setDirectory(false)
    setSelected(building)
    setStep(index)
    if (index !== null || filter !== building.category) setFilter('Semua')
    setRevision(r => r + 1)
  }
  function toggleTracer() {
    const url = new URL(location.href)
    if (tracing) url.searchParams.delete('dev')
    else url.searchParams.set('dev', 'true')
    history.replaceState(null, '', url)
    setTracing(!tracing)
    reset()
  }

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 5000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (toast) setToast(null)
        else if (directory) setDirectory(false)
        else if (tracing) toggleTracer()
        else reset(filter)
      }
      if (step !== null) {
        if (e.key === 'ArrowRight' && step < buildings.length - 1) focus(buildings[step + 1], step + 1)
        if (e.key === 'ArrowLeft' && step > 0) focus(buildings[step - 1], step - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main data-mode={model ? 'model' : 'satellite'} className={'app' + (selected ? ' focused' : '') + (step !== null ? ' touring' : '') + (directory ? ' browsing' : '')}>
      <CampusMap selected={selected} onSelect={b => focus(b, step === null ? null : buildings.indexOf(b))}
        model={model} filter={filter} tracing={tracing} points={points}
        onPoint={p => setPoints(previous => [...previous, p])} onReset={() => reset()} revision={revision} />
      <header>
        <div className="brand">
          <div>
            <h1>Universitas Kuningan</h1>
            <p>VIRTUAL CAMPUS SHOWCASE <span className="live"><i /> LIVE</span></p>
          </div>
        </div>
        <div className="header-actions flex items-center">
          <div className="modes" role="group" aria-label="Mode tampilan">
            <button aria-pressed={!model} onClick={() => setModel(false)}><Satellite size={18} />Satelit</button><span aria-hidden>/</span>
            <button aria-pressed={model} onClick={() => setModel(true)}><Box size={18} />Maket</button>
          </div>
          {!tracing && <button className="directory-button" aria-expanded={directory} aria-controls={directory ? 'directory' : undefined}
            onClick={() => { if (selected) reset(filter); setDirectory(!directory) }}>
            {directory ? <X size={19} /> : <List size={20} />}Direktori
          </button>}
        </div>
      </header>
      {directory && <DirectoryPanel onSelect={focus} onClose={() => setDirectory(false)} />}
      {selected && <InfoDrawer key={selected.id} building={selected} onClose={() => reset(filter)} notify={notify} />}
      {tracing ? <DevTracer points={points} setPoints={setPoints} onClose={toggleTracer} notify={notify} /> :
        <TourControls filter={filter} onFilter={reset} step={step} onStep={i => i === null ? reset() : focus(buildings[i], i)} />}
      <span className="credit">Google Earth</span>
      {!tracing && <button title="Dev Tracer" aria-label="Dev Tracer" className="dev-button" onClick={toggleTracer}><PenTool size={16} /></button>}
      {toast && <div role="status" className="toast glass">
        <CircleCheck className="shrink-0 text-amber-400" size={19} />{toast.message}
        <button aria-label="Tutup pesan" onClick={() => setToast(null)}><X size={15} /></button>
      </div>}
    </main>
  )
}

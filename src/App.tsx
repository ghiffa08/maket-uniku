import './components/FkomFront.css'
import { lazy, useCallback, useEffect, useState } from 'react'
import { Box, CircleCheck, Building2, List, PenTool, Satellite, X } from 'lucide-react'
import type { Campus } from './data/geo'
import { allLocations, buildings, pramuka, type Building, type Filter, type Point } from './data/buildings'

import { FkomFloors, type FkomLevel } from './components/FkomFloors'
import { CampusMap } from './components/CampusMap'
import { DevTracer } from './components/DevTracer'
import { DirectoryPanel } from './components/DirectoryPanel'
import { InfoDrawer } from './components/InfoDrawer'
import { TourControls } from './components/TourControls'

export default function App() {
  const [campus, setCampus] = useState<Campus>(1)
  const [flying, setFlying] = useState(false)
  const [tour, setTour] = useState(allLocations)
  const [front, setFront] = useState(false)
  const [model, setModel] = useState(false)
  const [level, setLevel] = useState<FkomLevel>('roof')
  const showModel = model && !flying
  const [directory, setDirectory] = useState(false)
  const [filter, setFilter] = useState<Filter>('Semua')
  const [selected, setSelected] = useState<Building | null>(null)
  const [step, setStep] = useState<number | null>(null)
  const [revision, setRevision] = useState(0)
  const [tracing, setTracing] = useState(() => new URLSearchParams(location.search).get('dev') === 'true')
  const floorEnabled = (showModel || level !== 'roof') && campus === 2 && !tracing && !flying
  const [points, setPoints] = useState<Point[]>([])
  const [toast, setToast] = useState<{ message: string } | null>(null)
  const notify = (message: string) => setToast({ message })

  const satelliteFailed = useCallback(() => {
    setModel(true)
    setToast({ message: 'Citra satelit tidak dapat dimuat. Maket tetap tersedia. Pilih Satelit untuk mencoba lagi.' })
  }, [])

  function reset(nextFilter: Filter = 'Semua') {
    setDirectory(false)
    setStep(null)
    setSelected(null)
    setFilter(nextFilter)
    setRevision(r => r + 1)
  }
  function changeLevel(next: FkomLevel) {
    if (next === level) return
    const sharedFilter = filter === 'Ruang Kelas' || filter === 'Laboratorium' || filter === 'Fasilitas Umum'
    const keepFilter = sharedFilter && (next === 'G' || next === '1')
    if (selected || (filter !== 'Semua' && !keepFilter)) reset()
    setLevel(next)
  }
  function filterSites(next: Filter) {
    if (campus === 2 && next !== 'Semua' && next !== 'Olahraga') {
      const lowerClasses = (next === 'Ruang Kelas' || next === 'Laboratorium') && (level === 'G' || level === 'B')
      setLevel(next === 'Administrasi' || next === 'Fasilitas Umum' || lowerClasses ? 'G' : '1')
    }
    reset(next)
  }
  function switchCampus() {
    setLevel('roof')
    reset()
    setCampus(campus === 1 ? 2 : 1)
    setPoints([])
  }
  function tourStep(index: number | null) {
    if (index === null) return reset()
    const route = step === null && campus === 2 ? [...pramuka, ...buildings]
      : step === null ? allLocations : tour
    setTour(route)
    focus(route[index], index)
  }
  function focus(building: Building, index: number | null = null) {
    setDirectory(false)
    if (building.floor === 'G') setLevel(building.id === 'parkir-fkom' && level === 'B' ? 'B' : 'G')
    else if (building.floor === 1 || building.id === 'fkom') setLevel('1')
    else if (building.campus !== 2 || campus !== 2) setLevel('roof')
    setCampus(building.campus ?? 1)
    setSelected(building)
    setStep(index)
    if (index !== null || filter !== building.category) setFilter('Semua')
    setRevision(r => r + 1)
  }
  function openFrontPlan() {
    setFront(false)
    setModel(true)
    reset()
    setLevel('1')
  }

  function toggleTracer() {
    const url = new URL(location.href)
    if (tracing) url.searchParams.delete('dev')
    else url.searchParams.set('dev', 'true')
    history.replaceState(null, '', url)
    setPoints([])
    setTracing(!tracing)
    reset()
  }

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(null), 5000)
    return () => window.clearTimeout(timeout)
  }, [toast])

  useEffect(() => {
    if (front) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (toast) setToast(null)
        else if (directory) setDirectory(false)
        else if (tracing) toggleTracer()
        else reset(filter)
      }
      if (step !== null) {
        if (e.key === 'ArrowRight' && step < tour.length - 1) tourStep(step + 1)
        if (e.key === 'ArrowLeft' && step > 0) tourStep(step - 1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <main data-campus={campus} data-flying={flying} data-mode={showModel ? 'model' : 'satellite'} className={'app' + (selected ? ' focused' : '') + (step !== null ? ' touring' : '') + (directory ? ' browsing' : '')}>
      <CampusMap onFront={() => setFront(true)} campus={campus} setFlying={setFlying} onSwitch={switchCampus} level={level} onOpenFloor={changeLevel} onFilter={filterSites} onSatelliteFailure={satelliteFailed} selected={selected} onSelect={b => focus(b, step === null ? null : tour.indexOf(b))}
        model={showModel} filter={filter} tracing={tracing} points={points}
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
            {campus === 2 && !tracing && !flying && <>
              <span aria-hidden>/</span>
              <button className="front-trigger" aria-haspopup="dialog" onClick={() => setFront(true)}>
                <Building2 size={18} />Tampak depan
              </button>
            </>}
          </div>
          {!tracing && <button className="directory-button" aria-label="Direktori" aria-expanded={directory} aria-controls={directory ? 'directory' : undefined}
            onClick={() => { if (selected) reset(filter); setDirectory(!directory) }}>
            {directory ? <X size={19} /> : <List size={20} />}Direktori
          </button>}
        </div>
      </header>
      {front && <FkomFront onClose={() => setFront(false)} onPlan={openFrontPlan} />}
      {floorEnabled && !directory && !selected &&
        <FkomFloors satellite={!showModel} active={!showModel && level === 'B' ? 'G' : level} onChange={changeLevel} />}
      {directory && <DirectoryPanel onSelect={focus} onClose={() => setDirectory(false)} />}
      {!flying && selected && <InfoDrawer onFront={() => setFront(true)} key={selected.id} building={selected} onClose={() => reset(filter)} notify={notify} />}
      {tracing ? <DevTracer points={points} setPoints={setPoints} onClose={toggleTracer} notify={notify} /> :
        <TourControls campus={campus} filter={filter} onFilter={filterSites} step={step} onStep={tourStep} />}
      {flying && <div className="flight" role="status">
        <div><span>Universitas Kuningan</span><strong>{campus === 2 ? 'Kampus 2 · FKOM' : 'Kampus 1'}</strong>
          <p>{campus === 2 ? 'Jalan Pramuka' : 'Jalan Cut Nyak Dhien'}</p>
        </div>
      </div>}
      {!showModel && <span className="credit">
        <a href="https://maplibre.org/" target="_blank" rel="noreferrer">MapLibre</a>
        {' · '}<a href="https://www.arcgis.com/home/item.html?id=10df2279f9684e4a9f6a7f08febac2a9" target="_blank" rel="noreferrer">Powered by Esri · World Imagery</a>
      </span>}
      {!tracing && <button title="Dev Tracer" aria-label="Dev Tracer" className="dev-button" onClick={toggleTracer}><PenTool size={16} /></button>}
      {toast && <div role="status" className="toast glass">
        <CircleCheck className="shrink-0 text-amber-400" size={19} />{toast.message}
        <button aria-label="Tutup pesan" onClick={() => setToast(null)}><X size={15} /></button>
      </div>}
    </main>
  )
}

const FkomFront = lazy(() => import('./components/FkomFront'))

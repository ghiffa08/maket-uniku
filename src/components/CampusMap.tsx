import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { ArrowUpRight, ArrowLeft, ZoomIn } from 'lucide-react'
import { allLocations, assistantRoom, courtRooms, leftCourtRooms, offices, rightFacilities, onMappedFloor, sitesByCampus, studentRoofCenter, outlines, type Building, type Filter, type Point } from '../data/buildings'
import { grid, onPlan, planTransform, type Campus } from '../data/geo'
import type { FkomLevel } from './FkomFloors'
import { modelCenter, modelOutlines, pramukaAngle, upperOutlines } from '../data/pramukaPlan'
import { control, getCamera } from '../camera'
import { svgPoints, toImagePoint } from '../geometry'
import { MapTools } from './MapTools'
import { BuildingIcon } from './Icons'
import { FkomCanvas } from './FkomCanvas'
import { CampusModel } from './CampusModel'
import { SatelliteLayer } from './SatelliteLayer'

type Props = {
  campus: Campus
  setFlying: (value: boolean) => void
  onSwitch: () => void
  onFilter: (filter: Filter) => void
  selected: Building | null
  onSelect: (building: Building) => void
  filter: Filter
  level: FkomLevel
  onFront: () => void
  onOpenFloor: (floor: FkomLevel) => void
  model: boolean
  tracing: boolean
  points: Point[]
  onPoint: (point: Point) => void
  onReset: () => void
  revision: number
  onSatelliteFailure: () => void
}

const gateways = {
  1: {
    pin: onPlan(618, 1006),
    path: 'M617 885L615 1277 M430 1281L826 1273',
    title: 'Kampus 2 · FKOM',
  },
  2: {
    pin: onPlan(905, 290),
    path: 'M481 134L1059 336 1298 424 M897 291L870 358',
    title: 'Kampus 1',
  },
}

const viewport = () => ({ width: window.innerWidth, height: window.innerHeight })

function locationAt(target: EventTarget) {
  if (!(target instanceof Element)) return
  const id = target.getAttribute('data-location') ?? target.closest('[data-wall]')?.getAttribute('data-wall')
  return id ? allLocations.find(b => b.id === id) : undefined
}

const courtLabels = new Set([...rightFacilities, ...leftCourtRooms, ...courtRooms].filter(room => room.category !== 'Ruang Kelas'))
const officeRow = new Set(offices)

export function CampusMap(props: Props) {
  const { campus, setFlying, selected, filter, model, tracing, points, onPoint, onSelect } = props
  const level = campus === 2 && model && !tracing ? props.level : undefined
  const occupiedFloor = props.level === 'G' || props.level === 'B' ? 'G' : 1
  const filterFloor = filter === 'Ruang Kelas' || filter === 'Laboratorium' ? occupiedFloor : undefined
  const buildings = sitesByCampus[campus].filter(b => {
    if (filterFloor && b.category === filter && b.floor !== filterFloor) return false
    if (!level) return onMappedFloor(b, occupiedFloor)
    if (b.id === 'lapangan-fkom') return true
    if (level === 'B') return b.id === 'parkir-fkom'
    return level === 'G' ? b.floor === 'G' : level === '1' && b.floor !== 'G'
  })
  const gate = gateways[campus]
  const lastCampus = useRef(campus)
  const [view, setView] = useState(viewport)
  const [map, setMap] = useState<MapLibreMap | null>(null)
  const [hover, setHover] = useState<Building | null>(null)
  const [showNames, setShowNames] = useState(true)
  const gatePin = campus === 1 && view.width < 768 ? onPlan(618, 1150) : gate.pin
  const tooltip = useRef<HTMLDivElement>(null)
  const [preview, setPreview] = useState<Point | null>(null)
  const labels = useRef<HTMLDivElement>(null)
  const [modelAngle, setModelAngle] = useState<number>()
  const [backdrop, setBackdrop] = useState<SVGSVGElement | null>(null)
  const scene = useRef<HTMLDivElement>(null)
  const zoomText = useRef<HTMLOutputElement>(null)
  const pointer = useRef<Point | null>(null)
  const resized = useRef(true)
  const { home, target, inset } = useMemo(() => getCamera(view, selected, filter, campus, filterFloor),
    [view, selected, filter, campus, filterFloor])
  useLayoutEffect(() => { setHover(null) }, [level, occupiedFloor])
  const active = tracing ? null : hover ?? selected
  const matches = (b: Building) => filter === 'Semua' || filter === b.category
  const lit = active ? [active] : filter === 'Semua' ? [] : buildings.filter(matches)
  const highlighted = lit.map(b => b.id).join(',')
  const roofPoints = level === '1' ? upperOutlines : model ? modelOutlines : outlines
  const cutouts = lit.flatMap(roofPoints).map(points => 'M' + points + 'Z').join('')
  const dimmer = 'M-100000 -100000H100000V100000H-100000Z' + cutouts
  const previewPoints = svgPoints(preview ? [...points, preview] : points)

  useLayoutEffect(() => {
    const resize = () => { resized.current = true; setView(viewport()) }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  useLayoutEffect(() => {
    if (!map) return
    setHover(null)
    map.resize()
    const instant = resized.current || matchMedia('(prefers-reduced-motion: reduce)').matches
    const changed = campus !== lastCampus.current
    lastCampus.current = campus
    resized.current = false
    if (!changed || instant) {
      setFlying(false)
      map.easeTo({...(changed ? {bearing: home.bearing} : {}), ...target, duration: instant ? 0 : 640})
      return
    }
    // The native flight follows the real ground track, including the scale
    // change between the two surveys. Stop any earlier ease before listening.
    map.stop()
    setFlying(true)
    const landed = () => setFlying(false)
    map.once('moveend', landed)
    map.flyTo({
      bearing: home.bearing, ...target, duration: 3300,
      minZoom: view.width < 768 ? 13.45 : 14.65,
      easing: t => t * t * (3 - 2 * t),
    })
    return () => { map.off('moveend', landed) }
  }, [map, campus, home, target, props.revision, setFlying, view.width])

  useLayoutEffect(() => {
    if (!map) return
    function syncLayers() {
      if (!map?.getLayer('imagery')) return
      for (const layer of ['imagery', 'region']) {
        map.setLayoutProperty(layer, 'visibility', model ? 'none' : 'visible')
      }
      for (const layer of ['campus-fill', 'campus-line']) {
        map.setFilter(layer, ['in', 'id', ...(model ? [''] : highlighted.split(','))])
      }
    }
    syncLayers()
    map.on('style.load', syncLayers)
    return () => { map.off('style.load', syncLayers) }
  }, [map, highlighted, model])

  useLayoutEffect(() => {
    if (!map) return
    const anchors = control(campus)
    labels.current?.style.setProperty('--roof-x', studentRoofCenter.x + 'px')
    labels.current?.style.setProperty('--roof-y', studentRoofCenter.y + 'px')
    const position = () => {
      if (!scene.current) return
      const [o, x, y] = anchors.map(p => map.project(p))
      const a = (x.x-o.x)/grid.width, b = (x.y-o.y)/grid.width
      const c = (y.x-o.x)/grid.height, d = (y.y-o.y)/grid.height
      const scale = Math.hypot(a,b)
      if (campus === 2 && model) setModelAngle(Math.round(Math.atan2(b,a) * 1800 / Math.PI) / 10)
      const tilt = Math.abs(Math.sin(Math.atan2(b,a) + (campus === 2 ? pramukaAngle * Math.PI / 180 : 0)))
      const style = scene.current.style
      style.transform = `matrix(${a},${b},${c},${d},${o.x},${o.y})`
      style.setProperty('--inverse', String(1/scale))
      style.setProperty('--counter', `${-Math.atan2(b,a)}rad`)
      labels.current?.classList.toggle('compact', scale < .185)
      // Keep labels for the three adjacent rooms legible at low zoom or sideways.
      labels.current?.classList.toggle('stack-rooms', scale < .185 || tilt > .6)
      labels.current?.classList.toggle('detailed', scale > .35)
      labels.current?.classList.toggle('lab-overview', scale < .175)
      labels.current?.classList.toggle('lab-sideways', tilt > .45)
      const percent = Math.round(100 * 2 ** (map.getZoom() - home.zoom)) + '%'
      if (zoomText.current && zoomText.current.value !== percent) zoomText.current.value = percent
      map.getContainer().parentElement?.style.setProperty('--north', `${-map.getBearing() - 45}deg`)
    }
    const moving = () => { setHover(null); setPreview(null); pointer.current = null }
    position()
    map.on('move', position)
    map.on('movestart', moving)
    return () => { map.off('move', position); map.off('movestart', moving) }
  }, [map, home, tracing, campus, model])

  function showTooltip(event: PointerEvent, building: Building) {
    if (event.pointerType !== 'mouse' || event.buttons || tracing || map?.isMoving()) return
    setHover(building)
    if (tooltip.current) {
      const x = Math.min(view.width - 270, event.clientX + 18)
      const y = event.clientY > 102 ? event.clientY - 90 : event.clientY + 38
      tooltip.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
  }

  return (
    <div className={'map' + (tracing ? ' tracing' : '')} aria-label="Peta interaktif kampus">
      <div className="satellite" style={{top: inset}}>
        <SatelliteLayer initial={home} onReady={setMap} onFailure={props.onSatelliteFailure} />
        {map && createPortal(
          <div ref={scene} className={'scene' + (model ? ' model' : '')} style={{width:grid.width,height:grid.height}}
            onPointerDown={e => {
              pointer.current = e.isPrimary && e.button === 0 ? {x:e.clientX, y:e.clientY} : null
              setHover(null)
            }}
            onPointerMove={e => {
              const start = pointer.current
              if (start && Math.hypot(e.clientX-start.x, e.clientY-start.y)>5) pointer.current = null
            }}
            onPointerCancel={() => { pointer.current = null }}
            onClickCapture={e => { if (e.detail && !pointer.current) e.stopPropagation() }}>
            {level && <>
              <svg ref={setBackdrop} aria-hidden="true" className="map-background" viewBox={`0 0 ${grid.width} ${grid.height}`} />
              <FkomCanvas map={map} level={level} />
            </>}
            <svg className="overlay" viewBox={`0 0 ${grid.width} ${grid.height}`}
              onPointerMove={e => {
                if (tracing) {
                  if (points.length && !e.buttons) setPreview(toImagePoint(e.currentTarget,e.clientX,e.clientY))
                } else {
                  const building = locationAt(e.target)
                  if (building && !buildings.includes(building)) setHover(null)
                  else if (building) showTooltip(e, building)
                  else if (hover) setHover(null)
                }
              }}
              onPointerLeave={() => { setPreview(null); setHover(null) }}
              onClick={e => {
                if (tracing) {
                  const point = toImagePoint(e.currentTarget, e.clientX, e.clientY)
                  if (point) onPoint(point)
                  setPreview(null)
                } else {
                  const building = locationAt(e.target)
                  if (level === 'roof' && e.target instanceof Element && e.target.closest('[data-street-bay]')) {
                    return props.onFront()
                  }
                  const surface = e.target instanceof Element && e.target.closest('[data-pitch], [data-wall]')
                  if (level && surface) {
                    const floor = surface.closest('.low-roofs, [data-single-storey]') ? 'G' : '1'
                    if (floor !== level && (!building || !buildings.includes(building))) return props.onOpenFloor(floor)
                  }
                  if (building && buildings.includes(building)) onSelect(building)
                }
              }}>
              {model && <CampusModel backdrop={level ? backdrop : null} angle={campus === 2 ? modelAngle : undefined} campus={campus} level={level} />}
              {!tracing && !selected && <path className="gate-road" transform={planTransform}
                d={gate.path} fill="none" stroke="transparent" strokeWidth="40" strokeLinecap="round"
                onClick={props.onSwitch} />}
              {tracing ? <g pointerEvents="none" stroke="#ffc042" style={{strokeWidth:'calc(2px * var(--inverse))'}}>
                <polygon points={previewPoints} fill="#f59e0b44" />
                {points.map((p,i) => <circle key={i} cx={p.x} cy={p.y} style={{r:'calc(4px * var(--inverse))'}} fill="#101621" />)}
              </g> : <>
                {lit.length > 0 && <path pointerEvents="none" d={dimmer} fillRule="evenodd" fill="#000" opacity=".45" />}
                {buildings.flatMap(b => roofPoints(b).map(roof => <polygon key={roof} data-location={b.id} points={roof}
                  className={lit.includes(b) ? 'roof highlighted' : 'roof'} strokeWidth="2" vectorEffect="non-scaling-stroke" />))}
              </>}
            </svg>
            {!tracing && <div className="labels" ref={labels} hidden={model && !showNames}>
              {campus === 2 && level !== 'roof' && level !== 'B' && !selected && filter === 'Semua' &&
                <div className="anchor lab-group" style={{left:assistantRoom.center.x, top:assistantRoom.center.y}}>
                  {occupiedFloor === 1
                    ? <button onClick={() => props.onFilter('Laboratorium')} aria-label="Perbesar laboratorium dan Ruang ASLAB">
                        <ZoomIn size={14} />Lab &amp; ASLAB
                      </button>
                    : <button onClick={() => props.onFilter('Administrasi')} aria-label="Perbesar ruang administrasi FKOM">
                        <ZoomIn size={14} />Administrasi
                      </button>}
                </div>}
              {level === 'roof' && !selected && filter === 'Semua' && <div className="anchor roof-entry" style={{left:onPlan(785,605).x,top:onPlan(785,605).y}}>
                <button aria-label="Buka denah Lantai 1 FKOM" onClick={() => props.onOpenFloor('1')}>FKOM <ZoomIn size={14} /></button>
              </div>}
              {buildings.map(b => {
                const pin = model ? modelCenter(b) : b.center
                return (
                  <div key={b.id} data-section={b.roofSection} data-lab={(b.category === 'Laboratorium' && b.floor === 1) || undefined} data-office={officeRow.has(b) || undefined} className={'anchor' + (active === b ? ' current' : '')}
                    style={{left:pin.x,top:pin.y}}
                    hidden={!matches(b) && active !== b || !!selected && active !== b && selected !== b}>
                    <button className="map-label" data-id={b.id} data-court={courtLabels.has(b) || undefined}
                      data-secretariat={b.id.startsWith('sekre-') ? b.label.replace('HIMA ', '') : undefined}
                      data-classroom={b.category === 'Ruang Kelas' ? b.label.slice(-1) : undefined} aria-label={b.name}
                      onPointerMove={e => showTooltip(e,b)} onPointerLeave={() => setHover(null)} onClick={() => onSelect(b)}>
                      <i><BuildingIcon id={b.id} size={21} /></i><span>{b.label}</span>
                    </button>
                  </div>
                )
              })}
            </div>}
            {!tracing && !selected && <div className="anchor gateway" style={{left:gatePin.x,top:gatePin.y}}>
              <button type="button" onClick={props.onSwitch} className="gate-button" aria-label={'Ke ' + gate.title}>
                <i>{campus === 1 ? <ArrowUpRight size={17} /> : <ArrowLeft size={17} />}</i>
                {gate.title}
              </button>
            </div>}
          </div>, map.getCanvasContainer())}
        {map && <MapTools map={map} zoomText={zoomText} onReset={props.onReset}
          namesVisible={model && !tracing ? showNames : undefined} onToggleNames={() => setShowNames(value => !value)} />}
      </div>
      <div className="vignette" />
      <div hidden={!hover} ref={tooltip} role="tooltip" className="tooltip glass top-0 left-0">
        <strong>{hover?.name}</strong><span>{hover?.category}</span>
      </div>
    </div>
  )
}

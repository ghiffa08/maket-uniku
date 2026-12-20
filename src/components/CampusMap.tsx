import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from 'react-zoom-pan-pinch'
import { buildings, outlines, type Building, type Filter, type Point } from '../data/buildings'
import { getCamera, type Size } from '../camera'
import { svgPoints, toImagePoint } from '../geometry'
import { MapTools } from './MapTools'
import { BuildingIcon } from './Icons'
import { CampusModel } from './CampusModel'

type Props = {
  selected: Building | null
  onSelect: (building: Building) => void
  filter: Filter
  model: boolean
  tracing: boolean
  points: Point[]
  onPoint: (point: Point) => void
  onReset: () => void
  revision: number
}

const viewport = () => ({ width: window.innerWidth, height: window.innerHeight })
const defaultSize = { width: 1600, height: 1000 }

function locationAt(target: EventTarget) {
  if (!(target instanceof Element)) return
  const id = target.getAttribute('data-location') ?? target.closest('[data-wall]')?.getAttribute('data-wall')
  return id ? buildings.find(b => b.id === id) : undefined
}

export function CampusMap(props: Props) {
  const { selected, filter, model, tracing, points, onPoint, onSelect } = props
  const [view, setView] = useState(viewport)
  const [image, setImage] = useState<Size>(defaultSize)
  const [source, setSource] = useState('/uniku-hd.webp')
  const [error, setError] = useState(false)
  const [hover, setHover] = useState<Building | null>(null)
  const [showNames, setShowNames] = useState(true)
  const tooltip = useRef<HTMLDivElement>(null)
  const [preview, setPreview] = useState<Point | null>(null)
  const camera = useRef<ReactZoomPanPinchRef>(null)
  const labels = useRef<HTMLDivElement>(null)
  const scene = useRef<HTMLDivElement>(null)
  const zoomText = useRef<HTMLOutputElement>(null)
  const pointer = useRef<Point | null>(null)
  const resized = useRef(true)
  const ready = image !== defaultSize
  const { width, height, unit, pose, minimum, inset } = useMemo(
    () => getCamera(view, image, selected, filter), [view, image, selected, filter],
  )
  const active = tracing ? null : hover ?? selected
  const matches = (b: Building) => filter === 'Semua' || filter === b.category

  function clearHover() {
    setHover(null)
  }

  useLayoutEffect(() => {
    const resize = () => {
      resized.current = true
      setView(viewport())
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  useLayoutEffect(() => {
    if (!ready) return
    clearHover()
    const instant = resized.current || matchMedia('(prefers-reduced-motion: reduce)').matches
    camera.current?.setTransform(pose.x, pose.y, pose.scale, instant ? 0 : 650, 'easeInOutCubic')
    if (instant) updateScale(pose.scale)
    resized.current = false
  }, [ready, pose.x, pose.y, pose.scale, props.revision, view])

  // Keep labels at screen size without re-rendering React on each animation frame.
  function updateScale(scale: number) {
    scene.current?.style.setProperty('--inverse', String(1 / scale))
    labels.current?.classList.toggle('compact', unit * scale < 0.173)
    labels.current?.classList.toggle('detailed', unit * scale > 0.35)
    const percent = Math.round(scale * 100) + '%'
    if (zoomText.current && zoomText.current.value !== percent) zoomText.current.value = percent
  }

  function showTooltip(event: PointerEvent, building: Building) {
    if (event.pointerType !== 'mouse' || event.buttons || tracing) return
    setHover(building)
    if (tooltip.current) {
      const x = Math.min(view.width - 270, event.clientX + 18)
      const y = event.clientY > 102 ? event.clientY - 90 : event.clientY + 38
      tooltip.current.style.transform = `translate3d(${x}px, ${y}px, 0)`
    }
  }

  const lit = active ? [active] : filter === 'Semua' ? [] : buildings.filter(matches)
  const cutouts = lit.flatMap(outlines).map(points => 'M' + points + 'Z').join('')
  const dimmer = 'M0 0H' + image.width + 'V' + image.height + 'H0Z' + cutouts
  const previewPoints = svgPoints(preview ? [...points, preview] : points)
  return (
    <div className={'map' + (tracing ? ' tracing' : '')} aria-label="Peta interaktif kampus">
      <TransformWrapper ref={camera} minScale={minimum} maxScale={Math.max(8, 3 / unit)}
        centerZoomedOut disablePadding alignmentAnimation={{ disabled: true, sizeX: 0, sizeY: 0 }}
        zoomAnimation={{ disabled: true }} doubleClick={{ disabled: true }} wheel={{ smoothStep: 0.0016 }}
        panning={{ velocityDisabled: true }} onTransformed={(_, state) => updateScale(state.scale)}
        onZoomStart={clearHover} onPanning={clearHover} onPinchingStart={() => { pointer.current = null }}>
        <TransformComponent wrapperStyle={{ width: '100%', height: view.height - inset, top: inset }}>
          <div ref={scene} className={'scene' + (model ? ' model' : '')} style={{ width, height, opacity: ready ? 1 : 0 }}
            onPointerDown={e => {
              pointer.current = e.isPrimary && e.button === 0 ? { x: e.clientX, y: e.clientY } : null
              clearHover()
            }}
            onPointerMove={e => {
              const start = pointer.current
              if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 5) pointer.current = null
            }}
            onPointerCancel={() => { pointer.current = null }}
            onClickCapture={e => { if (e.detail && !pointer.current) e.stopPropagation() }}>
            <img src={source} draggable={false} alt="Foto udara Universitas Kuningan" aria-hidden={model}
              onLoad={e => setImage({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
              onError={() => source.endsWith('.webp') ? setSource('/uniku.jpg') : setError(true)} />
            {ready && <>
              <svg className="overlay" viewBox={`0 0 ${image.width} ${image.height}`}
                onPointerMove={e => {
                  if (!tracing) {
                    const building = locationAt(e.target)
                    if (building) showTooltip(e, building)
                    else if (hover) clearHover()
                  } else if (points.length && !e.buttons && e.pointerType === 'mouse') {
                    setPreview(toImagePoint(e.currentTarget, e.clientX, e.clientY))
                  }
                }}
                onPointerLeave={() => { setPreview(null); clearHover() }}
                onClick={e => {
                  if (tracing) {
                    const point = toImagePoint(e.currentTarget, e.clientX, e.clientY)
                    if (point) onPoint(point)
                    setPreview(null)
                  } else {
                    const building = locationAt(e.target)
                    if (building) onSelect(building)
                  }
                }}>
                {model && <CampusModel />}
                {tracing ? <g pointerEvents="none" stroke="#ffc042" style={{ strokeWidth: `calc(${2 / unit}px * var(--inverse, 1))` }}>
                  <polygon points={previewPoints} fill="#f59e0b44" />
                  {points.map((p, i) => <circle key={i} cx={p.x} cy={p.y} style={{ r: `calc(${4 / unit}px * var(--inverse, 1))` }} fill="#101621" />)}
                </g> : <>
                  {lit.length > 0 && <path pointerEvents="none" d={dimmer} fillRule="evenodd" fill="#000" opacity=".45" />}
                  {buildings.flatMap(b => outlines(b).map(roof => <polygon key={roof} data-location={b.id} points={roof}
                    className={lit.includes(b) ? 'roof highlighted' : 'roof'}
                    strokeWidth={(lit.includes(b) ? 2 : 1.4) / unit} />))}
                </>}
              </svg>
              {!tracing && <div className="labels" ref={labels} hidden={model && !showNames}>
                {buildings.map(b => (
                  <div key={b.id} className={'anchor' + (active === b ? ' current' : '')}
                    style={{ left: b.center.x * unit, top: b.center.y * unit }}
                    hidden={!matches(b) && active !== b || !!selected && active !== b && selected !== b}>
                    <button className="map-label" data-id={b.id} aria-label={b.name}
                      onPointerMove={e => showTooltip(e, b)}
                      onPointerLeave={clearHover} onClick={() => onSelect(b)}>
                      <i><BuildingIcon id={b.id} size={21} /></i><span>{b.label}</span>
                    </button>
                  </div>
                ))}
              </div>}
            </>}
          </div>
        </TransformComponent>
        <MapTools zoomText={zoomText} onReset={props.onReset}
          namesVisible={model && !tracing ? showNames : undefined} onToggleNames={() => setShowNames(value => !value)} />
      </TransformWrapper>
      <div className="vignette" />
      <div hidden={!hover} ref={tooltip} role="tooltip" className="tooltip glass top-0 left-0">
        <strong>{hover?.name}</strong><span>{hover?.category}</span>
      </div>
      {!ready && <div className="loading">{error ? 'Foto kampus tidak dapat dimuat.' : 'Memuat peta kampus…'}</div>}
    </div>
  )
}

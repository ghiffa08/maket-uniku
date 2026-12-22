import { useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { ArrowLeft, Layers3, Minus, Plus, Scan } from 'lucide-react'
import { createFront } from './fkomScene'

type Props = { onClose: () => void; onPlan: () => void }
type Point = { x: number; y: number }
type View = Point & { zoom: number }
const home: View = { x: 0, y: 0.16, zoom: 1 }
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value))

function gesture(points: Map<number, Point>) {
  const [a, b = a] = points.values()
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, distance: Math.hypot(b.x - a.x, b.y - a.y) }
}

// Keep the original map mounted behind the dialog, including its camera and floor.
export default function FkomFront({ onClose, onPlan }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)
  const picture = useRef<HTMLCanvasElement>(null)
  const pointers = useRef(new Map<number, Point>())
  const [view, setView] = useState(home)
  const minZoom = 0.7
  const model = useRef<ReturnType<typeof createFront> | null>(null)

  useLayoutEffect(() => {
    const panel = dialog.current!
    panel.showModal()
    const scene = createFront(picture.current!)
    model.current = scene
    const observer = new ResizeObserver(() => setView((old) => ({ ...old })))
    observer.observe(panel)
    return () => {
      observer.disconnect()
      scene.dispose()
      panel.close()
    }
  }, [])

  useLayoutEffect(() => {
    model.current?.draw(view.x, view.y, view.zoom)
  }, [view])

  function move(dx: number, dy: number, factor = 1) {
    setView((old) => ({
      x: clamp(old.x - dx * 0.004, 1.05),
      y: Math.max(-0.04, Math.min(1.1, old.y + dy * 0.004)),
      zoom: Math.min(3, Math.max(minZoom, old.zoom * factor)),
    }))
  }

  function position(event: { clientX: number; clientY: number }) {
    const panel = dialog.current!
    return { x: event.clientX - panel.clientWidth / 2, y: event.clientY - panel.clientHeight / 2 }
  }

  function drag(event: PointerEvent) {
    const touches = pointers.current
    if (!touches.has(event.pointerId)) return
    const before = gesture(touches)
    touches.set(event.pointerId, position(event))
    const after = gesture(touches)
    move(after.x - before.x, after.y - before.y, before.distance ? after.distance / before.distance : 1)
  }

  return (
    <dialog
      ref={dialog}
      className="fkom-front"
      aria-labelledby="front-title"
      onCancel={onClose}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') move(90, 0)
        if (e.key === 'ArrowRight') move(-90, 0)
        if (e.key === 'ArrowUp') move(0, 90)
        if (e.key === 'ArrowDown') move(0, -90)
        if (e.key === '+' || e.key === '=') move(0, 0, 1.25)
        if (e.key === '-') move(0, 0, 0.8)
        if (e.key === '0') setView(home)
      }}
    >
      <div
        className="front-scene"
        onPointerDown={(e) => {
          if (e.button !== 0 || pointers.current.size >= 2) return
          e.currentTarget.setPointerCapture(e.pointerId)
          pointers.current.set(e.pointerId, position(e))
        }}
        onPointerMove={drag}
        onLostPointerCapture={(e) => pointers.current.delete(e.pointerId)}
        onDoubleClick={() => (view.zoom > 1 ? setView(home) : move(0, 0, 1.6))}
        onWheel={(e) => move(0, 0, Math.exp(-e.deltaY * 0.0015))}
      >
        <canvas
          ref={picture}
          role="img"
          aria-label="Model 3D fasad dan gerbang FKOM"
          data-zoom={view.zoom}
          data-angle={view.x}
        />
      </div>
      <div className="front-bar">
        <button className="directory-button" onClick={onClose}>
          <ArrowLeft size={17} /> Kembali ke peta
        </button>
        <div className="tool-group">
          <button
            aria-label="Perkecil tampak depan"
            disabled={view.zoom <= minZoom}
            onClick={() => move(0, 0, 0.8)}
          >
            <Minus size={18} />
          </button>
          <button aria-label="Atur ulang tampak depan" title="Atur ulang" onClick={() => setView(home)}>
            <Scan size={17} />
          </button>
          <button
            aria-label="Perbesar tampak depan"
            disabled={view.zoom >= 3}
            onClick={() => move(0, 0, 1.25)}
          >
            <Plus size={18} />
          </button>
        </div>
      </div>
      <div className="front-caption">
        <div>
          <p>Kampus 2 · Tampak depan 3D</p>
          <h2 id="front-title">Fakultas Ilmu Komputer</h2>
          <span>Geser untuk memutar · Cubit atau gulir untuk zoom</span>
        </div>
        <button onClick={onPlan}>
          <Layers3 size={17} /> Buka denah
        </button>
      </div>
    </dialog>
  )
}

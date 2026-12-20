import { useRef } from 'react'
import { Copy, PenTool, Trash2, Undo2, X } from 'lucide-react'
import type { Point } from '../data/buildings'
import { centroid, svgPoints } from '../geometry'

type Props = {
  points: Point[]
  setPoints: (points: Point[]) => void
  onClose: () => void
  notify: (message: string) => void
}

export function DevTracer({ points, setPoints, onClose, notify }: Props) {
  const output = useRef<HTMLTextAreaElement>(null)
  const { x, y } = centroid(points)
  const snippet = "points: '" + svgPoints(points) + "',\ncenter: { x: " + x + ", y: " + y + " },"
  async function copy() {
    try {
      await navigator.clipboard.writeText(snippet)
      notify('Titik SVG dan koordinat pusat disalin.')
    } catch {
      output.current?.select()
      notify('Papan klip tidak tersedia. Salin teks yang dipilih secara manual.')
    }
  }
  return (
    <aside className="glass panel tracer">
      <div className="flex items-center gap-2 mb-2">
        <PenTool className="text-amber-400" size={18} />
        <h2 className="font-bold flex-1">Dev Tracer</h2>
        <span className="eyebrow">{points.length} titik</span>
        <button className="icon-button" aria-label="Tutup Dev Tracer" onClick={onClose}><X size={18} /></button>
      </div>
      <p className="text-xs leading-relaxed text-slate-300">Klik sudut atap untuk menambah titik. Seret untuk menggeser peta.</p>
      <textarea ref={output} readOnly aria-label="Data poligon" value={points.length ? snippet : ''} placeholder="Minimal 3 titik" onFocus={e => e.target.select()} />
      <div className="flex gap-2">
        <button disabled={!points.length} onClick={() => setPoints(points.slice(0, -1))}><Undo2 size={16} />Urungkan</button>
        <button disabled={!points.length} onClick={() => setPoints([])}><Trash2 size={16} />Hapus semua</button>
      </div>
      <button className="primary mt-2 w-full" disabled={points.length < 3} onClick={copy}><Copy size={16} />Copy SVG Points</button>
    </aside>
  )
}

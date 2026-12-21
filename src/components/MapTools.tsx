import { useEffect, useState, type Ref } from 'react'
import { Compass, Eye, EyeOff, LocateFixed, Maximize, Minimize, Minus, Plus, RotateCcw, RotateCw } from 'lucide-react'
import type { Map } from 'maplibre-gl'

type Props = {
  map: Map
  zoomText: Ref<HTMLOutputElement>
  onReset: () => void
  namesVisible?: boolean
  onToggleNames: () => void
}

export function MapTools({ map, zoomText, onReset, namesVisible, onToggleNames }: Props) {
  const label = namesVisible ? 'Sembunyikan nama lokasi' : 'Tampilkan nama lokasi'
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const update = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  const rotate = (delta: number) => map.rotateTo(map.getBearing() + delta, { duration: 300 })
  return (
    <div className="map-tools" role="group" aria-label="Kontrol peta">
      <div className="tool-group rotation">
        <button title="Putar kiri" aria-label="Putar kiri" onClick={() => rotate(-30)}><RotateCcw size={17} /></button>
        <button title="Arah utara" aria-label="Arah utara" onClick={() => map.resetNorth()}><Compass size={19} /></button>
        <button title="Putar kanan" aria-label="Putar kanan" onClick={() => rotate(30)}><RotateCw size={17} /></button>
      </div>
      <div className="tool-group">
        <button title="Perbesar" aria-label="Perbesar" onClick={() => map.zoomIn({duration:240})}><Plus size={21} /></button>
        <output ref={zoomText} aria-label="Tingkat zoom" aria-live="off">100%</output>
        <button title="Perkecil" aria-label="Perkecil" onClick={() => map.zoomOut({duration:240})}><Minus size={21} /></button>
      </div>
      <div className="tool-group">
        {namesVisible !== undefined && <button title={label} aria-label={label} onClick={onToggleNames}>
          {namesVisible ? <Eye size={19} /> : <EyeOff size={19} />}
        </button>}
        <button title="Atur ulang peta" aria-label="Atur ulang peta" onClick={onReset}><LocateFixed size={20} /></button>
        {document.fullscreenEnabled && <button title="Layar penuh" aria-label="Layar penuh" aria-pressed={fullscreen}
          onClick={() => fullscreen ? document.exitFullscreen() : document.documentElement.requestFullscreen()}>
          {fullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
        </button>}
      </div>
    </div>
  )
}

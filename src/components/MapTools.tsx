import { useEffect, useState, type Ref } from 'react'
import { Eye, EyeOff, LocateFixed, Maximize, Minimize, Minus, Plus } from 'lucide-react'
import { useControls } from 'react-zoom-pan-pinch'

type Props = {
  zoomText: Ref<HTMLOutputElement>
  onReset: () => void
  namesVisible?: boolean
  onToggleNames: () => void
}

export function MapTools({ zoomText, onReset, namesVisible, onToggleNames }: Props) {
  const { zoomIn, zoomOut } = useControls()
  const label = namesVisible ? 'Sembunyikan nama lokasi' : 'Tampilkan nama lokasi'
  const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const update = () => setFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', update)
    return () => document.removeEventListener('fullscreenchange', update)
  }, [])
  return (
    <div className="map-tools" role="group" aria-label="Kontrol peta">
      <div className="tool-group">
        <button title="Perbesar" aria-label="Perbesar" onClick={() => zoomIn(.31, 240)}><Plus size={21} /></button>
        <output ref={zoomText} aria-label="Tingkat zoom" aria-live="off">100%</output>
        <button title="Perkecil" aria-label="Perkecil" onClick={() => zoomOut(.31, 240)}><Minus size={21} /></button>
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

import { useEffect, useRef, useState } from 'react'
import type { Map as MapLibreMap, StyleSpecification } from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import { allLocations, outlines } from '../data/buildings'
import { satelliteCamera, toLngLat } from '../data/geo'

// A coarse layer remains loaded under the detail tiles so the flight can
// cross the city without exposing blank space on slower connections.
const tiles = ['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}']
const style: StyleSpecification = {
  version: 8,
  sources: {
    region: { type: 'raster', tiles, tileSize: 256, maxzoom: 12 },
    imagery: {
      type: 'raster',
      tiles,
      tileSize: 256,
      // Level 19 returns placeholders at Kampus I. MapLibre overzooms the last available level.
      maxzoom: 18,
      attribution: 'Esri World Imagery',
    },
    campus: {
      type: 'geojson', tolerance: 0, maxzoom: 20,
      data: { type: 'FeatureCollection', features: allLocations.map(b => ({
        type: 'Feature', properties: { id: b.id, name: b.name, category: b.category },
        geometry: { type: 'MultiPolygon', coordinates: outlines(b).map(points => {
          const ring = points.split(/\s+/).map(pair => {
            const [x,y] = pair.split(',').map(Number)
            return toLngLat({x,y}, b.campus)
          })
          return [[...ring, ring[0]]]
        }) },
      })) },
    },
  },
  layers: [
    { id: 'region', type: 'raster', source: 'region' },
    { id: 'imagery', type: 'raster', source: 'imagery', paint: { 'raster-fade-duration': 0 } },
    { id: 'campus-fill', type: 'fill', source: 'campus', filter: ['==', 'id', ''],
      paint: { 'fill-color': '#f59e0b', 'fill-opacity': .30 } },
    { id: 'campus-line', type: 'line', source: 'campus', filter: ['==', 'id', ''],
      paint: { 'line-color': '#fbbf24', 'line-width': 2.5 } },
  ],
}

type Props = {
  initial: ReturnType<typeof satelliteCamera>
  onReady: (map: MapLibreMap | null) => void
  onFailure: () => void
}

export function SatelliteLayer({initial, onReady, onFailure}: Props) {
  const container = useRef<HTMLDivElement>(null)
  const startCamera = useRef(initial)
  const [error, setError] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    let disposed = false
    let map: MapLibreMap | undefined
    async function start() {
      const { default: maplibre } = await import('maplibre-gl')
      if (disposed || !container.current) return
      map = new maplibre.Map({
        container: container.current, style, ...startCamera.current,
        attributionControl: false, maxZoom: 22, minZoom: 12.5,
        cancelPendingTileRequestsWhileZooming: false,
        dragRotate: true, touchZoomRotate: true, pitchWithRotate: false,
        touchPitch: false, maxPitch: 0, bearingSnap: 0, fadeDuration: 0,
        doubleClickZoom: false, trackResize: false,
      })
      map.on('error', e => {
        if ('sourceId' in e && e.sourceId === 'imagery') onFailure()
        else console.warn('MapLibre', e.error)
      })
      map.getCanvas().setAttribute('aria-label', 'Peta Universitas Kuningan')
      onReady(map)
    }
    start().catch(err => {
      console.error(err)
      if (!disposed) setError(true)
    })
    return () => {
      disposed = true
      onReady(null)
      map?.remove()
    }
  }, [onReady, onFailure, attempt])

  return <>
    <div ref={container} className="satellite-layer" />
    {error && <div role="alert" className="satellite-loading">
      Peta membutuhkan WebGL. <button onClick={() => { setError(false); retry(n => n+1) }}>Coba lagi</button>
    </div>}
  </>
}

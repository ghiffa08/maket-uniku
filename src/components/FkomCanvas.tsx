import { useLayoutEffect, useRef } from 'react'
import type { Map as MapLibreMap } from 'maplibre-gl'
import { plan } from '../data/geo'
import { facadeOrigin, pramukaAngle } from '../data/pramukaPlan'
import type { FkomLevel } from './FkomFloors'
import type { createFront } from './fkomScene'

type Props = { map: MapLibreMap; level: FkomLevel }

export function FkomCanvas({ map, level }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const floor = useRef(level)
  const refresh = useRef<() => void>(null)

  useLayoutEffect(() => {
    floor.current = level
    refresh.current?.()
  }, [level])

  useLayoutEffect(() => {
    const node = canvas.current!
    const parent = node.parentElement!
    let model: ReturnType<typeof createFront> | undefined
    let disposed = false
    let lastView = ''
    function draw() {
      if (!model || !parent.style.transform) return
      const { clientWidth, clientHeight } = map.getContainer()
      const view = [parent.style.transform, floor.current, clientWidth, clientHeight].join('|')
      if (lastView === view || !clientWidth || !clientHeight) return
      const transform = new DOMMatrix(parent.style.transform)
      const origin = transform.transformPoint(facadeOrigin)
      const angle = Math.atan2(transform.b, transform.a) + ((pramukaAngle - 180) * Math.PI) / 180
      const scale = Math.hypot(transform.a, transform.b) * plan.scale * 10
      // Use a viewport-sized buffer at all zoom levels, not a campus-sized texture.
      node.style.transform = transform.inverse().toString()
      node.style.width = clientWidth + 'px'
      node.style.height = clientHeight + 'px'
      model.drawPlan(floor.current, origin.x, origin.y, scale, angle)
      node.dataset.ready = 'true'
      lastView = view
    }
    const lost = () => {
      lastView = ''
      delete node.dataset.ready
    }
    node.addEventListener('webglcontextlost', lost)
    import('./fkomScene')
      .then(({ createFront }) => {
        if (disposed) return
        model = createFront(node, true)
        refresh.current = draw
        draw()
        // The map updates the SVG matrix on move, before this render event.
        map.on('render', draw)
        node.addEventListener('webglcontextrestored', draw)
      })
      .catch((error) => console.warn('Maket SVG digunakan karena model 3D tidak dapat dimuat.', error))
    return () => {
      disposed = true
      refresh.current = null
      map.off('render', draw)
      node.removeEventListener('webglcontextrestored', draw)
      node.removeEventListener('webglcontextlost', lost)
      model?.dispose()
    }
  }, [map])
  return <canvas className="fkom-canvas" aria-hidden="true" ref={canvas} />
}

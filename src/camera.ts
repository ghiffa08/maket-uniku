import { sitesByCampus, outlines, type Building, type Filter } from './data/buildings'
import { grid, onPlan, satelliteCamera, sceneAngle, toLngLat, type Campus } from './data/geo'

export type Size = { width: number; height: number }

export function getCamera(view: Size, focus: Building | null, filter: Filter, campus: Campus, filterFloor?: 1 | 'G') {
  const { width: w, height: screenHeight } = view
  const landscapePhone = screenHeight <= 510 && w > screenHeight
  const mobile = w < 768 && !landscapePhone
  const inset = landscapePhone ? 56 : mobile ? (focus ? 70 : 130) : w < 990 ? 82 : 0
  const h = screenHeight - inset
  const buildings = sitesByCampus[campus]
  // Leave the gate above the bottom controls, even on short phone screens.
  // Reserve space above the gate for the FKOM floor switcher on short phones.
  // Apply this in both modes so switching to the model doesn't move the camera.
  const floorSpace = mobile && campus === 2 ? Math.min(44, Math.max(0, 600 - h)) : 0
  const unit = mobile ? Math.max(.045, Math.min((w - 44) / 3040, (h - 222 - floorSpace) / 3180))
    : Math.min(w / 3780, h / 3660)
  const shift = mobile ? (95 - floorSpace / 2) / unit : 0
  const angle = sceneAngle(campus) * Math.PI / 180
  const base = { x: campus === 1 ? 4096 : onPlan(765, 650).x, y: campus === 1 ? 1785 : onPlan(775, 660).y }
  const home = satelliteCamera({
    x: base.x - Math.sin(angle) * shift,
    y: base.y + Math.cos(angle) * shift,
  }, unit, campus)
  const stops = focus ? [focus] : filter === 'Semua' ? [] : buildings.filter(b => b.category === filter && (!filterFloor || b.floor === filterFloor))
  if (!stops.length) return { inset, home, target: home }

  const points = stops.flatMap(b => outlines(b).join(' ').split(/\s+/).map(pair => {
    const [x,y] = pair.split(',').map(Number)
    return {x,y}
  }))
  const xs = points.map(p => p.x), ys = points.map(p => p.y)
  const center = focus && !focus.otherRoofs ? focus.center :
    { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
  const xRadius = Math.max(...xs.map(x => Math.abs(x - center.x)))
  const yRadius = Math.max(...ys.map(y => Math.abs(y - center.y)))
  const availableW = focus && !mobile ? w - Math.min(w * .49, 402) : w
  const availableH = mobile && focus ? screenHeight * .48 - inset : h - (focus ? 150 : 120)
  // A circumscribed circle leaves room for the entire site at any user bearing.
  const radius = Math.hypot(xRadius, yRadius)
  const fit = focus ? Math.min(availableW, availableH) / (2.18 * radius)
    : Math.min(w / (2*xRadius + 480), availableH / (2*yRadius + 340))
  if (!focus && (filter === 'Laboratorium' || filter === 'Ruang Kelas' || (campus === 2 && filter === 'Administrasi'))) {
    const row = filter === 'Ruang Kelas'
    const panel = row && w > 990 && w / screenHeight > 1.2 ? 212 : 0
    const scale = Math.min((w - panel) / (2*xRadius + 290), (h - (row && !mobile ? 250 : 165)) / (2*yRadius + 150), .58)
    return {inset, home, target: {
      ...satelliteCamera(center, Math.max(scale, unit), campus),
      offset: [panel / 2, mobile ? -68 : -18] as [number, number],
    }}
  }
  const pixels = focus ? Math.min(unit * 4, fit) : Math.min(unit, fit)
  const target = {
    center: toLngLat(center, campus), zoom: satelliteCamera(center, pixels, campus).zoom,
    offset: [(availableW - w)/2, mobile && focus ? (availableH - h)/2 : 0] as [number, number],
  }
  return { inset, home, target }
}

// The ground plane is affine in Web Mercator at pitch 0. Project three
// control points so SVG detail, hit areas and the tracer share the GL camera.
export const control = (campus: Campus) => [
  toLngLat({x:0,y:0}, campus),
  toLngLat({x:grid.width,y:0}, campus),
  toLngLat({x:0,y:grid.height}, campus),
]

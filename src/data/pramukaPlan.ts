import { laboratories, outlines, type Building } from './buildings'
import { plan, planTransform } from './geo'

// Work in the local axes of the FKOM building, then rotate the complete
// floor plan once. Never round individual corners to whole screen pixels.
const origin = {x: 499, y: 233}
export const pramukaAngle = 18
const cos = Math.cos(pramukaAngle * Math.PI / 180)
const sin = Math.sin(pramukaAngle * Math.PI / 180)
export const localAxes = `translate(${origin.x} ${origin.y}) rotate(${pramukaAngle})`
export const pramukaTransform = `${planTransform} ${localAxes}`

type Vertex = [number, number]
function polygon(...corners: Vertex[]) {
  return corners.map(([x,y]) => {
    const px = plan.x + (origin.x + x*cos - y*sin) * plan.scale
    const py = plan.y + (origin.y + x*sin + y*cos) * plan.scale
    return px.toFixed(4) + ',' + py.toFixed(4)
  }).join(' ')
}

function rect(left: number, top: number, right: number, bottom: number) {
  return polygon([left,top], [right,top], [right,bottom], [left,bottom])
}

// Shared edges of the lab row, side wings and the rear block.
const west = 118, east = 688
const front = 162, court = 324, rear = 527
const bay = (east - west) / laboratories.length
const aslabBase = 198
const labRoofs = laboratories.map((room, i) => {
  const x = west + i * bay
  const top = i === 2 || i === 3 ? aslabBase : front
  return [room.id, [rect(x, top, x + bay, court)]] as const
})

export const courtBox = { x: 239, y: 360, width: 298, height: 119 }
const footprints = new Map<string, readonly string[]>([
  ...labRoofs,
  ['aslab', [rect(west + 2*bay, 92, west + 4*bay, aslabBase)]],
  ['ukm-timbal', [rect(-8, 0, west, 54)]],
  ['bem-fkom', [rect(-8, 54, west, 108)]],
  ['kantin-fkom', [rect(-8, 108, west, front)]],
  ['perpustakaan-fkom', [rect(east, -6, 814, 192)]],
  ['fkom', [
    // Preserve the rectangular entrance projection and both courtyard recesses.
    polygon([42,rear], [814,rear], [814,659], [570,659], [570,742], [430,742], [430,659], [42,659]),
    polygon([-48,front], [west,front], [west,court], [200,court], [200,rear], [42,rear], [42,605], [-48,605]),
    polygon([east,192], [814,192], [814,rear], [560,rear], [560,court], [east,court]),
  ]],
  ['lapangan-fkom', [rect(courtBox.x, courtBox.y, courtBox.x + courtBox.width, courtBox.y + courtBox.height)]],
])

export function modelOutlines(building: Building) {
  if (building.campus === 2) return footprints.get(building.id) ?? outlines(building)
  return outlines(building)
}

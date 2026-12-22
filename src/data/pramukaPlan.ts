import { classrooms, courtRooms, laboratories, leftCourtRooms, offices, rightFacilities, secretariats, sideClassrooms, outlines, type Building } from './buildings'
import { plan, planTransform } from './geo'

// Work in the local axes of the FKOM building, then rotate the complete
// floor plan once. Never round individual corners to whole screen pixels.
const origin = {x: 499, y: 233}
export const pramukaAngle = 18
const cos = Math.cos(pramukaAngle * Math.PI / 180)
const sin = Math.sin(pramukaAngle * Math.PI / 180)
export const localAxes = `translate(${origin.x} ${origin.y}) rotate(${pramukaAngle})`
export const pramukaTransform = `${planTransform} ${localAxes}`

function point(x: number, y: number) {
  return {
    x: plan.x + (origin.x + x*cos - y*sin) * plan.scale,
    y: plan.y + (origin.y + x*sin + y*cos) * plan.scale,
  }
}

export const facadeOrigin = point(403, 162)

function rect(left: number, top: number, right: number, bottom: number) {
  const corners = [[left,top], [right,top], [right,bottom], [left,bottom]]
  return corners.map(([x,y]) => {
    const p = point(x, y)
    return p.x.toFixed(4) + ',' + p.y.toFixed(4)
  }).join(' ')
}

// Three labs on either side of the covered central bay, facing the sports field.
const west = 118, east = 688
const front = 162, court = 324, rear = 527, backEdge = 659
const leftEdge = -48, rightEdge = 814, studentRight = leftEdge + 126
const centerBay = { left: 308, right: 498, top: 198 }
// Roofs span entire wings, independent of the room partitions on level 1.
// Use the same edges for the pitched surfaces and the underlying floor.
const wings = {
  rear: [west, rear, rightEdge, backEdge],
  left: [leftEdge, front, west, backEdge],
  right: [east, 192, rightEdge, rear],
  leftInner: [west, court, 200, rear],
  rightInner: [560, court, east, rear],
  library: [east, -6, rightEdge, 192],
  student: [leftEdge, 0, studentRight, front],
  labs: [west, front, east, court],
  assistant: [centerBay.left, 92, centerBay.right, centerBay.top],
} as const

// These five buildings have no upper storey. Their roofs remain in the
// level 1 view and each has a single row of windows in the facade.
const lowWings = new Set(['right', 'leftInner', 'rightInner', 'student', 'library'])
export const pitchedRoofs = Object.entries(wings).map(([id, [x, y, endX, endY]]) => ({
  id, x, y, width: endX - x, height: endY - y, singleStorey: lowWings.has(id),
}))

export const singleStoreyOutlines = new Set(
  pitchedRoofs.filter(roof => roof.singleStorey).map(({x,y,width,height}) => rect(x,y,x+width,y+height)),
)

const classStart = wings.leftInner[2]
const classWidth = (rightEdge - classStart) / classrooms.filter(room => room.floor === 1).length
const roomCenters = new Map(classrooms.map(room =>
  [room.id, point(rightEdge - (room.classroomBay + .5) * classWidth, (rear + backEdge) / 2)]
))
export const modelCenter = (building: Building) => roomCenters.get(building.id) ?? building.center

const classroomPlans = classrooms.map(room => {
  const x = rightEdge - (room.classroomBay + 1) * classWidth
  return [room.id, [rect(x, rear, x + classWidth, backEdge)]] as const
})

const secretariatWidth = (classStart - west) / 2
const secretariatPlans = secretariats.map(({id, bay}) => {
  const x = west + bay * secretariatWidth
  roomCenters.set(id, point(x + secretariatWidth / 2, (rear + backEdge) / 2))
  return [id, [rect(x, rear, x + secretariatWidth, backEdge)]] as const
})

function verticalRooms(rooms: Building[], left: number, right: number, edges: number[]) {
  return rooms.map(({id}, i) => {
    const top = edges[i], bottom = edges[i + 1]
    roomCenters.set(id, point((left + right) / 2, (top + bottom) / 2))
    return [id, [rect(left, top, right, bottom)]] as const
  })
}

const facilityPlans = verticalRooms(rightFacilities, east, rightEdge, [wings.right[1], 376, 427, rear])
const leftCourtPlans = verticalRooms(leftCourtRooms, wings.leftInner[0], wings.leftInner[2],
  [court, (court + rear) / 2, rear])
// Approximate the lab, classroom and smaller pantry in a 2:2:1 ratio.
const fifth = (rear - court) / 5
const courtPlans = verticalRooms(courtRooms, wings.rightInner[0], east,
  [court, court + 2 * fifth, court + 4 * fifth, rear])

const sideHeight = (backEdge - front) / sideClassrooms.length
const sidePlans = sideClassrooms.map((room, i) => {
  const bottom = backEdge - i * sideHeight
  roomCenters.set(room.id, point((leftEdge + west) / 2, bottom - sideHeight / 2))
  return [room.id, [rect(leftEdge, bottom - sideHeight, west, bottom)]] as const
})
roomCenters.set('parkir-fkom', point((leftEdge + west) / 2, (front + backEdge) / 2))
roomCenters.set('fkom', point((centerBay.left + centerBay.right) / 2, (centerBay.top + court) / 2))

const labRoofs = laboratories.map((room, i) => {
  const [start, end] = i < 3 ? [west, centerBay.left] : [centerBay.right, east]
  const edge = (n: number) => start + (end - start) * n / 3
  const column = i % 3
  const left = edge(column), right = edge(column + 1)
  roomCenters.set(room.id, point((left + right) / 2, (front + court) / 2))
  return [room.id, [rect(left, front, right, court)]] as const
})

const officePlans = offices.map(({id}, index) => {
  roomCenters.set(id, modelCenter(laboratories[index]))
  return [id, labRoofs[index][1]] as const
})

const studentCenterX = (leftEdge + studentRight) / 2
roomCenters.set('ukm-timbal', point(studentCenterX, 27))
roomCenters.set('bem-fkom', point(studentCenterX, 81))
roomCenters.set('kantin-fkom', point(studentCenterX, 135))

export const courtBox = { x: 239, y: 360, width: 298, height: 119 }
const footprints = new Map<string, readonly string[]>([
  ...labRoofs,
  ...classroomPlans,
  ...sidePlans,
  ...officePlans,
  ...secretariatPlans,
  ...facilityPlans,
  ...leftCourtPlans,
  ...courtPlans,
  ['parkir-fkom', [rect(...wings.left)]],
  ['aslab', [rect(...wings.assistant)]],
  ['ukm-timbal', [rect(leftEdge, 0, studentRight, 54)]],
  ['bem-fkom', [rect(leftEdge, 54, studentRight, 108)]],
  ['kantin-fkom', [rect(leftEdge, 108, studentRight, front)]],
  ['perpustakaan-fkom', [rect(...wings.library)]],
  ['fkom', [rect(centerBay.left, centerBay.top, centerBay.right, court)]],
  ['lapangan-fkom', [rect(courtBox.x, courtBox.y, courtBox.x + courtBox.width, courtBox.y + courtBox.height)]],
])

export function modelOutlines(building: Building) {
  if (building.campus === 2) return footprints.get(building.id) ?? outlines(building)
  return outlines(building)
}

// The remaining low wing has no rooms assigned on level 1.
export function upperOutlines(building: Building) {
  const shapes = modelOutlines(building)
  return building.id === 'fkom' ? shapes.filter(points => !singleStoreyOutlines.has(points)) : shapes
}

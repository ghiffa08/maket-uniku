import type { Point } from './buildings'

// Local drawing coordinates, independent of the user's screen and tile resolution.
// Control view: Esri World Imagery, 1600 x 1300 CSS px, zero pitch.
export const grid = { width: 8192, height: 4044 }
export const plan = { x: 1776, y: 60, scale: 2.9 }
export const planTransform = `translate(${plan.x} ${plan.y}) scale(${plan.scale})`
export type Campus = 1 | 2
export const onPlan = (x: number, y: number) => ({
  x: Math.round(plan.x + x * plan.scale), y: Math.round(plan.y + y * plan.scale),
})

// Each survey has its own scale. Campus 2 defaults to facing the front entrance on Jalan Pramuka.
const surveyBearing = -74
export const campusBearing: Record<Campus, number> = { 1: -74, 2: 131 }
export const sceneAngle = (campus: Campus) => surveyBearing - campusBearing[campus]
const references = {
  1: { lng: 108.500701, lat: -6.975032, zoom: 18.3 },
  2: { lng: 108.4775544, lat: -6.9758710, zoom: 19.6 },
}
const radians = Math.PI / 180


// Rotate into Web Mercator, then invert the projection to WGS84.
// MapLibre uses a 512 px world at zoom 0, even with a 256 px raster service.
export function toLngLat(point: Point, campus: Campus = 1): [number, number] {
  const reference = references[campus]
  const angle = surveyBearing * radians
  const world = 512 * 2 ** reference.zoom
  const northing = Math.asinh(Math.tan(reference.lat * radians))
  const x = (point.x - plan.x) / plan.scale - 800
  const y = (point.y - plan.y) / plan.scale - 650
  const east = (x * Math.cos(angle) - y * Math.sin(angle)) / world
  const south = (x * Math.sin(angle) + y * Math.cos(angle)) / world
  return [
    reference.lng + 360 * east,
    Math.atan(Math.sinh(northing - 2 * Math.PI * south)) / radians,
  ]
}

export function satelliteCamera(center: Point, pixelsPerUnit: number, campus: Campus = 1) {
  const reference = references[campus]
  return {
    center: toLngLat(center, campus), bearing: campusBearing[campus], pitch: 0,
    zoom: reference.zoom + Math.log2(pixelsPerUnit * plan.scale),
  }
}

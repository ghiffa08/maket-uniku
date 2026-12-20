import type { Point } from './data/buildings'

export function svgPoints(points: Point[]) {
  return points.map(p => p.x + ',' + p.y).join(' ')
}

// Shoelace centroid. Collinear points fall back to their arithmetic mean.
export function centroid(points: Point[]): Point {
  let area = 0, x = 0, y = 0
  points.forEach((p, i) => {
    const q = points[(i + 1) % points.length]
    const cross = p.x * q.y - q.x * p.y
    area += cross
    x += (p.x + q.x) * cross
    y += (p.y + q.y) * cross
  })
  const mean = (key: keyof Point) => points.reduce((sum, p) => sum + p[key], 0) / (points.length || 1)
  return {
    x: Math.round(area ? x / (3 * area) : mean('x')),
    y: Math.round(area ? y / (3 * area) : mean('y')),
  }
}

export function toImagePoint(svg: SVGSVGElement, clientX: number, clientY: number) {
  const matrix = svg.getScreenCTM()
  if (!matrix) return null
  const point = new DOMPoint(clientX, clientY).matrixTransform(matrix.inverse())
  return { x: Math.round(point.x), y: Math.round(point.y) }
}

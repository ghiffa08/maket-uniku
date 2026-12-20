import { buildings, outlines, type Building, type Filter } from './data/buildings'

export type Size = { width: number; height: number }

export function getCamera(view: Size, image: Size, focus: Building | null, filter: Filter) {
  const { width: w, height: screenHeight } = view
  const landscapePhone = screenHeight <= 510 && w > screenHeight
  const mobile = w < 768 && !landscapePhone
  // In narrow views reserve room above the image for controls. Otherwise
  // the north edge of the photo cannot be panned clear of the header.
  const inset = landscapePhone ? 56 : mobile ? (focus ? 70 : 130) : w < 990 ? 82 : 0
  const h = screenHeight - inset
  const cover = Math.max(w / image.width, h / image.height)
  // At 100%, fit the campus inside the controls and crop the surrounding fields.
  const unit = Math.max(cover, mobile ? screenHeight * 1.09 / image.height : 0, Math.min(w / 5050, h / 3490))
  const width = unit * image.width
  const height = unit * image.height
  const home = { x: image.width * (mobile ? 0.486 : 0.492), y: mobile ? h / (2 * unit) : image.height * 0.428 }
  let center = home
  let scale = 1
  let targetX = w / 2
  let targetY = h / 2
  if (focus) {
    center = focus.center
    const availableW = mobile ? w : w - Math.min(w * 0.49, 402)
    const availableH = mobile ? screenHeight * 0.48 - inset : h - 170
    targetX = availableW / 2
    targetY = mobile ? availableH / 2 : h / 2
    const points = outlines(focus).join(' ').split(/\s+/).map(pair => {
      const [x, y] = pair.split(',').map(Number)
      return { x, y }
    })
    if (focus.otherRoofs) {
      const xs = points.map(({x}) => x)
      const ys = points.map(({y}) => y)
      center = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
    }
    const halfWidth = Math.max(...points.map(({x}) => Math.abs(x - center.x)))
    const halfHeight = Math.max(...points.map(({y}) => Math.abs(y - center.y)))
    scale = Math.max(1, Math.min(4, availableW / (2.55 * halfWidth * unit), availableH / (2.8 * halfHeight * unit)))
  } else if (filter !== 'Semua') {
    const matches = buildings.filter(b => b.category === filter)
    const xs = matches.map(b => b.center.x)
    const ys = matches.map(b => b.center.y)
    center = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
    scale = Math.min(1, w / ((Math.max(...xs) - Math.min(...xs) + 850) * unit))
  }
  function bound(position: number, viewport: number, size: number) {
    return size < viewport ? (viewport - size) / 2 : Math.max(viewport - size, Math.min(0, position))
  }
  const pose = {
    x: bound(targetX - center.x * unit * scale, w, width * scale),
    y: bound(targetY - center.y * unit * scale, h, height * scale),
    scale,
  }
  return { width, height, unit, pose, inset, minimum: Math.min(w / width, h / height) }
}

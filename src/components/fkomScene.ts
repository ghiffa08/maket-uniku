import * as T from 'three'
import type { FkomLevel } from './FkomFloors'
import { pitchedRoofs } from '../data/pramukaPlan'

// Local plan units run away from the street. Face the entrance from Jalan Pramuka.
const white = '#f6f5eb',
  blue = '#18469b',
  gold = '#ffc637',
  stone = '#606369'
const glass = '#26435a',
  metal = '#a6bac4',
  slate = '#605e68',
  clay = '#be6947'

export function createFront(canvas: HTMLCanvasElement, aerial = false) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.shadowMap.needsUpdate = true
  const scene = new T.Scene()
  const camera = new T.PerspectiveCamera(32, 1, 0.25, 300)
  const sun = new T.DirectionalLight('#fff4db', 2.15)
  sun.position.set(-34, 54, 30)
  sun.castShadow = true
  Object.assign(sun.shadow.camera, { left: -52, right: 52, top: 46, bottom: -46, near: 1, far: 160 })
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.025
  scene.add(sun, new T.HemisphereLight('#f5faff', '#d5d6e1', 1.83))
  if (!aerial) scene.fog = new T.Fog('#ebf1f5', 78, 135)

  // Batch repeated details such as fence rails and window mullions.
  const layers = {
    lower: new T.Group(),
    upper: new T.Group(),
    roof: new T.Group(),
    low: new T.Group(),
    lowRoof: new T.Group(),
    west: new T.Group(),
    gate: new T.Group(),
    landscape: new T.Group(),
  }
  const boxes = new Map<T.Group, [T.Matrix4, T.Color][]>()
  let group = layers.lower
  function box(x: number, y: number, z: number, w: number, h: number, d: number, c: string) {
    if (!boxes.has(group)) boxes.set(group, [])
    boxes.get(group)!.push([new T.Matrix4().makeScale(w, h, d).setPosition(x, y, z), new T.Color(c)])
  }
  function mesh(geometry: T.BufferGeometry, color: string) {
    const m = new T.Mesh(
      geometry,
      new T.MeshStandardMaterial({ color, flatShading: true, side: T.DoubleSide }),
    )
    m.receiveShadow = m.castShadow = true
    group.add(m)
    return m
  }
  function hip(x: number, y: number, z: number, w: number, d: number, h: number, color: string) {
    box(x, y - 0.09, z, w, 0.18, d, '#434854')
    const a = w / 2,
      b = d / 2,
      u = Math.max(0, a - b),
      v = Math.max(0, b - a)
    const p = [-a, 0, b],
      q = [a, 0, b],
      r = [a, 0, -b],
      s = [-a, 0, -b]
    const l = [-u, h, v],
      t = [u, h, -v]
    const geo = new T.BufferGeometry()
    geo.setAttribute(
      'position',
      new T.Float32BufferAttribute([p, q, t, p, t, l, q, r, t, r, s, l, r, l, t, s, p, l].flat(), 3),
    )
    geo.computeVertexNormals()
    mesh(geo, color).position.set(x, y, z)
    // Ridge caps and horizontal courses follow the shrinking hip perimeter.
    const trim = color === clay ? '#a95636' : '#504e59'
    const steps = Math.ceil(Math.min(a, b) / 0.42)
    for (let i = 1; i <= steps; i++) {
      const f = i / steps,
        y0 = y + h * f,
        rx = a - (a - u) * f,
        rz = b - (b - v) * f
      for (const side of [-1, 1]) {
        if (rx > 0) box(x, y0, z + side * rz, 2 * rx, 0.043, 0.07, trim)
        if (rz > 0) box(x + side * rx, y0, z, 0.07, 0.043, 2 * rz, trim)
      }
    }
  }
  const labels: T.CanvasTexture[] = []
  function badge(x: number, y: number, z: number, sign = false) {
    const surface = document.createElement('canvas')
    surface.width = sign ? 2048 : 384
    surface.height = 384
    const ctx = surface.getContext('2d')!
    ctx.translate(surface.width / 2, sign ? 72 : 192)
    ctx.save()
    ctx.scale(sign ? 0.76 : 2, sign ? 0.76 : 2)
    ctx.strokeStyle = ctx.fillStyle = '#173762'
    ctx.lineWidth = 7
    ctx.beginPath()
    ctx.arc(0, 0, 78, 0, Math.PI * 2)
    ctx.stroke()
    ctx.stroke(new Path2D('M-53 -24Q-52 27 0 47Q52 27 53 -24M-32 -35L0 23 32 -35M0 -53V23M-26 55H26'))
    ctx.restore()
    if (sign) {
      ctx.font = 'bold 92px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('FAKULTAS ILMU KOMPUTER', 0, 152)
      ctx.fillText('UNIVERSITAS KUNINGAN', 0, 256)
    }
    const map = new T.CanvasTexture(surface)
    map.colorSpace = T.SRGBColorSpace
    labels.push(map)
    const panel = new T.Mesh(
      new T.PlaneGeometry(sign ? 16 : 1, sign ? 3 : 1),
      new T.MeshBasicMaterial({ map, transparent: true }),
    )
    panel.position.set(x, y, z)
    group.add(panel)
  }

  for (const wing of pitchedRoofs) {
    const w = wing.width / 10,
      d = wing.height / 10,
      x = (403 - wing.x) / 10 - w / 2,
      z = (162 - wing.y) / 10 - d / 2
    const high = wing.id === 'assistant'
    const h = high ? 8.8 : wing.singleStorey ? 3.65 : 8
    const west = wing.id === 'left'
    group = west ? layers.west : wing.singleStorey ? layers.low : layers.lower
    const base = Math.min(h, 4)
    box(x, base / 2, z, w, base, d, white)
    if (h > base) {
      group = layers.upper
      box(x, (h + base) / 2, z, w, h - base, d, white)
    }
    group = wing.singleStorey ? layers.lowRoof : layers.roof
    hip(
      x,
      h,
      z,
      w + 1,
      d + 0.9,
      high ? 2.85 : wing.singleStorey ? 2 : 2.4,
      high ? '#514f58' : wing.id === 'labs' ? slate : clay,
    )
    // Window rhythm on the long classroom and courtyard elevations.
    if (wing.id === 'rear' || wing.id === 'labs' || west) {
      for (const y of [2, 6]) {
        group = y === 6 ? layers.upper : west ? layers.west : layers.lower
        const frame = y === 6 ? blue : metal
        if (west) {
          for (let i = 0; i < 13; i++) {
            const center = z + (i - 6) * 3.65
            box(x + w / 2, y, center, 0.22, 2.1, 2.9, frame)
            box(x + w / 2 + 0.12, y, center, 0.05, 1.85, 2.65, glass)
            box(x + w / 2 + 0.16, y, center, 0.05, 1.9, 0.08, metal)
          }
        } else {
          for (const direction of wing.id === 'rear' ? [1, -1] : [-1]) {
            const count = Math.floor(w / 3.7)
            const face = z + (direction * d) / 2
            for (let i = 0; i < count; i++) {
              const center = x - w / 2 + ((i + 0.5) * w) / count
              if (direction === 1 && (center < -15 || center > 20)) continue
              box(center, y, face, 3, 2.1, 0.24, frame)
              box(center, y, face + direction * 0.13, 2.74, 1.84, 0.06, glass)
              box(center, y, face + direction * 0.18, 0.08, 1.9, 0.06, metal)
            }
          }
        }
      }
    }
    group = layers.low
    if (wing.id === 'library' || wing.id === 'student') {
      for (let i = -2; i <= 2; i++) {
        box(x + i * 2.4, 1.8, z + d / 2, 2, 2, 0.15, glass)
        box(x + i * 2.4, 1.8, z + d / 2 + 0.1, 0.07, 2, 0.08, metal)
        box(x + (Math.sign(x) * w) / 2, 1.85, z + i * 3, 0.14, 2, 2.4, glass)
      }
    }
  }
  function windowPane(x: number, y: number, z: number, w: number, h: number, frame: string) {
    box(x, y, z, w, h, 0.29, frame)
    box(x, y, z + 0.15, w - 0.32, h - 0.33, 0.06, glass)
    for (const i of [-1, 0, 1]) box(x + i * w * 0.23, y, z + 0.2, 0.052, h - 0.31, 0.055, metal)
    box(x, y + 0.27, z + 0.2, w - 0.31, 0.055, 0.06, metal)
    box(x, y - h / 2, z, w + 0.1, 0.1, 0.48, frame)
  }
  for (const side of [-1, 1]) {
    const end = side * 24.5
    group = layers.roof
    hip(end, 8.95, -2.8, 8.7, 7, 1.36, slate)
    box(end, 8.52, -2.8, 7.9, 0.87, 6.32, white)
    for (let k = -3; k <= 3; k++) box(end + k, 8.63, 0.38, 0.21, 0.37, 0.06, glass)
    group = layers.upper
    box(end, 6.1, 0, 8, 4, 0.45, stone)
    box(end, 8.2, 0, 8, 0.35, 0.48, blue)
    for (let i = 0; i < 4; i++) {
      const x = side * (10.5 + i * 2.9)
      group = layers.upper
      windowPane(x, 6, 0.15, 2.68, 2.32, blue)
      group = layers.lower
      windowPane(x, 2, 0.1, 2.78, 1.92, metal)
      box(x - 1.43 * side, 1.92, 0.32, 0.29, 3.84, 0.53, blue)
      group = layers.upper
      box(x, 4.6, 0.53, 0.92, 0.52, 0.45, '#e3e5e3')
      const fan = mesh(new T.CylinderGeometry(0.19, 0.19, 0.035, 12), stone)
      fan.rotation.x = Math.PI / 2
      fan.position.set(x - 0.17, 4.6, 0.76)
    }
    for (const i of [-1, 1]) {
      group = layers.upper
      windowPane(end + i * 1.93, 6, 0.39, 3.65, 2.24, gold)
      group = layers.lower
      windowPane(end + i * 1.93, 2, 0.15, 3.65, 1.96, blue)
      box(end + i * 3.81, 1.95, 0.22, 0.35, 3.9, 0.71, blue)
    }
    hip(side * 15, 3.8, 0.7, 11.4, 2, 0.55, '#584a46')
    box(side * 9.5, 2, 3.5, 0.15, 4, 7, stone)
    group = layers.upper
    box(side * 9.5, 6, 3.5, 0.15, 4, 7, stone)
    for (const z of [2, 5]) box(side * 9.6, 6, z, 0.16, 2, 2.4, glass)
    windowPane(side * 8.53, 6.3, 7.16, 1.8, 2.7, blue)
    group = layers.lower
    for (const x of [5.2, 8.8]) {
      box(x * side, 1.85, 8, 0.75, 3.7, 0.8, blue)
      box(x * side, 0.29, 8, 1, 0.58, 1, stone)
      for (let j = 1; j <= 4; j++) box(x * side, j * 0.69, 8, 0.78, 0.054, 0.83, metal)
    }
    windowPane(side * 6.9, 1.9, 7.06, 2.3, 2, metal)
    windowPane(side * 1.45, 1.73, 7.12, 2.86, 3.28, '#313d4b')
    box(side * 0.22, 1.45, 7.4, 0.065, 0.65, 0.12, gold)
  }
  group = layers.upper
  box(0, 6.36, 7.04, 15.2, 4.58, 0.24, gold)
  badge(0, 6.25, 7.18, true)
  group = layers.lower
  box(0, 3.57, 8.1, 19, 0.32, 2.9, blue)
  hip(0, 3.9, 8, 20.1, 3.8, 0.7, '#54474a')
  for (let i = 0; i < 3; i++) box(0, 0.055 + i * 0.11, 8.5 - i * 0.24, 12, 0.11, 3.6 - i * 0.48, stone)

  group = layers.landscape
  box(0, -0.13, 0, 240, 0.23, 200, '#c8d7ac')
  box(0, -0.06, 9, 65, 0.12, 18, '#ced3d8')
  box(0, -0.035, 14, 8, 0.1, 13, '#949faa')
  box(0, -0.05, 35, 240, 0.1, 30, '#485465')
  box(0, 0, 19.1, 240, 0.12, 2.2, '#d9dbd8')
  box(0, 0.07, 19.35, 240, 0.03, 0.22, '#f9bd4d')
  for (let x = -55; x < 55; x++) if (Math.abs(x) > 4) box(x, 0.03, 20.2, 1, 0.17, 0.24, x % 2 ? white : stone)
  for (const side of [-1, 1]) {
    group = layers.landscape
    for (let i = 0; i < 7; i++) box(side * (7 + i * 3), 0.012, 14, 0.09, 0.02, 5, white)
    group = layers.lower
    for (let i = 0; i < 12; i++)
      mesh(new T.IcosahedronGeometry(0.6), i % 2 ? '#76a455' : '#558958').position.set(
        side * (11 + i * 1.45),
        0.35,
        1.25,
      )
    group = layers.landscape
    for (const [x, z, h] of [
      [27, 12, 8],
      [32, 16, 10],
      [37, 3, 8],
      [22, -21, 13],
      [40, -15, 15],
      [49, 14, 10],
    ]) {
      box(side * x, h * 0.34, z, 0.48, h * 0.68, 0.48, '#7f6250')
      for (let i = -1; i <= 1; i++) {
        const tree = mesh(new T.IcosahedronGeometry(h * 0.34, 0), ['#6b994d', '#89b85b', '#568656'][i + 1])
        tree.position.set(side * x + i * h * 0.2, h * (i ? 0.7 : 0.94), z + i)
        tree.scale.y = 1.22
      }
    }
    group = layers.gate
    // Stone piers, inset panels and metal gates.
    const x = side * 5.3
    box(x, 1.18, 17.8, 2.1, 2.36, 1, stone)
    for (let j = 0; j < 11; j++) box(x, 0.14 + j * 0.2, 18.31, 2.1, 0.17, 0.05, j % 2 ? '#747878' : '#676c70')
    box(x, 1.29, 18.36, 1.33, 1.55, 0.13, white)
    badge(x, 1.32, 18.44)
    box(x, 2.38, 17.8, 2.3, 0.15, 1.18, '#939a9e')
    const len = side === 1 ? 27.2 : 22.2
    const mid = side * (6.35 + len / 2)
    box(mid, 0.2, 17.8, len, 0.4, 0.32, stone)
    for (const y of [0.44, 1.36]) box(mid, y, 17.8, len, 0.14, 0.3, white)
    for (let i = 0; i < len; i += 0.41) box(side * (6.45 + i), 0.9, 17.8, 0.17, 0.9, 0.19, white)
    for (let i = 6; i < len; i += 6) box(side * (6.35 + i), 0.8, 17.8, 0.45, 1.6, 0.49, stone)
  }
  for (let i = -14; i <= 14; i++) box(i * 0.3, 0.98, 17.82, 0.045, 1.45, 0.055, white)
  for (let i = 0; i < 8; i++) box(0, 0.1 + i * 0.23, 17.8, 8.5, 0.052, 0.075, white)
  for (let i = -2; i <= 2; i++) box(i * 2.09, 0.9, 17.8, 0.076, 1.72, 0.08, white)
  scene.add(...Object.values(layers))
  for (const [layer, instances] of boxes) {
    const batch = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial(), instances.length)
    instances.forEach(([matrix, c], i) => {
      batch.setMatrixAt(i, matrix)
      batch.setColorAt(i, c)
    })
    batch.castShadow = batch.receiveShadow = true
    layer.add(batch)
  }
  layers.landscape.visible = !aerial
  const overhead = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 500)
  let lastFloor: FkomLevel | undefined
  return {
    drawPlan(level: FkomLevel, x: number, y: number, scale: number, angle: number) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h || !scale) return
      const size = renderer.getSize(new T.Vector2())
      if (size.x !== w || size.y !== h) renderer.setSize(w, h, false)
      const full = level === 'roof' || level === '1'
      const top = full ? 8 : 4
      if (lastFloor !== level) {
        lastFloor = level
        layers.roof.visible = level === 'roof'
        layers.lowRoof.visible = level !== 'G'
        layers.low.visible = layers.lower.visible = level !== 'B'
        layers.upper.visible = layers.west.visible = full
        // Register the eaves with the floor polygons and the fence with the pavement.
        layers.low.position.y = layers.lowRoof.position.y = top - 3.65
        layers.gate.position.y = top
        renderer.shadowMap.needsUpdate = true
      }
      // Compensate for foreshortening so each horizontal metre still maps to
      // the same number of pixels in the SVG and in the WebGL scene.
      const slope = 0.6
      const sy = scale * Math.hypot(1, slope)
      overhead.left = -x / scale
      overhead.right = (w - x) / scale
      overhead.top = y / sy
      overhead.bottom = (y - h) / sy
      overhead.position.set(120 * slope * Math.sin(angle), top + 120, 120 * slope * Math.cos(angle))
      overhead.lookAt(0, top, 0)
      overhead.updateProjectionMatrix()
      renderer.render(scene, overhead)
    },
    draw(yaw: number, pitch: number, zoom: number) {
      const w = canvas.clientWidth,
        h = canvas.clientHeight
      if (!w || !h) return
      if (w !== renderer.getSize(new T.Vector2()).x || h !== renderer.getSize(new T.Vector2()).y)
        renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.fov = Math.min(48, 61 / camera.aspect) / zoom
      camera.updateProjectionMatrix()
      const radius = 55 * Math.cos(pitch)
      camera.position.set(radius * Math.sin(yaw), 4 + 55 * Math.sin(pitch), 6 + radius * Math.cos(yaw))
      camera.lookAt(0, 4, 6)
      renderer.render(scene, camera)
    },
    dispose() {
      scene.traverse((m) => {
        if (m instanceof T.Mesh) {
          if (m instanceof T.InstancedMesh) m.dispose()
          m.geometry.dispose()
          m.material.dispose()
        }
      })

      labels.forEach((map) => map.dispose())
      sun.shadow.dispose()
      renderer.dispose()
    },
  }
}

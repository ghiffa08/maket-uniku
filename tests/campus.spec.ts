import { test, expect, type Page } from '@playwright/test'
import { allLocations, buildings, outlines, pramuka, laboratories, assistantRoom } from '../src/data/buildings'
import { upperOutlines } from '../src/data/pramukaPlan'
import { onPlan } from '../src/data/geo'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const tiles = '**/World_Imagery/MapServer/tile/**'
test.beforeEach(async ({page}) => {
  // Exercise MapLibre even when the provider is offline. Live imagery is checked separately.
  await page.route(tiles, route => route.fulfill({
    contentType: 'image/png',
    path: 'tests/tile.png',
  }))
})
const map = async (page: Page, path = '/') => {
  await page.goto(path)
  await expect(page.locator('.overlay')).toHaveAttribute('viewBox', '0 0 8192 4044')
}

test('MapLibre requests raster tiles and registers every campus polygon', async ({ page }) => {
  const tile = page.waitForRequest('**/World_Imagery/MapServer/tile/18/**')
  await map(page)
  expect((await tile).url()).toContain('/tile/18/')
  await expect(page.locator('.maplibregl-canvas')).toBeVisible()
  await expect(page.locator('.scene img')).toHaveCount(0)
  for (const b of buildings) {
    const polygons = page.locator('[data-location="' + b.id + '"]')
    await expect(polygons).toHaveCount(outlines(b).length)
    expect(await polygons.evaluateAll((nodes, p) => nodes.some(n =>
      (n as SVGPolygonElement).isPointInFill(new DOMPoint(p.x, p.y))), b.center), b.id).toBeTruthy()
  }
})

test('tile failure switches to Maket and allows a satellite retry', async ({page}) => {
  const abort = (route: import('@playwright/test').Route) => route.abort()
  await page.route(tiles, abort)
  await map(page)
  await expect(page.locator('.campus-model')).toBeVisible()
  await expect(page.locator('.toast')).toContainText('Citra satelit')
  await page.unroute(tiles, abort)
  const nextTile = page.waitForRequest(tiles)
  await button(page, 'Satelit').click()
  await nextTile
  await expect(page.locator('.maplibregl-canvas')).toBeVisible()
})

test('rotation keeps the satellite and Maket aligned with upright labels', async ({page}) => {
  await map(page)
  const roof = page.locator('[data-location="rektorat"]')
  const pin = button(page, 'Gedung Rektorat')
  const bearing = () => roof.evaluate(node => {
    const m = (node as SVGPolygonElement).getScreenCTM()!
    return Math.atan2(m.b,m.a)*180/Math.PI
  })
  await button(page,'Putar kanan').click()
  await expect.poll(bearing).toBeCloseTo(-30, 1)
  const center = await roof.evaluate((node, c) => {
    const pt = new DOMPoint(c.x,c.y).matrixTransform((node as SVGPolygonElement).getScreenCTM()!)
    return {x:pt.x,y:pt.y}
  }, buildings[0].center)
  const label = (await pin.boundingBox())!
  expect(label.x+label.width/2).toBeCloseTo(center.x,0)
  expect(label.y+label.height/2).toBeCloseTo(center.y,0)
  await button(page,'Maket').click()
  await expect.poll(bearing).toBeCloseTo(-30, 1)
  await button(page,'Arah utara').click()
  await expect.poll(bearing).toBeCloseTo(-74, 1)
  await button(page,'Atur ulang peta').click()
  await expect.poll(bearing).toBeCloseTo(0,1)
})

test('mode, filters, directory, indoor notice and all tour stops', async ({ page }) => {
  test.setTimeout(90000)
  await map(page)
  await button(page, 'Maket').click()
  await expect(page.locator('.campus-model')).toBeVisible()
  await button(page, 'Satelit').click()
  await button(page, 'Fakultas').click()
  await expect(page.locator('.roof.highlighted')).toHaveCount(7)
  await expect(page.locator('.map-label:visible')).toHaveCount(5)
  await button(page, 'Direktori').click()
  await expect(page.locator('.location-row')).toHaveCount(allLocations.length)
  const search = page.getByRole('searchbox')
  await search.fill('FKOM')
  await expect(page.locator('.location-row')).toHaveCount(49)
  await expect(page.locator('.location-row').filter({hasText:'Kampus 2'})).toHaveCount(49)
  await search.fill('microteaching')
  await page.locator('.location-row').click()
  await expect(page.locator('.info h2')).toContainText('FKIP')
  await page.locator('.indoor').click()
  await expect(page.locator('.toast')).toContainText('Pannellum')
  await button(page, 'Tutup pesan').click()
  await button(page, 'Tutup informasi').click()
  await button(page, 'Mulai Tur Kampus').click()
  for (const [index, b] of allLocations.entries()) {
    await expect(page.locator('.info h2')).toHaveText(b.name)
    await expect(page.locator('.tour')).toContainText(String(index + 1).padStart(2, '0') + ' / ' + allLocations.length)
    if (index === 1) {
      await button(page, 'Sebelumnya').click()
      await expect(page.locator('.info h2')).toHaveText(buildings[0].name)
      await button(page, 'Berikutnya').click()
    }
    await button(page, index < allLocations.length - 1 ? 'Berikutnya' : 'Selesai').click()
  }
  await expect(page.locator('.info')).toHaveCount(0)
  await button(page, 'Mulai Tur Kampus').click()
  await button(page, 'Berhenti').click()
  await expect(button(page, 'Semua')).toHaveAttribute('aria-pressed', 'true')
})

test('Maket keeps all satellite outlines and the same camera, with clickable unlabelled blocks', async ({ page }) => {
  await map(page)
  const overlay = page.locator('.overlay')
  const initial = (await overlay.boundingBox())!
  await page.mouse.move(640, 450)
  await page.mouse.wheel(0, -165)
  await expect.poll(async () => (await overlay.boundingBox())!.width).toBeGreaterThan(initial.width)
  await page.mouse.down()
  await page.mouse.move(680, 480, { steps: 5 })
  await page.mouse.up()
  await page.waitForTimeout(500) // Finish MapLibre pan inertia.
  // Compare actual screen coordinates, so even a transform on a parent group is detected.
  const corners = (attribute: string) => overlay.locator('[' + attribute + ']').evaluateAll((nodes, key) =>
    nodes.map(node => {
      const polygon = node as SVGPolygonElement
      const transform = polygon.getScreenCTM()!
      const pixels = Array.from(polygon.points, point => {
        const { x, y } = point.matrixTransform(transform)
        return [x.toFixed(2), y.toFixed(2)]
      })
      return [polygon.getAttribute(key), pixels]
    }).sort(), attribute)
  const satellitePixels = await corners('data-location')
  const before = await overlay.boundingBox()
  await button(page, 'Maket').click()
  await expect(page.locator('.maplibregl-canvas')).toBeHidden()
  expect(await overlay.boundingBox()).toEqual(before)
  const shapes = await overlay.locator('[data-model-location]').evaluateAll(nodes =>
    nodes.map(node => [node.getAttribute('data-model-location'), node.getAttribute('points')]).sort())
  const roofs = await overlay.locator('[data-location]').evaluateAll(nodes =>
    nodes.map(node => [node.getAttribute('data-location'), node.getAttribute('points')]).sort())
  expect(shapes).toEqual(roofs)
  expect(await corners('data-model-location')).toEqual(satellitePixels)
  expect(await corners('data-location')).toEqual(satellitePixels)
  await expect(page.locator('[data-wall="feb"]')).toHaveCount(3)
  await expect(page.locator('[data-wall="lapangan"]')).toHaveCount(0)
  await button(page, 'Sembunyikan nama lokasi').click()
  await expect(page.locator('.labels')).toBeHidden()
  const rect = (await overlay.boundingBox())!
  await page.mouse.click(rect.x + rect.width * 3618 / 8192, rect.y + rect.height * 1551 / 4044)
  await expect(page.locator('.info h2')).toHaveText('Gedung Rektorat')
  const focused = await overlay.boundingBox()
  await button(page, 'Satelit').click()
  expect(await overlay.boundingBox()).toEqual(focused)
  await expect(page.locator('.maplibregl-canvas')).toBeVisible()
  await expect(page.locator('.campus-model')).toHaveCount(0)
  await expect(page.locator('.labels')).toBeVisible()
})

test('Maket keeps buildings clear of the road edges, including the front of Rektorat', async ({ page }) => {
  await map(page)
  await button(page, 'Maket').click()
  await expect(page.locator('[data-wall="rektorat"]')).toBeVisible()
  const overlaps = await page.locator('[data-campus-roads]').evaluate(node => {
    const road = node as SVGPathElement
    const toRoad = road.getScreenCTM()!.inverse()
    const touching = new Set<string>()
    for (const building of document.querySelectorAll<SVGGElement>('[data-wall]')) {
      // Sample each exterior edge in the road's coordinate system, including the projected base.
      for (const face of building.querySelectorAll<SVGPolygonElement>('polygon:not(clipPath *):not([clip-path] *)')) {
        const matrix = toRoad.multiply(face.getScreenCTM()!)
        const points = Array.from(face.points, p => p.matrixTransform(matrix))
        points.forEach((a, i) => {
          const b = points[(i + 1) % points.length]
          const steps = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 2)
          for (let j = 0; j < steps; j++) {
            const p = new DOMPoint(a.x + (b.x - a.x) * j / steps, a.y + (b.y - a.y) * j / steps)
            if (road.isPointInStroke(p)) touching.add(building.dataset.wall!)
          }
        })
      }
    }
    return Array.from(touching)
  })
  expect(overlaps).toEqual([])
})

test('ATM and Pos Satpam are separate stops beside the foundation office', async ({ page }) => {
  await map(page)
  const atm = button(page, 'ATM')
  const guard = button(page, 'Pos Satpam')
  const left = (await atm.boundingBox())!
  const right = (await guard.boundingBox())!
  expect(left.x + left.width).toBeLessThan(right.x)
  for (const [pin, name, id] of [[atm, 'ATM', 'atm'], [guard, 'Pos Satpam', 'pos-satpam']] as const) {
    await pin.click()
    await expect(page.locator('.info h2')).toHaveText(name)
    await expect(page.locator('.info .category')).toHaveText('Fasilitas Umum')
    await expect(page.locator('.roof.highlighted')).toHaveAttribute('data-location', id)
    await button(page, 'Tutup informasi').click()
  }
})

test('three FEB roofs share one spotlight and drawer', async ({ page }) => {
  await map(page)
  for (const [x, y] of [[5020, 920], [5020, 1175], [5520, 1610]]) {
    const box = (await page.locator('.overlay').boundingBox())!
    const coords = { x: box.x + x * box.width / 8192, y: box.y + y * box.height / 4044 }
    await page.mouse.move(coords.x, coords.y)
    await expect(page.getByRole('tooltip')).toContainText('FEB')
    await expect(page.locator('.roof.highlighted')).toHaveCount(3)
    await page.mouse.click(coords.x, coords.y)
    await expect(page.locator('.info h2')).toContainText('FEB')
    await button(page, 'Tutup informasi').click()
  }
})

test('tracer records native points after zoom and pan, ignores drag, copies centroid', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await map(page, '/?dev=true')
  const img = page.locator('.overlay')
  const before = (await img.boundingBox())!
  await page.mouse.move(740, 480)
  await page.mouse.wheel(0, -180)
  await expect.poll(async () => (await img.boundingBox())!.width).toBeGreaterThan(before.width)
  await page.waitForTimeout(500)
  const original = (await img.boundingBox())!
  await page.mouse.down()
  await page.mouse.move(812, 550, { steps: 8 })
  await page.mouse.up()
  await page.waitForTimeout(500)
  const after = (await img.boundingBox())!
  expect(after.x - original.x).toBeGreaterThan(40)
  await expect(page.locator('.tracer textarea')).toHaveValue('')
  const expected: number[][] = []
  for (const [x, y] of [[600, 320], [900, 320], [900, 620]]) {
    await page.mouse.click(x, y)
    expected.push([Math.round((x - after.x) * 8192 / after.width), Math.round((y - after.y) * 4044 / after.height)])
  }
  const center = [0, 1].map(i => Math.round(expected.reduce((sum, point) => sum + point[i], 0) / 3))
  await button(page, 'Copy SVG Points').click()
  await expect(page.locator('.toast')).toContainText('disalin')
  const copied = await page.evaluate(() => navigator.clipboard.readText())
  expect(copied).toContain(expected.join(' '))
  expect(copied).toContain('center: { x: ' + center[0] + ', y: ' + center[1] + ' }')
  await button(page, 'Urungkan').click()
  await expect(button(page, 'Copy SVG Points')).toBeDisabled()
  await button(page, 'Hapus semua').click()
  await expect(page.locator('.tracer textarea')).toHaveValue('')
  await button(page, 'Tutup Dev Tracer').click()
  await expect(page.locator('.map-label')).toHaveCount(buildings.length)
})

test.describe('mobile', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  test('pinch, touch selection, bottom sheet and tour', async ({ page }) => {
    await map(page)
    const cdp = await page.context().newCDPSession(page)
    const pinch = (gap: number, tilt = 0) => [{ x: 195 - gap, y: 400 - tilt }, { x: 195 + gap, y: 400 + tilt }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pinch(35) })
    for (const gap of [42, 60, 77]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pinch(gap) })
    }
    // Sweep past the gesture threshold while keeping the new distance constant.
    for (const angle of [.2, .4, .6, .8, 1, 1.2]) {
      const pair = pinch(77 * Math.cos(angle), 77 * Math.sin(angle))
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pair })
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    await expect.poll(() => page.locator('.overlay').evaluate(node => {
      const matrix = (node as SVGSVGElement).getScreenCTM()!
      return Math.abs(Math.atan2(matrix.b, matrix.a))
    })).toBeGreaterThan(.08)
    await expect(page.locator('output')).not.toHaveText('100%')
    await button(page, 'Atur ulang peta').tap()
    await expect(page.locator('output')).toHaveText('100%')
    await button(page, 'Gedung Rektorat').tap()
    await expect(page.locator('.info h2')).toHaveText('Gedung Rektorat')
    const sheet = (await page.locator('.info').boundingBox())!
    expect(sheet.y + sheet.height).toBeCloseTo(844)
    await button(page, 'Tutup informasi').tap()
    await button(page, 'Mulai Tur Kampus').tap()
    await button(page, 'Berikutnya').tap()
    await expect(page.locator('.info h2')).toContainText('Taman Literasi')
    await button(page, 'Berhenti').tap()
    await button(page, 'Dev Tracer').tap()
    await page.touchscreen.tap(180, 304)
    await expect(page.locator('.overlay circle')).toHaveCount(1)
  })
})

test('new campus landmarks remain registered after resize and animated zoom', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await map(page)
  for (const [id, title] of [['yayasan','Gedung Yayasan Pendidikan Sang Adipati Kuningan'], ['kehutanan','Fakultas Kehutanan dan Lingkungan (FHUT)'], ['digicorner','Digicorner'], ['parkiran','Parkiran Kampus']]) {
    await page.locator('[data-id="' + id + '"]').click()
    await expect(page.locator('.info h2')).toHaveText(title)
    await expect(page.locator('.highlighted')).toHaveCount(outlines(buildings.find(b => b.id === id)!).length)
    await expect.poll(async () => Number.parseInt(await page.locator('output').innerText())).toBeGreaterThan(140)
    await button(page, 'Tutup informasi').click()
    await expect(page.locator('output')).toHaveText('100%')
  }
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('.labels')).toHaveClass(/compact/)
  for (const b of buildings) {
    const img = (await page.locator('.overlay').boundingBox())!
    const pin = (await page.locator('[data-id="' + b.id + '"]').boundingBox())!
    expect(Math.abs(pin.x + pin.width / 2 - img.x - img.width * b.center.x / 8192)).toBeLessThan(1)
    expect(Math.abs(pin.y + pin.height / 2 - img.y - img.height * b.center.y / 4044)).toBeLessThan(1)
  }
})

test('campus gate flies over the city and lands on FKOM, then returns from Pramuka', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await map(page)
  const gate = button(page, 'Ke Kampus 2 · FKOM')
  await expect(gate).toBeInViewport()
  await gate.click()
  await expect(page.locator('.flight')).toContainText('Jalan Pramuka')
  await expect.poll(async () => Number.parseInt(await page.locator('output').textContent() ?? '100')).toBeLessThan(15)
  await expect(page.locator('.flight')).toHaveCount(0)
  await expect(page.locator('output')).toHaveText('100%')
  await expect(page.locator('[data-id="fkom"]')).toBeInViewport()
  await expect(page.locator('[data-location="rektorat"]')).toHaveCount(0)
  await button(page, 'Ke Kampus 1').click()
  await expect(page.locator('.flight')).toContainText('Kampus 1')
  await expect(gate).toBeInViewport({timeout: 7500})
  await expect(page.locator('[data-id="rektorat"]')).toBeInViewport()
})

test('FKOM model has square corners and preserves the satellite view', async ({page}) => {
  await map(page)
  await button(page, 'Ke Kampus 2 · FKOM').click()
  await expect(page.locator('[data-id="fkom"]')).toBeInViewport()
  const court = (await page.locator('[data-id="lapangan-fkom"]').boundingBox())!
  const fkomPin = (await page.locator('[data-id="fkom"]').boundingBox())!
  const returnGate = (await button(page, 'Ke Kampus 1').boundingBox())!
  expect(court.y).toBeLessThan(fkomPin.y)
  expect(fkomPin.y).toBeLessThan(returnGate.y)
  const camera = () => page.locator('.scene').evaluate(node => getComputedStyle(node).transform)
  const view = await camera()
  await button(page, 'Maket').click()
  expect(await camera()).toBe(view)
  expect(await page.locator('.campus-life use[href="#npc"]').count()).toBeGreaterThan(15)
  expect(await page.locator('.campus-life use[href="#car"]').count()).toBeGreaterThan(8)
  await button(page, 'Lantai 1').click()
  expect(await camera()).toBe(view)
  const shapes = await page.locator('[data-model-location]').evaluateAll(nodes => nodes.map(node => ({
    id: node.getAttribute('data-model-location'),
    points: Array.from((node as SVGPolygonElement).points, p => ({x: p.x, y: p.y})),
  })))
  expect(shapes).toHaveLength(34)
  for (const {id, points} of shapes) {
    expect(points, id ?? '').toHaveLength(4)
    for (let i = 0; i < points.length; i++) {
      const a = points[i], b = points[(i + 1) % points.length], c = points[(i + 2) % points.length]
      const dot = (a.x-b.x)*(c.x-b.x) + (a.y-b.y)*(c.y-b.y)
      const lengths = Math.hypot(a.x-b.x, a.y-b.y) * Math.hypot(c.x-b.x, c.y-b.y)
      expect(Math.abs(dot / lengths), id + ' corner ' + i).toBeLessThan(0.00001)
    }
  }
  await button(page, 'Satelit').click()
  expect(await camera()).toBe(view)
  const restored = await page.locator('[data-location]').evaluateAll(nodes => nodes.map(el => el.getAttribute('points')))
  expect(restored.sort()).toEqual(pramuka.filter(b => b.floor !== 'G' || b.singleStorey).flatMap(outlines).sort())
})

test('FKOM has an undivided roof in front of ASLAB, separate side buildings and no private roof', async ({page}) => {
  await map(page)
  await button(page, 'Ke Kampus 2 · FKOM').click()
  for (const mode of ['Satelit', 'Maket']) {
    await button(page, mode).click()
    if (mode === 'Maket') await button(page, 'Lantai 1').click()
    const owners = await page.locator('[data-location]').evaluateAll((nodes, samples) =>
      samples.map(({x,y}) => nodes.flatMap((node, index) =>
        (node as SVGPolygonElement).isPointInFill(new DOMPoint(x,y))
          ? [{ index, id: node.getAttribute('data-location') }] : [])), [
      onPlan(741,582), onPlan(800,610), onPlan(849,609), // Former RPL and Multimedia boundaries
      onPlan(755,1057), // Private roof behind the rear block
      onPlan(288,826), onPlan(824,953), // Lower-left corner and center of the resized Kelas C
      onPlan(412,646), onPlan(521,682), onPlan(953,822), onPlan(1082,864),
    ])
    const [left, middle, right, house] = owners
    expect(middle.map(hit => hit.id), mode).toEqual(['fkom'])
    expect(left).toEqual(middle)
    expect(right).toEqual(middle)
    expect(house, mode).toEqual([])
    const rearAndWings = owners.slice(4)
    const [corner, rear, leftWing, innerLeft, innerRight, rightWing] = rearAndWings
    expect(corner.map(hit => hit.id)).toEqual(['kelas-o'])
    expect(leftWing.map(hit => hit.id)).toEqual(['kelas-q'])
    expect(rear.map(hit => hit.id)).toEqual(['kelas-c'])
    if (mode === 'Satelit') {
      expect(rightWing.map(h => h.id)).toEqual(['wc-fkom'])
      expect(innerLeft.map(h => h.id)).toEqual(['kantor-prodi-dkv'])
      expect(innerRight.map(h => h.id)).toEqual(['kelas-m'])
      expect(new Set([middle, ...rearAndWings].map(([hit]) => hit.index)).size).toBe(7)
    } else {
      expect([innerLeft, innerRight, rightWing]).toEqual([[], [], []])
    }
  }
})

test('entrance road, FKOM roofs, court, directory across campuses and Maket', async ({page}) => {
  test.setTimeout(90000)
  await map(page)
  const entrance = await page.locator('.gate-road').evaluate(el => {
    const point = new DOMPoint(617, 951).matrixTransform((el as SVGPathElement).getScreenCTM()!)
    return {x:point.x,y:point.y}
  })
  await page.mouse.click(entrance.x, entrance.y)
  await expect(page.locator('main')).toHaveAttribute('data-campus','2')
  await expect(page.locator('.flight')).toHaveCount(0)
  await button(page, 'Maket').click()
  await button(page, 'Lantai 1').click()
  for (const site of pramuka) {
    await button(page,site.floor === 'G' ? 'Ground' : 'Lantai 1').click()
    const shape = page.locator('[data-model-location="'+site.id+'"]')
    const drawn = await shape.evaluateAll(nodes => nodes.map(el => el.getAttribute('points')).sort())
    expect(drawn).toHaveLength(outlines(site).length)
    const hit = page.locator('[data-location="'+site.id+'"]')
    const visible = upperOutlines(site)
    expect(await hit.evaluateAll(nodes => nodes.map(el => el.getAttribute('points')).sort())).toEqual([...visible].sort())
    expect(await hit.evaluateAll((nodes, p) => nodes.some(n =>
      (n as SVGPolygonElement).isPointInFill(new DOMPoint(p.x, p.y))), site.center), site.id).toBeTruthy()
    await button(page, site.name).click()
    await expect(page.locator('.highlighted')).toHaveCount(visible.length)
    await expect(page.locator('.info')).toContainText('108.477')
    await button(page, 'Tutup informasi').click()
  }
  await button(page, 'Mulai Tur Kampus').click()
  await expect(page.locator('.info h2')).toContainText('FKOM')
  await button(page, 'Berhenti').click()
  await button(page, 'Ke Kampus 1').click()
  await button(page, 'Direktori').click()
  await page.getByRole('searchbox').fill('FKOM')
  await page.locator('.location-row').filter({hasText:'Fakultas Ilmu Komputer'}).click()
  await expect(page.locator('.info h2')).toContainText('FKOM')
  await expect(page.locator('main')).toHaveAttribute('data-campus','2')
  await expect(page.locator('main')).toHaveAttribute('data-mode','model')
})

test('gate and return are accessible on a phone', async ({page}) => {
  await page.setViewportSize({width: 375, height: 667})
  await map(page)
  await button(page, 'Ke Kampus 2 · FKOM').click()
  await button(page, 'Lapangan Kampus 2').click()
  await expect(page.locator('.info h2')).toHaveText('Lapangan Kampus 2')
  await button(page, 'Tutup informasi').click()
  await button(page, 'Ke Kampus 1').click()
  await expect(button(page, 'Ke Kampus 2 · FKOM')).toBeInViewport()
})

test('FKOM front roofs are separate from the faculty in both map modes', async ({page}) => {
  await map(page)
  await button(page, 'Ke Kampus 2 · FKOM').click()
  for (const mode of ['Satelit', 'Maket']) {
    await button(page, mode).click()
    await button(page, 'Fakultas').click()
    await expect(page.locator('[data-location="fkom"].highlighted')).toHaveCount(1)
    await button(page, 'Fasilitas Umum').click()
    await expect(page.locator('.roof.highlighted')).toHaveCount(11)
    await button(page, 'Semua').click()
    for (const [id, title] of [
      ['kantin-fkom', 'Kantin FKOM'], ['bem-fkom', 'Sekretariat BEM FKOM'],
      ['ukm-timbal', 'Sekretariat UKM Timbal'], ['perpustakaan-fkom', 'Perpustakaan FKOM'],
    ]) {
      const roof = page.locator('[data-location="' + id + '"]')
      const owners = await roof.evaluate(node => {
        const p = (node as SVGPolygonElement).points
        const middle = new DOMPoint(Array.from(p).reduce((sum,x) => sum+x.x,0)/p.length,
          Array.from(p).reduce((sum,x) => sum+x.y,0)/p.length)
        return Array.from(document.querySelectorAll<SVGPolygonElement>('[data-location]'))
          .filter(shape => shape.isPointInFill(middle)).map(shape => shape.dataset.location)
      })
      expect(owners).toEqual([id])
      await page.locator('[data-id="' + id + '"]').click()
      await expect(page.locator('.info h2')).toContainText(title)
      await expect(page.locator('.roof.highlighted')).toHaveAttribute('data-location',id)
      await button(page, 'Tutup informasi').click()
    }
  }
  await button(page, 'Direktori').click()
  for (const [query, title] of [['Sekre BEM', 'Sekretariat BEM FKOM'], ['Sekre UKM Timbal', 'Sekretariat UKM Timbal']]) {
    await page.getByRole('searchbox').fill(query)
    await expect(page.locator('.location-row')).toContainText(title)
  }
})

test('three FKOM rooms can be selected on a phone before and after rotation', async ({page}) => {
  await page.setViewportSize({width: 375, height: 667})
  await map(page)
  await button(page, 'Ke Kampus 2 · FKOM').click()
  const names = ['Sekretariat UKM Timbal', 'Sekretariat BEM FKOM', 'Kantin FKOM']
  const rows = await Promise.all(names.map(async name => (await button(page, name).boundingBox())!.y))
  expect(rows[2]).toBeLessThan(rows[1])
  expect(rows[1]).toBeLessThan(rows[0])
  for (const name of names) {
    await button(page, 'Arah utara').click()
    await button(page, name).click({timeout: 4000})
    await expect(page.locator('.info h2')).toHaveText(name)
    await expect(page.locator('.roof.highlighted')).toHaveCount(1)
    await button(page, 'Tutup informasi').click()
    await button(page, name).click({timeout: 4000})
    await expect(page.locator('.info h2')).toHaveText(name)
    await button(page, 'Tutup informasi').click()
  }
})

test('FKOM lab wing follows the roof and the projecting assistant room', async ({page}) => {
  await map(page)
  await button(page,'Ke Kampus 2 · FKOM').click()
  await expect(page.locator('[data-id="aslab"]')).toHaveText('ASLAB')
  const rooms = [...laboratories, assistantRoom]
  expect(laboratories.map(b => b.label)).toEqual(['Fotografi','Gambar','RPL','Multimedia','Aplikasi','Pemrograman'])
  for (const [index, room] of rooms.entries()) {
    if (index > 0 && index < 6) expect(room.center.x).toBeGreaterThan(rooms[index-1].center.x)
    const owners = await page.locator('[data-location]').evaluateAll((nodes, point) => nodes.filter(node =>
      (node as SVGPolygonElement).isPointInFill(new DOMPoint(point.x,point.y))
    ).map(node => node.getAttribute('data-location')), room.center)
    expect(owners).toEqual([room.id])
  }
  await button(page, 'Laboratorium').click()
  await expect(page.locator('.roof.highlighted')).toHaveCount(7)
  await button(page, 'Maket').click()
  await button(page, 'Sembunyikan nama lokasi').click()
  for (const room of rooms) {
    const target = await page.locator('.overlay').evaluate((node, center) => {
      const pt = new DOMPoint(center.x, center.y).matrixTransform((node as SVGSVGElement).getScreenCTM()!)
      return { x:pt.x, y:pt.y }
    }, room.center)
    await page.mouse.click(target.x, target.y)
    await expect(page.locator('.info h2')).toHaveText(room.name)
    await expect(page.locator('.roof.highlighted')).toHaveAttribute('data-location',room.id)
    await button(page,'Tutup informasi').click()
  }
})

test('phone can expand lab group and select each FKOM room', async ({page}) => {
  await page.setViewportSize({width:320,height:568})
  await map(page)
  await button(page, 'Ke Kampus 2 · FKOM').click()
  await button(page, 'Perbesar laboratorium dan Ruang ASLAB').click()
  for (const room of [...laboratories, assistantRoom]) {
    await button(page, room.name).click({timeout:3000})
    await expect(page.locator('.info h2')).toHaveText(room.name)
    await button(page,'Tutup informasi').click()
  }
})


test('FKOM starts covered, reveals rooms without moving and keeps the parking area open on both lower levels', async ({page}) => {
  await map(page)
  await button(page,'Maket').click()
  await expect(page.locator('.fkom-floors')).toHaveCount(0)
  await button(page,'Ke Kampus 2 · FKOM').click()
  await expect(button(page,'Atap')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('[data-covered="true"] [data-pitch]')).toHaveCount(9)
  await expect(page.locator('[data-location]')).toHaveCount(1)
  await expect(page.locator('[data-id="lab-rpl"]')).toHaveCount(0)
  await button(page,'Basement').click()
  await expect(page.locator('[data-location]')).toHaveCount(2)
  const parking = page.locator('[data-location="parkir-fkom"]')
  await expect(parking).toHaveCount(1)
  const footprint = await parking.getAttribute('points')
  await button(page,'Parkiran FKOM').click()
  await expect(page.locator('.info .category')).toContainText('Ground · Basement')
  await button(page,'Tutup informasi').click()
  await expect(button(page,'Basement')).toHaveAttribute('aria-pressed','true')
  await button(page,'Putar kanan').click()
  const camera = () => page.locator('.scene').evaluate(node => getComputedStyle(node).transform)
  const view = await camera()
  await page.locator('[data-pitch="student"]').click()
  await expect(button(page,'Ground')).toHaveAttribute('aria-pressed','true')
  expect(await camera()).toBe(view)
  expect(await parking.getAttribute('points')).toEqual(footprint)
  await expect(page.locator('[data-wall="parkir-fkom"]')).toHaveCount(0)
  await expect(page.locator('[data-location]')).toHaveCount(28)
  await button(page,'Lantai 1').click()
  await expect(page.locator('[data-location]')).toHaveCount(22)
  await button(page,'Atap').click()
  expect(await camera()).toBe(view)
  await button(page,'Direktori').click()
  await page.getByRole('searchbox').fill('Lantai 1')
  await expect(page.locator('.location-row')).toHaveCount(20)
  await page.locator('.location-row').filter({hasText:'Lab RPL'}).click()
  await expect(page.locator('.info')).toContainText('Lantai 1')
  await expect(page.locator('.roof.highlighted')).toHaveAttribute('data-location','lab-rpl')
  await button(page,'Tutup informasi').click()
  await button(page,'Atap').click()
  await button(page,'Laboratorium').click()
  await expect(button(page,'Lantai 1')).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('.roof.highlighted')).toHaveCount(7)
  await button(page,'Atap').click()
  await expect(button(page,'Semua')).toHaveAttribute('aria-pressed','true')
  await button(page,'Ke Kampus 1').click()
  await expect(page.locator('.fkom-floors')).toHaveCount(0)
})

test('phone switches FKOM levels and retains a usable gate', async ({page}) => {
  await page.setViewportSize({width:320,height:568})
  await map(page)
  await button(page,'Ke Kampus 2 · FKOM').click()
  await button(page,'Maket').click()
  await button(page,'Lantai 1').click()
  await button(page,'Perbesar laboratorium dan Ruang ASLAB').click()
  await button(page,'Lab Gambar').click()
  await expect(page.locator('.info')).toContainText('Lantai 1')
  await button(page,'Tutup informasi').click()
  await button(page,'Atap').click()
  await button(page,'Ke Kampus 1').click({timeout:3000})
  await expect(page.locator('main')).toHaveAttribute('data-campus','1')
})

test('FKOM stacks G–L below F–A and keeps single-storey roofs over Ground facilities', async ({page}) => {
  await map(page)
  await button(page,'Ke Kampus 2 · FKOM').click()
  await button(page,'Maket').click()
  await button(page,'Lantai 1').click()
  await expect(page.locator('.low-roofs[data-open="false"] [data-pitch]')).toHaveCount(5)
  await expect(page.locator('[data-single-storey]')).toHaveCount(12)
  await expect(page.locator('[data-id="kantin-fkom"]')).toHaveCount(0)

  const row = () => page.locator('[data-location^="kelas-"]').evaluateAll(nodes =>
    nodes.map(el => ({
      id: el.getAttribute('data-location')!.slice(-1),
      x: el.getBoundingClientRect().left,
      points: el.getAttribute('points'),
    })).filter(room => /[a-l]/.test(room.id)).sort((a,b) => a.x - b.x))
  for (const mode of ['Maket','Satelit']) {
    await button(page,mode).click()
    await button(page,'Ruang Kelas').click()
    await button(page,'Lantai 1').click()
    const upper = await row()
    expect(upper.map(room => room.id).join('')).toBe('abcdef')
    await button(page,'Ground').click()
    const lower = await row()
    expect(lower.map(room => room.id).join('')).toBe('lkjihg')
    expect(lower.map(room => room.points)).toEqual(upper.map(room => room.points))
    await expect(page.locator('.roof.highlighted')).toHaveCount(7)
    await expect(page.locator('[data-location="kelas-m"]')).toHaveClass(/highlighted/)
    await button(page,'Putar kanan').click()
    await button(page,'Ruang Kelas L').click()
    await expect(page.locator('.info')).toContainText('di bawah Kelas A')
    await expect(page.locator('.info .category')).toContainText('Ground')
    await button(page,'Tutup informasi').click()
    await button(page,'Semua').click()
  }
})

test('phone directory opens the correct classroom floor', async ({page}) => {
  await page.setViewportSize({width:375,height:667})
  await map(page)
  await button(page,'Maket').click()
  for (const [letter, level] of [['L','Ground'],['M','Ground'],['A','Lantai 1'],['O','Lantai 1'],['S','Lantai 1']]) {
    await button(page,'Direktori').click()
    await page.getByRole('searchbox').fill('Kelas ' + letter)
    await page.locator('.location-row').click()
    await expect(page.locator('.info h2')).toHaveText('Ruang Kelas '+letter)
    await expect(page.locator('.info .category')).toContainText(level)
    await button(page,'Tutup informasi').click()
    await expect(button(page,level)).toHaveAttribute('aria-pressed','true')
  }
})


test('FKOM places O next to the rear row and S by the canteen, with six offices below the labs', async ({page}) => {
  await map(page)
  await button(page,'Ke Kampus 2 · FKOM').click()
  for (const mode of ['Maket', 'Satelit']) {
    await button(page,mode).click()
    await button(page,'Lantai 1').click()
    const side = await page.locator('[data-location^="kelas-"]').evaluateAll(nodes => nodes
      .map(el => ({letter: el.getAttribute('data-location')!.slice(-1), top:el.getBoundingClientRect().top}))
      .filter(room => /[o-s]/.test(room.letter)).sort((a,b) => a.top - b.top))
    expect(side.map(room => room.letter).join('')).toBe('opqrs')
    await expect(page.locator('[data-location="parkir-fkom"]')).toHaveCount(0)
    const labShapes = await page.locator('[data-location^="lab-"]').evaluateAll(nodes => nodes.map(el => el.getAttribute('points')))
    await button(page,'Ground').click()
    await expect(page.locator('[data-location^="kelas-"]')).toHaveCount(7)
    await expect(page.locator('[data-location^="lab-"]')).toHaveAttribute('data-location','lab-teknik-sipil')
    await expect(page.locator('[data-location="parkir-fkom"]')).toHaveCount(1)
    for (const [i,id] of ['dosen','prodi-si','prodi-ti','tu','wadek','dekan'].entries()) {
      const shape = page.locator('[data-location="kantor-' + id + '"]')
      expect(await shape.getAttribute('points')).toBe(labShapes[i])
    }
    await button(page,'Administrasi').click()
    await expect(page.locator('.roof.highlighted')).toHaveCount(8)
    await button(page,'Ruang Prodi Teknik Informatika').click()
    await expect(page.locator('.info .category')).toContainText('Ground')
    await button(page,'Tutup informasi').click()
    await button(page,'Semua').click()
  }
  await button(page,'Direktori').click()
  await page.getByRole('searchbox').fill('Prodi TI')
  await expect(page.locator('.location-row')).toHaveCount(1)
  await page.locator('.location-row').click()
  await expect(page.locator('.info h2')).toHaveText('Ruang Prodi Teknik Informatika')
})

test('FKOM secretariats share two bays and the longest hall follows the library', async ({page}) => {
  await map(page)
  await button(page, 'Ke Kampus 2 · FKOM').click()
  await button(page,'Maket').click()
  for (const mode of ['Maket', 'Satelit']) {
    await button(page,mode).click()
    await button(page,'Lantai 1').click()
    const outline = (id: string) => page.locator('[data-location="' + id + '"]').getAttribute('points')
    const owners = await page.locator('[data-location^="kelas-"]').evaluateAll((nodes, samples) =>
      samples.map(({x, y}) => nodes.filter(node =>
        (node as SVGPolygonElement).isPointInFill(new DOMPoint(x, y))).map(node => node.getAttribute('data-location'))),
      [onPlan(824,953), onPlan(730,928)])
    expect(owners).toEqual([['kelas-c'], ['kelas-d']])
    const pbk = await outline('sekre-pbk')
    const dkv = await outline('sekre-hima-dkv')
    expect(pbk).not.toEqual(dkv)
    const box = (id: string) => page.locator('[data-location="' + id + '"]').boundingBox()
    expect((await box('sekre-pbk'))!.x).toBeLessThan((await box('sekre-hima-dkv'))!.x)
    await button(page,'Ground').click()
    expect(await outline('sekre-hima-ti')).toBe(pbk)
    expect(await outline('sekre-hima-si')).toBe(dkv)
    expect((await box('sekre-hima-ti'))!.x).toBeLessThan((await box('sekre-hima-si'))!.x)
    const blocks = await Promise.all(['perpustakaan-fkom','aula-fkom','wc-fkom','mushola-fkom'].map(async id =>
      (await page.locator('[data-location="' + id + '"]').boundingBox())!))
    const [library, hall, wc, prayer] = blocks
    expect(prayer.y).toBeLessThan(wc.y)
    expect(wc.y).toBeLessThan(hall.y)
    expect(hall.y).toBeLessThan(library.y)
    expect(hall.height).toBeGreaterThan(Math.max(wc.height, prayer.height))
  }
})

test('FKOM court wing has the civil engineering lab, classroom M and the smaller pantry on Ground', async ({page}) => {
  await map(page)
  await button(page,'Ke Kampus 2 · FKOM').click()
  await button(page,'Maket').click()
  await button(page,'Lantai 1').click()
  const rooms = ['lab-teknik-sipil','kelas-m','pantry-fkom','kantor-prodi-dkv','kantor-prodi-teknik-sipil']
  for (const id of rooms) await expect(page.locator('[data-location="' + id + '"]')).toHaveCount(0)
  await page.locator('[data-pitch="rightInner"]').click()
  for (const mode of ['Maket','Satelit']) {
    await button(page,mode).click()
    await expect(button(page,'Ground')).toHaveAttribute('aria-pressed','true')
    const [lab, classroom, pantry, prodiDkv, prodiSipil] = await Promise.all(rooms.map(id =>
      page.locator('[data-location="' + id + '"]').evaluate(node => {
        const shape = node as SVGPolygonElement
        const pts = Array.from(shape.points)
        const area = Math.abs(pts.reduce((sum,p,i) => {
          const q = pts[(i+1) % pts.length]
          return sum + p.x*q.y - q.x*p.y
        },0))/2
        return {area, top: shape.getBBox().y}
      })))
    expect(lab.top).toBeLessThan(classroom.top)
    expect(classroom.top).toBeLessThan(pantry.top)
    expect(prodiDkv.top).toBeLessThan(prodiSipil.top)
    expect(pantry.area).toBeLessThan(Math.min(lab.area, classroom.area))
    await button(page,'Laboratorium').click()
    await expect(page.locator('.roof.highlighted')).toHaveAttribute('data-location','lab-teknik-sipil')
    await button(page,'Lantai 1').click()
    await expect(page.locator('.roof.highlighted')).toHaveCount(7)
    await button(page,'Ground').click()
    await button(page,'Semua').click()
    for (const name of ['Lab Teknik Sipil','Ruang Kelas M','Pantry FKOM','Ruang Prodi DKV','Ruang Prodi Teknik Sipil']) {
      await button(page,name).click({timeout:4000})
      await expect(page.locator('.info h2')).toHaveText(name)
      await expect(page.locator('.info .category')).toContainText('Ground')
      await button(page,'Tutup informasi').click()
    }
  }
})

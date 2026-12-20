import { test, expect, type Page } from '@playwright/test'
import { buildings, outlines } from '../src/data/buildings'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const map = async (page: Page, path = '/') => {
  await page.goto(path)
  await expect(page.locator('.overlay')).toHaveAttribute('viewBox', '0 0 8192 4044')
}

test('WebP failure uses the JPEG and maintains native coordinate registration', async ({ page }) => {
  await page.route('**/uniku-hd.webp', route => route.abort())
  await map(page)
  await expect(page.locator('.scene img')).toHaveAttribute('src', '/uniku.jpg')
  for (const b of buildings) {
    const polygons = page.locator('[data-location="' + b.id + '"]')
    await expect(polygons).toHaveCount(outlines(b).length)
    expect(await polygons.evaluateAll((nodes, p) => nodes.some(n =>
      (n as SVGPolygonElement).isPointInFill(new DOMPoint(p.x, p.y))), b.center), b.id).toBeTruthy()
  }
})

test('mode, filters, directory, indoor notice and all tour stops', async ({ page }) => {
  await map(page)
  await button(page, 'Maket').click()
  await expect(page.locator('.campus-model')).toBeVisible()
  await button(page, 'Satelit').click()
  await button(page, 'Fakultas').click()
  await expect(page.locator('.roof.highlighted')).toHaveCount(7)
  await expect(page.locator('.map-label:visible')).toHaveCount(5)
  await button(page, 'Direktori').click()
  await expect(page.locator('.location-row')).toHaveCount(buildings.length)
  const search = page.getByRole('searchbox')
  await search.fill('FKOM')
  await expect(page.locator('.location-row')).toHaveCount(0)
  await search.fill('microteaching')
  await page.locator('.location-row').click()
  await expect(page.locator('.info h2')).toContainText('FKIP')
  await page.locator('.indoor').click()
  await expect(page.locator('.toast')).toContainText('Pannellum')
  await button(page, 'Tutup pesan').click()
  await button(page, 'Tutup informasi').click()
  await button(page, 'Mulai Tur Kampus').click()
  for (const [index, b] of buildings.entries()) {
    await expect(page.locator('.info h2')).toHaveText(b.name)
    await expect(page.locator('.tour')).toContainText(String(index + 1).padStart(2, '0') + ' / ' + buildings.length)
    if (index === 1) {
      await button(page, 'Sebelumnya').click()
      await expect(page.locator('.info h2')).toHaveText(buildings[0].name)
      await button(page, 'Berikutnya').click()
    }
    await button(page, index < buildings.length - 1 ? 'Berikutnya' : 'Selesai').click()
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
  await expect(page.locator('.scene img')).toBeHidden()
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
  await page.mouse.click(rect.x + rect.width * 3402 / 8192, rect.y + rect.height * 1204 / 4044)
  await expect(page.locator('.info h2')).toHaveText('Gedung Rektorat')
  const focused = await overlay.boundingBox()
  await button(page, 'Satelit').click()
  expect(await overlay.boundingBox()).toEqual(focused)
  await expect(page.locator('.scene img')).toBeVisible()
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
  for (const [x, y] of [[5240, 692], [5170, 880], [5850, 1340]]) {
    const box = (await page.locator('.scene img').boundingBox())!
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
  const img = page.locator('.scene img')
  const before = (await img.boundingBox())!
  await page.mouse.move(740, 480)
  await page.mouse.wheel(0, -180)
  await expect.poll(async () => (await img.boundingBox())!.width).toBeGreaterThan(before.width)
  const original = (await img.boundingBox())!
  await page.mouse.down()
  await page.mouse.move(812, 550, { steps: 8 })
  await page.mouse.up()
  const after = (await img.boundingBox())!
  expect(after.x - original.x).toBeCloseTo(72, 0)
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
    const pinch = (gap: number) => [{ x: 195 - gap, y: 400 }, { x: 195 + gap, y: 400 }]
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: pinch(35) })
    for (const gap of [42, 60, 77]) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: pinch(gap) })
    }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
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
  for (const [id, title] of [['yayasan','Gedung Yayasan Sang Adipati Kuningan'], ['kehutanan','Fakultas Kehutanan'], ['digicorner','Digicorner'], ['parkiran','Parkiran Kampus']]) {
    await page.locator('[data-id="' + id + '"]').click()
    await expect(page.locator('.info h2')).toHaveText(title)
    await expect(page.locator('.highlighted')).toHaveCount(id === 'parkiran' ? 2 : 1)
    await expect.poll(async () => Number.parseInt(await page.locator('output').innerText())).toBeGreaterThan(140)
    await button(page, 'Tutup informasi').click()
    await expect(page.locator('output')).toHaveText('100%')
  }
  await page.setViewportSize({ width: 844, height: 390 })
  await expect(page.locator('.labels')).toHaveClass(/compact/)
  for (const b of buildings) {
    const img = (await page.locator('.scene img').boundingBox())!
    const pin = (await page.locator('[data-id="' + b.id + '"]').boundingBox())!
    expect(Math.abs(pin.x + pin.width / 2 - img.x - img.width * b.center.x / 8192)).toBeLessThan(1)
    expect(Math.abs(pin.y + pin.height / 2 - img.y - img.height * b.center.y / 4044)).toBeLessThan(1)
  }
})

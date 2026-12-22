import { test, expect } from '@playwright/test'

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 375, height: 812 },
]) {
  test(`FKOM front view keeps the map state and opens the floor plan at ${viewport.width}px`, async ({
    page,
  }, info) => {
    await page.setViewportSize(viewport)
    await page.route('**/World_Imagery/MapServer/tile/**', (route) =>
      route.fulfill({
        contentType: 'image/png',
        path: 'tests/tile.png',
      }),
    )
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await page.goto('/')
    await expect(page.locator('.overlay')).toBeVisible()
    await expect(button('Tampak depan')).toHaveCount(0)
    await button('Ke Kampus 2 · FKOM').click()
    await button('Maket').click()
    await button('Ground').click()
    await button('Putar kanan').click()
    const camera = () => page.locator('.scene').evaluate((node) => getComputedStyle(node).transform)
    const before = await camera()
    await expect(button('Direktori')).toBeInViewport({ ratio: 1 })
    await page.screenshot({ path: info.outputPath('map.png') })
    await button('Tampak depan').click()
    const dialog = page.getByRole('dialog', { name: 'Fakultas Ilmu Komputer' })
    const image = dialog.getByRole('img')
    await expect(image).toBeVisible()
    await expect(image).toHaveAttribute('data-zoom', '1')
    await page.screenshot({ path: info.outputPath('front.png') })
    await button('Perbesar tampak depan').click()
    await expect(image).toHaveAttribute('data-zoom', '1.25')
    await page.mouse.move(viewport.width / 2, viewport.height / 2)
    await page.mouse.down()
    await page.mouse.move(viewport.width / 2 + 50, viewport.height / 2)
    await page.mouse.up()
    await expect(image).toHaveAttribute('data-angle', '-0.2')
    await page.screenshot({ path: info.outputPath('side.png') })
    await button('Atur ulang tampak depan').click()
    await expect(image).toHaveAttribute('data-angle', '0')
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    expect(await camera()).toEqual(before)
    await expect(button('Ground')).toHaveAttribute('aria-pressed', 'true')
    await button('Satelit').click()
    await button('Tampak depan').click()
    await button('Buka denah').click()
    await expect(button('Maket')).toHaveAttribute('aria-pressed', 'true')
    await expect(button('Lantai 1')).toHaveAttribute('aria-pressed', 'true')
    await page.locator('[data-id="fkom"]').click()
    await button('Lihat tampak depan').click()
    await button('Kembali ke peta').click()
    await expect(page.locator('.info h2')).toContainText('FKOM')
  })
}

test('the FKOM street elevation and gate are part of the roof model', async ({ page }, info) => {
  await page.setViewportSize({ width: 1760, height: 1050 })
  await page.route('**/World_Imagery/MapServer/tile/**', (route) =>
    route.fulfill({
      contentType: 'image/png',
      path: 'tests/tile.png',
    }),
  )
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Ke Kampus 2 · FKOM').click()
  await button('Maket').click()
  await expect(page.locator('.fkom-canvas')).toHaveAttribute('data-ready', 'true')
  await expect(page.locator('.svg-buildings').first()).toHaveCSS('opacity', '0')
  await expect(page.locator('[data-street-bay]')).toHaveCount(7)
  await expect(page.locator('#fkom-rail')).toHaveCount(1)
  const entrance = page.locator('[data-street-bay="-1"]')
  await expect(entrance).toContainText('FAKULTAS ILMU KOMPUTER')
  await page.mouse.move(10, 10)
  await page.screenshot({ path: info.outputPath('roof.png') })
  const box = (await entrance.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(0, -400)
  await page.waitForTimeout(600)
  await page.screenshot({ path: info.outputPath('detail.png') })
  await entrance.click({ timeout: 4000 })
  await expect(page.getByRole('dialog')).toBeVisible()
  await button('Kembali ke peta').click()
  await expect(button('Atap')).toHaveAttribute('aria-pressed', 'true')
  for (const selector of ['[data-fence-face]', '[data-street-bay="-1"]']) {
    const tilt = () =>
      page.locator(selector).evaluate((node) => {
        const m = (node as SVGGraphicsElement).getScreenCTM()!
        return Math.abs(m.c / m.d)
      })
    expect(await tilt()).toBeLessThan(0.005)
    await button('Putar kanan').click()
    await expect.poll(tilt).toBeLessThan(0.005)
  }
  await page.screenshot({ path: info.outputPath('rotated.png') })
})

test('FKOM cuts the walls and windows at the selected floor', async ({ page }, info) => {
  await page.route('**/World_Imagery/MapServer/tile/**', (route) =>
    route.fulfill({ contentType: 'image/png', path: 'tests/tile.png' }),
  )
  await page.goto('/')
  const select = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await select('Ke Kampus 2 · FKOM')
  await select('Maket')
  await expect(page.locator('.fkom-canvas')).toHaveAttribute('data-ready', 'true')
  const door = page.locator('[data-street-bay="-1"]')
  const windows = page.locator('[data-window-row]')
  await expect(door).toHaveAttribute('height', '140')
  await select('Lantai 1')
  await expect(windows).toHaveCount(12)
  await page.screenshot({ path: info.outputPath('upper.png'), animations: 'disabled' })
  const box = (await door.boundingBox())!
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.wheel(0, -1150)
  await page.waitForTimeout(650)
  await page.mouse.move(4, 4)
  await page.screenshot({ path: info.outputPath('close.png') })
  await select('Ground')
  await expect(windows).toHaveCount(6)
  await expect(door).toHaveAttribute('height', '70')
  await expect(door).not.toContainText('FAKULTAS')
  await page.screenshot({ path: info.outputPath('ground.png'), animations: 'disabled' })
  await select('Basement')
  await expect(page.locator('[data-wall]')).toHaveCount(0)
  await expect(page.locator('[data-location="parkir-fkom"]')).toHaveCount(1)
  await select('Atap')
  await expect(windows).toHaveCount(12)
  await expect(door).toContainText('FAKULTAS')
})

import { expect, test } from '@playwright/test'
import { stubBackend } from './stub'

const CONCEPTS = ['observatory', 'journal', 'museum', 'atlas', 'atelier', 'cinematic']

test('the gallery lists six concepts and each opens its own site with a way back', async ({ page }) => {
  await stubBackend(page)
  await page.goto('/#/design-lab')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Six ways')
  await expect(page.getByRole('button', { name: /^Explore concept/ })).toHaveCount(6)
  for (const id of CONCEPTS) {
    await page.goto(`/#/design-lab/${id}`)
    await page.reload()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByText(/Illustrative sample data|illustrative/i).first()).toBeAttached()
    await page.getByRole('button', { name: '← Design lab' }).click()
    await expect(page).toHaveURL(/#\/design-lab$/)
  }
})

for (const [name, size] of [['mobile', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]] as const) {
  test(`no concept scrolls sideways on ${name}`, async ({ page }) => {
    await page.setViewportSize(size)
    await stubBackend(page)
    for (const id of ['', ...CONCEPTS]) {
      await page.goto(`/#/design-lab${id ? '/' + id : ''}`)
      await page.reload()
      await page.waitForTimeout(500)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), id || 'gallery').toBe(true)
    }
  })
}

test('the real site is unchanged next to the lab', async ({ page }) => {
  await stubBackend(page)
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Your health')
  await page.goto('/#/design-lab')
  await page.getByRole('link', { name: /Original site/ }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Your health')
})

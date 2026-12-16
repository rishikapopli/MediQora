import { expect, test } from '@playwright/test'
import { stubBackend } from './stub'

const SIZES = { mobile: { width: 375, height: 812 }, tablet: { width: 768, height: 1024 }, desktop: { width: 1440, height: 900 } }

for (const [name, size] of Object.entries(SIZES)) {
  test.describe(name, () => {
    test.use({ viewport: size })

    test('landing page fits the screen and shows its headline', async ({ page }) => {
      await stubBackend(page)
      await page.goto('/')
      await expect(page.getByRole('heading', { level: 1 })).toContainText('Your health')
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
    })

    test('signed-in dashboard fits the screen in both themes', async ({ page }) => {
      await stubBackend(page, true)
      for (const theme of ['light', 'dark']) {
        await page.goto('/#/app')
        await page.evaluate((t) => localStorage.setItem('mediqora-theme', t), theme)
        await page.reload()
        await expect(page.getByRole('heading', { name: /Hello, Asha/ })).toBeVisible()
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
        expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe(theme)
      }
    })
  })
}

test('theme: follows the system, then remembers a manual choice', async ({ browser }) => {
  const context = await browser.newContext({ colorScheme: 'dark' })
  const page = await context.newPage()
  await stubBackend(page)
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await page.getByRole('button', { name: 'Switch to light mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  await context.close()
})

test('log in with email and password and reach the dashboard', async ({ page }) => {
  await stubBackend(page)
  await page.goto('/#/login')
  await page.getByLabel('Email address').fill('asha@example.com')
  await page.getByLabel('Password').fill('correct horse 9')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByRole('heading', { name: /Hello, Asha/ })).toBeVisible()
  await page.getByRole('link', { name: 'Glossary' }).first().click()
  await expect(page.getByRole('heading', { name: 'MediGlossary' })).toBeVisible()
})

test('the profile opens from the signed-in app and fits a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 })
  await stubBackend(page, true)
  await page.goto('/#/app')
  await page.getByRole('link', { name: 'Profile and settings' }).click()
  await expect(page.getByRole('heading', { name: 'Your details' })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1)).toBe(true)
})

test('an invalid email address is refused before any request is made', async ({ page }) => {
  await stubBackend(page)
  await page.goto('/#/login')
  await page.getByLabel('Email address').fill('12345')
  await page.getByLabel('Password').fill('x')
  await page.getByRole('button', { name: 'Log in' }).click()
  await expect(page.getByText('Enter a valid email address.')).toBeVisible()
})

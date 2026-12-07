import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('can go on homepage', async ({ page }) => {
    await page.goto('http://localhost:3000')

    await expect(page).toHaveTitle(/K-Culture Files/)

    const heading = page.locator('h1').first()

    await expect(heading).toHaveText('K-Culture Files')
    await expect(
      page.getByRole('banner').getByRole('link', { name: 'K-Culture Files, inicio' }),
    ).toBeVisible()
  })
})

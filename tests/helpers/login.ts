import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

export interface LoginOptions {
  page: Page
  serverURL?: string
  user: {
    email: string
    password: string
  }
}

/**
 * Logs the user into the admin panel via the login page.
 */
export async function login({
  page,
  serverURL = 'http://localhost:3000',
  user,
}: LoginOptions): Promise<void> {
  await page.goto(`${serverURL}/admin/login`)

  await page.fill('#field-email', user.email)
  await page.fill('#field-password', user.password)
  await page.click('button[type="submit"]')

  try {
    await page.waitForURL((url) => /^\/admin\/?$/.test(url.pathname), { timeout: 10_000 })
  } catch (error) {
    const visibleErrors = await page
      .locator('[role="alert"], .formSubmissionError, [class*="error"]')
      .filter({ visible: true })
      .allTextContents()
      .catch(() => [])
    const errorText = visibleErrors.map((text) => text.trim()).filter(Boolean)
    throw new Error(
      `Payload login failed. Current URL: ${page.url()}. Visible authentication errors: ${errorText.join(' | ') || '(none)'}.`,
      { cause: error },
    )
  }

  const dashboardArtifact = page.locator('span[title="Dashboard"]')
  await expect(dashboardArtifact).toBeVisible()
}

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

  const emailField = page.locator('#field-email')
  try {
    await expect(emailField).toBeVisible({ timeout: 60_000 })
  } catch (error) {
    const pageTitle = await page.title().catch(() => '(unavailable)')
    const visiblePageText = await page.locator('body').innerText().catch(() => '')
    throw new Error(
      `Admin login form did not render. Current URL: ${page.url()}. Page title: ${pageTitle}. Visible page text: ${visiblePageText || '(empty)'}.`,
      { cause: error },
    )
  }

  await emailField.fill(user.email)
  await page.fill('#field-password', user.password)

  const loginResponsePromise = page
    .waitForResponse(
      (response) =>
        response.request().method() === 'POST' &&
        new URL(response.url()).pathname.endsWith('/api/users/login'),
      { timeout: 10_000 },
    )
    .catch(() => undefined)
  await page.click('button[type="submit"]')
  const loginResponse = await loginResponsePromise

  try {
    await page.waitForURL((url) => /^\/admin\/?$/.test(url.pathname), { timeout: 10_000 })
  } catch (error) {
    const visiblePageText = await page.locator('body').innerText().catch(() => '')
    const responseDetails = loginResponse
      ? `HTTP ${loginResponse.status()}${loginResponse.ok() ? '' : `: ${await loginResponse.text().catch(() => '(body unavailable)')}`}`
      : 'No POST response from /api/users/login was observed.'
    throw new Error(
      `Payload login failed. Current URL: ${page.url()}. Login response: ${responseDetails}. Visible page text: ${visiblePageText || '(empty)'}.`,
      { cause: error },
    )
  }

  const dashboardArtifact = page.locator('span[title="Dashboard"]')
  await expect(dashboardArtifact).toBeVisible()
}

// Favorites, Recent and the navigation that leads to them (books#70).
import { test, expect, stubHuggingFace } from './fixtures'

test.beforeEach(async ({ context, baseURL }) => {
  await stubHuggingFace(context, baseURL!)
})

const books = (page: import('@playwright/test').Page) => page.locator('main a[href^="/read/"]')
const nav = (page: import('@playwright/test').Page) => page.getByRole('navigation', { name: 'Main' })

test('a heart keeps a book under Favorites, across reloads, until it is taken off', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Favorite: Dracula', exact: true }).click()
  await expect(page).toHaveURL(/\/$/)
  await nav(page).getByRole('link', { name: 'Favorites' }).click()
  await expect(nav(page).getByRole('link', { name: 'Favorites' })).toHaveAttribute('aria-current', 'page')
  await expect(books(page)).toHaveCount(1)
  await page.reload()
  await expect(books(page).first()).toHaveAttribute('href', '/read/dracula/')

  // The reader's heart is the same one
  await books(page).first().click()
  await page.waitForSelector('article h2')
  const more = page.getByRole('button', { name: 'More reading options' })
  if (await more.isVisible()) await more.click()
  const heart = page.getByRole('button', { name: 'Favorite: Dracula', exact: true })
  await expect(heart).toHaveAttribute('aria-pressed', 'true')
  await heart.click()
  await page.goto('/favorites')
  await expect(page.getByText('Tap the heart on a book to keep it here.')).toBeVisible()
})

test('Recent lists every book opened, latest first, finished ones too', async ({ page }) => {
  await page.goto('/recent')
  await expect(page.getByText('Books you open or play show up here, latest first.')).toBeVisible()
  for (const slug of ['dracula', 'pride-and-prejudice']) {
    await page.goto(`/read/${slug}/`)
    await page.waitForSelector('article h2')
    await expect.poll(() => page.evaluate(() => localStorage.getItem('bp-reading-progress'))).toContain(slug)
  }
  await page.evaluate(() => localStorage.setItem('bp-finished', JSON.stringify({ dracula: 1 })))
  await page.goto('/')
  await nav(page).getByRole('link', { name: 'Recent' }).click()
  await expect(books(page)).toHaveCount(2)
  await expect(books(page).nth(0)).toHaveAttribute('href', '/read/pride-and-prejudice/')
  await expect(books(page).nth(1)).toContainText('Finished')
})

// The catalogue's Audiobooks filter (books#34).
import { test, expect, stubHuggingFace, SLUG } from './fixtures'

test.beforeEach(async ({ context, baseURL }) => {
  await stubHuggingFace(context, baseURL!)
})

const listed = (page: import('@playwright/test').Page) =>
  page.locator('main section').last().locator('a[href^="/read/"]')

test('Audiobooks filters the list to narrated books, combines with search, and survives going back', async ({ page }) => {
  await page.goto('/')
  await page.locator('main a').filter({ hasText: 'Audiobook' }).first().waitFor()
  const all = await listed(page).count()
  expect(all).toBeGreaterThan(1)

  const toggle = page.getByRole('button', { name: 'Audiobooks', exact: true })
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL(/[?&]audio=1/)
  await expect(page.getByRole('heading', { name: '1 audiobook', exact: true })).toBeVisible()
  await expect(listed(page)).toHaveCount(1)
  await expect(listed(page).first()).toHaveAttribute('href', `/read/${SLUG}/`)

  // With a search that matches no audiobook
  await page.getByLabel('Search books').fill('dracula')
  await expect(listed(page)).toHaveCount(0)
  await page.getByLabel('Search books').fill('')

  // Open the book and come back: still filtered
  await listed(page).first().click()
  await page.waitForSelector('article h2')
  await page.goBack()
  await expect(page.getByRole('button', { name: 'Audiobooks', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(listed(page)).toHaveCount(1)

  await page.getByRole('button', { name: 'Audiobooks', exact: true }).click()
  await expect(page).not.toHaveURL(/audio=1/)
  await expect(listed(page)).toHaveCount(all)
})

test('a partly narrated book says how many chapters can be heard', async ({ context, baseURL, page }) => {
  await context.unrouteAll()
  await stubHuggingFace(context, baseURL!, { durations: [300, 300, 300, null, null, null, null, null, null, null, null, null] })
  await page.goto('/?audio=1')
  await expect(listed(page).first()).toContainText('Audiobook · 3/12 ch')
})

test('a category narrows the list, is in the URL, and survives going back (books#69)', async ({ page }) => {
  await page.goto('/')
  const all = await listed(page).count()
  const categories = page.getByRole('group', { name: 'Categories' })
  const kids = categories.getByRole('button', { name: 'Kids', exact: true })
  await kids.click()
  await expect(kids).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL(/[?&]category=children/)
  await expect(listed(page)).toHaveCount(4)
  await expect(page.getByRole('heading', { name: '4 results', exact: true })).toBeVisible()

  await listed(page).first().click()
  await page.waitForSelector('article h2')
  await page.goBack()
  await expect(kids).toHaveAttribute('aria-pressed', 'true')
  await expect(listed(page)).toHaveCount(4)

  await categories.getByRole('button', { name: 'All', exact: true }).click()
  await expect(page).not.toHaveURL(/category=/)
  await expect(listed(page)).toHaveCount(all)
  // Search knows the category names too
  await page.getByLabel('Search books').fill('kids')
  await expect(listed(page)).toHaveCount(4)
})

test('the top bar searches the catalogue from any page (books#71)', async ({ page }) => {
  await page.goto('/settings')
  const search = page.locator('header').getByLabel('Search books')
  await search.fill('dracula')
  await search.press('Enter')
  await expect(page).toHaveURL(/\/\?q=dracula$/)
  await expect(search).toHaveValue('dracula')
  await expect(listed(page)).toHaveCount(1)
  // Typed quickly, nothing is lost while the URL catches up
  await search.fill('')
  await search.pressSequentially('pride and prejudice')
  await expect(search).toHaveValue('pride and prejudice')
  await expect(listed(page)).toHaveCount(1)
  // The search survives going back from a book; the home button clears it
  await listed(page).first().click()
  await page.waitForSelector('article h2')
  await page.goBack()
  await expect(search).toHaveValue('pride and prejudice')
  await page.locator('header').getByRole('link', { name: 'Browse books', exact: true }).click()
  await expect(search).toHaveValue('')
  await expect.poll(() => listed(page).count()).toBeGreaterThan(1)
})

test('search matches each word anywhere, without accents or punctuation (books#75)', async ({ page }) => {
  await page.goto('/')
  const search = page.getByLabel('Search books')
  for (const [query, slug] of [
    ['dracula ', 'dracula'],
    ['les miserables', 'les-miserables'],
    ['MISÉRABLES', 'les-miserables'],
    ['alice’s carroll', SLUG],
    ['alices adventures', SLUG],
    ['milton paradise', 'paradise-lost'],
  ]) {
    await search.fill(query)
    await expect(listed(page), query).toHaveCount(1)
    await expect(listed(page).first()).toHaveAttribute('href', `/read/${slug}/`)
  }
  await search.fill('dracula milton')
  await expect(listed(page)).toHaveCount(0)
})

test('topic and sort survive going back from a book, and the home button clears them (books#75)', async ({ page }) => {
  await page.goto('/')
  const all = await listed(page).count()
  const topic = page.getByLabel('Topic')
  await topic.selectOption('american')
  await page.getByLabel('Sort').selectOption('year')
  await expect(listed(page)).toHaveCount(4)
  const first = await listed(page).first().getAttribute('href')
  await listed(page).first().click()
  await page.waitForSelector('article h2')
  await page.goBack()
  await expect(topic).toHaveValue('american')
  await expect(page.getByLabel('Sort')).toHaveValue('year')
  await expect(listed(page)).toHaveCount(4)
  await expect(listed(page).first()).toHaveAttribute('href', first!)

  await page.locator('header').getByRole('link', { name: 'Browse books', exact: true }).click()
  await expect(topic).toHaveValue('')
  await expect(listed(page)).toHaveCount(all)
})

test('the front page starts with the books: no shelves, and a compact filter bar (books#73)', async ({ page, isMobile }) => {
  await page.addInitScript(() => localStorage.setItem('bp-reading-progress', JSON.stringify({
    dracula: { chapterIdx: 2, totalChapters: 27, scroll: 0.5, fraction: 0.2, lastRead: 1 },
  })))
  await page.goto('/')
  await expect(page.locator('main section')).toHaveCount(1)
  // Beneath the top bar and the filters, the first book is well within the first screen
  expect((await listed(page).first().boundingBox())!.y).toBeLessThan(isMobile ? 260 : 200)
  await page.getByLabel('Topic').selectOption('american')
  await expect(listed(page)).toHaveCount(4)
})

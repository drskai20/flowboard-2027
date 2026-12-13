import { expect, test, type Page } from '@playwright/test'

function column(page: Page, status: 'todo' | 'in-progress' | 'done') {
  return page.locator(`[data-column-status="${status}"]`)
}

function card(page: Page, status: 'todo' | 'in-progress' | 'done', title: string) {
  return column(page, status).locator('.task-card').filter({ hasText: title })
}

test.beforeEach(async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Website Redesign' })).toBeVisible()
})

test('creates, edits, searches, deletes, and persists work', async ({ page }) => {
  await expect(page.locator('.task-card')).toHaveCount(9)

  // Create
  await page.getByRole('button', { name: 'New task', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'New task' })).toBeVisible()
  await page.getByLabel('Task title').fill('QA checkout flow')
  await page
    .getByLabel(/Description/)
    .fill('Cover guest checkout, promo codes, and the mobile keyboard case.')
  await page.getByRole('button', { name: 'In Progress', exact: true }).click()
  await page.getByRole('button', { name: 'Urgent', exact: true }).click()
  await page.getByRole('button', { name: 'Create task', exact: true }).click()

  await expect(page.getByText('Task created and added to the board.')).toBeVisible()
  await expect(card(page, 'in-progress', 'QA checkout flow')).toHaveCount(1)

  // Reload persistence
  await page.reload()
  await expect(card(page, 'in-progress', 'QA checkout flow')).toHaveCount(1)

  // Edit and complete
  await page.getByRole('button', { name: 'Open task: QA checkout flow' }).click()
  await expect(page.getByRole('heading', { name: 'Edit task' })).toBeVisible()
  await page.getByLabel('Task title').fill('QA checkout flow v2')
  await page.getByRole('button', { name: 'Done', exact: true }).click()
  await page.getByRole('button', { name: 'Save changes', exact: true }).click()

  await expect(page.getByText('Task completed — nice work.')).toBeVisible()
  await expect(card(page, 'done', 'QA checkout flow v2')).toHaveCount(1)
  await expect(card(page, 'in-progress', 'QA checkout flow v2')).toHaveCount(0)

  // Search with the keyboard shortcut
  await page.keyboard.press('/')
  await expect(page.getByLabel('Search tasks')).toBeFocused()
  await page.getByLabel('Search tasks').fill('moodboard')
  await expect(page.locator('.task-card')).toHaveCount(1)
  await expect(card(page, 'done', 'Define visual direction and moodboard')).toHaveCount(1)
  await page.getByRole('button', { name: 'Clear search' }).click()
  await expect(page.locator('.task-card')).toHaveCount(10)

  // Priority filter
  await page.getByLabel('Filter by priority').selectOption('urgent')
  await expect(page.locator('.task-card')).toHaveCount(2)
  await page.getByRole('button', { name: 'Clear', exact: true }).click()
  await expect(page.locator('.task-card')).toHaveCount(10)

  // Delete + undo
  await page.getByRole('button', { name: 'Open task: Finalize homepage hero copy' }).click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(page.getByText('Task deleted.')).toBeVisible()
  await expect(page.locator('.task-card')).toHaveCount(9)
  await page.getByRole('button', { name: 'Undo', exact: true }).click()
  await expect(card(page, 'todo', 'Finalize homepage hero copy')).toHaveCount(1)
  await expect(page.locator('.task-card')).toHaveCount(10)
})

test('drags a card to Done and keeps the move after reload', async ({ page }) => {
  const sourceCard = page
    .locator('.task-drag-wrap')
    .filter({ hasText: 'Finalize homepage hero copy' })
  const target = column(page, 'done')

  await expect(sourceCard).toBeVisible()
  const sourceBox = await sourceCard.boundingBox()
  const targetBox = await target.boundingBox()
  expect(sourceBox).not.toBeNull()
  expect(targetBox).not.toBeNull()
  if (!sourceBox || !targetBox) return

  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + 22)
  await page.mouse.down()
  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + 44, { steps: 6 })
  await page.mouse.move(sourceBox.x + sourceBox.width / 2, sourceBox.y + 80, { steps: 6 })
  await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 120, { steps: 18 })
  await page.waitForTimeout(150)
  await page.mouse.up()

  await expect(card(page, 'done', 'Finalize homepage hero copy')).toHaveCount(1)
  await expect(card(page, 'todo', 'Finalize homepage hero copy')).toHaveCount(0)
  await expect(page.getByText('Task completed — nice work.')).toBeVisible()

  await page.reload()
  await expect(card(page, 'done', 'Finalize homepage hero copy')).toHaveCount(1)
  await expect(card(page, 'todo', 'Finalize homepage hero copy')).toHaveCount(0)
})

test('persists theme and moves between overview and boards', async ({ page }) => {
  await page.getByRole('button', { name: 'Switch to dark mode' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
  await expect(page.getByRole('heading', { level: 1, name: 'Website Redesign' })).toBeVisible()

  await page.getByRole('button', { name: 'Overview', exact: true }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: /Good (morning|afternoon|evening), Alex/ }),
  ).toBeVisible()
  await expect(page.getByText('Your projects')).toBeVisible()
  await expect(page.getByText('4 boards')).toBeVisible()
  await expect(page).toHaveTitle('Overview · FlowBoard 2027')

  await page.getByRole('button', { name: 'Open Fall Campaign board' }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Fall Campaign' })).toBeVisible()
  await expect(page.locator('.task-card')).toHaveCount(7)
  await expect(page).toHaveTitle('Fall Campaign · FlowBoard 2027')

  await page.getByRole('button', { name: /Mobile App v2\.0/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Mobile App v2.0' })).toBeVisible()
  await expect(page.locator('.task-card')).toHaveCount(9)
})

test('creates a project and reopens it after reload', async ({ page }) => {
  await page.getByRole('button', { name: 'New project', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Create a project' })).toBeVisible()

  await page.getByLabel('Project name').fill('Brand Launch')
  await page
    .getByLabel(/Description/)
    .fill('A coordinated launch across web, email, and social.')
  await page.getByRole('button', { name: 'Teal accent' }).click()
  await page.getByRole('button', { name: 'Create project', exact: true }).click()

  await expect(page.getByText('Project created. Your new board is ready.')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1, name: 'Brand Launch' })).toBeVisible()
  await expect(page.locator('.task-card')).toHaveCount(0)
  await expect(page.getByText('Nothing here yet')).toHaveCount(3)

  await page.reload()
  await expect(page.getByRole('heading', { level: 1, name: 'Brand Launch' })).toBeVisible()
  await expect(page.locator('.sidebar').getByText('Brand Launch')).toBeVisible()
})

test('works on a small mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Website Redesign' })).toBeVisible()

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  )
  expect(overflow).toBe(false)

  await page.getByRole('button', { name: 'Open navigation' }).click()
  await expect(page.locator('.sidebar')).toHaveClass(/is-open/)
  await page.getByRole('button', { name: /Mobile App v2\.0/ }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Mobile App v2.0' })).toBeVisible()
  await expect(page.locator('.sidebar')).not.toHaveClass(/is-open/)

  await page.getByRole('button', { name: 'New task', exact: true }).click()
  const panel = page.locator('.side-panel')
  await expect(panel).toBeVisible()
  const panelBox = await panel.boundingBox()
  expect(panelBox?.width).toBeGreaterThanOrEqual(380)

  await page.getByLabel('Task title').fill('Mobile smoke test')
  await page.getByRole('button', { name: 'Create task', exact: true }).click()
  await expect(card(page, 'todo', 'Mobile smoke test')).toHaveCount(1)

  await page.getByRole('button', { name: 'Open navigation' }).click()
  await page.getByRole('button', { name: 'Overview', exact: true }).click()
  await expect(
    page.getByRole('heading', { level: 1, name: /Good (morning|afternoon|evening), Alex/ }),
  ).toBeVisible()
})

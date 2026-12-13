import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App'
import { BOARD_STORAGE_KEY, LAST_PROJECT_KEY, THEME_STORAGE_KEY } from './lib/constants'

function setup() {
  const user = userEvent.setup()
  const view = render(<App />)
  return { user, ...view }
}

function column(status: 'todo' | 'in-progress' | 'done'): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-column-status="${status}"]`)
  if (!element) throw new Error(`Missing ${status} column`)
  return element
}

function taskCards(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>('.task-card'))
}

function readBoard(): { projects: { name: string }[]; tasks: { title: string; status: string }[] } {
  return JSON.parse(window.localStorage.getItem(BOARD_STORAGE_KEY) ?? '{}')
}

describe('FlowBoard app', () => {
  it('renders the seeded board with columns, cards, and progress', async () => {
    setup()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Website Redesign' }),
    ).toBeInTheDocument()

    expect(screen.getByRole('heading', { name: 'To Do' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'In Progress' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Done' })).toBeInTheDocument()

    expect(taskCards()).toHaveLength(9)
    expect(within(column('todo')).getByText('Finalize homepage hero copy')).toBeInTheDocument()
    expect(
      within(column('in-progress')).getByText('Build new pricing page layout'),
    ).toBeInTheDocument()
    expect(within(column('done')).getByText('Stakeholder interviews & synthesis')).toBeInTheDocument()
    expect(screen.getByText('3 of 9 tasks complete')).toBeInTheDocument()
    expect(screen.getByLabelText('Overall progress: 33%')).toBeInTheDocument()
  })

  it('creates a task and keeps it after a reload', async () => {
    const first = setup()
    const { user } = first

    await user.click(screen.getByRole('button', { name: 'New task' }))
    expect(screen.getByRole('heading', { name: 'New task' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Task title'), 'QA checkout flow')
    await user.type(
      screen.getByLabelText(/Description/),
      'Cover guest checkout, promo codes, and the mobile keyboard case.',
    )

    await user.click(screen.getByRole('button', { name: 'In Progress' }))
    await user.click(screen.getByRole('button', { name: 'Urgent' }))
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(await screen.findByText('Task created and added to the board.')).toBeInTheDocument()
    expect(within(column('in-progress')).getByText('QA checkout flow')).toBeInTheDocument()

    await waitFor(() => {
      expect(readBoard().tasks.some((task) => task.title === 'QA checkout flow')).toBe(true)
    })

    first.unmount()
    setup()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Website Redesign' }),
    ).toBeInTheDocument()
    expect(within(column('in-progress')).getByText('QA checkout flow')).toBeInTheDocument()
    expect(screen.getByText('3 of 10 tasks complete')).toBeInTheDocument()
  })

  it('validates the title before creating a task', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: 'New task' }))
    await user.click(screen.getByRole('button', { name: 'Create task' }))

    expect(
      screen.getByText('Give this task a clear, short title.'),
    ).toBeInTheDocument()
    expect(screen.getByLabelText('Task title')).toHaveAttribute('aria-invalid', 'true')

    await user.type(screen.getByLabelText('Task title'), 'A real title')
    expect(screen.queryByText('Give this task a clear, short title.')).not.toBeInTheDocument()
  })

  it('edits a task and moves it to Done', async () => {
    const { user } = setup()

    await user.click(
      screen.getByRole('button', { name: 'Open task: Build new pricing page layout' }),
    )
    expect(screen.getByRole('heading', { name: 'Edit task' })).toBeInTheDocument()

    const title = screen.getByLabelText('Task title')
    expect(title).toHaveValue('Build new pricing page layout')
    await user.clear(title)
    await user.type(title, 'Build pricing page v2')
    await user.click(screen.getByRole('button', { name: 'Done' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Task completed — nice work.')).toBeInTheDocument()
    expect(
      within(column('done')).getByText('Build pricing page v2'),
    ).toBeInTheDocument()
    expect(within(column('in-progress')).queryByText('Build pricing page v2')).not.toBeInTheDocument()

    await waitFor(() => {
      const saved = readBoard().tasks.find((task) => task.title === 'Build pricing page v2')
      expect(saved?.status).toBe('done')
    })
  })

  it('deletes a task and restores it with undo', async () => {
    const { user } = setup()

    await user.click(
      screen.getByRole('button', { name: 'Open task: Finalize homepage hero copy' }),
    )
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    expect(await screen.findByText('Task deleted.')).toBeInTheDocument()
    expect(screen.queryByText('Finalize homepage hero copy')).not.toBeInTheDocument()
    expect(taskCards()).toHaveLength(8)

    await user.click(screen.getByRole('button', { name: 'Undo' }))

    expect(
      within(column('todo')).getByText('Finalize homepage hero copy'),
    ).toBeInTheDocument()
    expect(taskCards()).toHaveLength(9)
  })

  it('searches with the keyboard shortcut and filters by priority', async () => {
    const { user } = setup()

    await user.keyboard('/')
    const search = screen.getByLabelText('Search tasks')
    expect(search).toHaveFocus()

    await user.type(search, 'moodboard')
    expect(taskCards()).toHaveLength(1)
    expect(
      within(column('done')).getByText('Define visual direction and moodboard'),
    ).toBeInTheDocument()
    expect(document.querySelector('.board-toolbar-note')?.textContent).toContain('Showing 1 of 9')
    expect(screen.getAllByText('No matching tasks').length).toBeGreaterThan(0)

    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(taskCards()).toHaveLength(9)

    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'urgent')
    expect(taskCards()).toHaveLength(1)
    expect(
      within(column('in-progress')).getByText('Build new pricing page layout'),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(taskCards()).toHaveLength(9)
  })

  it('switches projects and remembers the last one', async () => {
    const first = setup()
    const { user } = first

    await user.click(screen.getByRole('button', { name: /Mobile App v2\.0/ }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Mobile App v2.0' }),
    ).toBeInTheDocument()
    expect(taskCards()).toHaveLength(9)
    expect(document.title).toBe('Mobile App v2.0 · FlowBoard 2027')

    await waitFor(() => {
      expect(window.localStorage.getItem(LAST_PROJECT_KEY)).toBe('p2')
    })

    first.unmount()
    setup()

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Mobile App v2.0' }),
    ).toBeInTheDocument()
  })

  it('toggles and persists the theme', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: 'Switch to dark mode' }))

    expect(document.documentElement).toHaveAttribute('data-theme', 'dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(screen.getByRole('button', { name: 'Switch to light mode' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Switch to light mode' }))
    expect(document.documentElement).toHaveAttribute('data-theme', 'light')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })

  it('opens the overview and returns to a board', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: 'Overview' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: /Good (morning|afternoon|evening), Alex/ }),
    ).toBeInTheDocument()
    expect(screen.getByText('Your projects')).toBeInTheDocument()
    expect(screen.getByText('4 boards')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Open Fall Campaign board' })).toBeInTheDocument()
    expect(document.title).toBe('Overview · FlowBoard 2027')

    await user.click(screen.getByRole('button', { name: 'Open Fall Campaign board' }))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Fall Campaign' }),
    ).toBeInTheDocument()
    expect(taskCards()).toHaveLength(7)
  })

  it('creates a project and opens its empty board', async () => {
    const { user } = setup()

    await user.click(screen.getByRole('button', { name: 'New project' }))
    expect(screen.getByRole('heading', { name: 'Create a project' })).toBeInTheDocument()

    await user.type(screen.getByLabelText('Project name'), 'Brand Launch')
    await user.type(
      screen.getByLabelText(/Description/),
      'A coordinated launch across web, email, and social.',
    )
    await user.click(screen.getByRole('button', { name: 'Teal accent' }))
    await user.click(screen.getByRole('button', { name: 'Create project' }))

    expect(
      await screen.findByText('Project created. Your new board is ready.'),
    ).toBeInTheDocument()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Brand Launch' }),
    ).toBeInTheDocument()
    expect(taskCards()).toHaveLength(0)
    expect(screen.getAllByText('Nothing here yet')).toHaveLength(3)

    await waitFor(() => {
      expect(readBoard().projects.some((project) => project.name === 'Brand Launch')).toBe(true)
    })
  })

  it('closes the task panel with Escape', async () => {
    const { user } = setup()

    await user.click(
      screen.getByRole('button', { name: 'Open task: Finalize homepage hero copy' }),
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()

    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })
  })
})

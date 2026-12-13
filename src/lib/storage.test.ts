import { describe, expect, it, vi } from 'vitest'
import type { BoardData, Task } from '../types'
import { BOARD_STORAGE_KEY, LAST_PROJECT_KEY, THEME_STORAGE_KEY } from './constants'
import {
  getLastProjectId,
  getStoredTheme,
  isBoardData,
  loadBoardData,
  saveBoardData,
  saveLastProjectId,
  saveTheme,
} from './storage'

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 't1',
    projectId: 'p1',
    title: 'Ship the thing',
    description: 'With care.',
    status: 'todo',
    priority: 'high',
    dueDate: '2026-06-20',
    assigneeId: 'm1',
    labels: ['Design'],
    order: 0,
    createdAt: '2026-06-01T09:00:00.000Z',
    completedAt: null,
    ...overrides,
  }
}

function makeData(overrides: Partial<BoardData> = {}): BoardData {
  return {
    version: 1,
    projects: [
      {
        id: 'p1',
        name: 'Website Redesign',
        description: 'A sharper site.',
        color: 'violet',
        createdAt: '2026-05-01T09:00:00.000Z',
      },
    ],
    tasks: [makeTask()],
    members: [
      { id: 'm1', name: 'Alex Morgan', role: 'Designer', initials: 'AM', color: 'indigo' },
    ],
    ...overrides,
  }
}

describe('isBoardData', () => {
  it('accepts a complete board', () => {
    expect(isBoardData(makeData())).toBe(true)
  })

  it('accepts unscheduled and unassigned tasks', () => {
    const data = makeData({ tasks: [makeTask({ dueDate: null, assigneeId: null })] })
    expect(isBoardData(data)).toBe(true)
  })

  it.each([
    ['null', null],
    ['a string', 'board'],
    ['an array', []],
    ['missing tasks', { ...makeData(), tasks: undefined }],
    ['missing members', { ...makeData(), members: undefined }],
  ])('rejects %s', (_label, value) => {
    expect(isBoardData(value)).toBe(false)
  })

  it('rejects invalid project colors', () => {
    const data = makeData()
    expect(
      isBoardData({
        ...data,
        projects: [{ ...data.projects[0], color: 'magenta' }],
      }),
    ).toBe(false)
  })

  it('rejects tasks with an unknown status', () => {
    expect(isBoardData(makeData({ tasks: [makeTask({ status: 'blocked' as Task['status'] })] }))).toBe(
      false,
    )
  })

  it('rejects tasks with an unknown priority', () => {
    expect(
      isBoardData(makeData({ tasks: [makeTask({ priority: 'critical' as Task['priority'] })] })),
    ).toBe(false)
  })

  it('rejects non-string labels', () => {
    expect(
      isBoardData(makeData({ tasks: [makeTask({ labels: [1 as unknown as string] })] })),
    ).toBe(false)
  })

  it('rejects a non-numeric order', () => {
    expect(
      isBoardData(makeData({ tasks: [makeTask({ order: '0' as unknown as number })] })),
    ).toBe(false)
  })

  it('rejects tasks that point at a missing project', () => {
    expect(isBoardData(makeData({ tasks: [makeTask({ projectId: 'p9' })] }))).toBe(false)
  })

  it('rejects tasks that point at a missing member', () => {
    expect(isBoardData(makeData({ tasks: [makeTask({ assigneeId: 'm9' })] }))).toBe(false)
  })
})

describe('board persistence', () => {
  it('round-trips board data through localStorage', () => {
    const data = makeData()
    expect(saveBoardData(data)).toBe(true)
    expect(loadBoardData()).toEqual(data)
  })

  it('returns null when nothing is stored', () => {
    expect(loadBoardData()).toBeNull()
  })

  it('returns null for malformed JSON', () => {
    window.localStorage.setItem(BOARD_STORAGE_KEY, '{nope')
    expect(loadBoardData()).toBeNull()
  })

  it('returns null for structurally invalid data', () => {
    window.localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify({ version: 1 }))
    expect(loadBoardData()).toBeNull()
  })

  it('returns false when storage rejects the write', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota exceeded')
    })
    expect(saveBoardData(makeData())).toBe(false)
    spy.mockRestore()
  })
})

describe('preferences', () => {
  it('stores and reads the theme', () => {
    expect(getStoredTheme()).toBeNull()
    saveTheme('dark')
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark')
    expect(getStoredTheme()).toBe('dark')
  })

  it('ignores an invalid stored theme', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'sepia')
    expect(getStoredTheme()).toBeNull()
  })

  it('stores and reads the last project id', () => {
    expect(getLastProjectId()).toBeNull()
    saveLastProjectId('p2')
    expect(window.localStorage.getItem(LAST_PROJECT_KEY)).toBe('p2')
    expect(getLastProjectId()).toBe('p2')
  })

  it('does not throw when storage is unavailable', () => {
    const spy = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(getStoredTheme()).toBeNull()
    expect(getLastProjectId()).toBeNull()
    spy.mockRestore()
  })
})

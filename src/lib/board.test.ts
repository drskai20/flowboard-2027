import { describe, expect, it } from 'vitest'
import type { BoardData, Project, Task } from '../types'
import {
  boardReducer,
  getBoardStats,
  getNextOrder,
  tasksForColumn,
  type BoardAction,
} from './board'

const NOW = '2026-06-15T12:00:00.000Z'

function makeTask(overrides: Partial<Task> & Pick<Task, 'id' | 'status' | 'order'>): Task {
  return {
    projectId: 'p1',
    title: `Task ${overrides.id}`,
    description: '',
    priority: 'medium',
    dueDate: null,
    assigneeId: 'm1',
    labels: [],
    createdAt: '2026-06-01T09:00:00.000Z',
    completedAt: null,
    ...overrides,
  }
}

function makeProject(id = 'p1'): Project {
  return {
    id,
    name: `Project ${id}`,
    description: '',
    color: 'violet',
    createdAt: '2026-05-01T09:00:00.000Z',
  }
}

function makeState(tasks: Task[] = []): BoardData {
  return {
    version: 1,
    projects: [makeProject('p1'), makeProject('p2')],
    tasks,
    members: [
      { id: 'm1', name: 'Alex Morgan', role: 'Designer', initials: 'AM', color: 'indigo' },
    ],
  }
}

const baseTasks = (): Task[] => [
  makeTask({ id: 'a', status: 'todo', order: 0 }),
  makeTask({ id: 'b', status: 'todo', order: 1 }),
  makeTask({ id: 'c', status: 'todo', order: 2 }),
  makeTask({ id: 'd', status: 'in-progress', order: 0 }),
  makeTask({ id: 'e', status: 'done', order: 0, completedAt: '2026-06-10T09:00:00.000Z' }),
  makeTask({ id: 'x', projectId: 'p2', status: 'todo', order: 0 }),
]

function orders(state: BoardData, status: Task['status']): Record<string, number> {
  return Object.fromEntries(
    state.tasks
      .filter((task) => task.status === status && task.projectId === 'p1')
      .sort((left, right) => left.order - right.order)
      .map((task) => [task.id, task.order]),
  )
}

function reduce(state: BoardData, action: BoardAction): BoardData {
  return boardReducer(state, action)
}

describe('tasksForColumn', () => {
  it('scopes by project and status and sorts by order', () => {
    const tasks = baseTasks().reverse()
    expect(tasksForColumn(tasks, 'p1', 'todo').map((task) => task.id)).toEqual(['a', 'b', 'c'])
    expect(tasksForColumn(tasks, 'p2', 'todo').map((task) => task.id)).toEqual(['x'])
    expect(tasksForColumn(tasks, 'p1', 'done').map((task) => task.id)).toEqual(['e'])
  })

  it('breaks ties with createdAt', () => {
    const tasks = [
      makeTask({ id: 'later', status: 'todo', order: 0, createdAt: '2026-06-02T09:00:00.000Z' }),
      makeTask({ id: 'earlier', status: 'todo', order: 0, createdAt: '2026-06-01T09:00:00.000Z' }),
    ]
    expect(tasksForColumn(tasks, 'p1', 'todo').map((task) => task.id)).toEqual([
      'earlier',
      'later',
    ])
  })
})

describe('task/move within a column', () => {
  it('moves a task down and reindexes the column', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/move',
      id: 'a',
      status: 'todo',
      index: 2,
      now: NOW,
    })
    expect(orders(next, 'todo')).toEqual({ b: 0, c: 1, a: 2 })
  })

  it('moves a task up and reindexes the column', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/move',
      id: 'c',
      status: 'todo',
      index: 0,
      now: NOW,
    })
    expect(orders(next, 'todo')).toEqual({ c: 0, a: 1, b: 2 })
  })

  it('clamps out-of-range indexes to the column bounds', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/move',
      id: 'b',
      status: 'todo',
      index: 99,
      now: NOW,
    })
    expect(orders(next, 'todo')).toEqual({ a: 0, c: 1, b: 2 })
  })

  it('keeps other projects untouched', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/move',
      id: 'a',
      status: 'todo',
      index: 1,
      now: NOW,
    })
    expect(next.tasks.find((task) => task.id === 'x')?.order).toBe(0)
  })
})

describe('task/move across columns', () => {
  it('inserts at the requested target index and reindexes both columns', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/move',
      id: 'a',
      status: 'in-progress',
      index: 1,
      now: NOW,
    })
    expect(next.tasks.find((task) => task.id === 'a')?.status).toBe('in-progress')
    expect(orders(next, 'in-progress')).toEqual({ d: 0, a: 1 })
    expect(orders(next, 'todo')).toEqual({ b: 0, c: 1 })
  })

  it('inserts at the top when index is zero', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/move',
      id: 'c',
      status: 'in-progress',
      index: 0,
      now: NOW,
    })
    expect(orders(next, 'in-progress')).toEqual({ c: 0, d: 1 })
  })

  it('stamps completedAt when moving into Done', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/move',
      id: 'b',
      status: 'done',
      index: 1,
      now: NOW,
    })
    const moved = next.tasks.find((task) => task.id === 'b')
    expect(moved?.completedAt).toBe(NOW)
    expect(orders(next, 'done')).toEqual({ e: 0, b: 1 })
    expect(orders(next, 'todo')).toEqual({ a: 0, c: 1 })
  })

  it('preserves an existing completedAt when moving to Done', () => {
    const state = makeState([
      ...baseTasks(),
      makeTask({
        id: 'old',
        status: 'in-progress',
        order: 1,
        completedAt: '2026-06-09T09:00:00.000Z',
      }),
    ])
    const next = reduce(state, {
      type: 'task/move',
      id: 'old',
      status: 'done',
      index: 0,
      now: NOW,
    })
    expect(next.tasks.find((task) => task.id === 'old')?.completedAt).toBe(
      '2026-06-09T09:00:00.000Z',
    )
  })

  it('clears completedAt when reopening a task', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/move',
      id: 'e',
      status: 'todo',
      index: 0,
      now: NOW,
    })
    const moved = next.tasks.find((task) => task.id === 'e')
    expect(moved?.status).toBe('todo')
    expect(moved?.completedAt).toBeNull()
    expect(orders(next, 'todo')).toEqual({ e: 0, a: 1, b: 2, c: 3 })
    expect(orders(next, 'done')).toEqual({})
  })
})

describe('task/update', () => {
  it('applies a patch without touching order', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/update',
      id: 'b',
      now: NOW,
      patch: { title: 'Renamed', priority: 'urgent' },
    })
    const updated = next.tasks.find((task) => task.id === 'b')
    expect(updated?.title).toBe('Renamed')
    expect(updated?.priority).toBe('urgent')
    expect(updated?.order).toBe(1)
  })

  it('appends to the new column and stamps completion when status changes', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/update',
      id: 'a',
      now: NOW,
      patch: { status: 'done' },
    })
    const updated = next.tasks.find((task) => task.id === 'a')
    expect(updated?.status).toBe('done')
    expect(updated?.completedAt).toBe(NOW)
    expect(updated?.order).toBe(1)
    expect(orders(next, 'todo')).toEqual({ b: 0, c: 1 })
    expect(orders(next, 'done')).toEqual({ e: 0, a: 1 })
  })

  it('reindexes the source column and appends when the project changes', () => {
    const state = makeState(baseTasks())
    const next = reduce(state, {
      type: 'task/update',
      id: 'a',
      now: NOW,
      patch: { projectId: 'p2' },
    })
    const moved = next.tasks.find((task) => task.id === 'a')
    expect(moved?.projectId).toBe('p2')
    expect(moved?.status).toBe('todo')
    expect(moved?.order).toBe(1)
    expect(orders(next, 'todo')).toEqual({ b: 0, c: 1 })
    expect(
      next.tasks
        .filter((task) => task.projectId === 'p2' && task.status === 'todo')
        .sort((left, right) => left.order - right.order)
        .map((task) => task.id),
    ).toEqual(['x', 'a'])
  })

  it('clears completion when status leaves Done', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/update',
      id: 'e',
      now: NOW,
      patch: { status: 'in-progress' },
    })
    const updated = next.tasks.find((task) => task.id === 'e')
    expect(updated?.completedAt).toBeNull()
    expect(orders(next, 'in-progress')).toEqual({ d: 0, e: 1 })
  })

  it('lets an explicit completedAt override the automatic stamp', () => {
    const next = reduce(makeState(baseTasks()), {
      type: 'task/update',
      id: 'a',
      now: NOW,
      patch: { status: 'done', completedAt: '2026-05-01T10:00:00.000Z' },
    })
    expect(next.tasks.find((task) => task.id === 'a')?.completedAt).toBe(
      '2026-05-01T10:00:00.000Z',
    )
  })

  it('returns the same state for an unknown task', () => {
    const state = makeState(baseTasks())
    expect(
      boardReducer(state, {
        type: 'task/update',
        id: 'missing',
        now: NOW,
        patch: { title: 'nope' },
      }),
    ).toBe(state)
  })
})

describe('create, delete, restore, projects', () => {
  it('adds a created task', () => {
    const task = makeTask({ id: 'new', status: 'todo', order: 3 })
    const next = reduce(makeState(baseTasks()), { type: 'task/create', task })
    expect(next.tasks).toHaveLength(7)
    expect(next.tasks.at(-1)).toEqual(task)
  })

  it('deletes and restores a task', () => {
    const state = makeState(baseTasks())
    const removed = reduce(state, { type: 'task/delete', id: 'b' })
    expect(removed.tasks.map((task) => task.id)).not.toContain('b')

    const restored = reduce(removed, {
      type: 'task/restore',
      task: state.tasks.find((task) => task.id === 'b')!,
    })
    expect(restored.tasks.map((task) => task.id).sort()).toEqual(
      state.tasks.map((task) => task.id).sort(),
    )
  })

  it('ignores restoring a task that already exists', () => {
    const state = makeState(baseTasks())
    const next = reduce(state, { type: 'task/restore', task: state.tasks[0] })
    expect(next).toBe(state)
  })

  it('adds a created project', () => {
    const project = makeProject('p3')
    const next = reduce(makeState(), { type: 'project/create', project })
    expect(next.projects.map((item) => item.id)).toEqual(['p1', 'p2', 'p3'])
  })

  it('returns the same state for an unknown task move', () => {
    const state = makeState(baseTasks())
    expect(
      boardReducer(state, {
        type: 'task/move',
        id: 'missing',
        status: 'done',
        index: 0,
        now: NOW,
      }),
    ).toBe(state)
  })
})

describe('helpers', () => {
  it('getNextOrder appends after the highest order', () => {
    expect(getNextOrder(baseTasks(), 'p1', 'todo')).toBe(3)
    expect(getNextOrder(baseTasks(), 'p1', 'done')).toBe(1)
    expect(getNextOrder([], 'p1', 'todo')).toBe(0)
  })

  it('getBoardStats scopes by project', () => {
    expect(getBoardStats(baseTasks(), 'p1')).toEqual({
      total: 5,
      done: 1,
      inProgress: 1,
      todo: 3,
      percent: 20,
    })
    expect(getBoardStats(baseTasks())).toEqual({
      total: 6,
      done: 1,
      inProgress: 1,
      todo: 4,
      percent: 17,
    })
  })

  it('getBoardStats handles an empty board', () => {
    expect(getBoardStats([], 'p1')).toEqual({
      total: 0,
      done: 0,
      inProgress: 0,
      todo: 0,
      percent: 0,
    })
  })
})

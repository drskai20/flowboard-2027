import type { BoardData, Project, Task, TaskStatus } from '../types'

export type BoardAction =
  | { type: 'task/create'; task: Task }
  | { type: 'task/update'; id: string; patch: Partial<Task>; now: string }
  | { type: 'task/delete'; id: string }
  | { type: 'task/restore'; task: Task }
  | { type: 'task/move'; id: string; status: TaskStatus; index: number; now: string }
  | { type: 'project/create'; project: Project }

function sortByOrder(a: Task, b: Task): number {
  return a.order - b.order || a.createdAt.localeCompare(b.createdAt)
}

export function tasksForColumn(tasks: Task[], projectId: string, status: TaskStatus): Task[] {
  return tasks.filter((task) => task.projectId === projectId && task.status === status).sort(sortByOrder)
}

function reindexColumn(tasks: Task[], projectId: string, status: TaskStatus): Task[] {
  const ordered = tasksForColumn(tasks, projectId, status)
  const positions = new Map(ordered.map((task, index) => [task.id, index]))
  return tasks.map((task) => {
    if (task.projectId !== projectId || task.status !== status) return task
    const order = positions.get(task.id) ?? task.order
    return order === task.order ? task : { ...task, order }
  })
}

export function boardReducer(state: BoardData, action: BoardAction): BoardData {
  switch (action.type) {
    case 'task/create': {
      return { ...state, tasks: [...state.tasks, action.task] }
    }

    case 'task/update': {
      const current = state.tasks.find((task) => task.id === action.id)
      if (!current) return state

      const updated: Task = { ...current, ...action.patch }

      const statusChanged =
        action.patch.status !== undefined && action.patch.status !== current.status
      const projectChanged =
        action.patch.projectId !== undefined && action.patch.projectId !== current.projectId

      if (statusChanged) {
        updated.completedAt = action.patch.status === 'done' ? action.now : null
      }
      if (action.patch.completedAt !== undefined) {
        updated.completedAt = action.patch.completedAt
      }

      let nextTasks = state.tasks.map((task) => (task.id === action.id ? updated : task))

      if (statusChanged || projectChanged) {
        const targetCount = nextTasks.filter(
          (task) =>
            task.id !== updated.id &&
            task.projectId === updated.projectId &&
            task.status === updated.status,
        ).length
        nextTasks = nextTasks.map((task) =>
          task.id === updated.id ? { ...task, order: targetCount } : task,
        )
        nextTasks = reindexColumn(nextTasks, current.projectId, current.status)
        nextTasks = reindexColumn(nextTasks, updated.projectId, updated.status)
      }

      return { ...state, tasks: nextTasks }
    }

    case 'task/delete': {
      return { ...state, tasks: state.tasks.filter((task) => task.id !== action.id) }
    }

    case 'task/restore': {
      if (state.tasks.some((task) => task.id === action.task.id)) return state
      return { ...state, tasks: [...state.tasks, action.task] }
    }

    case 'task/move': {
      const moving = state.tasks.find((task) => task.id === action.id)
      if (!moving) return state

      if (moving.status === action.status) {
        const column = tasksForColumn(state.tasks, moving.projectId, action.status).filter(
          (task) => task.id !== moving.id,
        )
        const index = Math.max(0, Math.min(action.index, column.length))
        column.splice(index, 0, moving)
        const orderById = new Map(column.map((task, taskIndex) => [task.id, taskIndex]))
        return {
          ...state,
          tasks: state.tasks.map((task) => {
            if (task.projectId !== moving.projectId || task.status !== action.status) return task
            const order = orderById.get(task.id)
            return order === undefined ? task : { ...task, order }
          }),
        }
      }

      const targetOthers = state.tasks
        .filter(
          (task) =>
            task.id !== moving.id && task.projectId === moving.projectId && task.status === action.status,
        )
        .sort(sortByOrder)
      const index = Math.max(0, Math.min(action.index, targetOthers.length))
      const nextMoving: Task = {
        ...moving,
        status: action.status,
        completedAt: action.status === 'done' ? (moving.completedAt ?? action.now) : null,
        order: index,
      }
      const target = [...targetOthers]
      target.splice(index, 0, nextMoving)

      const source = tasksForColumn(state.tasks, moving.projectId, moving.status).filter(
        (task) => task.id !== moving.id,
      )
      const orders = new Map<string, number>()
      target.forEach((task, taskIndex) => orders.set(task.id, taskIndex))
      source.forEach((task, taskIndex) => orders.set(task.id, taskIndex))

      return {
        ...state,
        tasks: state.tasks.map((task) => {
          if (task.id === moving.id) return nextMoving
          if (task.projectId !== moving.projectId) return task
          if (task.status !== action.status && task.status !== moving.status) return task
          const order = orders.get(task.id)
          return order === undefined ? task : { ...task, order }
        }),
      }
    }

    case 'project/create': {
      return { ...state, projects: [...state.projects, action.project] }
    }

    default:
      return state
  }
}

export function getNextOrder(tasks: Task[], projectId: string, status: TaskStatus): number {
  const column = tasksForColumn(tasks, projectId, status)
  return column.length === 0 ? 0 : Math.max(...column.map((task) => task.order)) + 1
}

export function getBoardStats(tasks: Task[], projectId?: string) {
  const scoped = projectId ? tasks.filter((task) => task.projectId === projectId) : tasks
  const total = scoped.length
  const done = scoped.filter((task) => task.status === 'done').length
  const inProgress = scoped.filter((task) => task.status === 'in-progress').length
  const todo = scoped.filter((task) => task.status === 'todo').length
  const percent = total === 0 ? 0 : Math.round((done / total) * 100)
  return { total, done, inProgress, todo, percent }
}

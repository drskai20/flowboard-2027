import type { BoardData, ProjectColor, Task, TaskPriority, TaskStatus } from '../types'
import { BOARD_STORAGE_KEY, LAST_PROJECT_KEY, THEME_STORAGE_KEY } from './constants'

const STATUSES: TaskStatus[] = ['todo', 'in-progress', 'done']
const PRIORITIES: TaskPriority[] = ['urgent', 'high', 'medium', 'low']
const PROJECT_COLORS: ProjectColor[] = ['violet', 'coral', 'teal', 'amber', 'blue']

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isString(value: unknown): value is string {
  return typeof value === 'string'
}

function isTask(value: unknown): value is Task {
  if (!isObject(value)) return false
  return (
    isString(value.id) &&
    isString(value.projectId) &&
    isString(value.title) &&
    isString(value.description) &&
    STATUSES.includes(value.status as TaskStatus) &&
    PRIORITIES.includes(value.priority as TaskPriority) &&
    (value.dueDate === null || isString(value.dueDate)) &&
    (value.assigneeId === null || isString(value.assigneeId)) &&
    Array.isArray(value.labels) &&
    value.labels.every(isString) &&
    typeof value.order === 'number' &&
    isString(value.createdAt) &&
    (value.completedAt === null || isString(value.completedAt))
  )
}

export function isBoardData(value: unknown): value is BoardData {
  if (!isObject(value)) return false
  if (!Array.isArray(value.projects) || !Array.isArray(value.tasks) || !Array.isArray(value.members)) {
    return false
  }

  const projectsValid = value.projects.every(
    (project) =>
      isObject(project) &&
      isString(project.id) &&
      isString(project.name) &&
      isString(project.description) &&
      PROJECT_COLORS.includes(project.color as ProjectColor) &&
      isString(project.createdAt),
  )

  const membersValid = value.members.every(
    (member) =>
      isObject(member) &&
      isString(member.id) &&
      isString(member.name) &&
      isString(member.role) &&
      isString(member.initials) &&
      isString(member.color),
  )

  if (!projectsValid || !membersValid) return false

  const projectIds = new Set(value.projects.map((project) => (project as { id: string }).id))
  const memberIds = new Set(value.members.map((member) => (member as { id: string }).id))

  return value.tasks.every((task) => {
    if (!isTask(task) || !projectIds.has(task.projectId)) return false
    return task.assigneeId === null || memberIds.has(task.assigneeId)
  })
}

export function loadBoardData(): BoardData | null {
  try {
    const raw = window.localStorage.getItem(BOARD_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!isBoardData(parsed)) return null
    return parsed
  } catch {
    return null
  }
}

export function saveBoardData(data: BoardData): boolean {
  try {
    window.localStorage.setItem(BOARD_STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

export function getStoredTheme(): 'light' | 'dark' | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Appearance still works for this session if storage is unavailable.
  }
}

export function getLastProjectId(): string | null {
  try {
    return window.localStorage.getItem(LAST_PROJECT_KEY)
  } catch {
    return null
  }
}

export function saveLastProjectId(projectId: string): void {
  try {
    window.localStorage.setItem(LAST_PROJECT_KEY, projectId)
  } catch {
    // Non-critical preference.
  }
}

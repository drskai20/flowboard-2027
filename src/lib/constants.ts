import type { ProjectColor, TaskPriority, TaskStatus } from '../types'

export const BOARD_STORAGE_KEY = 'flowboard:board:v1'
export const THEME_STORAGE_KEY = 'flowboard:theme'
export const LAST_PROJECT_KEY = 'flowboard:last-project'

export const CURRENT_MEMBER_ID = 'm1'

export const STATUS_ORDER: TaskStatus[] = ['todo', 'in-progress', 'done']

export const STATUS_META: Record<
  TaskStatus,
  { label: string; shortLabel: string; description: string }
> = {
  todo: {
    label: 'To Do',
    shortLabel: 'To do',
    description: 'Ideas and work waiting to be picked up.',
  },
  'in-progress': {
    label: 'In Progress',
    shortLabel: 'In progress',
    description: 'The team is actively working on these.',
  },
  done: {
    label: 'Done',
    shortLabel: 'Done',
    description: 'Shipped and ready to celebrate.',
  },
}

export const PRIORITY_ORDER: TaskPriority[] = ['urgent', 'high', 'medium', 'low']

export const PRIORITY_META: Record<TaskPriority, { label: string }> = {
  urgent: { label: 'Urgent' },
  high: { label: 'High' },
  medium: { label: 'Medium' },
  low: { label: 'Low' },
}

export const TASK_LABELS = [
  'Design',
  'Development',
  'Marketing',
  'Research',
  'Content',
  'QA',
  'Strategy',
] as const

export type TaskLabel = (typeof TASK_LABELS)[number]

export const PROJECT_COLORS: {
  value: ProjectColor
  label: string
}[] = [
  { value: 'violet', label: 'Violet' },
  { value: 'coral', label: 'Coral' },
  { value: 'teal', label: 'Teal' },
  { value: 'amber', label: 'Amber' },
  { value: 'blue', label: 'Blue' },
]

export const LABEL_STYLES: Record<string, string> = {
  Design: 'violet',
  Development: 'blue',
  Marketing: 'amber',
  Research: 'teal',
  Content: 'rose',
  QA: 'green',
  Strategy: 'slate',
}

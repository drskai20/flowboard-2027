export type TaskStatus = 'todo' | 'in-progress' | 'done'

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low'

export type ProjectColor = 'violet' | 'coral' | 'teal' | 'amber' | 'blue'

export type MemberColor = 'indigo' | 'rose' | 'emerald' | 'amber' | 'sky'

export type Theme = 'light' | 'dark'

export type View = 'overview' | 'board'

export interface Member {
  id: string
  name: string
  role: string
  initials: string
  color: MemberColor
}

export interface Project {
  id: string
  name: string
  description: string
  color: ProjectColor
  createdAt: string
}

export interface Task {
  id: string
  projectId: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  /** Local calendar date in YYYY-MM-DD form, or null when unscheduled. */
  dueDate: string | null
  assigneeId: string | null
  labels: string[]
  /** Position within its project + status column. */
  order: number
  createdAt: string
  completedAt: string | null
}

export interface BoardData {
  version: number
  projects: Project[]
  tasks: Task[]
  members: Member[]
}

export interface TaskDraft {
  title: string
  description: string
  projectId: string
  status: TaskStatus
  priority: TaskPriority
  dueDate: string | null
  assigneeId: string | null
  labels: string[]
}

export interface ProjectDraft {
  name: string
  description: string
  color: ProjectColor
}

import { useEffect, useRef, useState } from 'react'
import {
  closestCorners,
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core'
import { ChevronDown, Flag, FolderKanban, GripVertical, Lock, Search, Users, X } from 'lucide-react'
import type { Member, Project, Task, TaskPriority, TaskStatus } from '../types'
import { PRIORITY_META, PRIORITY_ORDER, STATUS_META, STATUS_ORDER } from '../lib/constants'
import { getBoardStats, tasksForColumn } from '../lib/board'
import { AvatarStack } from './Avatar'
import { BoardColumn } from './BoardColumn'
import { ProgressRing } from './ProgressRing'
import { TaskCard } from './TaskCard'

interface BoardViewProps {
  project: Project
  tasks: Task[]
  members: Member[]
  onAddTask: (status: TaskStatus) => void
  onOpenTask: (task: Task) => void
  onDeleteTask: (task: Task) => void
  onMoveTask: (taskId: string, status: TaskStatus, index: number) => void
}

export function BoardView({
  project,
  tasks,
  members,
  onAddTask,
  onOpenTask,
  onDeleteTask,
  onMoveTask,
}: BoardViewProps) {
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | 'all'>('all')
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all')
  const [activeTask, setActiveTask] = useState<Task | null>(null)
  const [activeWidth, setActiveWidth] = useState<number | undefined>(undefined)
  const [overId, setOverId] = useState<string | null>(null)
  const searchRef = useRef<HTMLInputElement>(null)
  const lastDragEndRef = useRef(0)

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
  )

  const isMac =
    typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)
  const searchShortcut = isMac ? '⌘ K' : 'Ctrl K'

  const normalizedSearch = search.trim().toLowerCase()
  const filtersActive =
    normalizedSearch.length > 0 || priorityFilter !== 'all' || assigneeFilter !== 'all'

  const visibleTasks = tasks.filter((task) => {
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter
    const matchesAssignee =
      assigneeFilter === 'all' ||
      (assigneeFilter === 'unassigned'
        ? task.assigneeId === null
        : task.assigneeId === assigneeFilter)

    if (!matchesPriority || !matchesAssignee) return false
    if (!normalizedSearch) return true

    const assigneeName =
      members.find((member) => member.id === task.assigneeId)?.name.toLowerCase() ?? ''
    const haystack = [
      task.title,
      task.description,
      task.labels.join(' '),
      assigneeName,
    ]
      .join(' ')
      .toLowerCase()

    return haystack.includes(normalizedSearch)
  })

  const stats = getBoardStats(tasks)
  const columns = STATUS_ORDER.map((status) => ({
    status,
    tasks: tasksForColumn(visibleTasks, project.id, status),
  }))

  const dropTargetStatus: TaskStatus | null = (() => {
    if (!activeTask || !overId) return null
    if (overId.startsWith('column:')) {
      const status = overId.slice('column:'.length) as TaskStatus
      return STATUS_ORDER.includes(status) ? status : null
    }
    return tasks.find((task) => task.id === overId)?.status ?? null
  })()

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target instanceof HTMLElement ? event.target : null
      const isTyping =
        target !== null &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        searchRef.current?.focus()
        searchRef.current?.select()
        return
      }

      if (event.key === '/' && !isTyping && !event.metaKey && !event.ctrlKey && !event.altKey) {
        event.preventDefault()
        searchRef.current?.focus()
        return
      }

      if (event.key === 'Escape' && document.activeElement === searchRef.current) {
        setSearch('')
        searchRef.current?.blur()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find((item) => item.id === String(event.active.id)) ?? null
    setActiveTask(task)
    setActiveWidth(event.active.rect.current.initial?.width)
    setOverId(null)
  }

  const handleDragOver = (event: DragOverEvent) => {
    setOverId(event.over ? String(event.over.id) : null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const draggingTask = tasks.find((task) => task.id === String(event.active.id))
    const over = event.over
    setActiveTask(null)
    setActiveWidth(undefined)
    setOverId(null)
    lastDragEndRef.current = Date.now()

    if (!draggingTask || !over) return
    const overKey = String(over.id)
    if (overKey === draggingTask.id) return

    let targetStatus: TaskStatus | null = null
    let targetIndex = 0

    if (overKey.startsWith('column:')) {
      const status = overKey.slice('column:'.length) as TaskStatus
      if (!STATUS_ORDER.includes(status)) return
      targetStatus = status
      targetIndex = tasks.filter(
        (task) => task.projectId === project.id && task.status === status,
      ).length
    } else {
      const overTask = tasks.find((task) => task.id === overKey)
      if (!overTask) return
      targetStatus = overTask.status
      const column = tasksForColumn(tasks, project.id, targetStatus)
      targetIndex = Math.max(
        0,
        column.findIndex((task) => task.id === overTask.id),
      )
    }

    onMoveTask(draggingTask.id, targetStatus, targetIndex)
  }

  const handleOpenTask = (task: Task) => {
    if (Date.now() - lastDragEndRef.current < 250) return
    onOpenTask(task)
  }

  const clearFilters = () => {
    setSearch('')
    setPriorityFilter('all')
    setAssigneeFilter('all')
    searchRef.current?.focus()
  }

  const activeAssignee = activeTask
    ? (members.find((member) => member.id === activeTask.assigneeId) ?? null)
    : null

  return (
    <div className={`board-page project-${project.color}`}>
      <div className="board-page-inner">
        <header className="board-header">
          <div className="board-title-block">
            <div className="board-eyebrow">
              <span className="board-eyebrow-icon" aria-hidden="true">
                <FolderKanban size={14} />
              </span>
              <span>Product board</span>
              <span className="board-eyebrow-separator" aria-hidden="true" />
              <span className="board-health">
                <span className="board-health-dot" aria-hidden="true" />
                On track
              </span>
            </div>
            <h1>{project.name}</h1>
            <p className="board-description">{project.description}</p>
            <div className="board-meta">
              <AvatarStack members={members} max={4} size="xs" />
              <span>
                {members.length} collaborator{members.length === 1 ? '' : 's'}
              </span>
              <span className="meta-divider" aria-hidden="true" />
              <Lock size={13} />
              <span>Private</span>
            </div>
          </div>

          <div className="progress-card" aria-label={`Overall progress: ${stats.percent}%`}>
            <ProgressRing value={stats.percent} size={68} stroke={6} />
            <div className="progress-copy">
              <span className="progress-kicker">Overall progress</span>
              <strong>
                {stats.done} of {stats.total} tasks complete
              </strong>
              <div className="progress-legend">
                <span>
                  <i className="legend-dot legend-todo" aria-hidden="true" />
                  {stats.todo} to do
                </span>
                <span>
                  <i className="legend-dot legend-progress" aria-hidden="true" />
                  {stats.inProgress} active
                </span>
              </div>
            </div>
          </div>
        </header>

        <div className="board-toolbar">
          <div className={`search-box ${search ? 'has-value' : ''}`}>
            <Search size={16} className="search-box-icon" aria-hidden="true" />
            <label className="sr-only" htmlFor="task-search">
              Search tasks
            </label>
            <input
              id="task-search"
              ref={searchRef}
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search tasks, labels, people…"
              autoComplete="off"
              spellCheck={false}
            />
            {search ? (
              <button
                className="search-clear"
                type="button"
                onClick={() => {
                  setSearch('')
                  searchRef.current?.focus()
                }}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            ) : (
              <kbd className="search-shortcut" aria-hidden="true">
                {searchShortcut}
              </kbd>
            )}
          </div>

          <label className="filter-select">
            <Flag size={14} aria-hidden="true" />
            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value as TaskPriority | 'all')}
              aria-label="Filter by priority"
            >
              <option value="all">All priorities</option>
              {PRIORITY_ORDER.map((priority) => (
                <option key={priority} value={priority}>
                  {PRIORITY_META[priority].label}
                </option>
              ))}
            </select>
            <ChevronDown size={13} className="select-chevron" aria-hidden="true" />
          </label>

          <label className="filter-select">
            <Users size={14} aria-hidden="true" />
            <select
              value={assigneeFilter}
              onChange={(event) => setAssigneeFilter(event.target.value)}
              aria-label="Filter by assignee"
            >
              <option value="all">Everyone</option>
              {members.map((member) => (
                <option key={member.id} value={member.id}>
                  {member.name}
                </option>
              ))}
              <option value="unassigned">Unassigned</option>
            </select>
            <ChevronDown size={13} className="select-chevron" aria-hidden="true" />
          </label>

          {filtersActive && (
            <button className="clear-filters" type="button" onClick={clearFilters}>
              <X size={13} />
              Clear
            </button>
          )}

          <div className="board-toolbar-spacer" />

          <span className="board-toolbar-note" aria-live="polite">
            {filtersActive ? (
              <>
                Showing <strong>{visibleTasks.length}</strong> of {stats.total}
              </>
            ) : (
              <>
                <GripVertical size={13} aria-hidden="true" />
                Drag cards to update status
              </>
            )}
          </span>
        </div>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragCancel={() => {
            setActiveTask(null)
            setActiveWidth(undefined)
            setOverId(null)
            lastDragEndRef.current = Date.now()
          }}
          onDragEnd={handleDragEnd}
        >
          <div className="board-grid">
            {columns.map(({ status, tasks: columnTasks }) => (
              <BoardColumn
                key={status}
                status={status}
                tasks={columnTasks}
                members={members}
                filtersActive={filtersActive}
                isDropTarget={Boolean(activeTask) && dropTargetStatus === status}
                dragDisabled={filtersActive}
                onAddTask={onAddTask}
                onOpenTask={handleOpenTask}
                onDeleteTask={onDeleteTask}
              />
            ))}
          </div>

          <DragOverlay
            dropAnimation={{
              duration: 200,
              easing: 'cubic-bezier(0.2, 0.7, 0.3, 1)',
            }}
          >
            {activeTask ? (
              <div className="drag-overlay-card" style={{ width: activeWidth }}>
                <TaskCard
                  task={activeTask}
                  assignee={activeAssignee}
                  onOpen={() => {}}
                  onDelete={() => {}}
                  overlay
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        <p className="board-footer-hint">
          <span className={`status-text status-text-${STATUS_ORDER[0]}`}>
            {STATUS_META.todo.label}
          </span>
          <span aria-hidden="true">→</span>
          <span className="status-text status-text-in-progress">{STATUS_META['in-progress'].label}</span>
          <span aria-hidden="true">→</span>
          <span className="status-text status-text-done">{STATUS_META.done.label}</span>
          <span className="board-footer-separator" aria-hidden="true" />
          Every card is saved automatically on this device.
        </p>
      </div>
    </div>
  )
}

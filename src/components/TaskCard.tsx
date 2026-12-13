import type { CSSProperties } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CalendarDays, CheckCircle2, Pencil, Trash2 } from 'lucide-react'
import type { Member, Task } from '../types'
import { getDueInfo } from '../lib/dates'
import { LABEL_STYLES, PRIORITY_META } from '../lib/constants'
import { Avatar } from './Avatar'

interface TaskCardProps {
  task: Task
  assignee: Member | null
  index?: number
  onOpen: (task: Task) => void
  onDelete: (task: Task) => void
  overlay?: boolean
}

export function TaskCard({ task, assignee, index = 0, onOpen, onDelete, overlay = false }: TaskCardProps) {
  const due = getDueInfo(task.dueDate, { completed: task.status === 'done' })
  const visibleLabels = task.labels.slice(0, 2)
  const extraLabels = task.labels.length - visibleLabels.length

  const stopDrag = (event: React.SyntheticEvent) => {
    event.stopPropagation()
  }

  return (
    <article
      className={`task-card ${task.status === 'done' ? 'is-done' : ''} ${overlay ? 'is-overlay' : ''}`}
      style={{ '--card-index': overlay ? 0 : index } as CSSProperties}
      data-task-id={task.id}
    >
      <button
        className="task-card-hitarea"
        type="button"
        onClick={() => onOpen(task)}
        aria-label={`Open task: ${task.title}`}
      >
        <span className="sr-only">Open {task.title}</span>
      </button>

      <div className="task-card-topline">
        <span className={`priority-badge priority-${task.priority}`}>
          <span className="priority-dot" aria-hidden="true" />
          {PRIORITY_META[task.priority].label}
        </span>
        <div className="task-actions">
          <button
            className="task-action-btn"
            type="button"
            aria-label={`Edit ${task.title}`}
            title="Edit task"
            onPointerDown={stopDrag}
            onMouseDown={stopDrag}
            onTouchStart={stopDrag}
            onClick={(event) => {
              event.stopPropagation()
              onOpen(task)
            }}
          >
            <Pencil size={13} />
          </button>
          <button
            className="task-action-btn task-action-danger"
            type="button"
            aria-label={`Delete ${task.title}`}
            title="Delete task"
            onPointerDown={stopDrag}
            onMouseDown={stopDrag}
            onTouchStart={stopDrag}
            onClick={(event) => {
              event.stopPropagation()
              onDelete(task)
            }}
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>

      <h3 className="task-title">
        {task.status === 'done' && <CheckCircle2 size={15} className="task-done-icon" aria-hidden="true" />}
        {task.title}
      </h3>

      {task.description && <p className="task-description">{task.description}</p>}

      {(visibleLabels.length > 0 || extraLabels > 0) && (
        <div className="task-label-row">
          {visibleLabels.map((label) => (
            <span key={label} className={`task-label label-${LABEL_STYLES[label] ?? 'slate'}`}>
              <span className="task-label-dot" aria-hidden="true" />
              {label}
            </span>
          ))}
          {extraLabels > 0 && <span className="task-label label-more">+{extraLabels}</span>}
        </div>
      )}

      <div className="task-card-footer">
        {task.dueDate ? (
          <span
            className={`due-chip due-${due.tone}`}
            title={due.fullLabel ?? undefined}
            aria-label={due.fullLabel ? `Due ${due.fullLabel}` : undefined}
          >
            <CalendarDays size={13} />
            {due.label}
          </span>
        ) : (
          <span className="due-chip due-empty">
            <CalendarDays size={13} />
            No date
          </span>
        )}
        <Avatar member={assignee} size="sm" />
      </div>
    </article>
  )
}

interface SortableTaskCardProps extends Omit<TaskCardProps, 'overlay'> {
  disabled?: boolean
}

export function SortableTaskCard({ task, disabled, ...cardProps }: SortableTaskCardProps) {
  const { setNodeRef, transform, transition, isDragging, listeners } = useSortable({
    id: task.id,
    disabled,
  })

  return (
    <div
      ref={setNodeRef}
      className={`task-drag-wrap ${isDragging ? 'is-dragging' : ''}`}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      {...listeners}
      data-sortable-task={task.id}
    >
      <TaskCard task={task} {...cardProps} />
    </div>
  )
}

import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CheckCircle2, CircleDashed, Inbox, Plus, SearchX, Timer } from 'lucide-react'
import type { Member, Task, TaskStatus } from '../types'
import { STATUS_META } from '../lib/constants'
import { SortableTaskCard } from './TaskCard'

const STATUS_ICONS = {
  todo: CircleDashed,
  'in-progress': Timer,
  done: CheckCircle2,
}

interface BoardColumnProps {
  status: TaskStatus
  tasks: Task[]
  members: Member[]
  filtersActive: boolean
  isDropTarget: boolean
  dragDisabled: boolean
  onAddTask: (status: TaskStatus) => void
  onOpenTask: (task: Task) => void
  onDeleteTask: (task: Task) => void
}

export function BoardColumn({
  status,
  tasks,
  members,
  filtersActive,
  isDropTarget,
  dragDisabled,
  onAddTask,
  onOpenTask,
  onDeleteTask,
}: BoardColumnProps) {
  const meta = STATUS_META[status]
  const headingId = `column-heading-${status}`
  const Icon = STATUS_ICONS[status]
  const { setNodeRef, isOver } = useDroppable({
    id: `column:${status}`,
    data: { status },
  })

  const memberFor = (assigneeId: string | null) =>
    members.find((member) => member.id === assigneeId) ?? null

  return (
    <section
      className={`board-column status-${status} ${isDropTarget || isOver ? 'is-drop-target' : ''}`}
      aria-labelledby={headingId}
      data-column-status={status}
    >
      <header className="column-header">
        <div className="column-heading">
          <span className="column-status-icon" aria-hidden="true">
            <Icon size={15} strokeWidth={2.2} />
          </span>
          <h2 id={headingId}>{meta.label}</h2>
          <span className="column-count" aria-label={`${tasks.length} tasks`}>
            {tasks.length}
          </span>
        </div>
        <button
          className="column-add-btn"
          type="button"
          onClick={() => onAddTask(status)}
          aria-label={`Add task to ${meta.label}`}
          title={`Add task to ${meta.label}`}
        >
          <Plus size={16} />
        </button>
      </header>

      <div ref={setNodeRef} className="column-dropzone">
        <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
          <div className="task-list">
            {tasks.map((task, index) => (
              <SortableTaskCard
                key={task.id}
                task={task}
                assignee={memberFor(task.assigneeId)}
                index={index}
                onOpen={onOpenTask}
                onDelete={onDeleteTask}
                disabled={dragDisabled}
              />
            ))}
          </div>
        </SortableContext>

        {tasks.length === 0 && (
          <div className={`column-empty ${filtersActive ? 'is-filtered-empty' : ''}`}>
            <span className="column-empty-icon" aria-hidden="true">
              {filtersActive ? <SearchX size={21} /> : <Inbox size={21} />}
            </span>
            <p>{filtersActive ? 'No matching tasks' : 'Nothing here yet'}</p>
            <span>
              {filtersActive
                ? 'Try a different search or clear your filters.'
                : 'Drop a card here, or create a new task.'}
            </span>
          </div>
        )}
      </div>

      <button className="column-footer-add" type="button" onClick={() => onAddTask(status)}>
        <Plus size={15} />
        <span>Add task</span>
      </button>
    </section>
  )
}

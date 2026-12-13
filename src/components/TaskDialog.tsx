import { useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import {
  CalendarDays,
  CheckCircle2,
  CircleDashed,
  FolderKanban,
  Plus,
  Timer,
  Trash2,
  X,
} from 'lucide-react'
import type { Member, Project, Task, TaskDraft, TaskPriority, TaskStatus } from '../types'
import { PRIORITY_META, PRIORITY_ORDER, STATUS_META, STATUS_ORDER, TASK_LABELS, LABEL_STYLES } from '../lib/constants'
import { Avatar } from './Avatar'
import { SidePanel } from './SidePanel'

const STATUS_ICONS = {
  todo: CircleDashed,
  'in-progress': Timer,
  done: CheckCircle2,
}

interface TaskDialogProps {
  mode: 'create' | 'edit'
  task?: Task
  projects: Project[]
  members: Member[]
  initialProjectId: string
  initialStatus: TaskStatus
  currentMemberId: string
  onClose: () => void
  onSave: (draft: TaskDraft) => void
  onDelete?: (task: Task) => void
}

export function TaskDialog({
  mode,
  task,
  projects,
  members,
  initialProjectId,
  initialStatus,
  currentMemberId,
  onClose,
  onSave,
  onDelete,
}: TaskDialogProps) {
  const titleId = useId()
  const errorId = useId()
  const titleRef = useRef<HTMLInputElement>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const [title, setTitle] = useState(task?.title ?? '')
  const [description, setDescription] = useState(task?.description ?? '')
  const [projectId, setProjectId] = useState(task?.projectId ?? initialProjectId)
  const [status, setStatus] = useState<TaskStatus>(task?.status ?? initialStatus)
  const [priority, setPriority] = useState<TaskPriority>(task?.priority ?? 'medium')
  const [dueDate, setDueDate] = useState(task?.dueDate ?? '')
  const [assigneeId, setAssigneeId] = useState<string | null>(
    task ? (task.assigneeId ?? null) : currentMemberId,
  )
  const [labels, setLabels] = useState<string[]>(task?.labels ?? [])
  const [titleError, setTitleError] = useState('')

  const selectedProject = projects.find((project) => project.id === projectId) ?? projects[0]

  const toggleLabel = (label: string) => {
    setLabels((current) =>
      current.includes(label) ? current.filter((item) => item !== label) : [...current, label],
    )
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedTitle = title.trim()

    if (!trimmedTitle) {
      setTitleError('Give this task a clear, short title.')
      titleRef.current?.focus()
      return
    }

    onSave({
      title: trimmedTitle,
      description: description.trim(),
      projectId,
      status,
      priority,
      dueDate: dueDate || null,
      assigneeId,
      labels,
    })
  }

  const handleFormKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
      event.preventDefault()
      formRef.current?.requestSubmit()
    }
  }

  return (
    <SidePanel titleId={titleId} onClose={onClose}>
      <form
        ref={formRef}
        className="panel-form"
        onSubmit={handleSubmit}
        onKeyDown={handleFormKeyDown}
        noValidate
      >
        <header className="panel-header">
          <div>
            <p className="panel-kicker">
              <span className={`project-dot project-${selectedProject?.color ?? 'violet'}`} aria-hidden="true" />
              {selectedProject?.name ?? 'Project'}
            </p>
            <h2 id={titleId}>{mode === 'create' ? 'New task' : 'Edit task'}</h2>
          </div>
          <button className="icon-btn panel-close" type="button" onClick={onClose} aria-label="Close task panel">
            <X size={19} />
          </button>
        </header>

        <div className="panel-body">
          <div className="field-group">
            <label className="field-label" htmlFor="task-title">
              Task title
            </label>
            <input
              ref={titleRef}
              id="task-title"
              className={`text-input task-title-input ${titleError ? 'has-error' : ''}`}
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                if (titleError) setTitleError('')
              }}
              placeholder="What needs to get done?"
              maxLength={120}
              autoComplete="off"
              aria-invalid={Boolean(titleError)}
              aria-describedby={titleError ? errorId : undefined}
              data-autofocus
            />
            {titleError && (
              <p className="field-error" id={errorId}>
                {titleError}
              </p>
            )}
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="task-description">
              Description <span className="field-optional">Optional</span>
            </label>
            <textarea
              id="task-description"
              className="text-input text-area"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add context, links, or acceptance criteria…"
              rows={4}
              maxLength={800}
            />
          </div>

          <div className="field-row">
            <div className="field-group">
              <label className="field-label" htmlFor="task-project">
                Project
              </label>
              <div className="field-select-wrap">
                <FolderKanban size={15} aria-hidden="true" />
                <select
                  id="task-project"
                  className="field-select"
                  value={projectId}
                  onChange={(event) => setProjectId(event.target.value)}
                >
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="field-group">
              <label className="field-label" htmlFor="task-due-date">
                Due date <span className="field-optional">Optional</span>
              </label>
              <div className="date-field">
                <CalendarDays size={15} aria-hidden="true" />
                <input
                  id="task-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(event) => setDueDate(event.target.value)}
                />
                {dueDate && (
                  <button
                    className="date-clear"
                    type="button"
                    onClick={() => setDueDate('')}
                    aria-label="Clear due date"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>
          </div>

          <fieldset className="field-group fieldset-reset">
            <legend className="field-label" id="task-status-label">
              Status
            </legend>
            <div className="segmented segmented-status" role="group" aria-labelledby="task-status-label">
              {STATUS_ORDER.map((option) => {
                const Icon = STATUS_ICONS[option]
                return (
                  <button
                    key={option}
                    className={`segment ${status === option ? 'is-selected' : ''}`}
                    type="button"
                    aria-pressed={status === option}
                    onClick={() => setStatus(option)}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{STATUS_META[option].label}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <fieldset className="field-group fieldset-reset">
            <legend className="field-label" id="task-priority-label">
              Priority
            </legend>
            <div className="segmented segmented-priority" role="group" aria-labelledby="task-priority-label">
              {PRIORITY_ORDER.map((option) => (
                <button
                  key={option}
                  className={`segment segment-priority priority-${option} ${
                    priority === option ? 'is-selected' : ''
                  }`}
                  type="button"
                  aria-pressed={priority === option}
                  onClick={() => setPriority(option)}
                >
                  <span className="priority-dot" aria-hidden="true" />
                  {PRIORITY_META[option].label}
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="field-group fieldset-reset">
            <legend className="field-label" id="task-assignee-label">
              Assignee
            </legend>
            <div className="assignee-grid" role="group" aria-labelledby="task-assignee-label">
              {members.map((member) => (
                <button
                  key={member.id}
                  className={`assignee-chip ${assigneeId === member.id ? 'is-selected' : ''}`}
                  type="button"
                  aria-pressed={assigneeId === member.id}
                  onClick={() => setAssigneeId(member.id)}
                >
                  <Avatar member={member} size="xs" />
                  <span>{member.name}</span>
                  {member.id === currentMemberId && <span className="assignee-you">You</span>}
                </button>
              ))}
              <button
                className={`assignee-chip ${assigneeId === null ? 'is-selected' : ''}`}
                type="button"
                aria-pressed={assigneeId === null}
                onClick={() => setAssigneeId(null)}
              >
                <span className="avatar avatar-empty avatar-xs" aria-hidden="true">
                  ?
                </span>
                <span>Unassigned</span>
              </button>
            </div>
          </fieldset>

          <fieldset className="field-group fieldset-reset">
            <legend className="field-label" id="task-labels-label">
              Labels <span className="field-optional">Optional</span>
            </legend>
            <div className="label-picker" role="group" aria-labelledby="task-labels-label">
              {TASK_LABELS.map((label) => {
                const selected = labels.includes(label)
                return (
                  <button
                    key={label}
                    className={`label-option label-${LABEL_STYLES[label] ?? 'slate'} ${
                      selected ? 'is-selected' : ''
                    }`}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleLabel(label)}
                  >
                    <span className="task-label-dot" aria-hidden="true" />
                    {label}
                  </button>
                )
              })}
            </div>
          </fieldset>
        </div>

        <footer className="panel-footer">
          {mode === 'edit' && task && onDelete ? (
            <button
              className="btn btn-danger-ghost panel-delete"
              type="button"
              onClick={() => onDelete(task)}
            >
              <Trash2 size={15} />
              Delete
            </button>
          ) : (
            <span />
          )}
          <div className="panel-footer-actions">
            <button className="btn btn-secondary" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary" type="submit">
              {mode === 'create' ? <Plus size={16} /> : <CheckCircle2 size={16} />}
              {mode === 'create' ? 'Create task' : 'Save changes'}
            </button>
          </div>
        </footer>
      </form>
    </SidePanel>
  )
}

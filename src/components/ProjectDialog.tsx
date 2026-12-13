import { useId, useRef, useState, type FormEvent } from 'react'
import { FolderKanban, Plus, Sparkles, X } from 'lucide-react'
import type { ProjectColor, ProjectDraft } from '../types'
import { PROJECT_COLORS } from '../lib/constants'
import { SidePanel } from './SidePanel'

interface ProjectDialogProps {
  onClose: () => void
  onCreate: (draft: ProjectDraft) => void
}

export function ProjectDialog({ onClose, onCreate }: ProjectDialogProps) {
  const titleId = useId()
  const errorId = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [color, setColor] = useState<ProjectColor>('violet')
  const [nameError, setNameError] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (!trimmedName) {
      setNameError('Your project needs a name.')
      nameRef.current?.focus()
      return
    }

    onCreate({
      name: trimmedName,
      description: description.trim(),
      color,
    })
  }

  return (
    <SidePanel titleId={titleId} onClose={onClose} size="compact">
      <form className="panel-form" onSubmit={handleSubmit} noValidate>
        <header className="panel-header">
          <div>
            <p className="panel-kicker">
              <Sparkles size={13} aria-hidden="true" />
              New workspace board
            </p>
            <h2 id={titleId}>Create a project</h2>
          </div>
          <button className="icon-btn panel-close" type="button" onClick={onClose} aria-label="Close project panel">
            <X size={19} />
          </button>
        </header>

        <div className="panel-body">
          <div className={`project-preview project-${color}`}>
            <div className="project-preview-cover" aria-hidden="true">
              <span className="project-preview-orb project-preview-orb-one" />
              <span className="project-preview-orb project-preview-orb-two" />
              <span className="project-preview-icon">
                <FolderKanban size={20} />
              </span>
            </div>
            <div className="project-preview-copy">
              <strong>{name.trim() || 'Untitled project'}</strong>
              <span>{description.trim() || 'A fresh space for your next big idea.'}</span>
            </div>
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="project-name">
              Project name
            </label>
            <input
              ref={nameRef}
              id="project-name"
              className={`text-input ${nameError ? 'has-error' : ''}`}
              type="text"
              value={name}
              onChange={(event) => {
                setName(event.target.value)
                if (nameError) setNameError('')
              }}
              placeholder="e.g. Winter Product Launch"
              maxLength={48}
              autoComplete="off"
              aria-invalid={Boolean(nameError)}
              aria-describedby={nameError ? errorId : undefined}
              data-autofocus
            />
            {nameError && (
              <p className="field-error" id={errorId}>
                {nameError}
              </p>
            )}
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="project-description">
              Description <span className="field-optional">Optional</span>
            </label>
            <textarea
              id="project-description"
              className="text-input text-area"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What is this project setting out to achieve?"
              rows={3}
              maxLength={160}
            />
          </div>

          <fieldset className="field-group fieldset-reset">
            <legend className="field-label">Accent color</legend>
            <div className="color-picker">
              {PROJECT_COLORS.map((option) => (
                <button
                  key={option.value}
                  className={`color-swatch project-${option.value} ${
                    color === option.value ? 'is-selected' : ''
                  }`}
                  type="button"
                  aria-label={`${option.label} accent`}
                  aria-pressed={color === option.value}
                  onClick={() => setColor(option.value)}
                >
                  <span className="color-swatch-dot" aria-hidden="true" />
                </button>
              ))}
            </div>
          </fieldset>
        </div>

        <footer className="panel-footer">
          <span />
          <div className="panel-footer-actions">
            <button className="btn btn-secondary" type="button" onClick={onClose}>
              Cancel
            </button>
            <button className="btn btn-primary" type="submit">
              <Plus size={16} />
              Create project
            </button>
          </div>
        </footer>
      </form>
    </SidePanel>
  )
}

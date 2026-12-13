import { ChevronRight, Menu, Moon, Plus, Sun } from 'lucide-react'
import type { Member, Project, View } from '../types'
import { AvatarStack } from './Avatar'

interface TopbarProps {
  view: View
  project: Project | null
  members: Member[]
  isDark: boolean
  onToggleTheme: () => void
  onOpenMenu: () => void
  onOverview: () => void
  onNewTask: () => void
}

export function Topbar({
  view,
  project,
  members,
  isDark,
  onToggleTheme,
  onOpenMenu,
  onOverview,
  onNewTask,
}: TopbarProps) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn menu-toggle" type="button" onClick={onOpenMenu} aria-label="Open navigation">
          <Menu size={19} />
        </button>

        <nav className="breadcrumb" aria-label="Breadcrumb">
          <button className="breadcrumb-workspace" type="button" onClick={onOverview}>
            Acme Studio
          </button>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="breadcrumb-current">
            {view === 'board' && project ? (
              <>
                <span className={`breadcrumb-dot project-${project.color}`} aria-hidden="true" />
                {project.name}
              </>
            ) : (
              'Overview'
            )}
          </span>
        </nav>
      </div>

      <div className="topbar-right">
        <button
          className="icon-btn theme-toggle"
          type="button"
          onClick={onToggleTheme}
          aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
          title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <div className="topbar-team" aria-label="Team">
          <AvatarStack members={members} max={4} size="sm" />
          <span className="topbar-team-label">{members.length} members</span>
        </div>

        {view === 'board' && (
          <>
            <span className="topbar-divider" aria-hidden="true" />
            <button
              className="btn btn-primary topbar-cta"
              type="button"
              onClick={onNewTask}
              aria-label="New task"
            >
              <Plus size={16} strokeWidth={2.5} />
              <span className="topbar-cta-label">New task</span>
            </button>
          </>
        )}
      </div>
    </header>
  )
}

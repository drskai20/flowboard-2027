import { FolderKanban, HardDrive, LayoutDashboard, Plus, X } from 'lucide-react'
import type { Member, Project, Task, View } from '../types'
import { Avatar } from './Avatar'

interface SidebarProps {
  projects: Project[]
  tasks: Task[]
  view: View
  activeProjectId: string
  currentMember: Member
  mobileOpen: boolean
  onClose: () => void
  onOverview: () => void
  onSelectProject: (projectId: string) => void
  onNewProject: () => void
}

export function Sidebar({
  projects,
  tasks,
  view,
  activeProjectId,
  currentMember,
  mobileOpen,
  onClose,
  onOverview,
  onSelectProject,
  onNewProject,
}: SidebarProps) {
  const taskCount = (projectId: string) => tasks.filter((task) => task.projectId === projectId).length

  return (
    <>
      <div
        className={`sidebar-scrim ${mobileOpen ? 'is-open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className={`sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="Workspace navigation">
        <div className="sidebar-main">
          <div className="brand-row">
            <button
              className="brand"
              type="button"
              onClick={() => {
                onOverview()
                onClose()
              }}
              aria-label="FlowBoard overview"
            >
              <span className="brand-mark" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <rect x="3" y="10" width="4.6" height="11" rx="2.3" fill="white" opacity=".7" />
                  <rect x="9.7" y="5" width="4.6" height="16" rx="2.3" fill="white" opacity=".92" />
                  <rect x="16.4" y="1.5" width="4.6" height="19.5" rx="2.3" fill="white" />
                </svg>
              </span>
              <span className="brand-name">FlowBoard</span>
              <span className="brand-badge">Pro</span>
            </button>
            <button className="icon-btn mobile-only" type="button" onClick={onClose} aria-label="Close navigation">
              <X size={18} />
            </button>
          </div>

          <div className="workspace-card">
            <span className="workspace-avatar" aria-hidden="true">
              A
            </span>
            <span className="workspace-copy">
              <strong>Acme Studio</strong>
              <small>Product workspace</small>
            </span>
            <span className="workspace-plan">Pro</span>
          </div>

          <nav className="sidebar-nav" aria-label="Workspace">
            <p className="sidebar-label">Workspace</p>
            <button
              className={`sidebar-nav-item ${view === 'overview' ? 'is-active' : ''}`}
              type="button"
              onClick={() => {
                onOverview()
                onClose()
              }}
            >
              <LayoutDashboard size={17} strokeWidth={2} />
              <span>Overview</span>
            </button>
          </nav>

          <div className="projects-section">
            <div className="sidebar-section-head">
              <p className="sidebar-label">Projects</p>
              <button
                className="sidebar-add-btn"
                type="button"
                onClick={() => {
                  onNewProject()
                  onClose()
                }}
                aria-label="Create a new project"
                title="New project"
              >
                <Plus size={15} />
              </button>
            </div>

            <div className="project-list">
              {projects.map((project) => {
                const isActive = view === 'board' && project.id === activeProjectId
                return (
                  <button
                    key={project.id}
                    className={`project-link ${isActive ? 'is-active' : ''}`}
                    type="button"
                    onClick={() => {
                      onSelectProject(project.id)
                      onClose()
                    }}
                    aria-current={isActive ? 'page' : undefined}
                  >
                    <span className={`project-mark project-${project.color}`} aria-hidden="true">
                      <FolderKanban size={14} strokeWidth={2.1} />
                    </span>
                    <span className="project-link-name">{project.name}</span>
                    <span className="project-link-count">{taskCount(project.id)}</span>
                  </button>
                )
              })}
            </div>
          </div>

          <button className="sidebar-new-project" type="button" onClick={onNewProject}>
            <span className="new-project-icon" aria-hidden="true">
              <Plus size={15} />
            </span>
            <span>New project</span>
          </button>
        </div>

        <div className="sidebar-footer">
          <div className="save-status" title="Your board is stored in this browser">
            <HardDrive size={13} />
            <span>Saved on this device</span>
            <span className="save-dot" aria-hidden="true" />
          </div>

          <div className="profile-card">
            <Avatar member={currentMember} size="md" />
            <span className="profile-copy">
              <strong>{currentMember.name}</strong>
              <small>{currentMember.role}</small>
            </span>
            <span className="profile-you">You</span>
          </div>
        </div>
      </aside>
    </>
  )
}

import { useId } from 'react'
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock3,
  FolderKanban,
  ListTodo,
  Plus,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import type { Member, Project, Task } from '../types'
import { daysUntil, formatCalendarDate, getDueInfo, greetingForHour, timeAgo } from '../lib/dates'
import { getBoardStats } from '../lib/board'
import { Avatar, AvatarStack } from './Avatar'

interface OverviewProps {
  projects: Project[]
  tasks: Task[]
  members: Member[]
  currentMember: Member
  onOpenProject: (projectId: string) => void
  onNewProject: () => void
  onOpenTask: (task: Task) => void
}

export function Overview({
  projects,
  tasks,
  members,
  currentMember,
  onOpenProject,
  onNewProject,
  onOpenTask,
}: OverviewProps) {
  const projectsHeadingId = useId()
  const upcomingHeadingId = useId()
  const winsHeadingId = useId()

  const openTasks = tasks.filter((task) => task.status !== 'done')
  const doneTasks = tasks.filter((task) => task.status === 'done')
  const completion = tasks.length === 0 ? 0 : Math.round((doneTasks.length / tasks.length) * 100)
  const inProgress = openTasks.filter((task) => task.status === 'in-progress').length
  const activeProjects = projects.filter((project) =>
    tasks.some((task) => task.projectId === project.id && task.status !== 'done'),
  ).length
  const dueThisWeek = openTasks.filter((task) => {
    if (!task.dueDate) return false
    const days = daysUntil(task.dueDate)
    return days >= 0 && days <= 7
  }).length
  const overdue = openTasks.filter((task) => {
    if (!task.dueDate) return false
    return daysUntil(task.dueDate) < 0
  }).length

  const upcoming = [...openTasks]
    .filter((task) => task.dueDate !== null)
    .sort((a, b) => {
      const dateCompare = (a.dueDate ?? '').localeCompare(b.dueDate ?? '')
      if (dateCompare !== 0) return dateCompare
      const priorityRank = { urgent: 0, high: 1, medium: 2, low: 3 }
      return priorityRank[a.priority] - priorityRank[b.priority]
    })
    .slice(0, 5)

  const recentWins = [...doneTasks]
    .sort((a, b) => (b.completedAt ?? b.createdAt).localeCompare(a.completedAt ?? a.createdAt))
    .slice(0, 4)

  const projectFor = (projectId: string) => projects.find((project) => project.id === projectId)
  const memberFor = (memberId: string | null) =>
    members.find((member) => member.id === memberId) ?? null
  const firstName = currentMember.name.split(' ')[0]

  return (
    <div className="overview-page">
      <div className="overview-inner">
        <header className="overview-head">
          <div>
            <span className="overview-date">{formatCalendarDate()}</span>
            <h1>
              {greetingForHour()}, {firstName}
            </h1>
            <p>
              You have <strong>{dueThisWeek}</strong> task{dueThisWeek === 1 ? '' : 's'} due this week
              and <strong>{inProgress}</strong> in motion across the workspace.
            </p>
          </div>
          <button className="btn btn-primary overview-cta" type="button" onClick={onNewProject}>
            <Plus size={16} strokeWidth={2.5} />
            New project
          </button>
        </header>

        <div className="stat-grid" aria-label="Workspace summary">
          <article className="stat-card stat-violet">
            <div className="stat-card-top">
              <span className="stat-icon" aria-hidden="true">
                <FolderKanban size={18} />
              </span>
              <span className="stat-tag">{projects.length} total</span>
            </div>
            <span className="stat-value">{activeProjects}</span>
            <span className="stat-label">Active projects</span>
            <p className="stat-hint">Boards with open work</p>
          </article>

          <article className="stat-card stat-blue">
            <div className="stat-card-top">
              <span className="stat-icon" aria-hidden="true">
                <ListTodo size={18} />
              </span>
              <span className="stat-tag">Open work</span>
            </div>
            <span className="stat-value">{openTasks.length}</span>
            <span className="stat-label">Open tasks</span>
            <p className="stat-hint">{inProgress} currently in progress</p>
          </article>

          <article className="stat-card stat-green">
            <div className="stat-card-top">
              <span className="stat-icon" aria-hidden="true">
                <TrendingUp size={18} />
              </span>
              <span className="stat-tag">{doneTasks.length} shipped</span>
            </div>
            <span className="stat-value">{completion}%</span>
            <span className="stat-label">Completion rate</span>
            <div className="stat-progress" aria-hidden="true">
              <span style={{ width: `${completion}%` }} />
            </div>
          </article>

          <article className={`stat-card stat-amber ${overdue > 0 ? 'has-attention' : ''}`}>
            <div className="stat-card-top">
              <span className="stat-icon" aria-hidden="true">
                <CalendarClock size={18} />
              </span>
              <span className="stat-tag">{overdue > 0 ? 'Heads up' : 'This week'}</span>
            </div>
            <span className="stat-value">{dueThisWeek}</span>
            <span className="stat-label">Due this week</span>
            <p className={`stat-hint ${overdue > 0 ? 'is-danger' : ''}`}>
              {overdue > 0 ? `${overdue} task${overdue === 1 ? '' : 's'} overdue` : 'Nothing overdue'}
            </p>
          </article>
        </div>

        <div className="overview-layout">
          <section className="overview-projects" aria-labelledby={projectsHeadingId}>
            <div className="section-heading">
              <div>
                <h2 id={projectsHeadingId}>Your projects</h2>
                <p>Pick up where the team left off.</p>
              </div>
              <span className="section-count">{projects.length} boards</span>
            </div>

            <div className="overview-project-grid">
              {projects.map((project) => {
                const projectTasks = tasks.filter((task) => task.projectId === project.id)
                const stats = getBoardStats(tasks, project.id)
                const projectMembers = members.filter((member) =>
                  projectTasks.some((task) => task.assigneeId === member.id),
                )
                const contributors = projectMembers.length > 0 ? projectMembers : [currentMember]

                return (
                  <article
                    key={project.id}
                    className={`project-card project-${project.color}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`Open ${project.name} board`}
                    onClick={() => onOpenProject(project.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        onOpenProject(project.id)
                      }
                    }}
                  >
                    <div className="project-cover">
                      <span className="project-cover-orb orb-one" aria-hidden="true" />
                      <span className="project-cover-orb orb-two" aria-hidden="true" />
                      <span className="project-cover-grid" aria-hidden="true" />
                      <div className="project-cover-top">
                        <span className="project-cover-icon" aria-hidden="true">
                          <FolderKanban size={17} />
                        </span>
                        <span className="project-cover-badge">
                          <span className="project-cover-badge-dot" aria-hidden="true" />
                          {stats.total - stats.done} open
                        </span>
                      </div>
                      <div className="project-cover-columns" aria-hidden="true">
                        <span>
                          <i />
                          <i />
                        </span>
                        <span>
                          <i />
                          <i />
                          <i />
                        </span>
                        <span>
                          <i />
                        </span>
                      </div>
                    </div>

                    <div className="project-card-body">
                      <div className="project-card-title-row">
                        <h3>{project.name}</h3>
                        <span className="project-open-icon" aria-hidden="true">
                          <ArrowUpRight size={16} />
                        </span>
                      </div>
                      <p className="project-card-description">{project.description}</p>

                      <div className="project-progress-row">
                        <span>Progress</span>
                        <strong>{stats.percent}%</strong>
                      </div>
                      <div
                        className="progress-track"
                        role="progressbar"
                        aria-valuenow={stats.percent}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`${project.name} progress`}
                      >
                        <span style={{ width: `${stats.percent}%` }} />
                      </div>

                      <div className="project-card-footer">
                        <AvatarStack members={contributors} max={3} size="xs" />
                        <span className="project-task-count">
                          {stats.done}/{stats.total} tasks done
                        </span>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>
          </section>

          <aside className="overview-rail" aria-label="Workspace highlights">
            <section className="rail-card" aria-labelledby={upcomingHeadingId}>
              <div className="rail-card-head">
                <div className="rail-heading">
                  <span className="rail-icon rail-icon-amber" aria-hidden="true">
                    <Clock3 size={15} />
                  </span>
                  <h2 id={upcomingHeadingId}>Upcoming deadlines</h2>
                </div>
                <span className="rail-count">{upcoming.length}</span>
              </div>

              {upcoming.length > 0 ? (
                <div className="deadline-list">
                  {upcoming.map((task) => {
                    const project = projectFor(task.projectId)
                    const due = getDueInfo(task.dueDate)
                    return (
                      <button
                        key={task.id}
                        className="deadline-row"
                        type="button"
                        onClick={() => onOpenTask(task)}
                      >
                        <span
                          className={`deadline-dot project-${project?.color ?? 'violet'}`}
                          aria-hidden="true"
                        />
                        <span className="deadline-copy">
                          <strong>{task.title}</strong>
                          <span>{project?.name}</span>
                        </span>
                        <span className={`due-chip due-${due.tone}`}>{due.label}</span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="rail-empty">
                  <CheckCircle2 size={20} aria-hidden="true" />
                  <p>No deadlines on the horizon.</p>
                  <span>Enjoy the breathing room.</span>
                </div>
              )}
            </section>

            <section className="rail-card" aria-labelledby={winsHeadingId}>
              <div className="rail-card-head">
                <div className="rail-heading">
                  <span className="rail-icon rail-icon-green" aria-hidden="true">
                    <Sparkles size={15} />
                  </span>
                  <h2 id={winsHeadingId}>Recent wins</h2>
                </div>
                <span className="rail-count">{doneTasks.length}</span>
              </div>

              {recentWins.length > 0 ? (
                <div className="wins-list">
                  {recentWins.map((task) => {
                    const member = memberFor(task.assigneeId)
                    const project = projectFor(task.projectId)
                    return (
                      <button
                        key={task.id}
                        className="win-row"
                        type="button"
                        onClick={() => onOpenTask(task)}
                      >
                        <Avatar member={member} size="xs" />
                        <span className="win-copy">
                          <span>
                            <strong>{member?.name.split(' ')[0] ?? 'Someone'}</strong> completed{' '}
                            <strong className="win-task-title">{task.title}</strong>
                          </span>
                          <span className="win-meta">
                            {project?.name} · {timeAgo(task.completedAt ?? task.createdAt)}
                          </span>
                        </span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="rail-empty">
                  <Sparkles size={20} aria-hidden="true" />
                  <p>Your first win is close.</p>
                  <span>Completed tasks will show up here.</span>
                </div>
              )}
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}

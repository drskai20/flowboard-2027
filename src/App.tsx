import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Member, ProjectDraft, Task, TaskDraft, TaskStatus, View } from './types'
import { useBoard } from './hooks/useBoard'
import { useTheme } from './hooks/useTheme'
import { CURRENT_MEMBER_ID } from './lib/constants'
import { getNextOrder } from './lib/board'
import { createId } from './lib/id'
import { getLastProjectId, saveLastProjectId } from './lib/storage'
import { Sidebar } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { Overview } from './components/Overview'
import { BoardView } from './components/BoardView'
import { TaskDialog } from './components/TaskDialog'
import { ProjectDialog } from './components/ProjectDialog'
import { Toast, type ToastMessage } from './components/Toast'

type TaskPanelState =
  | { mode: 'create'; projectId: string; status: TaskStatus }
  | { mode: 'edit'; taskId: string }

const fallbackMember: Member = {
  id: CURRENT_MEMBER_ID,
  name: 'Alex Morgan',
  role: 'Product Designer',
  initials: 'AM',
  color: 'indigo',
}

export default function App() {
  const { data, dispatch } = useBoard()
  const { theme, toggleTheme } = useTheme()

  const [view, setView] = useState<View>('board')
  const [activeProjectId, setActiveProjectId] = useState(() => {
    const lastProject = getLastProjectId()
    const stored = data.projects.find((project) => project.id === lastProject)
    return stored?.id ?? data.projects[0]?.id ?? ''
  })
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [taskPanel, setTaskPanel] = useState<TaskPanelState | null>(null)
  const [projectDialogOpen, setProjectDialogOpen] = useState(false)
  const [toast, setToast] = useState<ToastMessage | null>(null)

  const currentMember =
    data.members.find((member) => member.id === CURRENT_MEMBER_ID) ?? data.members[0] ?? fallbackMember

  const activeProject = useMemo(
    () => data.projects.find((project) => project.id === activeProjectId) ?? data.projects[0] ?? null,
    [data.projects, activeProjectId],
  )

  const projectTasks = useMemo(
    () => (activeProject ? data.tasks.filter((task) => task.projectId === activeProject.id) : []),
    [data.tasks, activeProject],
  )

  const editingTask =
    taskPanel?.mode === 'edit'
      ? (data.tasks.find((task) => task.id === taskPanel.taskId) ?? null)
      : null

  const dismissToast = useCallback(() => setToast(null), [])

  const notify = useCallback(
    (
      message: string,
      options: Pick<ToastMessage, 'tone' | 'actionLabel' | 'onAction'> = {},
    ) => {
      setToast({
        id: Date.now() + Math.random(),
        message,
        ...options,
      })
    },
    [],
  )

  useEffect(() => {
    if (activeProjectId) saveLastProjectId(activeProjectId)
  }, [activeProjectId])

  useEffect(() => {
    document.title =
      view === 'board' && activeProject
        ? `${activeProject.name} · FlowBoard 2027`
        : 'Overview · FlowBoard 2027'
    window.scrollTo({ top: 0 })
  }, [view, activeProject])

  useEffect(() => {
    if (!mobileNavOpen) return

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === 'Escape') setMobileNavOpen(false)
    }
    document.addEventListener('keydown', handleEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      document.removeEventListener('keydown', handleEscape)
    }
  }, [mobileNavOpen])

  const openProject = (projectId: string) => {
    setActiveProjectId(projectId)
    setView('board')
    setMobileNavOpen(false)
  }

  const openOverview = () => {
    setView('overview')
    setMobileNavOpen(false)
  }

  const openNewTask = (status: TaskStatus = 'todo') => {
    if (!activeProject) return
    setTaskPanel({ mode: 'create', projectId: activeProject.id, status })
  }

  const openTaskEditor = (task: Task) => {
    setTaskPanel({ mode: 'edit', taskId: task.id })
  }

  const handleMoveTask = (taskId: string, status: TaskStatus, index: number) => {
    const task = data.tasks.find((item) => item.id === taskId)
    if (!task) return

    dispatch({ type: 'task/move', id: taskId, status, index, now: new Date().toISOString() })

    if (task.status !== 'done' && status === 'done') {
      notify('Task completed — nice work.', { tone: 'success' })
    } else if (task.status === 'done' && status !== 'done') {
      notify('Task reopened and moved back into play.', { tone: 'info' })
    }
  }

  const handleTaskSave = (draft: TaskDraft) => {
    const now = new Date().toISOString()

    if (taskPanel?.mode === 'edit' && editingTask) {
      const wasDone = editingTask.status === 'done'
      dispatch({
        type: 'task/update',
        id: editingTask.id,
        now,
        patch: draft,
      })
      notify(
        !wasDone && draft.status === 'done' ? 'Task completed — nice work.' : 'Changes saved.',
        { tone: 'success' },
      )
    } else if (taskPanel?.mode === 'create') {
      const task: Task = {
        id: createId('task'),
        ...draft,
        order: getNextOrder(data.tasks, draft.projectId, draft.status),
        createdAt: now,
        completedAt: draft.status === 'done' ? now : null,
      }
      dispatch({ type: 'task/create', task })
      notify('Task created and added to the board.', { tone: 'success' })
    }

    if (view === 'board' && activeProject && draft.projectId !== activeProject.id) {
      openProject(draft.projectId)
    }

    setTaskPanel(null)
  }

  const handleDeleteTask = useCallback(
    (task: Task) => {
      dispatch({ type: 'task/delete', id: task.id })
      setTaskPanel(null)
      notify('Task deleted.', {
        tone: 'danger',
        actionLabel: 'Undo',
        onAction: () => dispatch({ type: 'task/restore', task }),
      })
    },
    [dispatch, notify],
  )

  const handleCreateProject = (draft: ProjectDraft) => {
    const project = {
      id: createId('project'),
      ...draft,
      createdAt: new Date().toISOString(),
    }
    dispatch({ type: 'project/create', project })
    setProjectDialogOpen(false)
    setActiveProjectId(project.id)
    setView('board')
    notify('Project created. Your new board is ready.', { tone: 'success' })
  }

  const isDark = theme === 'dark'

  return (
    <div className="app-shell">
      <Sidebar
        projects={data.projects}
        tasks={data.tasks}
        view={view}
        activeProjectId={activeProject?.id ?? ''}
        currentMember={currentMember}
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        onOverview={openOverview}
        onSelectProject={openProject}
        onNewProject={() => setProjectDialogOpen(true)}
      />

      <div className="main-shell">
        <Topbar
          view={view}
          project={activeProject}
          members={data.members}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onOpenMenu={() => setMobileNavOpen(true)}
          onOverview={openOverview}
          onNewTask={() => openNewTask('todo')}
        />

        <main className="app-main">
          {view === 'overview' || !activeProject ? (
            <Overview
              projects={data.projects}
              tasks={data.tasks}
              members={data.members}
              currentMember={currentMember}
              onOpenProject={openProject}
              onNewProject={() => setProjectDialogOpen(true)}
              onOpenTask={openTaskEditor}
            />
          ) : (
            <BoardView
              key={activeProject.id}
              project={activeProject}
              tasks={projectTasks}
              members={data.members}
              onAddTask={openNewTask}
              onOpenTask={openTaskEditor}
              onDeleteTask={handleDeleteTask}
              onMoveTask={handleMoveTask}
            />
          )}
        </main>
      </div>

      {taskPanel && (
        <TaskDialog
          key={taskPanel.mode === 'edit' ? `edit-${taskPanel.taskId}` : `create-${taskPanel.projectId}-${taskPanel.status}`}
          mode={taskPanel.mode}
          task={editingTask ?? undefined}
          projects={data.projects}
          members={data.members}
          initialProjectId={taskPanel.mode === 'create' ? taskPanel.projectId : (activeProject?.id ?? '')}
          initialStatus={taskPanel.mode === 'create' ? taskPanel.status : 'todo'}
          currentMemberId={currentMember.id}
          onClose={() => setTaskPanel(null)}
          onSave={handleTaskSave}
          onDelete={taskPanel.mode === 'edit' ? handleDeleteTask : undefined}
        />
      )}

      {projectDialogOpen && (
        <ProjectDialog
          onClose={() => setProjectDialogOpen(false)}
          onCreate={handleCreateProject}
        />
      )}

      {toast && <Toast toast={toast} onDismiss={dismissToast} />}
    </div>
  )
}

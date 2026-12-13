import type { BoardData, Member, Project, Task, TaskPriority, TaskStatus } from '../types'
import { addDays, isoDaysFromNow, startOfDay } from '../lib/dates'

const members: Member[] = [
  { id: 'm1', name: 'Alex Morgan', role: 'Product Designer', initials: 'AM', color: 'indigo' },
  { id: 'm2', name: 'Priya Shah', role: 'Content Strategist', initials: 'PS', color: 'rose' },
  { id: 'm3', name: 'Marcus Lee', role: 'Frontend Engineer', initials: 'ML', color: 'emerald' },
  { id: 'm4', name: 'Sofia Reyes', role: 'Product Lead', initials: 'SR', color: 'amber' },
  { id: 'm5', name: 'Jonas Weber', role: 'Growth Marketer', initials: 'JW', color: 'sky' },
]

interface SeedTask {
  id: string
  projectId: string
  title: string
  description: string
  status: TaskStatus
  priority: TaskPriority
  dueOffset: number | null
  assigneeId: string | null
  labels: string[]
  /** Number of days ago the task was completed. Required for done tasks. */
  completedDaysAgo?: number
}

const seedTasks: SeedTask[] = [
  // Website Redesign
  {
    id: 't1',
    projectId: 'p1',
    title: 'Finalize homepage hero copy',
    description:
      'Tighten the hero headline and supporting copy for launch. Lead with clarity, not cleverness.',
    status: 'todo',
    priority: 'high',
    dueOffset: 2,
    assigneeId: 'm2',
    labels: ['Content', 'Marketing'],
  },
  {
    id: 't2',
    projectId: 'p1',
    title: 'Design responsive navigation states',
    description:
      'Cover desktop, tablet, and mega-menu states, including the scrolled and active navigation.',
    status: 'todo',
    priority: 'medium',
    dueOffset: 5,
    assigneeId: 'm1',
    labels: ['Design'],
  },
  {
    id: 't3',
    projectId: 'p1',
    title: 'Set up analytics event tracking',
    description:
      'Define events for CTA clicks, pricing views, and demo form completion in GA4 and Segment.',
    status: 'todo',
    priority: 'low',
    dueOffset: 7,
    assigneeId: 'm3',
    labels: ['Development', 'Strategy'],
  },
  {
    id: 't4',
    projectId: 'p1',
    title: 'Build new pricing page layout',
    description:
      'Finish the three-tier comparison, annual toggle, and feature table before design review on Thursday.',
    status: 'in-progress',
    priority: 'urgent',
    dueOffset: 0,
    assigneeId: 'm1',
    labels: ['Design', 'Development'],
  },
  {
    id: 't5',
    projectId: 'p1',
    title: 'Migrate blog content to new CMS',
    description:
      'Move 42 legacy posts into the new CMS, repair slugs, and map redirects for every changed URL.',
    status: 'in-progress',
    priority: 'medium',
    dueOffset: 3,
    assigneeId: 'm2',
    labels: ['Content'],
  },
  {
    id: 't6',
    projectId: 'p1',
    title: 'Audit accessibility across core flows',
    description:
      'Run a WCAG 2.2 pass on navigation, forms, and the pricing flow. Log findings in the shared audit doc.',
    status: 'in-progress',
    priority: 'high',
    dueOffset: 2,
    assigneeId: 'm4',
    labels: ['Research', 'QA'],
  },
  {
    id: 't7',
    projectId: 'p1',
    title: 'Define visual direction and moodboard',
    description:
      'Lock the art direction, type pairing, and color story for the new marketing site.',
    status: 'done',
    priority: 'medium',
    dueOffset: -2,
    assigneeId: 'm4',
    labels: ['Design'],
    completedDaysAgo: 2,
  },
  {
    id: 't8',
    projectId: 'p1',
    title: 'Stakeholder interviews & synthesis',
    description:
      'Synthesize six customer interviews into three themes that will inform the homepage narrative.',
    status: 'done',
    priority: 'low',
    dueOffset: -6,
    assigneeId: 'm1',
    labels: ['Research'],
    completedDaysAgo: 4,
  },
  {
    id: 't9',
    projectId: 'p1',
    title: 'Lock sitemap and page hierarchy',
    description:
      'Finalize the page hierarchy and primary navigation ahead of wireframe production.',
    status: 'done',
    priority: 'high',
    dueOffset: -1,
    assigneeId: 'm2',
    labels: ['Strategy'],
    completedDaysAgo: 1,
  },

  // Mobile App v2.0
  {
    id: 't10',
    projectId: 'p2',
    title: 'Design push notification opt-in flow',
    description:
      'Make the value exchange clear and test a soft prompt before the native permission dialog.',
    status: 'todo',
    priority: 'medium',
    dueOffset: 4,
    assigneeId: 'm1',
    labels: ['Design', 'Development'],
  },
  {
    id: 't11',
    projectId: 'p2',
    title: 'Define offline mode caching strategy',
    description:
      'Map which screens need offline support and document the cache-first approach for the team.',
    status: 'todo',
    priority: 'high',
    dueOffset: 6,
    assigneeId: 'm3',
    labels: ['Development', 'Strategy'],
  },
  {
    id: 't12',
    projectId: 'p2',
    title: 'Localize onboarding screens',
    description:
      'Prepare Spanish and French strings, allow for 30% text expansion, and review with native speakers.',
    status: 'todo',
    priority: 'low',
    dueOffset: 9,
    assigneeId: 'm2',
    labels: ['Content', 'Development'],
  },
  {
    id: 't13',
    projectId: 'p2',
    title: 'Redesign tab bar navigation',
    description:
      'Test the five-icon proposal against a four-icon version. Prioritize one-thumb reachability.',
    status: 'in-progress',
    priority: 'high',
    dueOffset: 2,
    assigneeId: 'm1',
    labels: ['Design'],
  },
  {
    id: 't14',
    projectId: 'p2',
    title: 'Cut cold start time below 2s',
    description:
      'Profile the boot sequence, defer analytics initialization, and trim the critical render path.',
    status: 'in-progress',
    priority: 'urgent',
    dueOffset: 1,
    assigneeId: 'm3',
    labels: ['Development', 'QA'],
  },
  {
    id: 't15',
    projectId: 'p2',
    title: 'Run QA regression pass on iOS 17',
    description:
      'Cover login, checkout, and notification settings on the three most-used iPhone sizes.',
    status: 'in-progress',
    priority: 'high',
    dueOffset: 3,
    assigneeId: 'm4',
    labels: ['QA'],
  },
  {
    id: 't16',
    projectId: 'p2',
    title: 'Complete round 2 usability testing',
    description:
      'Bring five users through the new onboarding. Clip highlights and tag severity for each issue.',
    status: 'done',
    priority: 'medium',
    dueOffset: -3,
    assigneeId: 'm4',
    labels: ['Research'],
    completedDaysAgo: 3,
  },
  {
    id: 't17',
    projectId: 'p2',
    title: 'Ship biometric login',
    description:
      'Face ID and fingerprint login are live behind the feature flag with a safe fallback to password.',
    status: 'done',
    priority: 'high',
    dueOffset: -5,
    assigneeId: 'm3',
    labels: ['Development'],
    completedDaysAgo: 5,
  },
  {
    id: 't18',
    projectId: 'p2',
    title: 'Refresh onboarding illustrations',
    description:
      'Swap in the new illustration set and confirm color contrast in both light and dark modes.',
    status: 'done',
    priority: 'low',
    dueOffset: -2,
    assigneeId: 'm1',
    labels: ['Design'],
    completedDaysAgo: 2,
  },

  // Fall Campaign
  {
    id: 't19',
    projectId: 'p3',
    title: 'Draft launch announcement email',
    description:
      'Write the announcement for the full customer list. Include the early-access offer and one clear CTA.',
    status: 'todo',
    priority: 'high',
    dueOffset: 2,
    assigneeId: 'm2',
    labels: ['Marketing', 'Content'],
  },
  {
    id: 't20',
    projectId: 'p3',
    title: 'Book creator partnerships',
    description:
      'Shortlist eight creators, align on deliverables, and lock three confirmed slots for launch week.',
    status: 'todo',
    priority: 'medium',
    dueOffset: 5,
    assigneeId: 'm5',
    labels: ['Marketing'],
  },
  {
    id: 't21',
    projectId: 'p3',
    title: 'Plan webinar landing page',
    description:
      'Sketch the registration flow, speaker section, and on-demand state for the post-event page.',
    status: 'todo',
    priority: 'low',
    dueOffset: 8,
    assigneeId: 'm1',
    labels: ['Design', 'Marketing'],
  },
  {
    id: 't22',
    projectId: 'p3',
    title: 'Lock campaign messaging framework',
    description:
      'Bring product, sales, and marketing to one source of truth for the campaign narrative and proof points.',
    status: 'in-progress',
    priority: 'urgent',
    dueOffset: 0,
    assigneeId: 'm4',
    labels: ['Strategy', 'Marketing'],
  },
  {
    id: 't23',
    projectId: 'p3',
    title: 'Produce social teaser assets',
    description:
      'Create the 3:2 and 9:16 teaser set for launch week, including a silent-autoplay-safe variant.',
    status: 'in-progress',
    priority: 'medium',
    dueOffset: 3,
    assigneeId: 'm1',
    labels: ['Design', 'Marketing'],
  },
  {
    id: 't24',
    projectId: 'p3',
    title: 'Complete competitive positioning audit',
    description:
      'Compare our positioning against five competitors and flag gaps in the current narrative.',
    status: 'done',
    priority: 'medium',
    dueOffset: -4,
    assigneeId: 'm5',
    labels: ['Research', 'Strategy'],
    completedDaysAgo: 4,
  },
  {
    id: 't25',
    projectId: 'p3',
    title: 'Define campaign KPIs and dashboard',
    description:
      'Agree on acquisition, activation, and pipeline goals. Build a weekly dashboard for the launch team.',
    status: 'done',
    priority: 'high',
    dueOffset: -1,
    assigneeId: 'm4',
    labels: ['Strategy'],
    completedDaysAgo: 1,
  },

  // Design System
  {
    id: 't26',
    projectId: 'p4',
    title: 'Document spacing and grid foundations',
    description:
      'Publish the 4px spacing scale, responsive breakpoints, and layout grid guidance in Storybook.',
    status: 'todo',
    priority: 'medium',
    dueOffset: 5,
    assigneeId: 'm1',
    labels: ['Design'],
  },
  {
    id: 't27',
    projectId: 'p4',
    title: 'Audit color contrast across tokens',
    description:
      'Check every text and surface pairing against WCAG AA in both themes. Fix the failing tokens.',
    status: 'todo',
    priority: 'high',
    dueOffset: 3,
    assigneeId: 'm4',
    labels: ['Design', 'QA'],
  },
  {
    id: 't28',
    projectId: 'p4',
    title: 'Build button component variants',
    description:
      'Ship primary, secondary, ghost, and destructive variants with consistent focus and loading states.',
    status: 'in-progress',
    priority: 'high',
    dueOffset: 2,
    assigneeId: 'm1',
    labels: ['Design', 'Development'],
  },
  {
    id: 't29',
    projectId: 'p4',
    title: 'Set up visual regression tests',
    description:
      'Capture baseline snapshots for every core component and run them in the pull-request pipeline.',
    status: 'in-progress',
    priority: 'medium',
    dueOffset: 6,
    assigneeId: 'm3',
    labels: ['Development', 'QA'],
  },
  {
    id: 't30',
    projectId: 'p4',
    title: 'Publish icon library v1',
    description:
      'Clean up the 64-icon set, standardize stroke widths, and prepare the Figma library for handoff.',
    status: 'done',
    priority: 'low',
    dueOffset: -8,
    assigneeId: 'm1',
    labels: ['Design'],
    completedDaysAgo: 6,
  },
  {
    id: 't31',
    projectId: 'p4',
    title: 'Align on typography scale',
    description:
      'Finalize the display, heading, and body scale across marketing and product surfaces.',
    status: 'done',
    priority: 'medium',
    dueOffset: -2,
    assigneeId: 'm4',
    labels: ['Design', 'Strategy'],
    completedDaysAgo: 2,
  },
]

const projects: Project[] = [
  {
    id: 'p1',
    name: 'Website Redesign',
    description: 'A sharper marketing site for the Q1 launch — new story, new system.',
    color: 'violet',
    createdAt: addDays(startOfDay(new Date()), -40).toISOString(),
  },
  {
    id: 'p2',
    name: 'Mobile App v2.0',
    description: 'Faster, clearer, and ready for the next million on-the-go customers.',
    color: 'blue',
    createdAt: addDays(startOfDay(new Date()), -32).toISOString(),
  },
  {
    id: 'p3',
    name: 'Fall Campaign',
    description: 'A multi-channel launch moment across email, social, and creators.',
    color: 'coral',
    createdAt: addDays(startOfDay(new Date()), -24).toISOString(),
  },
  {
    id: 'p4',
    name: 'Design System',
    description: 'One shared language for every FlowBoard product touchpoint.',
    color: 'teal',
    createdAt: addDays(startOfDay(new Date()), -18).toISOString(),
  },
]

export function createSeedData(now = new Date()): BoardData {
  const orders = new Map<string, number>()
  const createdAt = addDays(now, -18)

  const tasks: Task[] = seedTasks.map((seed, index) => {
    const orderKey = `${seed.projectId}:${seed.status}`
    const order = orders.get(orderKey) ?? 0
    orders.set(orderKey, order + 1)

    return {
      id: seed.id,
      projectId: seed.projectId,
      title: seed.title,
      description: seed.description,
      status: seed.status,
      priority: seed.priority,
      dueDate: seed.dueOffset === null ? null : isoDaysFromNow(seed.dueOffset, now),
      assigneeId: seed.assigneeId,
      labels: seed.labels,
      order,
      createdAt: new Date(createdAt.getTime() + index * 60_000).toISOString(),
      completedAt:
        seed.status === 'done' && seed.completedDaysAgo !== undefined
          ? isoDaysFromNow(-seed.completedDaysAgo, now)
          : null,
    }
  })

  return {
    version: 1,
    projects,
    tasks,
    members,
  }
}

<div align="center">

# FlowBoard 2027

### Where great work flows.

A premium, open-source Kanban workspace for planning projects, tracking momentum, and shipping beautiful work. Built with React 19, TypeScript, and custom CSS — no backend, no accounts, no paid APIs.

[![Launch the live app](https://img.shields.io/badge/Launch%20Live%20App-6b57f5?style=for-the-badge)](https://drskai20.github.io/flowboard-2027/)
[![Latest release](https://img.shields.io/github/v/release/drskai20/flowboard-2027?style=for-the-badge&color=16a34a&label=release)](https://github.com/drskai20/flowboard-2027/releases)
[![MIT license](https://img.shields.io/github/license/drskai20/flowboard-2027?style=for-the-badge&color=0ea5e9)](LICENSE)

**No signup. No install. Every change stays in your browser.**

[Open the live app →](https://drskai20.github.io/flowboard-2027/) &nbsp;·&nbsp; [Release notes](https://github.com/drskai20/flowboard-2027/releases/tag/v1.0.0) &nbsp;·&nbsp; [Report a bug](https://github.com/drskai20/flowboard-2027/issues/new?template=bug_report.yml) &nbsp;·&nbsp; [Contributing](CONTRIBUTING.md)

</div>

<p align="center">
  <a href="https://drskai20.github.io/flowboard-2027/">
    <img src="docs/screenshots/board-light.jpg" alt="FlowBoard 2027 Kanban board — open the live demo" width="100%" />
  </a>
</p>

<p align="center"><sub>Click the board to open the live app.</sub></p>

> **v1.0.0 is live.** [Open the app](https://drskai20.github.io/flowboard-2027/) to try it now, read the [release notes](https://github.com/drskai20/flowboard-2027/releases/tag/v1.0.0), or [download the source](https://github.com/drskai20/flowboard-2027/releases/tag/v1.0.0).

## Start here

| Destination | What you will find |
| --- | --- |
| **[Live app](https://drskai20.github.io/flowboard-2027/)** | The complete workspace — create tasks, drag cards, search, switch themes. No signup required. |
| **[Latest release](https://github.com/drskai20/flowboard-2027/releases)** | Release notes and downloadable source archives. |
| **[Changelog](CHANGELOG.md)** | A version-by-version history of what shipped and what is next. |
| **[Issues](https://github.com/drskai20/flowboard-2027/issues)** | Bug reports, feature requests, and community discussion. |
| **[Security policy](SECURITY.md)** | How to report a vulnerability privately. |
| **[Contributing guide](CONTRIBUTING.md)** | Local setup, test expectations, and pull-request guidance. |

## Try it in 30 seconds

1. **[Open the live app](https://drskai20.github.io/flowboard-2027/)** in any modern browser.
2. Drag **Finalize homepage hero copy** from *To Do* to *Done*.
3. Create a task with the **New task** button, or open an existing card to edit it.
4. Refresh the page — your changes are still there.
5. Toggle dark mode in the top bar and refresh again.

Everything runs locally in the browser. There is nothing to install, connect, or pay for.

## At a glance

| | |
| --- | --- |
| **Stack** | React 19, TypeScript, Vite 8 |
| **Storage** | `localStorage` — no backend or accounts |
| **Tests** | 75 Vitest tests · 5 Playwright journeys |
| **Deployment** | GitHub Pages via GitHub Actions |
| **License** | MIT — free to use, fork, and ship |

## Why FlowBoard 2027

FlowBoard is designed for the feeling of a calm, well-run project. The board is the center of gravity, but the workspace around it does the quiet work: progress at a glance, deadlines that stay honest, and a theme that looks right at any hour.

- **Three-column Kanban** — To Do, In Progress, and Done with drag-and-drop within and across columns.
- **Complete task workflow** — create, edit, delete with undo, priorities, labels, assignees, and due dates.
- **Search that understands context** — match titles, descriptions, labels, and people; filter by priority and assignee. Dragging pauses while filters are active so counts stay truthful.
- **Overview dashboard** — completion rate, open work, due-this-week, upcoming deadlines, recent wins, and per-project progress.
- **Multiple projects** — four realistic seeded boards, project creation with accent colors, and last-opened board memory.
- **Dark and light themes** — system-aware first load, manual toggle, and persistence across reloads.
- **Responsive by design** — three columns on desktop, swipeable columns on tablet/mobile, and an off-canvas navigation drawer.
- **Accessible interactions** — focus-trapped side panels, labelled controls, keyboard search, and reduced-motion support.
- **Local-first privacy** — every change is validated and saved to `localStorage`. Nothing leaves the browser.

## Screenshots

| Board — light | Board — dark |
| --- | --- |
| [![FlowBoard light board](docs/screenshots/board-light.jpg)](https://drskai20.github.io/flowboard-2027/) | [![FlowBoard dark board](docs/screenshots/board-dark.jpg)](https://drskai20.github.io/flowboard-2027/) |

| Workspace overview | Mobile board |
| --- | --- |
| [![FlowBoard overview](docs/screenshots/overview.jpg)](https://drskai20.github.io/flowboard-2027/) | [![FlowBoard on mobile](docs/screenshots/mobile.jpg)](https://drskai20.github.io/flowboard-2027/) |

## Release highlights — v1.0.0

- Polished three-column Kanban with real pointer drag-and-drop.
- Full task lifecycle: create, edit, complete, delete, and undo.
- Priorities, labels, assignees, due dates, and overdue/today states.
- Instant search plus priority and assignee filters.
- Workspace overview with progress, deadlines, recent wins, and project health.
- Four seeded projects, project creation, and last-opened board memory.
- Light, dark, and system-aware themes with persistence.
- Responsive desktop, tablet, and mobile layouts.
- Local-first data validation and recovery from malformed storage.

[Read the full release notes](https://github.com/drskai20/flowboard-2027/releases/tag/v1.0.0) · [View the changelog](CHANGELOG.md)

## Quick start

Requires Node.js 20.19+ (or 22.12+) and npm.

```bash
git clone https://github.com/drskai20/flowboard-2027.git
cd flowboard-2027
npm install
npm run dev
```

Open the printed local URL — usually [http://localhost:5173](http://localhost:5173). To try the production build:

```bash
npm run build
npm run preview
```

## Make it yours

FlowBoard is intentionally easy to fork and adapt.

1. **Change the seed content** in `src/data/seed.ts` — projects, tasks, members, due-date offsets, and labels all live in one place.
2. **Adjust the brand** in `src/components/Sidebar.tsx`, `src/components/Topbar.tsx`, and `index.html`.
3. **Restyle with tokens** — colors, radii, shadows, and typography are defined in `src/styles/base.css`.
4. **Extend the board** — the reducer in `src/lib/board.ts` is the single source of truth for create, update, move, delete, and restore.

Clearing site data resets the workspace to the seeded demo content. Stored payloads are validated on load; invalid data falls back to a fresh demo rather than breaking the app.

## Deploy your own

The repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml). After pushing to `main`:

1. Open **Settings → Pages** in the repository.
2. Set **Source** to **GitHub Actions**.
3. The workflow builds and publishes the app automatically.

Vite is configured with a relative `base`, so the same build works on project pages, user pages, custom domains, and `npm run preview`.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `/` | Focus the task search |
| `Ctrl` / `⌘` + `K` | Focus the task search |
| `Esc` | Clear search, close a side panel, or close the mobile drawer |
| `Ctrl` / `⌘` + `Enter` | Save the task currently open in the dialog |

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Type-check and create a production build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run oxlint |
| `npm test` | Run unit and integration tests once |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:e2e` | Run Playwright end-to-end tests |
| `npm run test:all` | Run both test suites |

If Playwright browsers are not installed yet, run `npx playwright install chromium` first.

## Testing

- **75 Vitest tests** cover date logic, storage validation, reducer move/reorder semantics, and full app journeys: create, edit, delete/undo, search, filters, theme, projects, and persistence.
- **5 Playwright journeys** cover real pointer drag-and-drop, reload persistence, project creation, theme and overview navigation, and a 390px mobile viewport.

```bash
npm run lint && npm run build && npm test && npm run test:e2e
```

## Tech stack

- React 19 + TypeScript + Vite 8
- Custom CSS design tokens — no component library
- [`@dnd-kit`](https://dndkit.com/) for pointer-aware drag and drop
- [`lucide-react`](https://lucide.dev/) icons
- Self-hosted variable fonts via Fontsource
- Vitest + Testing Library + Playwright

## Project structure

```text
src/
  components/    Board, columns, task cards, dialogs, shell, overview
  data/          Date-relative seed content
  hooks/         Board persistence and theme state
  lib/           Reducer, date helpers, validation, constants
  styles/        Design tokens, layout, board, cards, overview, panels
  test/          Vitest setup and browser API stubs
e2e/             Playwright journeys
docs/screenshots/ README visuals
scripts/         Visual and social-preview capture
```

## Data and privacy

Three versioned keys live in `localStorage`:

- `flowboard:board:v1` — projects, tasks, and members
- `flowboard:theme` — `light` or `dark`
- `flowboard:last-project` — the most recently opened board

Seed data is generated relative to the current date, so overdue, today, and upcoming states stay realistic whenever the demo is opened. There are no analytics, cookies, accounts, or server calls for workspace data. Because storage is per browser and device, two people do not share a board unless you add a sync layer.

To reset the demo, open the browser console on the app and run:

```js
localStorage.removeItem('flowboard:board:v1')
localStorage.removeItem('flowboard:theme')
localStorage.removeItem('flowboard:last-project')
location.reload()
```

## Browser support

FlowBoard targets current versions of Chrome, Edge, Firefox, and Safari on desktop and mobile. The app uses modern CSS and pointer events; very old browsers are not supported.

## Roadmap

- [x] Kanban board with drag-and-drop
- [x] Task CRUD, priorities, labels, assignees, and due dates
- [x] Search, filters, overview, and themes
- [x] Local persistence and responsive layouts
- [ ] Workspace JSON import and export
- [ ] Optional cloud-sync adapter
- [ ] Saved filter presets
- [ ] Bulk task actions
- [ ] Timeline and calendar views

Have an idea that belongs here? [Open a feature request](https://github.com/drskai20/flowboard-2027/issues/new?template=feature_request.yml).

## FAQ

**Do I need an account?**  
No. Open the live app and start working. There is no signup, email, or payment step.

**Where is my data stored?**  
In your browser's `localStorage` for this site. Nothing is uploaded.

**Can I use FlowBoard with my team?**  
It works as a local-first demo or a single-browser workspace today. Real-time sharing would require the optional sync layer on the roadmap.

**Does it work offline?**  
Your edits never need a network connection, but the app itself has no service worker yet, so the first load requires network access.

**How do I reset the sample data?**  
Clear site data for the app, or run the three `localStorage.removeItem` commands in [Data and privacy](#data-and-privacy).

**Can I remove the FlowBoard branding?**  
Yes. The MIT license lets you fork, rebrand, and ship your own version. The main brand touchpoints are listed in [Make it yours](#make-it-yours).

**Why "2027"?**  
It is the edition name for this release line — a snapshot of the product direction, not a requirement to wait until 2027.

## Contributing

Contributions are welcome — bug reports, accessibility improvements, documentation, design polish, and new features.

- Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, test expectations, and pull-request guidance.
- Browse [open issues](https://github.com/drskai20/flowboard-2027/issues) or open a new one.
- For security concerns, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.

If FlowBoard helps you, a star on the repository is appreciated.

## Acknowledgements

Built with [React](https://react.dev), [Vite](https://vite.dev), [dnd-kit](https://dndkit.com), [lucide-react](https://lucide.dev), and [Fontsource](https://fontsource.org). Hosted on [GitHub Pages](https://pages.github.com). Badges by [Shields.io](https://shields.io).

## License

Released under the [MIT License](LICENSE). Use it, fork it, ship it, make it yours.

<div align="center">
  <sub>Built with care by <a href="https://github.com/drskai20">drskai20</a>.</sub>
</div>

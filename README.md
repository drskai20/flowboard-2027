# FlowBoard 2027

### Where great work flows.

A premium, open-source Kanban workspace for planning projects, tracking momentum, and shipping beautiful work. Built with React 19, TypeScript, and custom CSS — no paid APIs, no backend, no accounts required.

[![License: MIT](https://img.shields.io/badge/license-MIT-7c5cff.svg)](LICENSE)
[![React 19](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8-646cff.svg)](https://vite.dev)
[![Tests](https://img.shields.io/badge/tests-75%20unit%20%C2%B7%205%20e2e-16a34a.svg)](#testing)

![FlowBoard 2027 light board](docs/screenshots/board-light.jpg)

## Why FlowBoard 2027

FlowBoard is designed for the feeling of a calm, well-run project. The board is the center of gravity, but the workspace around it does the quiet work: progress at a glance, deadlines that stay honest, and a theme that looks right at any hour.

- **Three-column Kanban** — To Do, In Progress, and Done with drag-and-drop within and across columns.
- **Complete task workflow** — create, edit, delete with undo, priorities, labels, assignees, and due dates.
- **Search that understands context** — match titles, descriptions, labels, and people; filter by priority and assignee. Dragging pauses while filters are active so counts stay truthful.
- **Overview dashboard** — completion rate, open work, due-this-week, upcoming deadlines, recent wins, and per-project progress.
- **Multiple projects** — four realistic seeded boards, project creation with accent colors, and last-opened board memory.
- **Dark and light themes** — system-aware first load, manual toggle, and persistence across reloads.
- **Responsive by design** — three columns on desktop, swipeable columns on tablet/mobile, and an off-canvas navigation drawer.
- **Local-first privacy** — every change is validated and saved to `localStorage`. Nothing leaves the browser.

## Screenshots

| Light | Dark |
| --- | --- |
| ![Light board](docs/screenshots/board-light.jpg) | ![Dark board](docs/screenshots/board-dark.jpg) |

| Workspace overview | Mobile board |
| --- | --- |
| ![Overview](docs/screenshots/overview.jpg) | ![Mobile](docs/screenshots/mobile.jpg) |

## Quick start

Requires Node.js 20.19+ (or 22.12+) and npm.

```bash
git clone https://github.com/drskai20/flowboard-2027.git
cd flowboard-2027
npm install
npm run dev
```

Open the printed local URL — usually [http://localhost:5173](http://localhost:5173).

## Make it yours

FlowBoard is intentionally easy to fork and adapt.

1. **Change the seed content** in `src/data/seed.ts` — projects, tasks, members, due-date offsets, and labels all live in one place.
2. **Adjust the brand** in `src/components/Sidebar.tsx`, `src/components/Topbar.tsx`, and `index.html`.
3. **Restyle with tokens** — colors, radii, shadows, and typography are defined in `src/styles/base.css`.
4. **Extend the board** — the reducer in `src/lib/board.ts` is the single source of truth for create, update, move, delete, and restore.

Clearing site data resets the workspace to the seeded demo content. Stored payloads are validated on load; invalid data falls back to a fresh demo rather than breaking the app.

## Deploy to GitHub Pages

The repository includes `.github/workflows/deploy.yml`. After pushing to `main`:

1. Open **Settings → Pages** in the repository.
2. Set **Source** to **GitHub Actions**.
3. The workflow builds and publishes the app automatically.

Vite is configured with a relative `base`, so the same build works on project pages, user pages, custom domains, and `npm run preview`.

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

## Data and persistence

Three versioned keys live in `localStorage`:

- `flowboard:board:v1` — projects, tasks, and members
- `flowboard:theme` — `light` or `dark`
- `flowboard:last-project` — the most recently opened board

Seed data is generated relative to the current date, so overdue, today, and upcoming states stay realistic whenever the demo is opened.

## Contributing

Contributions are welcome — bug reports, accessibility improvements, documentation, design polish, and new features. Read [CONTRIBUTING.md](CONTRIBUTING.md) for setup, test expectations, and pull-request guidance.

If FlowBoard helps you, a star on the repository is appreciated.

## License

Released under the [MIT License](LICENSE). Use it, fork it, ship it, make it yours.

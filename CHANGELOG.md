# Changelog

All notable changes to FlowBoard 2027 are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Planned

- Workspace JSON import and export.
- Optional cloud-sync adapter for teams.
- Saved filter presets.
- Bulk task actions.
- Timeline and calendar views.

## [1.0.0] - 2026-12-13

First public release. [Try the live app](https://drskai20.github.io/flowboard-2027/) or read the [release notes](https://github.com/drskai20/flowboard-2027/releases/tag/v1.0.0).

### Added

- Three-column Kanban board with drag-and-drop within and across columns.
- Task creation, editing, completion, deletion, and undo.
- Priorities, labels, assignees, due dates, and overdue/today states.
- Instant search plus priority and assignee filters.
- Workspace overview with completion rate, open work, due-this-week, upcoming deadlines, recent wins, and per-project progress.
- Four seeded projects, project creation with accent colors, and last-opened board memory.
- Light, dark, and system-aware themes with persistence across reloads.
- Responsive desktop, tablet, and mobile layouts, including an off-canvas navigation drawer.
- Versioned `localStorage` persistence with structural validation and seed fallback.
- GitHub Pages deployment workflow and project documentation.

### Fixed

- Cross-column task moves now receive a consistent order index.
- Moving a task to another project reindexes both the source and destination columns.

### Quality

- 75 Vitest unit and integration tests.
- 5 Playwright end-to-end journeys, including real pointer drag-and-drop and reload persistence.

[Unreleased]: https://github.com/drskai20/flowboard-2027/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/drskai20/flowboard-2027/releases/tag/v1.0.0

# Contributing to FlowBoard 2027

Thanks for taking the time to make FlowBoard better. Contributions of every size are welcome — bug reports, docs fixes, design polish, tests, and new features.

## Project links

- **Live app:** https://drskai20.github.io/flowboard-2027/
- **Releases:** https://github.com/drskai20/flowboard-2027/releases
- **Changelog:** [CHANGELOG.md](CHANGELOG.md)
- **Security policy:** [SECURITY.md](SECURITY.md)

## Quick start

```bash
git clone https://github.com/drskai20/flowboard-2027.git
cd flowboard-2027
npm install
npm run dev
```

Before opening a pull request:

```bash
npm run lint
npm run build
npm test
npm run test:e2e
```

If Playwright is new on your machine, install the browser once with `npx playwright install chromium`.

## Ways to contribute

- **Report a bug** — include steps to reproduce, expected behavior, browser, and screenshots when possible.
- **Suggest a feature** — explain the problem it solves before describing the UI.
- **Improve the demo** — better seed content, clearer copy, or more realistic project data.
- **Accessibility** — keyboard behavior, focus management, contrast, and screen-reader improvements are always valuable.
- **Documentation** — setup notes, customization guides, and deployment recipes.

## Development guidelines

- Keep the stack simple: React + TypeScript + custom CSS. Avoid adding a UI framework without discussion.
- Match the existing design tokens in `src/styles/base.css` instead of hard-coding colors or spacing.
- Keep localStorage data backward-compatible where practical. If the shape changes, bump `version` and add validation.
- Add or update tests when behavior changes. Reducer logic belongs in `src/lib/board.test.ts`; user journeys belong in `src/App.test.tsx` or `e2e/`.
- Prefer small, focused pull requests with a clear before/after.

## Branch and commit style

```bash
git checkout -b feat/your-feature
git commit -m "feat: describe the change"
git push origin feat/your-feature
```

Use conventional prefixes when they fit: `feat:`, `fix:`, `refactor:`, `docs:`, `test:`, `chore:`.

## Pull requests

- Explain **why** the change matters.
- Include screenshots or a short clip for visual changes.
- Confirm `npm run lint`, `npm run build`, `npm test`, and `npm run test:e2e` pass.
- Link related issues.
- Report security concerns through [SECURITY.md](SECURITY.md), not a public pull request or issue.

## Code of conduct

Be kind, assume good intent, and make space for people with different levels of experience. Harassment or exclusionary behavior is not welcome.

## License

By contributing, you agree that your contributions are licensed under the [MIT License](LICENSE).

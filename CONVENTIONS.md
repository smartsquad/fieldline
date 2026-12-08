# CONVENTIONS: Tagging Input

Mandatory rules for humans and agents working on this repository. When any other document disagrees, this file wins.

Related: [AGENTS.md](./AGENTS.md), [CONTRIBUTING.md](./CONTRIBUTING.md), [CHANGELOG.md](./CHANGELOG.md), [LICENSE](./LICENSE).

## 1. Language

- Everything in this repository is English: Markdown, comments, commit messages, PR titles.
- Site title: **Tagging Input**. Package name: `tagging-input`. Component name: `TaggingInput`. Elements: `tagging-input`, `tagging-chip`, `tagging-menu`.
- Copyright holder: Smart Squad S.r.l. MIT.
- Site description, Open Graph, Twitter, and image alt text use one sentence: "Open-source editor for inputs and textareas that hold chips: drag one in, or type @ and pick from the menu."

## 2. Architecture

The vanilla editor is the component. React, Vue, and Svelte are bindings. They must not reimplement the draft, the drag, or the menu.

| Layer | Path | Owns |
| --- | --- | --- |
| Model | `src/core` | Segments, template, trigger match, filter, history |
| Editor | `src/js` | DOM, custom elements, drag, menu, `mountTaggingInput` |
| Utilities | `src/utilities` | Default views and the core helpers hosts use to customize |
| React | `src/react` | Host element + `mountTaggingInput` |
| Vue | `src/vue` | Host element + `mountTaggingInput` |
| Svelte | `src/svelte` | `TaggingInput.svelte`, compiled by the consumer |
| Docs | `docs` | VitePress site (GitHub Pages, `base: /tagging-input/`) |

Do not wrap one framework binding inside another.

## 3. Prose

- No em dash (U+2014). Use commas, colons, or periods.
- No filler: "seamless", "robust", "leverage", "not only... but also".
- Terse. Tables for scannable data, numbered steps for procedures.
- Code blocks are runnable as written.
- Do not write "not published yet" or "not on npm yet".

## 4. File naming

- Source: `kebab-case.ts`. React component file: `tagging-input.tsx`. Svelte file: `TaggingInput.svelte`.
- Root policy docs: `UPPERCASE.md`.
- Types: `T` prefix. Interfaces: `I` prefix. Exported constants: `E` prefix.

## 5. Git and changelog

- Commits: `type: summary`, lowercase, imperative, subject only. No body, no trailers, never `Co-Authored-By` or any LLM attribution. Types: `feat`, `fix`, `chore`, `refactor`, `docs`, `ci`, `test`.
- One logical change per commit.
- `CHANGELOG.md` follows Keep a Changelog 1.1.0 with `### Added`, `### Changed`, `### Removed`. Work accumulates under `## [Unreleased]`.
- No force-push to `main`. No secrets in the repository.
- Package manager and runtime: Bun. Do not add Python scripts.

## 6. Versioning

- SemVer in `package.json`. Bump on every user-visible change: patch for docs, minor for API additions, major for breaking props, commands, or event names.

## 7. Validation checklist

```bash
bun run test
bun run typecheck
bun run lint
bun run build
bun run test:dist
bun run docs:build
```

## 8. Behavior that must stay

- The contenteditable tree is the source of truth while the person is typing. Bindings read it back. They do not reconcile it.
- A chip is atomic. Backspace beside it removes the chip.
- The default trigger is `@`. A trigger inside a word (`email@host`) does not open the menu.
- The default template token is `{{id}}`.
- `disabled` and `readonly` block edits. `setValue` and `loadTemplate` still write.
- Cancelable events are the `tagging-input-before-*` names. A prevented event rejects with `cancelled`.

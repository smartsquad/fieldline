# Agents: tagging input

Entrypoint for agentic tooling working on this repository.

## Read these first (mandatory)

| Doc | Why |
| --- | --- |
| **[CONVENTIONS.md](./CONVENTIONS.md)** | Architecture, prose, git, versioning, validation |
| **[CONTRIBUTING.md](./CONTRIBUTING.md)** | Change workflow |
| **[CHANGELOG.md](./CHANGELOG.md)** | Release history |
| **[skills/fieldline/SKILL.md](./skills/fieldline/SKILL.md)** | How to add Fieldline to an app |

Follow **CONVENTIONS.md** for every change. This file is a short checklist only.

## Language policy

- Markdown, comments, commits: English only.

## Non-negotiables

1. Parsing and history live in `src/core`. The DOM editor lives in `src/js`. React, Vue, and Svelte only call `mountFieldline`.
2. The home page shows a real `field-line`, not a picture of one.
3. No em dash, no filler, no co-author trailers.
4. Bun only. No Python.
5. Site description stays the sentence in CONVENTIONS.md.

## Commands

```bash
bun install
bun run test
bun run typecheck
bun run lint
bun run build
bun run test:dist
bun run docs:build
bun dev
bun run docs:dev
```

`bun dev` is the VitePress site at `http://127.0.0.1:5173/fieldline/`. `docs:dev` is the same command. `bun run lint` is check-only. `lint:fix` is opt-in. GitHub releases tag `v` plus the package.json version (for example `v1.0.0`).

## Learned User Preferences

- Docs are VitePress. Do not replace the site with a React or Next marketing app.
- The live demo on the home page mounts `mountFieldline` from `src/js`. It is the same editor the package ships.
- Framework order in the nav: React, Vue, Svelte, JavaScript, custom element.
- Snippets are complete enough to paste: imports, a host, and the chips array. Do not point snippets at `fieldline/examples`.
- Never write "not published yet", "not on npm yet", or similar unpublished-status copy.

## Learned Workspace Facts

- GitHub Pages serves the site at `https://smartsquad.github.io/fieldline/` with VitePress `base` `/fieldline/`.
- No-install JS uses the IIFE from unpkg (`https://unpkg.com/fieldline`). jsDelivr is the alternate.

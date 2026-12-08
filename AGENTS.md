# Agents: Tagging Input

Entrypoint for agentic tooling working on this repository.

## Read these first (mandatory)

| Doc | Why |
| --- | --- |
| **[CONVENTIONS.md](./CONVENTIONS.md)** | Architecture, prose, git, versioning, validation |
| **[CONTRIBUTING.md](./CONTRIBUTING.md)** | Change workflow |
| **[CHANGELOG.md](./CHANGELOG.md)** | Release history |
| **[skills/tagging-input/SKILL.md](./skills/tagging-input/SKILL.md)** | How to add Tagging Input to an app |

Follow **CONVENTIONS.md** for every change. This file is a short checklist only.

## Language policy

- Markdown, comments, commits: English only.

## Non-negotiables

1. Parsing and history live in `src/core`. The DOM editor lives in `src/js`. React, Vue, and Svelte only call `mountTaggingInput`.
2. The home page shows a real `tagging-input`, not a picture of one.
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

`bun dev` is the VitePress site at `http://127.0.0.1:5173/tagging-input/`. `docs:dev` is the same command. `bun run lint` is check-only. `lint:fix` is opt-in. GitHub releases tag `v` plus the package.json version (for example `v1.0.0`).

## Learned User Preferences

- Docs are VitePress. Do not replace the site with a React or Next marketing app.
- The live demo on the home page mounts `mountTaggingInput` from `src/js`. It is the same editor the package ships.
- Framework order in the nav: React, Vue, Svelte, JavaScript, custom element.
- Snippets are complete enough to paste: imports, a host, and the chips array. Do not point snippets at `tagging-input/examples`.
- Never write "not published yet", "not on npm yet", or similar unpublished-status copy.

## Learned Workspace Facts

- GitHub Pages serves the site at `https://smartsquad.github.io/tagging-input/` with VitePress `base` `/tagging-input/`.
- No-install JS uses the IIFE from unpkg (`https://unpkg.com/tagging-input`). jsDelivr is the alternate.

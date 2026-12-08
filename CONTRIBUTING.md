# Contributing

Rules live in [CONVENTIONS.md](./CONVENTIONS.md). Agent entrypoint: [AGENTS.md](./AGENTS.md).

## Before you start

1. Read CONVENTIONS.md.
2. Branch from an up-to-date `main`: `fix/...`, `feat/...`, `docs/...`.
3. Confirm the toolchain: Bun, Node 22 (CI).

## What to contribute

| Welcome | Needs an issue first |
| --- | --- |
| A bug in the draft, the drag, or the menu, with a test | Renaming a command, an event, or a public prop |
| Docs and examples | A second editor implementation in a framework binding |
| Binding fixes that keep React, Vue, and Svelte on `mountTaggingInput` | Dropping `tagging-input` as the source of truth |

## Verify

```bash
bun run test
bun run typecheck
bun run lint
bun run build
bun run test:dist
bun run docs:build
```

`bun run lint` is a check (`eslint .`, no `--fix`). `bun run lint:fix` is opt-in only.

Local docs (`bun dev` or `bun run docs:dev`) are served at `http://127.0.0.1:5173/tagging-input/`.

## Pull request

- One topic per PR.
- English description: what changed.
- CI must be green.
- Commit subjects are `type: summary`, with no body and no trailers.

## GitHub Pages

The documentation site deploys from `main` via `.github/workflows/pages.yml`. Enable Pages on the repository: **Settings → Pages → Source → GitHub Actions**.

- Site: `https://smartsquad.github.io/tagging-input/`

VitePress `base` is `/tagging-input/`.

## GitHub Release

1. Move `[Unreleased]` entries under `## [X.Y.Z] - YYYY-MM-DD` in `CHANGELOG.md`.
2. Set `package.json` version to `X.Y.Z`.
3. Commit on `main` and push.
4. Tag that commit and push the tag: `git tag vX.Y.Z && git push origin vX.Y.Z`.

## npm publish

Preferred: [trusted publishing](https://docs.npmjs.com/trusted-publishers) (OIDC). No token in the repository. On npmjs.com, add a trusted publisher for package `tagging-input`: GitHub organization `smartsquad`, repository `tagging-input`, workflow filename `npm-publish.yml`.

`prepublishOnly` runs test, typecheck, lint, build, and `test:dist`.

## License

Contributions are licensed under the repository [MIT license](./LICENSE). Copyright holder: Smart Squad Srl.

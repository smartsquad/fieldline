# Changelog

All notable changes to this project are documented here. The format follows Keep a Changelog 1.1.0 and versions follow Semantic Versioning.

## [Unreleased]

### Changed

- Updated the development dependencies and lockfile.

## [1.0.0] - 2026-12-08

### Added

- `tagging-input`, `tagging-chip`, and `tagging-menu` custom elements, plus `mountTaggingInput`.
- Drag and drop from a palette chip and inside the draft, and a native drag payload (`application/x-tagging-input+json`).
- A trigger menu (default `@`) with filtering, keyboard control, and `setMenuItems`.
- Commands and cancelable events for the field, the chips, and the menu.
- Default chip, menu, and ghost views, CSS variables, and render hooks.
- React, Vue, and Svelte 5 bindings that mount the same editor.
- Form value as the `{{id}}` template.
- Docs site with a live editor on the home page, and an agent skill.

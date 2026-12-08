# Agents

Use this page when you are adding tagging input to an app. The same text is the skill at `skills/fieldline/SKILL.md`. Machine-readable copies of the whole site are [llms.txt](/llms.txt) and [llms-full.txt](/llms-full.txt).

## Rules

- The editor is `field-line`. Chips are `field-chip`. The menu is `field-menu`. React, Vue, and Svelte only call `mountFieldline`. Do not reimplement the draft in framework state.
- Do not wrap the field in another `contenteditable`. The binding renders an empty host. The element owns the DOM.
- Do not invent chips. Ask for `id` and `label`, and for `group`, `keywords`, and `description` only when the person has them.
- Default trigger is `@`. Change it only when asked. `email@host` must not open the menu. That is already how `matchTrigger` works.
- Default token is <code v-pre>{{id}}</code>. Store `segments` when instance ids must survive a reload. The template does not.
- `data` values are strings.
- Cancel with `fieldline-before-chip-insert`, `fieldline-before-chip-remove`, `fieldline-before-chip-move`, `fieldline-before-menu-open`, or `fieldline-before-menu-select`.
- Listen to `fieldline-input` for live text and `fieldline-change` for blur or Enter in `input` mode.
- Palette chips are `<field-chip source chip-id="…" label="…">`. A click inserts into the focused field. A drag drops at the caret.
- Peer dependencies `react`, `vue`, and `svelte` are optional. Do not add one the app does not already use.

## Install

```bash
bun add fieldline
```

`npm i fieldline`, `pnpm add fieldline`, and `yarn add fieldline` are the same package.

## Which import

| App | Import |
| --- | --- |
| DOM | `import { mountFieldline } from 'fieldline'` |
| Element only | `import 'fieldline'` then set `field.chips` and `field.command` |
| React | `import { Fieldline } from 'fieldline/react'` |
| Vue | `import { Fieldline } from 'fieldline/vue'` |
| Svelte 5 | `import Fieldline from 'fieldline/svelte'` |
| No DOM | `import { parseTemplate, filterChips } from 'fieldline/core'` |

No-build page: `<script src="https://unpkg.com/fieldline"></script>`, then a `<field-line>` and `Fieldline` on `window`.

## Minimal field

```ts
import { mountFieldline } from 'fieldline'

const handle = mountFieldline(host, {
  mode: 'textarea',
  trigger: '@',
  placeholder: 'Write, or type @',
  chips: [
    { id: 'user', label: 'User' },
    { id: 'date', label: 'Date' },
  ],
  template: 'Send this to {{user}}.',
})

handle.element.addEventListener('fieldline-input', (event) => {
  event.detail.value.template
})
```

`mode: 'input'` is one line. Enter emits `fieldline-change` and does not insert a newline.

## Commands

`handle.command(name, ...args)` or `field.dispatchEvent(new CustomEvent('fieldline-command', { detail: { command, args } }))`. After dispatch, `detail.result` is the return value.

| Command | Arguments | Returns |
| --- | --- | --- |
| `focus`, `blur`, `closeMenu`, `selectAll` | | `true` |
| `getValue` | | `{ segments, template, text }` |
| `setValue` | `TSegment[]` | the value |
| `loadTemplate` | string | the value |
| `insertChip` | `IChipSpec`, optional `{ segment, offset }` | chip or `null` |
| `removeChip` | `instanceId` | boolean |
| `moveChip` | `{ instanceId, to? }` | boolean |
| `insertText` | string, optional caret | the value |
| `deleteSelection` | | boolean |
| `openMenu` | optional query | whether it is open |
| `moveMenu` | delta | highlighted spec or `null` |
| `selectSuggestion` | id | chip or `null` |
| `setMenuItems` | `IChipSpec[]` | the list |
| `setChips` | `IChipSpec[]` | the catalog |
| `setTrigger`, `setMode`, `setPlaceholder` | the new value | that value |
| `clear` | | empty value |
| `undo`, `redo` | | boolean |

Unknown names reject with `unknown-command`.

## Events

All bubble and are composed. `value` is `{ segments, template, text }`.

Cancelable: `fieldline-before-chip-insert`, `fieldline-before-chip-remove`, `fieldline-before-chip-move`, `fieldline-before-menu-open`, `fieldline-before-menu-select`.

After the fact: `fieldline-ready`, `fieldline-input`, `fieldline-change`, `fieldline-focus`, `fieldline-blur`, `fieldline-paste` (`{ text }`), `fieldline-chip-insert`, `fieldline-chip-remove`, `fieldline-chip-move`, `fieldline-drag-start`, `fieldline-drag-end`, `fieldline-drag-cancel`, `fieldline-menu-open`, `fieldline-menu-query`, `fieldline-menu-highlight`, `fieldline-menu-select`, `fieldline-menu-close`, `fieldline-trigger`, `fieldline-reject`, `fieldline-command`.

`fieldline-menu-query` is where you call `setMenuItems` for a remote list. Do it on every query. The field clears the override when the typed query changes.

Reject reasons: `max-chips`, `duplicate`, `readonly`, `disabled`, `unknown-command`, `unknown-chip`, `cancelled`.

## Hooks

`renderChip({ spec, requestRemove })`, `renderMenuItem({ spec, query, active })`, `renderMenuEmpty(query)`, `renderGhost(spec)`, `serializeChip(chip)`.

Menu rows need `data-chip-id`. Drag mime is `application/x-fieldline+json` (`EDragMime`).

CSS variables start with `--fl-` and are listed in [Customize](/guide/customize).

## Forms

Set `name` on `field-line`. The submitted value is the template. `disabled` and `readonly` block edits. `setValue` still works.

## Do not

- Do not read the chip label back as the stored value. Store `template` or `segments`.
- Do not call `insertChip` from `fieldline-chip-insert`. That event already happened.
- Do not hash, escape, or rewrite <code v-pre>{{id}}</code> unless `serializeChip` is set to the same function on the way back through `parseTemplate`.
- Do not add a contenteditable polyfill. The field uses the browser selection and `caretRangeFromPoint` when it exists, and otherwise drops at the caret or the end.

Human pages: [install](/guide/), [commands](/guide/commands), [events](/guide/events), [API](/api).

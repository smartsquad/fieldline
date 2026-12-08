# Agents

Use this page when you are adding Tagging Input to an app. The same text is the skill at `skills/tagging-input/SKILL.md`. Machine-readable copies of the whole site are [llms.txt](/llms.txt) and [llms-full.txt](/llms-full.txt).

## Rules

- The editor is `tagging-input`. Chips are `tagging-chip`. The menu is `tagging-menu`. React, Vue, and Svelte only call `mountTaggingInput`. Do not reimplement the draft in framework state.
- Do not wrap the field in another `contenteditable`. The binding renders an empty host. The element owns the DOM.
- Do not invent chips. Ask for `id` and `label`, and for `group`, `keywords`, and `description` only when the person has them.
- Default trigger is `@`. Change it only when asked. `email@host` must not open the menu. That is already how `matchTrigger` works.
- Default token is <code v-pre>{{id}}</code>. Store `segments` when instance ids must survive a reload. The template does not.
- `data` values are strings.
- Cancel with `tagging-input-before-chip-insert`, `tagging-input-before-chip-remove`, `tagging-input-before-chip-move`, `tagging-input-before-menu-open`, or `tagging-input-before-menu-select`.
- Listen to `tagging-input-input` for live text and `tagging-input-change` for blur or Enter in `input` mode.
- Palette chips are `<tagging-chip source chip-id="…" label="…">`. A click inserts into the focused field. A drag drops at the caret.
- Peer dependencies `react`, `vue`, and `svelte` are optional. Do not add one the app does not already use.

## Install

```bash
bun add tagging-input
```

`npm i tagging-input`, `pnpm add tagging-input`, and `yarn add tagging-input` are the same package.

## Which import

| App | Import |
| --- | --- |
| DOM | `import { mountTaggingInput } from 'tagging-input'` |
| Element only | `import 'tagging-input'` then set `field.chips` and `field.command` |
| React | `import { TaggingInput } from 'tagging-input/react'` |
| Vue | `import { TaggingInput } from 'tagging-input/vue'` |
| Svelte 5 | `import TaggingInput from 'tagging-input/svelte'` |
| No DOM | `import { parseTemplate, filterChips } from 'tagging-input/core'` |

No-build page: `<script src="https://unpkg.com/tagging-input"></script>`, then a `<tagging-input>` and `TaggingInput` on `window`.

## Minimal field

```ts
import { mountTaggingInput } from 'tagging-input'

const handle = mountTaggingInput(host, {
  mode: 'textarea',
  trigger: '@',
  placeholder: 'Write, or type @',
  chips: [
    { id: 'user', label: 'User' },
    { id: 'date', label: 'Date' },
  ],
  template: 'Send this to {{user}}.',
})

handle.element.addEventListener('tagging-input-input', (event) => {
  event.detail.value.template
})
```

`mode: 'input'` is one line. Enter emits `tagging-input-change` and does not insert a newline.

## Commands

`handle.command(name, ...args)` or `field.dispatchEvent(new CustomEvent('tagging-input-command', { detail: { command, args } }))`. After dispatch, `detail.result` is the return value.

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

Cancelable: `tagging-input-before-chip-insert`, `tagging-input-before-chip-remove`, `tagging-input-before-chip-move`, `tagging-input-before-menu-open`, `tagging-input-before-menu-select`.

After the fact: `tagging-input-ready`, `tagging-input-input`, `tagging-input-change`, `tagging-input-focus`, `tagging-input-blur`, `tagging-input-paste` (`{ text }`), `tagging-input-chip-insert`, `tagging-input-chip-remove`, `tagging-input-chip-move`, `tagging-input-drag-start`, `tagging-input-drag-end`, `tagging-input-drag-cancel`, `tagging-input-menu-open`, `tagging-input-menu-query`, `tagging-input-menu-highlight`, `tagging-input-menu-select`, `tagging-input-menu-close`, `tagging-input-trigger`, `tagging-input-reject`, `tagging-input-command`.

`tagging-input-menu-query` is where you call `setMenuItems` for a remote list. Do it on every query. The field clears the override when the typed query changes.

Reject reasons: `max-chips`, `duplicate`, `readonly`, `disabled`, `unknown-command`, `unknown-chip`, `cancelled`.

## Hooks

`renderChip({ spec, requestRemove })`, `renderMenuItem({ spec, query, active })`, `renderMenuEmpty(query)`, `renderGhost(spec)`, `serializeChip(chip)`.

Menu rows need `data-chip-id`. Drag mime is `application/x-tagging-input+json` (`EDragMime`).

CSS variables start with `--tagging-` and are listed in [Customize](/guide/customize).

## Forms

Set `name` on `tagging-input`. The submitted value is the template. `disabled` and `readonly` block edits. `setValue` still works.

## Do not

- Do not read the chip label back as the stored value. Store `template` or `segments`.
- Do not call `insertChip` from `tagging-input-chip-insert`. That event already happened.
- Do not hash, escape, or rewrite <code v-pre>{{id}}</code> unless `serializeChip` is set to the same function on the way back through `parseTemplate`.
- Do not add a contenteditable polyfill. The field uses the browser selection and `caretRangeFromPoint` when it exists, and otherwise drops at the caret or the end.

Human pages: [install](/guide/), [commands](/guide/commands), [events](/guide/events), [API](/api).

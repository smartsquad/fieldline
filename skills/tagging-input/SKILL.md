---
name: tagging-input
description: "Add Tagging Input to a web app: an input or textarea that holds atomic chips, dragged in from a palette or inserted from a menu opened by a trigger character (default @). Covers the tagging-input, tagging-chip, and tagging-menu custom elements, mountTaggingInput, React, Vue, and Svelte 5 bindings, commands, cancelable events, custom chip and menu renderers, form value, and {{id}} templates. Use when the user wants tagged input, mention chips, drag-and-drop tokens inside a text field, a contenteditable chip editor, or to control Tagging Input from code. Do not use for a plain text input, a select widget, or a rich-text editor that should accept bold and links."
license: MIT
compatibility: Browsers with custom elements. React 18+, Vue 3.4+, Svelte 5. The JavaScript entry has no framework peer.
metadata:
  author: massimodeluisa
  version: "1.0.0"
  website: https://smartsquad.github.io/tagging-input/
  repository: https://github.com/smartsquad/tagging-input
  npm: https://www.npmjs.com/package/tagging-input
---

# tagging-input

One contenteditable editor for an input or a textarea that holds chips. `tagging-input` is the editor. `tagging-chip` is one chip. `tagging-menu` is the suggestion list. React, Vue, and Svelte only mount that editor.

## Rules

- Do not reimplement the draft in React, Vue, or Svelte state. Call `mountTaggingInput` or render `<TaggingInput>`.
- Do not put a second `contenteditable` around the field.
- Do not invent chips, labels, or sample sentences. Ask for id and label.
- Default trigger is `@`. `email@host` does not open the menu. Do not add your own boundary check.
- Default token is `{{id}}`. Persist `segments` when `instanceId` must survive a reload. The template does not keep it.
- `data` on a chip is a string record.
- Cancel work with the `tagging-input-before-*` events. They are cancelable.
- `tagging-input-input` is every edit. `tagging-input-change` is blur, and Enter when `mode` is `input`.
- Palette item: `<tagging-chip source chip-id="user" label="User">`.
- Do not install `react`, `vue`, or `svelte` for this package if the app does not already depend on that framework.

## Install

```bash
bun add tagging-input
```

npm, pnpm, and yarn install the same package name.

## Import

| Host | Import |
| --- | --- |
| DOM | `import { mountTaggingInput } from 'tagging-input'` |
| Custom element | `import 'tagging-input'` |
| React | `import { TaggingInput } from 'tagging-input/react'` |
| Vue | `import { TaggingInput } from 'tagging-input/vue'` |
| Svelte 5 | `import TaggingInput from 'tagging-input/svelte'` |
| No DOM | `import { parseTemplate, filterChips, matchTrigger } from 'tagging-input/core'` |

No-build: `https://unpkg.com/tagging-input` defines the elements and sets `window.TaggingInput`.

## Mount

```ts
import { mountTaggingInput } from 'tagging-input'

const handle = mountTaggingInput(host, {
  mode: 'textarea',
  trigger: '@',
  placeholder: 'Write, or type @',
  maxChips: 8,
  allowDuplicates: true,
  pasteTokens: true,
  chips: [
    { id: 'user', label: 'User', group: 'People', keywords: ['person'] },
    { id: 'date', label: 'Date', group: 'Time' },
  ],
  template: 'Send this to {{user}}.',
})
```

`mode: 'input'` keeps one line. Newlines in paste and in `insertText` become spaces. Enter emits `tagging-input-change`.

`handle.getValue()` returns `{ segments, template, text }`. `text` uses labels. `template` is the form value.

`handle.update(options)` writes `value` or `template` only when it differs from the draft. `handle.destroy()` removes a field the helper created.

`configure` on the element sets the same options, including `renderChip`, `renderMenuItem`, `renderMenuEmpty`, `renderGhost`, and `serializeChip`.

## React

```tsx
import { useState } from 'react'
import { TaggingInput } from 'tagging-input/react'
import type { IFieldValue, TSegment } from 'tagging-input'

const chips = [{ id: 'user', label: 'User' }]

export function Draft() {
  const [segments, setSegments] = useState<readonly TSegment[]>([])
  return (
    <TaggingInput
      chips={chips}
      mode="textarea"
      value={segments}
      onInput={(value: IFieldValue) => setSegments(value.segments)}
      onReady={(handle) => handle.command('loadTemplate', 'Hi {{user}}')}
    />
  )
}
```

Props: `chips`, `mode`, `trigger`, `placeholder`, `disabled`, `readonly`, `maxChips`, `allowDuplicates`, `pasteTokens`, the render hooks, `serializeChip`, `template`, `value`, `onInput`, `onChange`, `onReject`, `onReady`, `fieldRef`, `className`.

Other events go on `handle.element`.

## Vue

`v-model` is the segment array. Every field event is emitted under its DOM name. The expose is `{ element, command, getValue }`.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { TaggingInput } from 'tagging-input/vue'
import type { TSegment } from 'tagging-input'

const chips = [{ id: 'user', label: 'User' }]
const segments = ref<TSegment[]>([])
</script>

<template>
  <TaggingInput v-model="segments" mode="textarea" :chips="chips" />
</template>
```

## Svelte 5

```svelte
<script lang="ts">
  import TaggingInput from 'tagging-input/svelte'
  import type { TSegment } from 'tagging-input'

  const chips = [{ id: 'user', label: 'User' }]
  let segments = $state<readonly TSegment[] | undefined>(undefined)
</script>

<TaggingInput bind:value={segments} {chips} mode="textarea" />
```

`onReady` receives the mount handle. The file is compiled by the app. Svelte 4 cannot compile it.

## Commands

```ts
field.command('insertChip', { id: 'user', label: 'User' })
field.command('removeChip', instanceId)
field.command('moveChip', { instanceId, to: { segment: 0, offset: 0 } })
field.command('insertText', 'Hello')
field.command('openMenu', 'us')
field.command('moveMenu', 1)
field.command('selectSuggestion', 'user')
field.command('setMenuItems', rows)
field.command('setChips', chips)
field.command('setTrigger', '#')
field.command('setMode', 'input')
field.command('setPlaceholder', 'Write')
field.command('loadTemplate', 'Hi {{user}}')
field.command('setValue', segments)
field.command('clear')
field.command('undo')
field.command('redo')
field.command('focus')
field.command('deleteSelection')
field.command('selectAll')
```

External control:

```ts
const event = new CustomEvent('tagging-input-command', {
  detail: { command: 'insertChip', args: [{ id: 'user', label: 'User' }] },
})
field.dispatchEvent(event)
event.detail.result
```

`disabled` and `readonly` reject edits. `setValue` and `loadTemplate` still write.

Caret: `{ segment, offset }`. On a text segment, `offset` is a character index. On a chip, `0` is before and `1` is after. Omit it to use the selection, or the end.

History holds 100 snapshots. The field handles Cmd/Ctrl+Z, Cmd/Ctrl+Shift+Z, and Ctrl+Y. Do not also call `document.execCommand('undo')`.

## Events

Import names from `ETaggingInputEvent`.

Cancelable: `tagging-input-before-chip-insert`, `tagging-input-before-chip-remove`, `tagging-input-before-chip-move`, `tagging-input-before-menu-open`, `tagging-input-before-menu-select`.

Also: `tagging-input-ready`, `tagging-input-input`, `tagging-input-change`, `tagging-input-focus`, `tagging-input-blur`, `tagging-input-paste`, `tagging-input-chip-insert`, `tagging-input-chip-remove`, `tagging-input-chip-move`, `tagging-input-drag-start`, `tagging-input-drag-end`, `tagging-input-drag-cancel`, `tagging-input-menu-open`, `tagging-input-menu-query`, `tagging-input-menu-highlight`, `tagging-input-menu-select`, `tagging-input-menu-close`, `tagging-input-trigger`, `tagging-input-reject`, `tagging-input-command`.

`tagging-input-input` detail is `{ value }` where `value` is `{ segments, template, text }`.

On `tagging-input-menu-query`, call `command('setMenuItems', rows)` if the list is remote. Call it on every query. The override is cleared when the typed query changes.

Reject `reason`: `max-chips`, `duplicate`, `readonly`, `disabled`, `unknown-command`, `unknown-chip`, `cancelled`.

## Chips and drag

A spec may set `group`, `keywords`, `description`, `data`, `removable: false`, `draggable: false`, `disabled: true`. Disabled specs are omitted from the menu. `insertChip` can still place them.

`maxChips` and `allowDuplicates: false` reject. Duplicate is reported first when both apply.

Palette click inserts into the last focused `tagging-input`. A drag of 6px or more (`EDragThresholdPx`) drops at the caret. The ghost uses `renderGhost`. Mime `EDragMime` is `application/x-tagging-input+json`.

`renderChip` returns the inner view. Call `requestRemove` from your own button, or append the node from `createDefaultChipView(api)` in `tagging-input/utilities`.

Menu rows from `renderMenuItem` must set `data-chip-id`.

## Trigger

`matchTrigger(textBeforeCaret, trigger)` is the check the field uses. The character before the trigger must be the start of the string, or not a letter, number, `_`, or `-`. The query cannot contain whitespace.

Arrow keys move the highlight. Enter and Tab select and delete the trigger plus the query. Escape closes and leaves the typed text.

`trigger=""` disables typed open. `openMenu` still works.

## Template

`parseTemplate(template, chips)` and `segmentsToTemplate(segments)`. Unknown `{{id}}` stays text.

Custom tokens: pass the same `serializeChip` to the field and to `parseTemplate`. The parser prefers the longest token.

Paste is plain text. With `pasteTokens` (default true), `{{id}}` in the paste becomes a chip when the id is in the catalog.

## Forms

`name` on `tagging-input` submits the template. Labels are not the submitted value.

## CSS

Variables on `tagging-input`: `--tagging-field-bg`, `--tagging-field-fg`, `--tagging-field-border`, `--tagging-field-radius`, `--tagging-min-height`, `--tagging-caret`, `--tagging-focus`, `--tagging-placeholder`, `--tagging-chip-bg`, `--tagging-chip-fg`, `--tagging-chip-border`, `--tagging-chip-radius`, `--tagging-palette-bg`, `--tagging-palette-fg`, `--tagging-menu-bg`, `--tagging-menu-fg`, `--tagging-menu-border`, `--tagging-menu-active`.

## Repo work

Read `CONVENTIONS.md` before editing this repository. The editor stays in `src/js`. Tests are `bun run test`, `bun run typecheck`, `bun run lint`, `bun run build`, `bun run test:dist`, `bun run docs:build`. Commits are `type: summary`, subject only, no body, no trailers.

Docs: https://smartsquad.github.io/tagging-input/llms-full.txt
